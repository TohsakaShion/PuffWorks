(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const store = chrome.storage.local;
  const crew = [...document.querySelectorAll('input[name="pwCrewSize"]')];
  const sound = byId('sound');
  const saved = byId('saveStatus');
  const modes = [byId('standby'), byId('resident')];
  let busy = false, revision = 0, saveTimer = 0;
  const defaults = {
    pwLeaderName:'GPT 龙娘', pwHelperName:'Dot', pwLeaderImage:'', pwHelperImage:'',
    pwCrewSize:17, pwSound:true
  };
  const status = (message, tone='') => {
    clearTimeout(saveTimer);
    saved.dataset.tone = tone;
    byId('saveText').textContent = message;
    if(!tone) saveTimer = setTimeout(() => {byId('saveText').textContent='设置自动保存在本机';}, 2500);
  };
  const issue = (node, text='') => {
    node.textContent = text;
    node.hidden = !text;
  };

  async function reflectMode(message='') {
    if(busy) return;
    const token=++revision;
    try {
      const on=await self.PuffModes.reconcile();
      if(token!==revision) return;
      modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(on))));
      issue(byId('modeStatus'),message);
    } catch {
      if(token!==revision) return;
      modes.forEach(b=>b.removeAttribute('aria-pressed'));
      issue(byId('modeStatus'),'暂时无法确认出发方式，请刷新后重试。');
    } finally {
      if(token===revision && !busy) modes.forEach(b=>b.disabled=false);
    }
  }
  async function choose(on) {
    if(busy || modes[Number(on)].getAttribute('aria-pressed')==='true') return;
    busy=true;revision++;
    modes.forEach(b=>b.disabled=true);
    status(on?'等待网站访问授权…':'正在切回待机…','busy');
    let message='';
    try {
      const result=await (on ? self.PuffModes.enable() : self.PuffModes.disable());
      if(on&&!result) message='未获得网站访问权限，仍为待机。';
    } catch {
      message='出发方式未能完整切换，请检查浏览器中的网站权限。';
    }
    busy=false;
    await reflectMode(message);
    status(message?'请检查出发方式':on?'已切换为常驻':'已切换为待机',message?'error':'');
  }
  modes.forEach((b,i)=>b.addEventListener('click',()=>choose(!!i)));
  window.addEventListener('focus',()=>reflectMode());
  chrome.runtime?.onMessage?.addListener(message=>{
    if(message?.type==='pw-mode-changed') reflectMode();
  });
  for(const event of [chrome.permissions.onAdded,chrome.permissions.onRemoved])
    event.addListener(()=>reflectMode());

  const chars = new Intl.Segmenter('zh-CN',{granularity:'grapheme'});
  const nameOf = (v,fallback) => {
    if(typeof v!=='string') return fallback;
    const clean=v.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim();
    let name='';
    for(const {segment} of chars.segment(clean)){
      if(Array.from(name+segment).length>16)break;
      name+=segment;
    }
    return name || fallback;
  };
  const roles = ['leader','helper'].map(id=>{
    const el=byId(id), key='pw'+id[0].toUpperCase()+id.slice(1);
    return {id,el,name:key+'Name',image:key+'Image',control:byId(id+'Name'),
      file:byId(id+'Image'),canvas:el.querySelector('canvas'),error:el.querySelector('.error'),
      greeting:byId(id+'Greeting'),avatar:null,serial:0,edit:0,timer:0,loading:true};
  });
  const scene=byId('scene').getContext('2d');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function draw(role,ctx,x,y,size,t,i=0) {
    const img=role.avatar;
    if(img) {
      const scale=size*.88/Math.max(img.width,img.height);
      const w=img.width*scale,h=img.height*scale;
      ctx.drawImage(img,x-w/2,y-h/2,w,h);
    } else self.PuffArt[role.id](ctx,x,y,size,t,i);
  }
  function render(t=0) {
    const s=Math.sin;
    scene.clearRect(0,0,920,340);
    scene.save();scene.scale(2,2);
    scene.fillStyle='rgba(81,73,148,.14)';
    scene.beginPath();scene.ellipse(185,146,68,7,0,0,Math.PI*2);scene.fill();
    draw(roles[0],scene,184,85+1.7*s(2*t),142,t);
    const n=count.valueAsNumber;
    if(n>0) draw(roles[1],scene,67,63+5*s(2*t+.5),68,t,0);
    if(n>1) draw(roles[1],scene,283,53+4*s(2.3*t+1.2),73,t,1);
    if(n>2) draw(roles[1],scene,358,106+5*s(2*t+4.1),81,t,2);
    if(n>3) draw(roles[1],scene,105,122+3*s(2*t+2),49,t,3);
    if(n>4) draw(roles[1],scene,415,61+4*s(2*t+.7),51,t,4);
    scene.restore();
  }
  let animation=0, last=0;
  function animate(ms) {
    if(ms-last>40){render(ms/1000);last=ms;}
    animation=requestAnimationFrame(animate);
  }
  function motion() {
    cancelAnimationFrame(animation);
    render();
    if(!still.matches && !document.hidden) animation=requestAnimationFrame(animate);
  }
  still.addEventListener('change',motion);
  document.addEventListener('visibilitychange',motion);
  function portrait(role) {
    const ctx=role.canvas.getContext('2d');
    ctx.clearRect(0,0,216,216);
    draw(role,ctx,108,108,208,0);
    if(role.id==='helper') previewCompanions();
    render();
  }
  self.PuffArt.ready.then(()=>portrait(roles[0]));
  async function setImage(role,value) {
    const serial=++role.serial;
    let img=null;
    if(typeof value==='string' && value.length<=360000 &&
       /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(value)) {
      const next=new Image();
      next.src=value;
      try { await next.decode(); img=next; } catch {}
    }
    if(serial!==role.serial) return;
    role.avatar=img;
    portrait(role);
  }
  function setName(role,value,write=true) {
    const name=nameOf(value,defaults[role.name]);
    role.greeting.textContent=name;
    role.greeting.title=name;
    if(write) role.control.value=name;
  }
  function apply(values) {
    for(const role of roles) {
      if(role.name in values && !role.timer && document.activeElement!==role.control)
        setName(role,values[role.name]);
      if(role.image in values) setImage(role,values[role.image]);
    }
    if('pwCrewSize' in values)
      crew.forEach(r=>r.checked=Number(r.value)===(values.pwCrewSize===34?34:17));
    if('pwSound' in values) sound.setAttribute('aria-checked',String(values.pwSound!==false));
  }
  function lock(role,locked) {
    role.loading=locked;
    role.el.querySelectorAll('button,input[type="text"]').forEach(b=>b.disabled=locked);
  }
  async function save(key,value) {
    await store.set({[key]:value});
  }
  async function saveName(role) {
    clearTimeout(role.timer);role.timer=0;
    const edit=++role.edit;
    const value=nameOf(role.control.value,defaults[role.name]);
    setName(role,value);
    try {
      await save(role.name,value);
      if(edit===role.edit) status('名字已保存');
    } catch {
      if(edit===role.edit) status('名字未保存，请重试','error');
    }
  }
  function schedule(role) {
    clearTimeout(role.timer);role.edit++;
    setName(role,role.control.value,false);
    status('正在保存…','busy');
    role.timer=setTimeout(()=>saveName(role),420);
  }

  const formatError='请选择 PNG、JPEG 或 WebP 图片。';
  async function convert(file) {
    const head=new Uint8Array(await file.slice(0,12).arrayBuffer());
    const matches=(a,p=0)=>a.every((b,i)=>b===head[p+i]);
    const mime=matches([137,80,78,71,13,10,26,10])?'image/png':
      matches([255,216,255])?'image/jpeg':
      matches([82,73,70,70])&&matches([87,69,66,80],8)?'image/webp':'';
    if(!mime || (file.type && file.type!=='application/octet-stream' && file.type!==mime))
      throw new TypeError(formatError);
    const bitmap=await createImageBitmap(file.slice(0,file.size,mime));
    try {
      const canvas=document.createElement('canvas');
      const ctx=canvas.getContext('2d');
      for(const max of [256,224,192,160,128]) {
        const scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
        canvas.width=Math.max(1,Math.round(bitmap.width*scale));
        canvas.height=Math.max(1,Math.round(bitmap.height*scale));
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
        const data=canvas.toDataURL('image/png');
        if(data.startsWith('data:image/png;base64,') && data.length<=248000) return data;
      }
      throw new Error();
    } finally {bitmap.close();}
  }
  async function upload(role,file) {
    if(!file||role.loading) return;
    lock(role,true);issue(role.error);
    status('正在处理图片…','busy');
    let image;
    try {
      image=await convert(file);
      await save(role.image,image);
      await setImage(role,image);
      status('新形象已保存');
    } catch(e) {
      issue(role.error,e.message===formatError?formatError:image?'图片未保存，请检查本机存储空间。':'图片无法读取，请换一张试试。');
      status('图片未更改','error');
    } finally {lock(role,false);}
  }
  for(const role of roles) {
    const {el,control,file}=role;
    control.title='最多 16 个字符';
    control.addEventListener('compositionstart',()=>{clearTimeout(role.timer);role.timer=0;role.edit++;});
    control.addEventListener('input',e=>{if(!e.isComposing)schedule(role);});
    control.addEventListener('compositionend',()=>schedule(role));
    control.addEventListener('blur',()=>{if(role.timer)saveName(role);});
    control.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)control.blur();});
    for(const btn of el.querySelectorAll('.pick,.portrait'))
      btn.addEventListener('click',()=>file.click());
    file.addEventListener('change',()=>{
      const chosen=file.files[0];
      file.value='';
      upload(role,chosen);
    });
    el.addEventListener('dragover',e=>{
      if(!e.dataTransfer.types.includes('Files'))return;
      e.preventDefault();el.classList.add('drag');
    });
    el.addEventListener('dragleave',e=>{if(!el.contains(e.relatedTarget))el.classList.remove('drag');});
    el.addEventListener('drop',e=>{
      e.preventDefault();el.classList.remove('drag');
      if(e.dataTransfer.files.length!==1) return issue(role.error,'请一次选择一张图片。');
      upload(role,e.dataTransfer.files[0]);
    });
    el.querySelector('.reset').addEventListener('click',async()=>{
      lock(role,true);clearTimeout(role.timer);role.timer=0;role.edit++;
      try{
        await store.remove([role.name,role.image]);
        setName(role,defaults[role.name]);await setImage(role,'');
        issue(role.error);status('已恢复默认形象和名字');
      } catch {status('恢复失败，请重试','error');}
      finally {lock(role,false);}
    });
  }
  window.addEventListener('pagehide',()=>{
    for(const role of roles)if(role.timer)saveName(role);
  });
  for(const event of ['drop','dragover'])window.addEventListener(event,e=>{
    if(e.dataTransfer.types.includes('Files'))e.preventDefault();
  });
  async function option(key,value) {
    try {
      await save(key,value);
      apply({[key]:value});
      status(key==='pwCrewSize'?'施工密度已保存':value?'音效已打开':'音效已关闭');
    } catch {
      status('设置未保存，请重试','error');
      try{apply(await store.get({[key]:defaults[key]}));} catch {}
    }
  }
  crew.forEach(r=>r.addEventListener('change',()=>{if(r.checked)option('pwCrewSize',Number(r.value));}));
  sound.addEventListener('click',()=>option('pwSound',sound.getAttribute('aria-checked')!=='true'));
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area!=='local')return;
    const updated={};
    for(const key of Object.keys(defaults))if(Object.hasOwn(changes,key))
      updated[key]=changes[key].newValue??defaults[key];
    apply(updated);
  });

  // Companion preferences are independent of the host grant and the clone limit.
  const companionControls = [...document.querySelectorAll('.companion-options input')];
  const companionDefaults = {
    pwFollowerCount:3, pwFollowerOpacity:80, pwFollowCursor:true, pwImpulse:100
  };
  const companionNote = document.getElementById('companionNote');
  const companionHint = companionNote.textContent;
  const preview = document.getElementById('followerPreview');
  const count = document.getElementById('followerCount');
  const opacity = document.getElementById('followerOpacity');
  const sprite = roles[1].canvas;
  const pending = new Map();
  // A single illustrated round trip when the slider settles. The real
  // simulation also accounts for direction, momentum and nearby bodies.
  const force = document.getElementById('impulse');
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const seats = [[41,23,34],[103,40,35],[48,54,28],[117,13,24],[15,44,24]];
  let previewFrame = 0;
  function paintCompanions(t) {
    const ctx = preview.getContext('2d');
    ctx.clearRect(0,0,preview.width,preview.height);
    const power = force.valueAsNumber/100;
    const after = t - .61;
    const pulse = age => age < 0 ? 0 : Math.exp(-7*age)*Math.sin(19*age);
    const kick = (pulse(t)*7 - pulse(after)*11)*power;
    const stretch = 1 + .015*kick;
    function draw(x,y,w,s=1) {
      ctx.drawImage(sprite,2*x-w*s,2*y-w/s,2*w*s,2*w/s);
    }
    for (let i = count.valueAsNumber-1; i >= 0; --i) {
      if (i) draw(...seats[i]);
      else draw(41+kick,23,34,stretch);
    }
    if (t >= 0 && after < 0) {
      const u = t/.61;
      const f = 4*u*(1-u);
      const distance = count.valueAsNumber>3 ? 49 : 80;
      draw(41+kick+distance*f,23-9*f,22*Math.min(1,4*f),1+.12*(1-f));
    }
  }
  force.addEventListener('change',()=>{
    cancelAnimationFrame(previewFrame);
    if (quiet.matches || !count.valueAsNumber || !opacity.valueAsNumber) return paintCompanions(-1);
    const start = performance.now();
    function frame(now) {
      const t = Math.max(0,(now-start)/1000);
      if (t>1.32 || quiet.matches || !count.valueAsNumber) return paintCompanions(-1);
      paintCompanions(t);
      previewFrame = requestAnimationFrame(frame);
    }
    previewFrame = requestAnimationFrame(frame);
  });
  function previewCompanions() {
    const n = count.valueAsNumber;
    paintCompanions(-1);
    preview.style.opacity = String(opacity.valueAsNumber/100);
    document.getElementById('crewGreeting').textContent = n ? '带着 '+n+' 只' : '和';
    if (still.matches) render();
  }
  function showCompanion(input,value) {
    const fallback = companionDefaults[input.name];
    if (input.type==='checkbox') {
      input.checked = typeof value==='boolean' ? value : fallback;
    } else {
      input.value = Number.isInteger(value) && value>=+input.min && value<=+input.max &&
        value % +input.step===0 ? value : fallback;
      const text = input.value+(input===count?' 只':'%');
      input.labels[0].querySelector('span').textContent = text;
      input.setAttribute('aria-valuetext',text);
    }
  }
  function setCompanions(values) {
    for (const input of companionControls) {
      if (Object.hasOwn(values,input.name) && !pending.has(input.name))
        showCompanion(input,values[input.name]);
    }
    previewCompanions();
  }
  async function updateCompanion({target:input}) {
    const key = input.name;
    const value = input.type==='checkbox' ? input.checked : input.valueAsNumber;
    showCompanion(input,value);
    if (input===count || input===opacity) previewCompanions();
    const task = {};
    pending.set(key,task);
    try {
      await chrome.storage.local.set({[key]:value});
      if (pending.get(key)!==task) return;
      companionNote.classList.remove('warning');
      if (companionNote.textContent!==companionHint) companionNote.textContent = companionHint;
      status(input===count?'数量已保存，下次开工生效':'已保存，立即生效');
    } catch {
      if (pending.get(key)!==task) return;
      companionNote.classList.add('warning');
      companionNote.textContent = '鼠标陪伴设置未保存，请重试。';
      try {
        const saved = await chrome.storage.local.get(key);
        if (pending.get(key)===task) {
          showCompanion(input,saved[key]);
          previewCompanions();
        }
      } catch {}
    } finally {
      if (pending.get(key)===task) pending.delete(key);
    }
  }
  for (const input of companionControls) {
    input.addEventListener(input.type==='checkbox'?'change':'input',updateCompanion);
  }
  chrome.storage.onChanged.addListener((changes,area)=>{
    if (area!=='local') return;
    const values = {};
    for (const key of Object.keys(companionDefaults)) {
      if (Object.hasOwn(changes,key)) values[key] = changes[key].newValue;
    }
    if (Object.keys(values).length) setCompanions(values);
  });
  chrome.storage.local.get(companionDefaults).then(values=>{
    setCompanions(values);
    for (const input of companionControls) input.disabled = false;
  }).catch(()=>{
    companionNote.classList.add('warning');
    companionNote.textContent = '暂时读不到鼠标陪伴设置，请刷新后再试。';
  });
  reflectMode();
  motion();
  store.get(defaults).then(values=>{
    apply(values);
    for(const role of roles)lock(role,false);
    crew.forEach(r=>r.disabled=false);sound.disabled=false;
  }).catch(()=>status('无法读取设置，请刷新重试','error'));
})();
