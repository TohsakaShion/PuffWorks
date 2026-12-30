// PuffWorks · local, non-destructive page animations.
self.PuffWorks = {run(auto,preview){
'use strict';
const sheetTicket=auto&&window[Symbol.for('pw.crew.paper.1')];
if(sheetTicket)sheetTicket.connect(begin);else begin(null);
function begin(early){
const key=Symbol.for('pw.crew.current.1');
if (window[key]) { if(!auto) window[key](); return; }
if (!document.body || !(document.body instanceof HTMLElement) || window!==top || document.contentType==='application/pdf') return;
const $=tag=>document.createElement(tag);
const host=$('div');host.id='puffworks-stage';
for(const [prop,value] of Object.entries({all:'initial',position:'fixed',inset:'0',display:'block','pointer-events':'none','z-index':'2147483647','isolation':'isolate','color-scheme':'light',margin:'0',border:'0',padding:'0',contain:'strict'}))host.style.setProperty(prop,value,'important');
const root=host.attachShadow({mode:'closed'}),sheet=new CSSStyleSheet();
sheet.replaceSync(`
 *{box-sizing:border-box}
 canvas{position:absolute;top:0;left:0;display:block;width:100%;height:100%;pointer-events:none}
 aside{position:absolute;display:flex;align-items:center;left:50%;transform:translateX(-50%);bottom:max(18px,env(safe-area-inset-bottom));max-width:calc(100% - 16px);gap:7px;padding:7px 9px;pointer-events:auto;background:#fffefff5;color:#263f70;font:600 13px/1.2 "Microsoft YaHei UI","PingFang SC",sans-serif;border:1px solid #d6deed;border-radius:24px;box-shadow:0 8px 34px #213b6730,0 2px 6px #64759f20;white-space:nowrap;user-select:none}
 strong{font:italic 700 17px/1.2 Georgia,serif;color:#48467f}
 section{display:flex;align-items:center;gap:10px;margin:0 6px 0 5px}
 small{font:500 12px/1.3 "Microsoft YaHei UI",sans-serif;color:#526889;min-width:58px;text-align:center}
 button{font:inherit;display:grid;place-items:center;border:none;cursor:pointer;color:inherit;background:transparent;min-width:32px;height:32px;padding:0 5px;border-radius:17px}
 svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
 button:hover{background:#eaf2ff;color:#3659a2}button:focus-visible{outline:2px solid #4d76b4}
 button.primary{background:#5152a3;color:white;padding:0 15px;font-size:13px}
 button.primary:hover{background:#243f79}
 button:active{transform:scale(.93)}
 #mark{margin-right:-4px;position:relative;width:36px;padding:0;cursor:pointer}
 #mark>canvas{width:36px;height:36px;top:-2px}
 #bar{height:3px;position:absolute;bottom:1px;left:8%;right:8%;background:#dae4f6;overflow:hidden;border-radius:5px}
 #bar i{display:block;height:100%;background:linear-gradient(90deg,#8273bd,#65a6ee);transform-origin:left}
 [hidden]{display:none!important}
 aside{--accent:#5152a3;border-radius:26px}
 #modes{display:flex;align-items:center;gap:2px;margin-right:3px;padding:3px;border-radius:18px;background:#eef1fa;box-shadow:inset 0 0 0 1px #27396b0d}
 #modes button{font-size:12px;min-width:45px;padding:0 9px;color:#53617e;height:27px;transition:background .15s,color .15s}
 #modes button:hover{background:#fff;color:var(--accent)}
 #modes button[aria-pressed=true]{color:white;background:var(--accent);box-shadow:0 2px 5px #303e8028}
 #modes button:disabled{cursor:progress;opacity:.72}
 #modes button:focus-visible,#handle:focus-visible{outline-offset:1px}
 #fold{width:26px;min-width:26px;padding:0;color:#536593}
 #fold svg{width:18px;height:18px}
 #handle{position:absolute;right:-1px;height:60px;width:34px;min-width:0;display:flex;gap:0;flex-direction:column;justify-content:center;align-items:center;padding:0 0 1px 2px;overflow:hidden;pointer-events:auto;border:1px solid #cdd6f0;border-right:0;border-radius:18px 0 0 18px;background:#fbfbfffa;box-shadow:0 4px 16px #2541752b;transition:width .16s ease-out}
 #handle:hover,#handle:focus-visible{width:41px;background:white}
 #handle:focus-visible{outline-offset:-2px}
 #handle canvas{position:static;width:34px;height:34px;flex-shrink:0}
 #handle svg{color:#5152a3;width:17px;height:17px;stroke-width:2.6px}
 #handle{bottom:auto;touch-action:none;user-select:none;cursor:grab}
 #handle[data-side=left]{right:auto;left:-1px;border-left:0;border-right:1px solid #cdd6f0;border-radius:0 18px 18px 0;padding:0 2px 1px 0}
 #handle[data-side=left] svg,#fold[data-side=left] svg{transform:scaleX(-1)}
 #handle:active{cursor:grabbing}
 #drop-dot,#drop-mat{position:absolute;left:0;top:0;pointer-events:none;z-index:2}
 @media(prefers-reduced-motion:no-preference){
  @keyframes detach{from{scale:.5}65%{scale:1.12}to{scale:1}}
  #drop-dot{animation:detach .14s ease-out}
 }
 #drop-dot{width:112px;height:112px;filter:drop-shadow(0 3px 4px #222e7b26)}
 #drop-mat{border-radius:50px;background:linear-gradient(#fff,#eef2ff);box-shadow:0 6px 24px #213b672b,inset 0 0 0 1px #c7d1ed}
 #mode-note{position:absolute;left:50%;transform:translateX(-50%);bottom:83px;max-width:calc(100vw - 24px);width:max-content;padding:8px 15px;background:#273454f5;color:white;font:500 13px/1.5 "Microsoft YaHei UI","PingFang SC",sans-serif;box-shadow:0 4px 24px #25396520;border-radius:15px;text-align:center;pointer-events:none}
 #mode-note[data-tone=warn]{background:#784838}
 aside[inert],#handle[inert]{pointer-events:none}
 aside.mini{visibility:hidden}
 @media(max-width:676px){aside{gap:4px;padding:6px 8px;bottom:12px}section{gap:0;margin:0 3px}strong{display:none}button.primary{padding:0 11px}#modes{margin-right:0}}
 aside{touch-action:none;cursor:grab;transform:translateX(-50%) rotate(var(--tilt,0rad))}
 aside[data-grabbing],aside[data-grabbing] *{cursor:grabbing}
 #dock-lock{min-width:26px;padding:0;color:#536593}
 #dock-lock svg{width:16px;height:16px}
 #dock-lock[aria-pressed=false]{background:#e8efff;color:var(--accent)}
 @media(max-width:826px){strong{display:none}}
 @media(max-width:520px){
  aside{gap:2px;padding:5px 6px}
  small,section strong{display:none}
  section{display:block;margin:0;min-width:16px;height:28px;background:radial-gradient(circle,#9eaac8 1px,transparent 1.5px) center/8px 7px round}
  #mark{margin:0}
  #modes button{min-width:39px;padding:0 5px}
  button.primary{padding:0 9px}
 }
 @media(max-width:415px){
  aside{gap:1px;padding:5px 4px}
  button{min-width:26px;padding:0 2px}
  #mark{width:28px}
  #mark>canvas{width:29px;height:29px;top:1px}
  #modes{padding:2px}
  #modes button{min-width:35px;padding:0 4px}
  #fold,#dock-lock{width:22px;min-width:22px}
  button.primary{font-size:12px;padding:0 7px}
 }
 @media(max-width:360px){aside{width:242px;flex-wrap:wrap;justify-content:center}#modes{margin:0 36px 0 12px}}
 @media(prefers-reduced-motion:reduce){#modes button,#handle{transition:none}}
`);
root.adoptedStyleSheets=[sheet];
function el(name,parent,txt){let e=$(name);if(txt)e.textContent=txt;parent.append(e);return e}
const belt=el('div',root);belt.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none';
const curtain=el('canvas',belt),paper=curtain.getContext('2d');
const space=el('canvas',belt),ink=space.getContext('2d');
const dock=el('aside',root);dock.setAttribute('aria-label','云团工坊');
const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v)),mix=(a,b,f)=>a+(b-a)*f;
const ease=q=>q*q*(3-2*q),unit=(v,a,b)=>clamp((v-a)/(b-a)),step=(v,a,b)=>ease(unit(v,a,b));
const {sin,cos,PI,abs,min,max,floor,ceil,hypot}=Math;
const evs=new AbortController();
function on(node,name,fn,capture=false,passive=false){node.addEventListener(name,fn,{signal:evs.signal,capture,passive})}
let raf=0,ended=false,hold=false,fast=auto?2:1,time=0,previous=0,finish=0,intro=1.95;
let dirty=false,reflow=false,width=0,height=0,dpr=1,D=29,night=false,ground,grid;
let scrollFilm=null,bleed=0,canvasH=0,offset=0,scenes=[];
let pending=false,changeAt=0,lastScan=0,finished=false,moveAt=-1000;

let group,followerCount=3,followerOpacity=80,impulse=100;
const readOpacity=value=>Number.isFinite(value)?clamp(value,0,100):80;
let crewSize=17;
let greeting=true;
let seen=new WeakMap(),tasks=[],paths=[],count=0,scanId=0,history=[];
let pointer={x:0,y:0,last:-200},aud=null,sound=null,voice=true,lastEffect=-1;
const palette=['#537ed4','#9870d2','#238ab3','#ba7299','#4875b2','#288985'];
const names = {leader:'GPT 龙娘', helper:'Dot'};
const skins = {leader:null, helper:null};
function loadLook(prefs){
 for(const role of ['leader','helper']){
  const key=role==='leader'?'pwLeader':'pwHelper';
  const label=prefs?.[key+'Name'];
  if(typeof label==='string'&&label.trim())names[role]=Array.from(label.trim()).slice(0,16).join('');
  const png=prefs?.[key+'Image'];
  if(typeof png!=='string'||png.length>600000||!/^data:image\/png;base64,[a-z0-9+/]+=*$/i.test(png))continue;
  const image=new Image();
  image.onload=()=>{
    if(ended||!image.naturalWidth||!image.naturalHeight)return;
    skins[role]=image;
    if(tuck&&role==='leader')drawPeek();
    if(role==='helper')drawMark();
    if(hold){dirty=true;wake()}
  };
  image.src=png
 }
}
function sprite(g,role,x,y,size,t,i=0){
 const image=skins[role];
 if(!image){self.PuffArt[role](g,x,y,size,t,i);return}
 const factor=size/max(image.naturalWidth,image.naturalHeight);
 const w=image.naturalWidth*factor,h=image.naturalHeight*factor;
 g.drawImage(image,x-w/2,y-h/2,w,h)
}
function puff(g,x,y,size,t,i,vx,vy,press=0,spring=0){
 const angle=Math.atan2(vy,vx||.001);
 const stretch=1+min(.31,hypot(vx,vy)/2380);
 const squash=1+clamp(.26*press+.15*spring+.016*sin(t*3.5+i*2.4),-.22,.34);
 g.save();g.translate(x,y);
 g.rotate(angle);g.scale(stretch,1/stretch);g.rotate(-angle);
 g.scale(squash,1/squash);g.rotate(clamp(vx*.00024,-.22,.22)+.04*sin(t*2.6+i));
 sprite(g,'helper',0,0,size,t,i);
 g.restore()
}

function beep(what,seed=0,force=false){
 if(!voice||hold||document.hidden||aud?.state!=='running')return;
 const now=aud.currentTime;
 if(force||now-lastEffect>=(what==='tap'?.062:.105)){sound(what,now,seed);lastEffect=now}
}
const glyphs={
 locked:'M5 10H19V21H5Z M8 10V7A4 4 0 1 1 16 7V10 M12 14V17',
 unlocked:'M5 10H19V21H5Z M8 10V7A4 4 0 1 1 16 7 M12 14V17',
 fold:'M5 6.5 10.5 12 5 17.5M12.5 6.5 18 12 12.5 17.5',peek:'M14.5 6 8.5 12 14.5 18',
 pause:'M8 5V19M16 5V19',play:'M6 4 20 12 6 20Z',
 replay:'M4 5V11H10 M4 11A8 8 0 1 1 5 16',close:'M6 6L18 18M6 18L18 6',
 off:'M3 9H7L12 5V19L7 15H3Z M16 10L21 15M16 15L21 10',
 on:'M3 9H7L12 5V19L7 15H3Z M16 9Q19 12 16 15M19 6Q25 12 19 18'
};
function button(label,go){
 const b=el('button',dock);b.title=label;b.setAttribute('aria-label',label);b.type='button';on(b,'click',go);return b
}
function icon(b,id,label){
 b.title=label;b.setAttribute('aria-label',label);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const path=document.createElementNS(svg.namespaceURI,'path');
 svg.setAttribute('viewBox','0 0 24 24');path.setAttribute('d',glyphs[id]);svg.append(path);b.replaceChildren(svg);
}
const mark=button('收起或展开控制栏',()=>chooseFold(true));mark.id='mark';
const logo=el('canvas',mark);logo.width=logo.height=72;const lg=logo.getContext('2d');
function drawMark(){lg.clearRect(0,0,72,72);lg.lineCap='round';puff(lg,36,36,68,0,0,0,0)}
drawMark();
const info=el('section',dock);el('strong',info,'PuffWorks');const counter=el('small',info);
// The segmented switch reflects the registered script and actual site grant.
// It never infers the global mode from how this particular tab was started.
const modeBox=el('div',dock);modeBox.id='modes';
modeBox.setAttribute('role','group');modeBox.setAttribute('aria-label','开工模式');
const modeNote=el('div',root);modeNote.id='mode-note';modeNote.hidden=true;
modeNote.setAttribute('role','status');
let resident=auto,modeBusy=false,modeRevision=0,noteTimer=0,keepHere=false;
const modeKeys=['待机','常驻'].map((label,index)=>{
 const item=el('button',modeBox,label);
 item.type='button';item.id=index?'mode-auto':'mode-standby';
 item.title=index?'常驻 · 新开或刷新网页自动开工，需要允许网站访问':'待机 · 点击扩展图标时才开工';
 on(item,'click',e=>{if(e.isTrusted)selectMode(!!index)});
 return item;
});
function setMode(active){
 resident=!!active;
 // A tab retained on standby only stays pinned for that cycle.
 if(resident)keepHere=false;
 modeKeys.forEach((item,i)=>item.setAttribute('aria-pressed',String(!!i===resident)));
}
function noteMode(text,warn=false,delay=2700){
 clearTimeout(noteTimer);
 modeNote.dataset.tone=warn?'warn':'';
 modeNote.textContent=text;modeNote.hidden=!text;placeNote();
 if(delay)noteTimer=setTimeout(()=>{modeNote.hidden=true},delay)
}
const previewKey='pw-mode-preview-1';
function requestMode(action){
 if(runtime?.id)return runtime.sendMessage({type:'pw-mode',action});
 // This is the local, installation-free demo. Limit it to its own tab.
 if(!localPreview)throw new Error('Extension invalidated');
 if(action!=='read')sessionStorage.setItem(previewKey,action==='enable'?'on':'off');
 return {ok:true,resident:sessionStorage.getItem(previewKey)==='on'};
}
let localPreview=false;
async function readMode(){
 if(ended||modeBusy)return;
 const turn=++modeRevision;
 try{
  const reply=await requestMode('read');
  if(!ended&&turn===modeRevision&&typeof reply?.resident==='boolean')setMode(reply.resident);
 }catch{ /* A closed page or disabled preview storage has no global setting. */ }
}
async function selectMode(next){
 if(ended||modeBusy)return;
 if(resident===next){
  noteMode(next?'常驻已开启 · 新网页会自动开工':'当前待机 · 点扩展图标召唤');
  return
 }
 modeBusy=true;++modeRevision;
 modeBox.setAttribute('aria-busy','true');
 modeKeys.forEach(item=>item.disabled=true);
 noteMode(next?'请在浏览器中允许网站访问，以便在新网页自动开工':'正在切回待机…',false,0);
 try{
  // Start messaging in the trusted click task, before any await.
  const reply=await requestMode(next?'enable':'disable');
  if(ended)return;
  if(typeof reply?.resident==='boolean')setMode(reply.resident);
  if(reply?.ok&&resident===next){
   if(!resident)keepHere=true;
   noteMode(localPreview?(next?'体验页常驻 · 刷新此页会自动开工':'体验页待机 · 刷新后点按钮开工'):
    next?'已开启常驻 · 新开或刷新网页时自动开工':'已切回待机 · 这一页继续陪你');
  }else if(reply?.error==='denied'){
   noteMode('未获得网站访问权限，仍为待机',true,3600)
  }else if(reply?.error==='busy'){
   noteMode('另一页正在切换模式，请稍后再试',true)
  }else noteMode('切换未完成，请右键扩展图标查看「扩展选项」',true,4300)
 }catch{
  if(!ended)noteMode(localPreview?'体验页无法保存模式':'无法连接扩展，请刷新网页后重试',true,3600)
 }finally{
  modeBusy=false;modeBox.removeAttribute('aria-busy');
  modeKeys.forEach(item=>item.disabled=false)
 }
}
setMode(auto);

function pausePlay(){hold=!hold;previous=performance.now();update();if(!hold){dirty=true;wake()}}
const stop=button('暂停',pausePlay);
const restart=button('重新施工',()=>{hold=false;greeting=true;reset();wake()});icon(restart,'replay','从当前画面重新施工');
const multiplier=button('播放速度',()=>{fast=fast===1?2:fast===2?3:fast===3?.5:1;multiplier.textContent=fast+'×'});
multiplier.textContent=fast+'×';
// The speaker records intent even while the browser is waiting for a gesture.
// Never queue individual key sounds to be replayed when the tab gets unlocked.
const volume=button('关闭音效',()=>{
 setSound(!voice,true);
 if(runtime?.id&&chrome.storage?.local){
  try{chrome.storage.local.set({pwSound:voice}).catch(()=>{})}catch{}
 }
});
function showSound(){
 const label=voice?'关闭音效':'打开音效';
 if(volume.getAttribute('aria-label')!==label||!volume.firstChild)icon(volume,voice?'on':'off',label);
 volume.setAttribute('aria-pressed',String(voice));
 volume.title=voice&&aud?.state!=='running'?'音效已开，浏览器可能需要先点一下网页。点此静音':label
}
function dropSound(){
 const old=aud;aud=null;sound=null;lastEffect=-1;
 if(old){old.onstatechange=null;old.close().catch(()=>{})}
}
function startSound(gesture=false){
 if(!voice||document.hidden||ended)return;
 try{
  if(!aud||aud.state==='closed'){
   aud=new AudioContext();
   aud.onstatechange=showSound;
   sound=self.PuffSound(aud);lastEffect=-1;
  }
  if(aud.state!=='running'&&(gesture||navigator.userActivation?.isActive)){
   const ctx=aud;
   ctx.resume().then(()=>{if(ctx===aud)showSound()},()=>{})
  }
 }catch{dropSound()}
 showSound()
}
function setSound(next,feedback=false){
 voice=next;
 if(!next){dropSound();showSound();return}
 if(document.hidden){showSound();return}
 startSound(feedback);
 if(feedback)beep('pop',1,true)
}
// Another tab can change preferences while this page awaits its greeting.
let startingPrefs=Object.create(null);
function applyPreferenceChanges(changes,area){
 if(area==='local'&&!ended&&startingPrefs){
  for(const [key,change] of Object.entries(changes))startingPrefs[key]=change.newValue;
  return
 }
 if(area==='local'&&!ended){
  if(changes.pwFollowCursor)cursor.set(changes.pwFollowCursor.newValue);
  if(changes.pwFollowerOpacity){
   followerOpacity=readOpacity(changes.pwFollowerOpacity.newValue);
   if(hold){dirty=true;wake()}
  }
  if(changes.pwImpulse){
   impulse=changes.pwImpulse.newValue;
   group?.setImpulse(impulse)
  }
 }
 if(area==='local'&&!ended&&changes[edgeKey]){
  const next=readEdge(changes[edgeKey].newValue);
  if(grip)grip.initial=next;
  else {edge=next;alignHandle()}
 }
 if(area==='local'&&!ended&&changes[foldKey])receiveFold(changes[foldKey].newValue);
 if(area!=='local'||!changes.pwSound||ended)return;
 const next=changes.pwSound.newValue!==false;
 if(next!==voice)setSound(next)
}
function unlock(ev){
 if(voice&&ev.isTrusted&&aud?.state!=='running')startSound(true)
}

const exit=button('返回网页（Esc）',close);exit.className='primary';exit.textContent='收队';
// Fold the entire bar into a narrow handle. The animation has
// its own clock so it remains operable even while construction is paused.
const fold=button('收至屏幕右侧',()=>chooseFold(true));
fold.id='fold';icon(fold,'fold','收至屏幕右侧');
dock.id='crew-controls';
const handle=el('button',root);handle.id='handle';handle.type='button';handle.hidden=true;
handle.setAttribute('aria-controls',dock.id);
handle.setAttribute('aria-expanded','false');
icon(handle,'peek','展开控制栏');
const peek=el('canvas',handle);peek.width=peek.height=96;handle.prepend(peek);
const peekInk=peek.getContext('2d');
function drawPeek(){
 const c=peekInk;
 c.clearRect(0,0,96,96);c.imageSmoothingQuality='high';
 c.save();c.translate(7,6);c.rotate(-.09);
 if(!skins.leader)self.PuffArt.icon(c,48,48,94);
 else sprite(c,'leader',48,48,92,0);
 c.restore();
}

// A click opens the controls. A drag previews an edge, or lifts out a helper.
// Only a deliberate drop on an edge changes the user's saved position.
const dockPhysics=createDockPhysics(),edgeKey='pwDockEdge',foldKey='pwDockFolded';
let edge=null,grip=null,drop=null,dropFrame=0,dragged=false;
const dropDot=el('canvas',root),dropMat=el('div',root);
dropDot.id='drop-dot';dropMat.id='drop-mat';
dropDot.hidden=dropMat.hidden=true;
dropDot.width=dropDot.height=224;
const dropInk=dropDot.getContext('2d');
handle.title='轻点展开 · 沿边拖动换位置 · 拉出来，松手落成底栏';
handle.setAttribute('aria-label','展开控制栏，可拖到左右两侧，或用方向键调整位置');
function readEdge(value){
 if(value&&['left','right'].includes(value.side)&&Number.isFinite(value.y))
  return {side:value.side,y:clamp(value.y)};
 return null
}
function edgeLeft(){return edge?.side==='left'}
function edgeY(){
 const pad=min(33,height/2);
 return clamp(edge?height*edge.y:height-min(54,height*.16)-30,pad,height-pad)
}
function targetX(){return drop?.landed?drop.leadX:edgeLeft()?14:width-14}
function targetY(){return drop?.landed?height-26:edgeY()-6}
function alignHandle(){
 const side=edgeLeft()?'left':'right';
 if(fold.dataset.side!==side){
  handle.dataset.side=fold.dataset.side=side;
  fold.title=edgeLeft()?'收至屏幕左侧':'收至屏幕右侧';
  fold.setAttribute('aria-label',fold.title)
 }
 handle.style.top=(edgeY()-30)+'px'
}
function saveEdge(){
 if(!runtime?.id)return;
 try{chrome.storage.local.set({[edgeKey]:edge}).catch(()=>{})}catch{}
}
function drawDrop(b,now,flatten=0){
 const g=dropInk;
 dropDot.hidden=false;
 dropDot.style.translate=(b.x-56)+'px '+(b.y-56)+'px';
 g.setTransform(2,0,0,2,112,112);g.clearRect(-56,-56,112,112);
 g.lineCap='round';g.lineJoin='round';
 // Keep the bottom of the elastic shape in contact with the floor.
 g.save();g.translate(0,11*flatten);g.scale(1+.69*flatten,1-.5*flatten);
 const clearance=step(height-b.r-b.y,0,54);
 const follow=(1-flatten)*.42*clearance;
 puff(g,0,0,50,now/1000,0,b.vx*follow,b.vy*follow);
 g.restore()
}
function resetDrop(){
 cancelAnimationFrame(dropFrame);dropFrame=0;drop=null;
 dropMat.hidden=dropDot.hidden=true;
 handle.style.opacity=dropDot.style.opacity=dropMat.style.opacity='';
}
function bloom(b,now){
 const t=now-b.landed;
 const flatten=step(t,0,88);
 if(t<142){
  drawDrop(b,now,flatten);
  dropDot.style.opacity=String(1-step(t,70,140))
 }else dropDot.hidden=true;
 if(t<56)return;
 // Spread out from the impact itself, easing the pill onto its final baseline.
 // Keep text and buttons invisible until the pill can hold them legibly.
 const u=unit(t,122,458),rise=1-(1-u)**3;
 const spread=rise+.101*sin(u*PI)*sin(u*PI);
 const w=mix(74,b.w,spread),h=mix(22,b.h,step(t,126,359))*(1+.075*sin(u*PI*2));
 const x=mix(b.x,width/2,rise),y=mix(height-h/2,b.top+b.h/2,rise);
 const reveal=step(t,230,416);
 dropMat.hidden=false;
 dropMat.style.width=w+'px';dropMat.style.height=h+'px';
 dropMat.style.transform='translate3d('+(x-w/2)+'px,'+(y-h/2)+'px,0)';
 dropMat.style.opacity=String(step(t,62,124)*(1-reveal));
 if(t>=216){
  dock.classList.remove('mini');
  dock.style.transform='translate3d(calc(-50% + '+(x-width/2)+'px),'+(y-b.top-b.h/2)+'px,0) scale('+(w/b.w)+','+(h/b.h)+')';
  dock.style.opacity=String(reveal);
  b.leadX=x-w/2+18;
  tuck=1-step(t,232,458);
  flight.layout=true;
  if(hold){dirty=true;wake()}
 }
 if(t>=458)setFold(folded,true)
}
function dropTick(now){
 if(!drop||ended)return;
 const b=drop,dt=clamp((now-b.last)/1000,0,.055);
 b.last=max(now,b.last);
 if(!b.landed){
  const impact=dockPhysics.step(b,dt,width,height,b.r,clamp(height*5,2150,6200));
  if(impact){
   b.landed=now;b.w=dock.offsetWidth;b.h=dock.offsetHeight;b.top=dock.offsetTop;
   b.leadX=b.x
  }else drawDrop(b,now)
 }
 if(b.landed)bloom(b,now);
 if(drop)dropFrame=requestAnimationFrame(dropTick)
}
function liftPoint(x,y,v){
 const r=min(22,width/2,height/2);
 return {x:clamp(x,r,width-r),y:clamp(y,r,height-r),r,...v}
}
function grabSample(g,e){
 const x=e.clientX,y=e.clientY,t=e.timeStamp;
 const last=g.points[g.points.length-1];
 if(last.x===x&&last.y===y)return;
 if(t===last.t)g.points.pop();
 g.points.push({x,y,t});
 while(g.points.length>2&&g.points[1].t<t-120)g.points.shift()
}
function dragTo(e){
 const g=grip;
 if(!g||g.id!==e.pointerId)return;
 for(const s of e.getCoalescedEvents?.()||[])grabSample(g,s);
 grabSample(g,e);
 const x=e.clientX,y=e.clientY;
 if(!dragged&&hypot(x-g.x,y-g.y)<5)return;
 dragged=true;
 const near=min(x,width-x);
 // Hysteresis prevents flickering when a hand trembles at the snap boundary.
 g.loose=near>min(g.loose?38:52,width*.23);
 if(g.loose){
  edge=g.initial;
  handle.style.opacity='0';handle.style.transform='';
  drawDrop(liftPoint(x,y,dockPhysics.velocity(g.points,e.timeStamp)),e.timeStamp)
 }else{
  dropDot.hidden=true;
  edge={side:x<width/2?'left':'right',y:clamp((y-g.dy)/height)};
  alignHandle();
  const pull=step(near,33,52);
  handle.style.opacity=String(1-.45*pull);
  handle.style.transform='translateX('+((edgeLeft()?1:-1)*pull*9)+'px)'
 }
}
function cancelGrip(){
 if(!grip)return;
 const g=grip;grip=null;
 if(handle.hasPointerCapture(g.id))handle.releasePointerCapture(g.id);
 edge=g.initial;resetDrop();alignHandle();handle.style.transform='';syncFold()
}
on(handle,'pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||grip||drop)return;
 if(foldFrame)setFold(true,true);
 dragged=false;
 handle.setPointerCapture(e.pointerId);
 grip={id:e.pointerId,x:e.clientX,y:e.clientY,dy:e.clientY-edgeY(),initial:edge,loose:false,
       points:[{x:e.clientX,y:e.clientY,t:e.timeStamp}]};
 e.stopPropagation()
});
on(handle,'pointermove',dragTo);
on(handle,'pointerup',e=>{
 if(!grip||grip.id!==e.pointerId)return;
 dragTo(e);
 const g=grip;grip=null;
 if(!dragged){syncFold();return}
 e.preventDefault();e.stopPropagation();
 if(!g.loose){handle.style.transform=handle.style.opacity='';saveEdge();syncFold();return}
 rememberFold(false);
 alignHandle();moveDock(0,0);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){setFold(false,true);return}
 handle.inert=true;
 drop=liftPoint(e.clientX,e.clientY,dockPhysics.velocity(g.points,e.timeStamp));
 drop.last=performance.now();
 dropFrame=requestAnimationFrame(dropTick)
});
for(const type of ['lostpointercapture','pointercancel'])on(handle,type,e=>{
 if(grip?.id===e.pointerId)cancelGrip()
});
on(window,'blur',cancelGrip);
on(handle,'click',e=>{
 e.stopPropagation();
 if((dragged&&e.detail)||drop||grip){e.preventDefault();return}
 chooseFold(false)
});
on(handle,'keydown',e=>{
 if(grip||drop||e.altKey||e.ctrlKey||e.metaKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();e.stopPropagation();
 const side=e.key==='ArrowLeft'?'left':e.key==='ArrowRight'?'right':edge?.side||'right';
 const dy=e.key==='ArrowUp'?-24:e.key==='ArrowDown'?24:0;
 edge={side,y:clamp((edgeY()+dy)/height)};
 alignHandle();saveEdge()
});

let tuck=0,foldFrame=0;
// An expanded dock has a page-local anchor. The independent translate leaves
// folding and impact transforms in charge of their own scale and trajectory.
const dockLock=button('解锁底栏',toggleDock);
dockLock.id='dock-lock';
dock.insertBefore(dockLock,fold);
const dockPos={x:0,y:0,free:false,w:0,h:0,top:0};
const calmDock=matchMedia('(prefers-reduced-motion: reduce)');
let dockGrab=null,springFrame=0;
function showDockLock(){
 const free=dockPos.free;
 icon(dockLock,free?'unlocked':'locked',free?'回到底部并锁定 · 方向键微调位置':'解锁底栏 · 长按名称可轻拉');
 dockLock.setAttribute('aria-pressed',String(!free));
 info.title=free?'拖动调整底栏位置':'长按轻拉，松手回弹';
}
showDockLock();
function toggleDock(){
 cancelDockGrab();
 dockPos.free=!dockPos.free;showDockLock();
 if(!dockPos.free)returnDock();
}
on(dockLock,'keydown',e=>{
 if(!dockPos.free||dockGrab||e.altKey||e.ctrlKey||e.metaKey)return;
 const delta={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20],Home:[-dockPos.x,-dockPos.y]}[e.key];
 if(!Array.isArray(delta))return;
 e.preventDefault();e.stopPropagation();moveDock(dockPos.x+delta[0],dockPos.y+delta[1])
});
function measureDock(){
 const p=dockPos;
 p.w=dock.offsetWidth;p.h=dock.offsetHeight;p.top=dock.offsetTop;
 moveDock(p.x,p.y)
}
function placeNote(){
 if(modeNote.hidden)return;
 const p=dockPos,pad=modeNote.offsetWidth/2+8,h=modeNote.offsetHeight;
 const y=p.top+p.y,top=y>h+16?y-h-12:y+p.h+12;
 modeNote.style.left=clamp(width/2+p.x,pad,width-pad)+'px';
 modeNote.style.bottom='auto';modeNote.style.top=clamp(top,6,max(6,height-h-6))+'px'
}
function moveDock(x,y,tilt=0){
 const p=dockPos,room=(width-p.w)/2,clear=abs(tilt)*p.w/2;
 // Leave a berth beside the bar for the leader, or above it on small screens.
 p.x=clamp(x,min(0,(width>730?96:8)-room),max(0,room-8));
 p.y=clamp(y,min(0,(width>730?52:86)+clear-p.top),max(0,height-p.top-p.h-7-clear));
 dock.style.translate=(p.x||p.y)?p.x*(1-tuck)+'px '+p.y*(1-tuck)+'px':'';
 dock.style.setProperty('--tilt',tilt+'rad');
 placeNote();flight.layout=true;
 if(hold&&!ended){dirty=true;wake()}
}
function dockOrigin(stamp=time,bob=0){
 const p=dockPos,move=greeting?step(stamp,1.56,2.85):1;
 const x=(width-p.w)/2+p.x+(width>730?-48:34);
 const y=width>730?height-69+p.y:p.top-47+p.y;
 // The greeting flies directly to the handle if the bar starts folded.
 return [mix(width/2,mix(max(width>730?48:38,x),targetX(),tuck),move),
         mix(height/2+10,mix(y,targetY(),tuck),move)+bob*(1-tuck*move)]
}
function returnDock(vx=0,vy=0,angle=0){
 cancelAnimationFrame(springFrame);springFrame=0;
 const {x,y}=dockPos,t0=performance.now();
 if(calmDock.matches||!(x||y||angle)){moveDock(0,0);return}
 // Closed-form damped spring: the same overshoot at every refresh rate.
 const far=hypot(x,y)>25;
 function spring(now){
  const t=max(0,(now-t0)/1000);
  if(t>=(far?.34:.58)||calmDock.matches){springFrame=0;moveDock(0,0);return}
  const decay=Math.exp(-11*t),s=decay*sin(18*t)/18;
  const k=far?1-step(t,0,.34):decay*cos(18*t)+11*s;
  moveDock(x*k+vx*s,y*k+vy*s,angle*decay*(cos(21*t)+.52*sin(21*t)));
  springFrame=requestAnimationFrame(spring)
 }
 springFrame=requestAnimationFrame(spring)
}
function dragDock(e){
 const g=dockGrab;
 if(!g||g.id!==e.pointerId)return;
 grabSample(g,e);
 if(!g.active)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y,r=hypot(dx,dy);
 if(dockPos.free){moveDock(g.left+dx,g.top+dy);return}
 const pull=24*Math.tanh(r/48)/(r||1);
 g.angle=calmDock.matches?0:(dx+dy*g.arm)*pull*.00052;
 moveDock(dx*pull,dy*pull,g.angle)
}
function cancelDockGrab(){
 const g=dockGrab;
 dockGrab=null;cancelAnimationFrame(springFrame);springFrame=0;
 if(g){
  clearTimeout(g.timer);delete dock.dataset.grabbing;
  if(dock.hasPointerCapture(g.id))dock.releasePointerCapture(g.id)
 }
 if(!ended&&!dockPos.free)moveDock(0,0);
 if(g)syncFold()
}
on(dock,'pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||dockGrab||foldFrame||drop||tuck||e.target.closest('button'))return;
 cancelDockGrab();measureDock();
 e.preventDefault();e.stopPropagation();dock.setPointerCapture(e.pointerId);
 const x=e.clientX,y=e.clientY;
 const g=dockGrab={x,y,id:e.pointerId,arm:clamp((x-width/2)*2/dockPos.w,-1,1),
  left:dockPos.x,top:dockPos.y,points:[{x,y,t:e.timeStamp}]};
 function beginDrag(){
  if(dockGrab!==g)return;
  g.active=true;dock.dataset.grabbing='';
  const last=g.points[g.points.length-1];
  if(last.x!==x||last.y!==y)dragDock({pointerId:g.id,clientX:last.x,clientY:last.y,timeStamp:last.t})
 }
 if(dockPos.free)beginDrag();else g.timer=setTimeout(beginDrag,200)
});
on(dock,'pointermove',dragDock);
on(dock,'click',e=>{if(!e.target.closest('button'))e.stopPropagation()});
on(dock,'pointerup',e=>{
 const g=dockGrab;
 if(!g||e.pointerId!==g.id)return;
 dragDock(e);e.preventDefault();e.stopPropagation();
 clearTimeout(g.timer);dockGrab=null;delete dock.dataset.grabbing;
 if(foldPending){syncFold();return}
 if(!g.active||dockPos.free)return;
 const v=dockPhysics.velocity(g.points,e.timeStamp);
 returnDock(v.vx*.065,v.vy*.065,g.angle)
});
for(const name of ['lostpointercapture','pointercancel'])on(dock,name,e=>{
 if(dockGrab?.id===e.pointerId)cancelDockGrab()
});
on(window,'blur',cancelDockGrab);
function placeFold(fraction){
 tuck=fraction;
 if(dockPos.free)moveDock(dockPos.x,dockPos.y);
 const a=1-.94*tuck;
 dock.style.transform=tuck?'translate3d(calc(-50% + '+(tuck*(targetX()-width*.5))+'px),'+((targetY()-height+43)*tuck)+'px,0) scale('+a+','+(1-.48*tuck)+')':'';
 dock.style.opacity=String(1-step(tuck,.43,.97));
 dock.classList.toggle('mini',tuck>=1);
 handle.style.transform='translateX('+((edgeLeft()?-105:105)*(1-step(tuck,.59,1)))+'%)';
 handle.hidden=tuck<=0;
 flight.layout=true;
 if(hold&&!ended){dirty=true;wake()}
}
// Remember the user's choice, not an intermediate frame of a fold or throw.
// Preview pages use only their own tab. Extension tabs share local storage.
let folded=false,foldPending=false;
function rememberFold(next){
 folded=next;foldPending=false;
 try{
  if(localPreview)sessionStorage.setItem(previewKey+'-folded',next?'1':'0');
  else if(runtime?.id)chrome.storage.local.set({[foldKey]:next}).catch(()=>{})
 }catch{ /* The handle still works if storage is unavailable. */ }
}
function chooseFold(next){
 rememberFold(next);
 setFold(next)
}
function syncFold(){
 if(!foldPending||ended||grip||dockGrab||drop)return;
 setFold(folded,true)
}
function receiveFold(value){
 const next=value===true;
 if(next===folded)return;
 folded=next;foldPending=true;
 // Do not interrupt a local drag or replay the animation in other tabs.
 syncFold()
}
function setFold(collapsed,instant=false){
 foldPending=false;
 cancelDockGrab();cancelGrip();resetDrop();alignHandle();
 cancelAnimationFrame(foldFrame);
 modeNote.hidden=true;
 const origin=tuck,target=collapsed?1:0;
 const restoreFocus=root.activeElement===fold||root.activeElement===mark||root.activeElement===handle;
 dock.inert=collapsed;handle.inert=!collapsed;
 if(collapsed)drawPeek();
 const at=performance.now();
 const duration=instant||matchMedia('(prefers-reduced-motion: reduce)').matches?0:310;
 function animate(now){
  if(ended)return;
  const p=duration?clamp((now-at)/duration):1;
  placeFold(mix(origin,target,p*p*(3-2*p)));
  if(p<1)foldFrame=requestAnimationFrame(animate);
  else{
   foldFrame=0;
   if(restoreFocus&&!instant&&(!document.activeElement||document.activeElement===document.body||document.activeElement===host))
     (collapsed?handle:fold).focus({preventScroll:true})
  }
 }
 animate(at)
}

const bar=el('div',dock);bar.id='bar';const fill=el('i',bar);
function update(){
 const done=time>finish+.58;
 const stamp=hold?'play':'pause';if(stop.dataset.icon!==stamp){icon(stop,stamp,hold?'继续':'暂停');stop.dataset.icon=stamp}
 const msg=hold?'暂停中':time<intro-.21?'集合中':watching&&cards.length?'施工中':done?'搭好啦':'施工中';
 if(counter.textContent!==msg)counter.textContent=msg;
 const fraction=watching&&cards.length?min(...cards.map(c=>unit(time,c.start,c.end))):clamp(time/max(.1,finish));
 fill.style.transform='scaleX('+fraction.toFixed(3)+')';
}
function close(){
 if(ended)return;ended=true;cancelDockGrab();cancelGrip();resetDrop();cancelAnimationFrame(foldFrame);clearTimeout(noteTimer);early?.release();early=null;evs.abort();cancelAnimationFrame(raf);
 clearFeed();changes.disconnect();scrollFilm?.cancel();dropSound();host.remove();delete window[key];
 try{if(runtime?.id)chrome.storage?.onChanged.removeListener(applyPreferenceChanges)}catch{}

}

function cssBG(c){return c&&c!=='transparent'&&!c.endsWith(', 0)')&&c!=='rgba(0, 0, 0, 0)'}
const area=(x,y,r,b)=>({x,y,r,b,w:r-x,h:b-y});
const intersect=(a,b)=>area(max(a.x,b.x),max(a.y,b.y),min(a.r,b.r),min(a.b,b.b));
const rect=r=>area(r.left,r.top,r.right,r.bottom);
// Scene coordinates stay anchored to the layout where they were measured.
// The buffered plan is only for discovery. Moving it never needs a DOM walk.
const anywhere=area(-1e8,-1e8,1e8,1e8);
const inside=(a,b)=>a.x<b.r&&a.r>b.x&&a.y<b.b&&a.b>b.y;
const pad=(a,x,y)=>area(a.x-x,a.y-y,a.r+x,a.b+y);
const shifted=(a,x,y)=>area(a.x+x,a.y+y,a.r+x,a.b+y);
function readPlan(){
 const bound=pad(area(0,0,width,height),width*.52,height*.92);
 const page={x:scrollX,y:scrollY,dx:0,dy:0,view:bound,clip:null};
 scenes=[page];
 const plan=[],tints=[],dup=new Set(),r=document.createRange();
 const backgrounds=[document.body,document.documentElement].map(n=>getComputedStyle(n).backgroundColor);
 ground=backgrounds.find(cssBG)||'#fffeff';
 const rgb=ground.match(/[\d.]+/g)||[];
 night=rgb[0]*.3+rgb[1]*.58+rgb[2]*.12<111;
 const dot=$('canvas');dot.width=dot.height=23;
 const g=dot.getContext('2d');g.fillStyle=night?'rgba(151,197,252,.25)':'rgba(83,119,180,.25)';
 g.fillRect(10,10,1.2,1.2);grid=paper.createPattern(dot,'repeat');
 let visited=0;
 function push(node,k,mode,a,cs,frame,raw=a){
   if(a.w<.6||a.h<.6||a.w*a.h<12||!inside(a,frame.view))return;
   const sig=mode+'|'+Math.round(a.w)+'|'+Math.round(a.h);
   const copy=(mode==='tile'||mode==='photo'||mode==='panel')&&dup.has(sig);
   const key=k+'.'+mode,record=seen.get(node)?.get(key);
   const task={...a,node,key,mode,raw:{...raw},frame,base:a,original:raw,idx:plan.length,copy,record,
    ink:record?.ink||palette[plan.length%palette.length],
    radius:min(a.w*.5,a.h*.5,parseFloat(cs.borderTopLeftRadius)||0),bg:cs.backgroundColor,
    border:parseFloat(cs.borderTopWidth)||0,color:cs.borderTopColor,fit:cs.objectFit,pos:cs.objectPosition,dir:cs.direction};
   if(record)restore(task);
   plan.push(task);dup.add(sig)
 }
 function walk(n,clip,depth,frame){
   if(!n||n===host||++visited>13000||plan.length>=700||depth>85)return;
   if(n.nodeType===3){
     if(!n.length||!n.data.trim())return;
     r.selectNodeContents(n);
     const cs=getComputedStyle(n.parentElement||document.body);let k=0;
     for(const line of r.getClientRects()){
       const a=intersect(clip,area(line.left-1.5,line.top-1,line.right+1.5,line.bottom+1));
       if(a.w>1&&a.h>2&&cs.visibility==='visible')push(n,k,'text',a,cs,frame);
       if(++k>2500||plan.length>=700)break
     }return
   }
   if(n.nodeType!==1||/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT|META|HEAD|SOURCE|BR|WBR|TRACK|OPTION|PARAM|DATALIST)$/.test(n.tagName))return;
   const raw=rect(n.getBoundingClientRect());
   if(n!==document.body&&raw.w>0&&raw.h>0&&!inside(raw,frame.view))return;
   const cs=getComputedStyle(n);
   if(cs.display==='none'||cs.opacity==='0'||cs.contentVisibility==='hidden')return;
   if(cs.position==='fixed'||cs.position==='sticky'){
     if(cs.position==='fixed'){clip=anywhere;frame=page}
     frame={anchor:n,parent:frame,x:raw.x,y:raw.y,dx:0,dy:0,view:frame.view,clip:frame.clip};
     scenes.push(frame)
   }
   const a=intersect(clip,raw);
   const visual=/^(IMG|VIDEO|CANVAS|IFRAME|OBJECT|EMBED|svg|math)$/.test(n.tagName);
   const control=/^(BUTTON|INPUT|TEXTAREA|SELECT|PROGRESS|METER|AUDIO)$/.test(n.tagName)||n.isContentEditable||n.getAttribute('role')==='button';
   const shown=a.w>.5&&a.h>.5&&cs.visibility==='visible'&&inside(a,frame.view),opaque=cssBG(cs.backgroundColor),border=parseFloat(cs.borderTopWidth)+parseFloat(cs.borderBottomWidth)+parseFloat(cs.borderLeftWidth);
   if(shown){
     if(visual||control){push(n,0,visual&&a.w*a.h>6700?'photo':'tile',a,cs,frame,raw);return}
     if((a.h<=3||a.w<=3||n.tagName==='HR')&&(opaque||border||n.tagName==='HR')){push(n,0,'line',a,cs,frame);return}
     if(n!==document.body && (opaque||border||cs.backgroundImage!=='none'||cs.boxShadow!=='none')){
       if((!n.childNodes.length || (n.tagName==='A'&&a.w<420&&a.h<114))&&a.w*a.h<width*height*.76){
          if(n.childNodes.length||cs.backgroundImage==='none'||!cs.backgroundImage.includes('gradient'))push(n,0,a.w*a.h>48000?'photo':'tile',a,cs,frame,raw);
          else if(cs.backgroundImage.startsWith('linear-gradient('))tints.push({...a,paint:cs.backgroundImage});
          return
       }
       if(a.w*a.h<width*height*.92)push(n,0,'panel',a,cs,frame,raw)
     }
   }
   if(visual||control)return;
   const ox=cs.overflowX!=='visible',oy=cs.overflowY!=='visible';
   if((ox&&a.w<=0)||(oy&&a.h<=0))return;
   if((a.w<=0||a.h<=0)&&n.childElementCount===0&&raw.h>0&&raw.w>0)return;
   let next=ox||oy?area(ox?a.x:clip.x,oy?a.y:clip.y,ox?a.r:clip.r,oy?a.b:clip.b):clip;
   if(n!==document.body&&n!==document.scrollingElement&&
      (/auto|scroll|overlay/.test(cs.overflowX+cs.overflowY)||((ox||oy)&&(n.scrollLeft||n.scrollTop)))){
     const view=intersect(frame.view,pad(next,width*.52,height*.92));
     frame={scroller:n,parent:frame,x:n.scrollLeft,y:n.scrollTop,dx:0,dy:0,view,bounds:next,
       clip:frame.clip?intersect(frame.clip,next):next};
     scenes.push(frame);next=anywhere
   }
   for(const child of n.childNodes){if(plan.length>=700||visited>13000)break;walk(child,next,depth+1,frame)}
   if(n.shadowRoot)for(const c of n.shadowRoot.childNodes)walk(c,next,depth+1,frame)
 }
 walk(document.body,anywhere,0,page);
 if(!plan.length){
  for(let k=0;k<8;k++)push(document.body,800+k,'photo',area(width*k/8,0,width*(k+1)/8,height),getComputedStyle(document.body),page)
 }
 for(const a of plan)if(a.mode==='photo'){
   a.tint=tints.find(b=>abs(b.x-a.x)+abs(b.y-a.y)+abs(b.w-a.w)+abs(b.h-a.h)<5);
   if(a.node instanceof HTMLImageElement)a.overlay=plan.some(b=>b.mode==='text'&&b.x>a.x-5&&b.r<a.r+5&&b.y>=a.y-3&&b.b<=a.b+3);
 }
 const layer={panel:0,photo:1,line:2,tile:3,text:4};
 lastScan=performance.now();pending=false;
 return plan.sort((a,b)=>layer[a.mode]-layer[b.mode]||a.idx-b.idx)
}
function restore(a){
 const r=a.record;
 a.start=r.start;a.end=r.end;a.ink=r.ink;a.copy=r.copy;a.wasDone=time>=r.end;
 a.steps=clamp(Math.round(1.72*a.w/max(10,a.h)),2,120);
}
function project(){
 const page=scenes[0];
 page.dx=page.x-scrollX;page.dy=page.y-scrollY;
 const outside=(x,y)=>abs(x)>width*.38||abs(y)>height*.64;
 if(outside(page.dx,page.dy))return false;
 for(let k=1;k<scenes.length;k++){
  const f=scenes[k],p=f.parent;
  if(f.anchor){
    const r=f.anchor.getBoundingClientRect();
    f.dx=r.left-f.x;f.dy=r.top-f.y;f.clip=p.clip
  }else{
    const x=f.x-f.scroller.scrollLeft,y=f.y-f.scroller.scrollTop;
    if(outside(x,y))return false;
    f.dx=p.dx+x;f.dy=p.dy+y;
    f.clip=shifted(f.bounds,p.dx,p.dy);
    if(p.clip)f.clip=intersect(f.clip,p.clip)
  }
 }
 for(const a of tasks){
  const {dx,dy}=a.frame,b=a.base,im=a.original,r=a.raw;
  a.x=b.x+dx;a.y=b.y+dy;a.r=b.r+dx;a.b=b.b+dy;
  r.x=im.x+dx;r.y=im.y+dy;r.r=im.r+dx;r.b=im.b+dy
 }
 return true
}
// A task's clock and worker IDs survive changes to the discovery window.
function assign(first=false,renew=false){
 if(first||renew||!project()){tasks=readPlan();renew=true}
 const screen=area(0,0,width,height),range=pad(screen,0,bleed);
 const approaching=first?screen:pad(screen,0,min(90,height*.1));
 const fresh=[];
 for(const a of tasks){
  const clip=a.frame.clip;
  a.visible=(!clip||inside(a,clip))&&inside(a,range)&&a.node.isConnected;
  a.onScreen=a.visible&&inside(a,screen);
  if(!a.record&&a.visible&&inside(a,approaching))fresh.push(a)
 }
 if(first){
  count=crewSize;
  // With zero visible companions the leader is the sole launch point.
  const origins=max(1,group.bodies.length);
  history=Array.from({length:count},(_,i)=>({parent:i%origins,x:0,y:0,bounce:0,trip:null,job:null}));
  finish=intro+.95;scanId=0
 }
 if(!renew&&!fresh.length)return;
 paths=Array.from({length:count},()=>[]);

 for(const a of tasks)if(a.record&&a.end+.4>time){
   for(const slot of a.record.slots){
    paths[slot.id].push({...slot,job:a});
    // Initial jobs may still be several seconds away. Keep the gaps usable.
   }
 }
 const ordered=fresh.sort((a,b)=>(a.y+a.x*.05)-(b.y+b.x*.05));
 const open=first?(greeting?intro+.46:.26):max(intro+.3,time+.11);
 const span=first?3.6+min(4.6,fresh.length*.036):.15+min(.42,fresh.length*.009);
 let next=(++scanId)%count;
 function slot(job,side){
   let k=-1,prev=Infinity;
   for(let m=0;m<count;m++){
     const j=(m+next)%count;
     let at=time;
     for(const s of paths[j]){
       if(!s.job.onScreen||s.depart>=job.end+.18||s.end+.14<=job.start-.52)continue;
       at=max(at,s.end+.14)
     }
     if(at<prev){k=j;prev=at}
     if(prev<=job.start-.52)break
   }
   next=(k+1)%count;
   const t0=max(job.start,prev+.12),t1=job.end;
   const depart=max(prev,t0-(.38+.044*(k%7)));
   if(t0<job.end-.055){
    const slot={id:k,side,depart,start:t0,end:t1,under:job.y<D*1.77};
    job.record.slots.push(slot);paths[k].push({...slot,job})
   }
 }
 for(let k=0;k<ordered.length;k++){
   const a=ordered[k],fg=a.mode;
   const frac=k/max(1,ordered.length-1);
   const base=open+span*(.42*frac+.53*clamp(a.y/height)+.08*clamp(a.x/width)+.086*(.5+.5*sin(k*92.4)));
   let start=base,dur=1;
   if(fg==='panel'){start=max(open,base-.55);dur=.96}
   if(fg==='photo'){dur=clamp(.95+Math.sqrt(a.w*a.h)*.0029,1.05,2.75);start=max(open,base-.32)}
   if(fg==='tile'){dur=.58+min(.64,a.w*.003);start=base+.34}
   if(fg==='text'){dur=clamp(.48+a.w*.0052,.48,2.5);start=base+.32+(a.h>39?.87:.49)}
   if(fg==='line')dur=.67;
   if(!first){
     start=open+span*(.6*frac+.4*clamp(a.x/width))+(fg==='text'?.24:fg==='tile'?.1:0);
     dur*=.7
   }
   a.record={start,end:start+dur,slots:[],ink:a.ink,copy:a.copy};
   restore(a);
   if(!seen.has(a.node))seen.set(a.node,new Map());
   seen.get(a.node).set(a.key,a.record);
   finish=max(finish,a.end)
 }
 // First service covers, then fit labels and ornaments into unused gaps.
 const jobs=ordered.slice().sort((a,b)=>a.start-b.start);
 const photos=jobs.filter(a=>a.mode==='photo');
 for(const a of photos)slot(a,0);
 for(const a of photos){
   const cap=count===17?1:2;
   for(let k=1;k<cap*(a.w>440?2:1);k++)slot(a,k)
 }
 for(const a of jobs)if(a.mode!=='photo'){
   slot(a,0);
   if(a.mode==='panel'&&a.w>200&&count===34)slot(a,1)
 }
}
// A native scroll timeline carries previously painted pixels between JS frames.
// Keep the track near the viewport. It never enlarges the document's scroll area.
function size(keepOrbit=false){
 if(!keepOrbit)resetOrbit();
 width=host.clientWidth||innerWidth;height=host.clientHeight||innerHeight;measureDock();
 alignHandle();
 scrollFilm?.cancel();scrollFilm=null;
 if((!finished||watching)&&typeof ScrollTimeline==='function'&&document.scrollingElement){
   try{
     const span=10000000;
     const timeline=new ScrollTimeline({source:document.scrollingElement,axis:'y'});
     scrollFilm=belt.animate([{transform:'translateY(0px)'},{transform:'translateY(-'+span+'px)'}],
       {timeline,rangeStart:'0px',rangeEnd:span+'px',duration:'auto',fill:'both'});
     if(!scrollFilm.rangeEnd||typeof scrollFilm.rangeEnd==='string'){scrollFilm.cancel();scrollFilm=null}
   }catch{scrollFilm?.cancel();scrollFilm=null}
 }
 bleed=scrollFilm?min(208,ceil(height*.22)):0;canvasH=height+2*bleed;
 belt.style.height=canvasH+'px';belt.style.top='0px';
 // Match a deep initial scroll while the browser activates its timeline.
 belt.style.transform=scrollFilm?'translateY(-'+max(0,scrollY)+'px)':'none';
 dpr=clamp(Math.sqrt(5100000/max(1,width*canvasH)),.5,min(2,devicePixelRatio));
 D=clamp(min(width/40,height/24.2),22,35);
 for(const ctx of [paper,ink]){
  ctx.canvas.width=ceil(width*dpr);ctx.canvas.height=ceil(canvasH*dpr);ctx.lineCap='round';ctx.lineJoin='round'
 }
}
function align(){
 // Read the transform actually sampled for this frame, including at zoom.
 const y=scrollFilm?parseFloat(belt.style.top)-belt.getBoundingClientRect().top:0;
 const top=scrollFilm?Math.round(y/bleed)*bleed-bleed:0;
 if(belt.style.top!==top+'px')belt.style.top=top+'px';
 offset=y-top;
 for(const ctx of [paper,ink]){
  const sy=ctx.canvas.height/canvasH;
  ctx.setTransform(ctx.canvas.width/width,0,0,sy,0,offset*sy)
 }
}
function reset(){
 clearFeed();dock.hidden=false;intro=greeting?1.95:0;
 reflow=dirty=finished=false;moveAt=-1000;
 curtain.style.opacity='0';
 time=0;seen=new WeakMap();previous=0;lastEffect=-1;pointer.last=-200;
 group=self.createCompanions(Math.random(),followerCount,impulse);
 size();
 // Apply the saved state after measuring the bar, before the first paint.
 if(folded||tuck||foldFrame||drop)setFold(folded,true);
 assign(true);stepBuddies(.01);
 update();
 runtime?.onMessage?.addListener(stopOnStandby);
 prepareFeed();
 changes.disconnect();changes.observe(document.body,{childList:true,subtree:true})
}

function line(g,x,y,x2,y2,color,w=1,dash=[]){
 g.beginPath();g.strokeStyle=color;g.lineWidth=w;g.setLineDash(dash);g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();g.setLineDash([])
}
function box(g,x,y,w,h,r,color,pen,stroke=1){
 if(w<=0||h<=0)return;
 g.beginPath();g.roundRect(x,y,w,h,min(r,max(0,min(w,h)*.5)));
 if(color){g.fillStyle=color;g.fill()}
 if(pen){g.strokeStyle=pen;g.lineWidth=stroke;g.stroke()}
}
function star(g,x,y,r,col){
 if(r<.15)return;
 g.save();g.translate(x,y);g.fillStyle=col;g.beginPath();g.moveTo(0,-r);
 for(let s=0;s<4;s++){g.quadraticCurveTo(r*.095,-r*.095,r,0);g.rotate(PI/2)}
 g.fill();g.restore()
}
// Adjacent painters meet along the middle of a stroke. The clipping path,
// the tuft and the cloud all use the same curved trajectory in CSS pixels.
function strokes(x,y,w,h,p,lanes,rows,seed){
 const path=new Path2D(),tips=[];
 const sw=w/lanes,rh=h/rows,row=min(rows-1,floor(p*rows)),frac=p*rows-row;
 const turn=.15;
 const f=(frac<turn?.5*frac*frac/turn:frac>1-turn?1-turn-.5*(1-frac)*(1-frac)/turn:frac-.5*turn)/(1-turn);
 for(let k=0;k<lanes;k++){
  const backwards=(k+row)%2,base=x+sw*k,limit=base+sw;
  const origin=y+rh*row,span=min(rh*.15,7),phase=.69*seed+k*2.1;
  const wave=q=>span*(sin(PI*1.72*q+phase)*.76+.24*sin(9.2*q+phase));
  const lift=(row>0?-.5*(1-step(frac,0,.15)):0)+(row+1<rows?.5*step(frac,.85,1):0);
  const u=backwards?1-f:f,X=base+sw*u,Y=origin+rh*(.50+lift)+wave(u);
  tips.push({x:X,y:Y,v:backwards?-1:1,hand:k%2?1:-1});
  if(p>=1){path.rect(base-1,y-1,sw+2,h+2);continue}
  if(p<=0)continue;
  // Previous strokes join into one patch. Only its lower fringe and the
  // advancing bristles need tessellation; no per-pixel readback is involved.
  const edge=(a,b,top,lower)=>{
   if(b-a<.01)return;
   path.moveTo(a,y-1);path.lineTo(b,y-1);
   const pieces=clamp(ceil((b-a)/10),2,28);
   for(let j=0;j<=pieces;j++){
    const xx=mix(b,a,j/pieces),r=(xx-base)/sw;
    path.lineTo(xx,top+lower+wave(r)+.78*sin(56*r+seed))
   }
   path.closePath()
  };
  if(row)edge(base-.65,limit+.65,origin,rh*.10);
  if(frac>0){
   const L=backwards?X:base-.7,R=backwards?limit+.7:X;
   const z=origin+rh*1.10;
   edge(L,R,z,0);
   const sign=backwards?-1:1;
   const extra=min(12,rh*.33,sw*f*.55,sw*(1-f));
   // A slightly uneven fan along the front edge leaves fine brush marks.
   for(let j=0;j<10;j++){
    const a=Y-lift*rh+rh*(j/10-.53),b=a+rh*.122;
    const dx=extra*(.44+.46*sin(j*.34)+.33*sin(j*4.31+phase));
    const l=sign>0?X-1:X-dx,r=sign>0?X+dx:X+1;
    path.moveTo(l,a);path.lineTo(r,a+.7);path.lineTo(r-.3,b);
    path.lineTo(l,b-.34);path.closePath()
   }
  }
 }
 return {path,tips}
}
function photoBrush(a,p){
 const q=a.swipe;
 if(q&&q.p===p&&q.left===a.x&&q.top===a.y)return q;
 const lanes=max(1,...a.record.slots.map(s=>s.side+1)),rows=clamp(Math.round(a.h/46),2,lanes===1?4:6);
 const swipe=strokes(a.x,a.y,a.w,a.h,p,lanes,rows,a.idx);
 return a.swipe={...swipe,p,left:a.x,top:a.y}
}
function brush(g,X,Y,cx,cy,tint,scale){
 const d=hypot(cx-X,cy-Y);if(d<2)return;
 g.save();g.translate(X,Y);g.rotate(Math.atan2(cy-Y,cx-X));
 const l=min(d,scale*1.37),r=clamp(scale/31,.60,1.5);
 line(g,6*r,0,l,0,'#654864',5.1*r);
 line(g,6*r,0,l,0,'#edaa4b',3.3*r);
 g.beginPath();g.moveTo(-2*r,0);g.quadraticCurveTo(0,-5.4*r,8*r,-3.3*r);
 g.lineTo(8*r,3.3*r);g.quadraticCurveTo(2*r,4.3*r,-2*r,0);
 g.fillStyle=tint;g.fill();g.strokeStyle='#4c456f';g.lineWidth=.85*r;g.stroke();
 box(g,7*r,-3.7*r,5*r,7.4*r,1.1*r,'#ebf3ff','#586589',.86*r);
 line(g,1*r,-1*r,4*r,-2*r,'#fff9',r);
 g.restore()
}

// Cache positions only. Browser Ranges preserve the site's font metrics,
// line breaks and ligatures. An emoji joined with ZWJ is one keystroke.
const glyphsOf=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
function titleGeometry(c,b){
 const title=c.node.querySelector('.bili-video-card__info--tit,.bili-video-card__title,.video-card__title,h3,h2,h4,[data-title],.title')||
   [...c.node.querySelectorAll(videoLink)].find(a=>!a.querySelector('img,picture,video')&&a.textContent.trim());
 if(!title)return null;
 const scope=intersect(b,rect(title.getBoundingClientRect()));
 if(scope.h<3||scope.w<3)return null;
 const walker=document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
 const range=document.createRange(),lines=[];
 let n,count=0,line;
 while((n=walker.nextNode())&&count<128){
  if(!n.data.trim())continue;
  const chars=glyphsOf?glyphsOf.segment(n.data):Array.from(n.data);
  let end=0;
  for(const ch of chars){
   const start=end;
   end+=typeof ch==='string'?ch.length:ch.segment.length;
   if(end>600||count>=128)break;
   range.setStart(n,start);range.setEnd(n,end);
   const r=range.getBoundingClientRect();
   if(!r.width||r.height<3||r.bottom<=scope.y||r.top>=scope.b||r.left>=scope.r||r.right<=scope.x)continue;
   const mid=(r.top+r.bottom)*.5-b.y;
   if(!line||abs(mid-line.mid)>max(4,r.height*.44)){
    line={mid,top:r.top-b.y-1,bottom:r.bottom-b.y+1,left:max(scope.x,r.left)-b.x,ends:[]};
    lines.push(line)
   }
   line.top=min(line.top,r.top-b.y-1);line.bottom=max(line.bottom,r.bottom-b.y+1);
   const x=min(scope.r,r.right)-b.x;
   if(x>(line.ends.at(-1)??line.left)+.2){line.ends.push(x);count++}
  }
 }
 if(!count)return null;
 for(let k=1;k<lines.length;k++){
   const prior=lines[k-1],cur=lines[k],y=(prior.mid+cur.mid)*.5;
   prior.bottom=min(y,prior.bottom);cur.top=max(y,cur.top)
 }
 return {lines,w:b.w,h:b.h}
}
function prepareTyping(c,b,im){
 const from=max(b.h*c.lo,im.b-b.y),to=b.h*c.hi;
 if(to-from<=2)return;
 if(!c.textMap||abs(c.textMap.w-b.w)>.5||abs(c.textMap.h-b.h)>.5||c.textMap.rev!==c.record.rev){
   c.textMap=titleGeometry(c,b)||{w:b.w,h:b.h,lines:[]};
   c.textMap.rev=c.record.rev
 }
 const lines=c.textMap.lines.filter(l=>l.ends.length&&l.bottom>from+1&&l.top<to-1);
 let total=0;
 for(const l of lines)total+=l.ends.length;
 if(!total)return;
 // Extend only for newly exposed lines. Keep earlier characters in place.
 if(!c.type){
  const paintsCover=c.lo*b.h<im.b-b.y-2;
  const at=max(c.start+(paintsCover?.53:.30),time);
  c.type={at,lines,total,last:0,pace:clamp(.88/total,.046,.105)};
 }else{
  c.type.lines=lines;c.type.total=total;
  if(total>38)c.type.pace=min(c.type.pace,2.45/total)
 }
 const t=c.type;t.pace=min(t.pace,2.45/total);
 t.until=t.at+t.pace*total;
 c.end=max(c.end,t.until+.23)
}
function letters(c,b,ty,foot,progress){
 const t=c.type;
 if(!t||!t.lines.length){
  const n=clamp(Math.round(b.w/15),6,32),k=floor(n*progress);
  const x=b.x+b.w*k/n;
  paper.fillStyle=c.paint;paper.fillRect(x,ty,b.r-x,foot-ty);
  return {x,y:ty+(foot-ty)*.4,top:ty,bottom:foot,p:k/n,typing:k<n}
 }
 const k=clamp(floor((time-t.at)/t.pace)+1,0,t.total);
 if(k!==t.last){
  if(k>t.last)beep('tap',c.seed*137+k);
  t.last=k
 }
 const {lines}=t;
 const after=step(time,t.until-.025,t.until+.13);
 paper.fillStyle=c.paint;
 if(after<1){
   paper.globalAlpha=1-after;paper.fillRect(b.x,ty,b.w,foot-ty);paper.globalAlpha=1;
 }
 let done=0,head=null;
 for(const l of lines){
   const n=l.ends.length,m=clamp(k-done,0,n);
   const top=max(ty,b.y+l.top),bot=min(foot,b.y+l.bottom);
   const x=b.x+(m?l.ends[m-1]:l.left);
   if(m&&bot>top)paper.clearRect(b.x,top,m===n?b.w:x-b.x,bot-top);
   if(!head&&(m<n||l===lines.at(-1)))
     head={x,y:(top+bot)*.5,top,bottom:bot,p:k/t.total,typing:time>=t.at-.09&&time<t.until+.06};
   done+=n
 }
 return head
}

function tip(a,p,side){
 const {x,y,w,h,r,b}=a,kind=a.mode;
 if(kind==='text')return [a.dir==='rtl'?r-w*p:x+w*p,y+h*.43];
 if(kind==='line')return [x+w*p,y+h*p];
 if(kind==='photo'){
  const mark=photoBrush(a,p).tips[side];return [mark.x,mark.y]
 }
 if(kind==='tile'&&a.copy)return [x+w*.64-(1-p)*min(118,w*.8),y+h*(.35-.45*(1-p))];
 return [side?r-w*p:x+w*p,y+h*p]
}
function badge(g,x,y,s,color){
 g.save();g.font='600 11px "Segoe UI",sans-serif';const w=g.measureText(s).width+11;
 x=clamp(x,3,width-w-3);y=clamp(y,4,height-20);
 box(g,x,y,w,18,4,color);g.fillStyle='#fff';g.textBaseline='middle';g.fillText(s,x+5.5,y+9.2);g.restore()
}
function progress(a,t){
 let p=unit(t,a.start,a.end);
 return a.mode==='photo'?p:a.mode==='text'?floor(p*a.steps)/a.steps:ease(p)
}
function originalImage(a){
 const img=a.node,{x,y,w,h}=a.raw;if(!img.naturalWidth||!img.naturalHeight||!img.complete)return false;
 let dw=w,dh=h;
 if(a.fit==='contain'||a.fit==='cover'){
  const f=(a.fit==='cover'?max:min)(w/img.naturalWidth,h/img.naturalHeight);
  dw=img.naturalWidth*f;dh=img.naturalHeight*f
 }
 const [u,v]=a.pos.split(' ').map(n=>parseFloat(n)/100);
 try{paper.drawImage(img,x+(w-dw)*(u||0),y+(h-dh)*(v||0),dw,dh);
 if(a.tint){
   const s=a.tint.paint,stops=Array.from(s.matchAll(/(rgba?\([^)]+\)|transparent)(?:\s+([\d.]+)%)?/g));
   if(stops.length>1){
    const side=/^linear-gradient\((90deg|to right)/.test(s);
    const brush=paper.createLinearGradient(x,y,x+(side?w:0),y+(side?0:h));
    stops.forEach((m,i)=>{
       let rgba=m[1];
       if(i>0&&(rgba==='transparent'||rgba.endsWith(', 0)')))rgba=stops[i-1][1].replace(/, [0-9.]+\)$/,', 0)');
       brush.addColorStop(clamp(m[2]?Number(m[2])/100:i/(stops.length-1)),rgba)
     });
    paper.fillStyle=brush;paper.fillRect(x,y,w,h)
   }
 }
 return true}catch{return false}
}
function cut(a,p){
 let {x,y,w,h,radius:rad,mode}=a;
 if(mode==='panel'){
  box(paper,x,y,w*p,h*p,rad,cssBG(a.bg)?a.bg:null,a.border?a.color:null,min(3,a.border));return
 }
 if(mode==='text'){
   const dx=a.dir==='rtl'?a.r-p*w:x;
   paper.clearRect(dx,y,w*p,h);return
 }
 if(mode==='line'){paper.clearRect(x-1,y-1,w*p+2,h*p+2);return}
 if(mode==='photo'){
   paper.save();paper.beginPath();paper.roundRect(x,y,w,h,rad);paper.clip();
   if(p<1)paper.clip(photoBrush(a,p).path);
   if(!(a.overlay&&originalImage(a)))paper.clearRect(x,y,w,h);
   paper.restore();return
 }
 paper.save();paper.beginPath();paper.roundRect(x-.4,y-.4,w+.8,h+.8,rad);paper.clip();
 if(a.copy&&p<.75){
   box(paper,x,y,w,h,rad,night?'#344360':'#dfebf9')
 }else paper.clearRect(x,y,w*(a.copy?(p-.75)*4:p)+.5,h+1);
 paper.restore()
}
function draft(a,p){
 const {x,y,w,h,r,b,mode,ink:color}=a,pen=ink;
 const [X,Y]=tip(a,p,0);let alpha=step(time,a.start-.24,a.start)*(1-step(time,a.end,a.end+.29));
 if(alpha<.01)return;pen.save();pen.globalAlpha=alpha;
 if(mode==='text'){
  line(pen,x,b+1,r,b+1,color+'a8',1,[2,4]);
  line(pen,X,y,X,b,color,1.7);
  if(a.h>32)line(pen,0,b+2,min(width,r+65),b+2,'#e48686a3',.95,[7,4]);
  if(a.beat!==p&&time>=a.start){a.beat=p;beep('tap',a.idx+a.steps*p)}
 }else if(mode==='line'){
  line(pen,x,y,X,Y,color,1.6);box(pen,X-2,Y-2,4,4,.5,'white',color)
 }else{
   const frame=mode==='panel'||mode==='photo',repeat=mode==='tile'&&a.copy;
   const xx=repeat?X-w*.64:x,yy=repeat?Y-h*.35:y,ww=frame?w:repeat?w:w*p,hh=frame?h:repeat?h:h*p;
   if(frame){
    pen.setLineDash([4,4]);box(pen,x,y,w,h,a.radius,null,color+'b3',1.1);pen.setLineDash([]);
    if((w>270||h>220)&&a.idx%2===0){
      line(pen,x,0,x,height,'#da708b99',1);line(pen,0,y,width,y,'#da708b90',1)
    }
   }
   if(mode!=='photo')box(pen,xx,yy,ww,hh,a.radius,repeat?color+'17':null,color,1.25);
   for(const u of [xx,xx+ww])for(const v of [yy,yy+hh])box(pen,u-2.55,v-2.55,5.1,5.1,.6,'#fff',color,1.2);
   if(frame&&w>165&&h>48&&b<height-32)badge(pen,x+w*.5-27,b+5,Math.round(w)+' × '+Math.round(h),color);
   if(repeat&&w>35)badge(pen,xx+ww+3,yy+hh/2,'+',color);
 }
 star(pen,X,Y,5,'#fcbd50');
 pen.restore()
}
function clipped(ctx,a){
 const c=a.frame.clip;
 if(!c||(a.x>=c.x&&a.y>=c.y&&a.r<=c.r&&a.b<=c.b))return false;
 ctx.save();ctx.beginPath();ctx.rect(c.x,c.y,c.w,c.h);ctx.clip();return true
}
function paint(){
 const fade=(auto?1:step(time,0,greeting?.34:.14))*(1-step(time,finish,finish+.62));
 curtain.style.opacity=fade;
 paper.clearRect(0,-offset,width,canvasH);
 if(!fade)return;
 // White undercoat prevents a translucent page background from leaking through.
 if(auto){paper.fillStyle='#fff';paper.fillRect(0,-offset,width,canvasH)}
 if(!auto||night){paper.fillStyle=ground;paper.fillRect(0,-offset,width,canvasH)}
 paper.fillStyle=grid;
 const dx=scrollX%23,dy=scrollY%23;
 paper.save();paper.translate(-dx,-dy);
 paper.fillRect(dx,dy-offset,width,canvasH);paper.restore();
 for(const a of tasks){
   if(!a.visible||!a.record||a.start>time)continue;
   const f=progress(a,time);
   if(f>0){const clip=clipped(paper,a);cut(a,f);if(clip)paper.restore()}
 }
 for(const a of tasks){
   if(!a.visible||!a.record||a.wasDone||a.start>time+.25||a.end<time-.45)continue;
   const clip=clipped(ink,a);
   draft(a,progress(a,time));
   if(time>=a.end){
    if(!a.ping&&a.onScreen){if(a.mode==='tile'&&/^(BUTTON|INPUT|SELECT)$/.test(a.node.tagName))beep('pop',a.idx);a.ping=true}
    const q=unit(time,a.end,a.end+.45);
    for(let k=0;k<6;k++){
     const [x,y]=tip(a,1,0),r=6+q*32;
     star(ink,x+r*cos(k*2.4),y+r*sin(k*2.4)+12*q*q,(1-q)*5.6,k%2?'#efae50':'#779cdd')
    }
   }
   if(clip)ink.restore()
 }
}

// Once the crew has reached the pointer, redraw only its own small surface.
// The fixed leader and the page-bound paint layer do not ride on this canvas.
const ring=el('canvas',root),chief=el('canvas',root);
root.insertBefore(ring,dock);root.insertBefore(chief,dock);
const flying=ring.getContext('2d'),leading=chief.getContext('2d');
const flight={x:0,y:0,live:false,layout:true,lastX:NaN,lastY:NaN};
ring.hidden=chief.hidden=true;
function resetOrbit(){
 ring.hidden=chief.hidden=true;
 flight.live=false;flight.layout=true;flight.lastX=flight.lastY=NaN;
 if(ring.width>1)ring.width=chief.width=1;
 belt.style.visibility='visible'
}

function flightCanvas(g,w,h){
 const r=min(2,max(1,devicePixelRatio)),c=g.canvas;
 c.width=ceil(w*r);c.height=ceil(h*r);
 c.style.width=w+'px';c.style.height=h+'px';c.hidden=false;
 g.lineCap='round';g.lineJoin='round'
}
// Helpers stay on a small viewport canvas. Detached copies use the page canvas.
function pointerTarget(){
 if(pointer.last>=0)return [pointer.x,pointer.y];
 return [min(width*.5+310,width-2.1*D),max(D,height-3.8*D)]
}
function stepBuddies(dt){
 if(!group.bodies.length)return;
 const [x,y]=pointerTarget();
 group.advance(dt,x,y,width,height,D)
}
function enterOrbit(){
 flight.w=flight.h=ceil(10*D);
 if(group.bodies.length)flightCanvas(flying,flight.w,flight.h);
 flightCanvas(leading,146,164);
 flight.live=flight.layout=true;flight.clock=null;
 flight.lastX=flight.lastY=NaN;
}
// The idle canvas contains only followers. During construction they share
// a surface with painters, so composite each complete sprite in a small tile.
let followerTile;
function drawParents(g,t){
 const alpha=followerOpacity/100*cursor.alpha;
 const tile=g!==flying&&alpha<1;
 if(g===flying&&flight.alpha!==alpha){
  ring.style.opacity=String(alpha);flight.alpha=alpha
 }
 if(!group.bodies.length||!alpha)return;
 const radius=ceil(D*1.9*dpr),half=radius/dpr;
 if(tile){
  if(!followerTile)followerTile=$('canvas').getContext('2d');
  if(followerTile.canvas.width!==2*radius){
   followerTile.canvas.width=followerTile.canvas.height=2*radius;
   followerTile.setTransform(dpr,0,0,dpr,radius,radius);
   followerTile.lineCap='round';followerTile.lineJoin='round'
  }
  g.save();g.globalAlpha*=alpha
 }
 const pen=tile?followerTile:g;
 for(const b of group.bodies){
  const i=b.id,scale=greeting?step(time,.1+i*.085,.48+i*.085):1;
  if(scale<=0)continue;
  const [x,y]=home({parent:i}),size=scale*D*(1.09+.055*cos(i*3.7)+.085*b.glow);
  const k=1+b.strain,u=tile?0:x,v=tile?0:y;
  if(tile)pen.clearRect(-half,-half,2*half,2*half);
  pen.save();pen.translate(u,v);pen.rotate(b.angle);pen.scale(k,1/k);pen.rotate(-b.angle);
  puff(pen,0,0,size,t,i,clamp(b.vx,-615,615),clamp(b.vy,-615,615),0,0,
    b.glow>.52?.7:0,(pointer.x-x)/380,(pointer.y-y)/340);
  pen.restore();
  if(b.glow>0)star(pen,u+size*.49,v-size*(.76-.22*b.glow),4.1*sin(PI*b.glow),'#f8bc49');
  if(tile)g.drawImage(pen.canvas,x-half,y-half,2*half,2*half)
 }
 if(tile)g.restore()
}

function orbitFrame(d){
 if(!flight.live)enterOrbit();
 const f=flight;
 // Keep idle motion at normal speed even during automatic 2x playback.
 f.clock=f.clock==null?time:f.clock+d;
 if(f.layout){
  const [cx,cy]=dockOrigin(f.clock);
  f.layout=false;f.cx=floor(cx-73);f.cy=floor(cy-82);
  chief.style.transform='translate3d('+f.cx+'px,'+f.cy+'px,0)';
 }
 if(group.bodies.length){
  [f.x,f.y]=pointerTarget();
  const x=Math.round(f.x-f.w/2),y=Math.round(f.y-f.h/2);
  if(f.lastX!==x||f.lastY!==y){
   ring.style.transform='translate3d('+x+'px,'+y+'px,0)';f.lastX=x;f.lastY=y
  }
  const sx=ring.width/f.w,sy=ring.height/f.h;
  flying.setTransform(sx,0,0,sy,-x*sx,-y*sy);flying.clearRect(x,y,f.w,f.h);
  moveTeam(d,f.clock,flying);
 }
 // The leader bobs and blinks at the side of the controls.
 const lx=chief.width/146,ly=chief.height/164;
 leading.setTransform(lx,0,0,ly,-f.cx*lx,-f.cy*ly);leading.clearRect(f.cx,f.cy,146,164);
 drawLeader(leading,f.clock);
 if(cards.length||f.status!==hold||f.busy){
  f.status=hold;f.busy=!!cards.length;update()
 }
}
function quietOrbit(d){
 if(belt.style.visibility!=='hidden')belt.style.visibility='hidden';
 if(curtain.width>1&&time-lastPaint>1.5)releaseStage();
 orbitFrame(d)
}

const stageInk=ink;
function drawLeader(ink=stageInk,stamp=time){
 if(tuck>=1&&(!greeting||stamp>=2.85))return;
 const time=stamp;
 const move=greeting?step(time,1.56,2.85):1,end=step(time,finish,finish+.56);
 const big=clamp(min(width*.245,height*.218),90,171);
 const s=width>730?81:60;
 const [x,y]=dockOrigin(time,3.5*sin(4*time));
 const h=mix(big,mix(s,22,tuck),move),w=h*.832;
 ink.save();ink.shadowColor='#40376638';ink.shadowBlur=3;ink.shadowOffsetY=2;
 sprite(ink,'leader',x,y,h,time);ink.restore();
 for(let k=0;k<6;k++)star(ink,x+w*.57*cos(k*1.047+time*.25),y+.44*h*sin(k*1.047+time*.25),(.036+.016*sin(4*time+k))*h,k%2?'#ffbc47':'#b18fe1');
 if(tuck>.06&&(!greeting||time>=1.82))return;
 if(greeting&&time<1.82){
  const text=names.helper+'，开工啦！';ink.save();ink.globalAlpha=1-step(time,1.52,1.82);ink.font='bold '+clamp(big*.112,15,19)+'px "Microsoft YaHei UI",sans-serif';
  const tw=min(max(65,width-24),ink.measureText(text).width+32),by=y-h*.5-51;
  box(ink,x-tw*.5,by,tw,36,18,'#fffdfb','#a18bd0',1.5);
  ink.fillStyle='#584573';ink.textBaseline='middle';ink.textAlign='center';ink.fillText(text,x,by+18,tw-24);ink.restore()
 }else if(move>.72&&width>=750&&!dock.classList.contains('mini')){
  ink.save();ink.globalAlpha=step(move,.72,1);
  ink.font='bold 12px Segoe UI, sans-serif';
  const tag=clamp(ink.measureText(names.leader).width+18,46,94);
  box(ink,x-tag*.5,y+h/2-3,tag,18,9,'#545399','white',1);
  ink.fillStyle='#fff';ink.textAlign='center';ink.textBaseline='middle';ink.fillText(names.leader,x,y+h/2+6,tag-12);ink.restore()

 }
}
// A task borrows a slot in the animation pool. Between tasks it has no
// visible copy. Each new copy leaves a moving companion or the leader.
function moveTeam(dt,stamp,ink=stageInk){
 if(!watching)for(let i=0;i<count;i++){
  const bob=history[i],path=paths[i];
  const task=path.find(a=>a.job.onScreen&&a.end>=time&&a.depart<=time)||
             path.find(a=>a.job.onScreen&&a.end+.39>=time&&a.depart<=time);
  if(!task){
   if(bob.job){group.absorb(bob.parent,bob.sourceX,bob.sourceY);bob.job=null}
   continue
  }
  const work=task.job,p=progress(work,time),[tx,ty]=tip(work,p,task.side);
  const side=tx>width*.86?-1:1;
  const offx=work.mode==='photo'?(task.side%2?1:-1)*D*.55:work.mode==='text'?D*.39*side:task.side%2?D*.32:-D*.32;
  const offy=task.under?D*.76:-D*.65;
  const from=home(bob);
  // One continuous trip can visit several jobs. Only a new split tugs.
  bob.sourceX=tx+offx-from[0];bob.sourceY=ty+offy-from[1];
  if(bob.job!==task){
    if(!bob.job)group.launch(bob.parent,bob.sourceX,bob.sourceY);
    bob.startX=bob.job?bob.x:from[0];bob.startY=bob.job?bob.y:from[1];
    bob.scale=bob.job ? .96 : .15;
    bob.job=task;bob.x=bob.startX;bob.y=bob.startY
  }
  const out=step(time,task.depart,task.start),back=step(time,task.end+.036,task.end+.39);
  const x=mix(mix(bob.startX,tx+offx,out),from[0],back);
  const y=mix(mix(bob.startY,ty+offy,out),from[1],back)-D*1.65*(out*(1-out)+back*(1-back));
  const vx=clamp((x-bob.x)/max(.001,dt),-650,650),vy=clamp((y-bob.y)/max(.001,dt),-650,650);
  bob.x=x;bob.y=y;
  const scale=mix(bob.scale,1,min(1,out*3.5))*(1-step(back,.6,1));
  let press=step(time,task.start-.08,task.start)*(1-step(time,task.start,task.start+.19))*.82;
  if(work.mode==='text'&&p>0&&p<1)press+=.49*max(0,cos(time*29));
  if(time>task.start-.05&&time<task.end+.04){
   if(work.mode==='photo')brush(ink,tx,ty,tx+offx,ty+offy,work.ink,D);
   else line(ink,tx,ty,tx+offx*.62,ty+offy*.69,work.ink,1.35);
   star(ink,tx,ty,4.2,'#fab744')
  }
  if(scale>.01)puff(ink,x,y,D*scale,stamp,i,vx,vy,press,0,back>0?.7:0,-offx/D,-offy/D)
 }
 drawParents(ink,stamp)
}
function home(b){
 const p=group.bodies[b.parent];
 if(!p)return dockOrigin();
 if(!greeting||time>=2.45)return [p.x,p.y];
 const a=step(time,1.39,2.45),n=group.bodies.length;
 const wing=min(width*.30,max(98,height*.154));
 const angle=n===1?0:PI*(p.id/(n-1)-.5);
 return [mix(width*.5+sin(angle)*wing,p.x,a),mix(height*.5+wing*(.28+.72*cos(angle)),p.y,a)]
}

// The observer identifies nearby cards. Scroll events also sample the exposed
// portion of a card already in view, even if no observer threshold was crossed.
let watching=false,cards=[],viewCards=null,feedUpdates=null,cardIndex=0;
let observed=new WeakSet(),recordsByNode=new WeakMap();
const knownVideos=new Map(),visibleCards=new Set();
const videoCard='.bili-video-card,.video-card,.video-card-common,.video-page-card-small,[data-video-card]';
const videoLink='a[href*="/video/"]';
const feedTargets=videoCard+','+videoLink;
const isBili=/(^|\.)bilibili\.com$/i.test(location.hostname);
const runtime=typeof chrome!=='undefined'&&chrome.runtime;
function stopOnStandby(msg){
 if(ended)return;
 if(msg?.type==='pw-resident-on'){++modeRevision;setMode(true)}
 if(msg?.type==='pw-resident-off'){
  ++modeRevision;setMode(false);
  if(msg.keep)keepHere=true;
  if(auto&&!keepHere)close()
 }
}
function clearFeed(){
 feedUpdates?.disconnect();viewCards?.disconnect();
 feedUpdates=viewCards=null;
 observed=new WeakSet();recordsByNode=new WeakMap();knownVideos.clear();visibleCards.clear();
 cards=[];watching=false;
 try{runtime?.onMessage?.removeListener(stopOnStandby)}catch{}
}
function cardContainer(n){
 if(!n?.closest)return null;
 const primary=n.closest(videoCard);
 if(primary)return primary;
 const link=n.closest(videoLink);
 if(!link)return null;
 return link.closest('article,li,.feed-card,.bili-feed-card')||
   (link.querySelector('picture,img,video')?link:null)
}
function videoKey(n){
 const link=n.matches(videoLink)?n:n.querySelector(videoLink);
 const part=link?.getAttribute('href')?.match(/\/video\/([a-zA-Z0-9_-]+)/)?.[1];
 const code=part||n.getAttribute('data-bvid')||n.getAttribute('data-aid')||n.getAttribute('data-video-id');
 if(!code&&isBili&&!n.querySelector('img[src]')&&!n.querySelector('h3 a[href]'))return null;
 return code?.slice(0,96)||n
}
function registerCard(n,refresh=false){
 if(!n?.isConnected||n===host)return;
 if(observed.has(n)){
   if(!refresh)return;
   const old=recordsByNode.get(n);
   if(old&&old.code===videoKey(n))return;
   recordsByNode.delete(n);
   if(watching&&visibleCards.has(n)){dirty=true;wake()}
 }else {observed.add(n);viewCards.observe(n)}
}
function findCards(scope){
 if(scope.nodeType===1&&scope.matches(feedTargets))registerCard(cardContainer(scope),true);
 for(const n of scope.querySelectorAll(feedTargets))registerCard(cardContainer(n),n.matches(videoLink))
}
function cardRecord(node){
 const old=recordsByNode.get(node);
 if(old)return old;
 const code=videoKey(node);
 if(!code)return null;
 const done=knownVideos.get(code)||[];
 if(typeof code==='string'){
  knownVideos.set(code,done);
  if(knownVideos.size>4096)knownVideos.delete(knownVideos.keys().next().value)
 }
 let clip=null,bg=null;
 for(let a=node;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){
  const cs=getComputedStyle(a);
  if(!bg&&cssBG(cs.backgroundColor))bg=cs.backgroundColor;
  if(a!==node&&/auto|scroll/.test(cs.overflowY)){clip=a;break}
 }
 const record={node,code,done,clip,paint:bg||ground};
 recordsByNode.set(node,record);
 return record
}
// Intervals are fractions of the actual card, not document positions. A
// resize, a recycled DOM node and an upward scroll can all change its origin.
function commit(done,a,b){
 if(b<=a)return;
 let i=0;
 while(i<done.length&&done[i][1]<a-.001)i++;
 while(i<done.length&&done[i][0]<=b+.001){
  a=min(a,done[i][0]);b=max(b,done[i][1]);done.splice(i,1)
 }
 done.splice(i,0,[a,b])
}
function uncovered(done,lo,hi){
 for(const [a,b] of done){
  if(b<=lo)continue;
  if(a>lo+.001)return [lo,min(a,hi)];
  lo=max(lo,b);
  if(lo>=hi)return null
 }
 return hi>lo?[lo,hi]:null
}
function cardWindow(r,viewport,clips){
 if(!r.clip?.isConnected)return viewport;
 if(!clips.has(r.clip))clips.set(r.clip,intersect(viewport,rect(r.clip.getBoundingClientRect())));
 return clips.get(r.clip)
}
function scanCards(opening=false){
 if(!viewCards||document.hidden)return;
 const viewport=area(0,0,width,height),clips=new Map();
 for(const n of visibleCards){
  if(!n.isConnected){visibleCards.delete(n);continue}
  const r=cardRecord(n);
  if(!r||r.done.length===1&&r.done[0][0]===0&&r.done[0][1]===1)continue;
  const b=rect(n.getBoundingClientRect()),v=cardWindow(r,viewport,clips);
  if(b.w<85||b.h<46||b.w>min(1000,width+2)||b.h>min(840,height*1.4)||!inside(v,b))continue;
  const lo=clamp((v.y-b.y)/b.h),hi=clamp((v.b-b.y)/b.h);
  if(opening){commit(r.done,lo,hi);continue}
  const gap=uncovered(r.done,lo,hi);
  if(!gap)continue;
  const [a,z]=gap,job=cards.find(c=>c.record===r);
  if(job){
    // Keep the same workers and clock while the wheel is moving. A strip
    // exposed after the final flourish will be picked up on the next pass.
    if(a<=job.hi+.002&&z>=job.lo-.002&&time<job.start+(job.end-job.start)*.84){
      job.lo=min(job.lo,a);job.hi=max(job.hi,z)
    }
  }else if((z-a)*b.h>=6)dispatchCard(r,b,a,z)
 }
}
function checkCards(entries){
 if(ended)return;
 for(const e of entries){
  const n=e.target;
  if(!n.isConnected||!e.isIntersecting){visibleCards.delete(n);continue}
  visibleCards.add(n);
 }
 if(watching){dirty=true;wake()}
 else if(!finished)scanCards(true)
}
function prepareFeed(){
 if(viewCards)return true;
 if(typeof IntersectionObserver!=='function'||(!isBili&&!document.querySelector(feedTargets)))return false;
 viewCards=new IntersectionObserver(checkCards,{threshold:[0,.04,.22,.8,1]});
 findCards(document);
 feedUpdates=new MutationObserver(records=>{
  if(ended)return;
  for(const m of records){
   const owner=m.target.nodeType===1?cardContainer(m.target):null;
   const old=owner&&recordsByNode.get(owner);
   if(old)old.rev=(old.rev||0)+1;
   if(m.type==='attributes'){
    if(m.target.matches(videoLink+','+videoCard))registerCard(cardContainer(m.target),true);
    continue
   }
   for(const n of m.addedNodes)if(n.nodeType===1&&n.isConnected){
    findCards(n);
    if(n.matches('img,video,picture'))registerCard(cardContainer(n),true)
   }
   for(const n of m.removedNodes)if(n.nodeType===1&&!n.isConnected){
    const drop=el=>{if(observed.has(el)){viewCards.unobserve(el);visibleCards.delete(el);observed.delete(el);recordsByNode.delete(el)}};
    drop(n);
    if(n.childElementCount)for(const el of n.querySelectorAll(videoCard+',article,li,.feed-card,.bili-feed-card,'+videoLink))drop(el)
   }
  }
 });
 feedUpdates.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href','data-bvid','data-aid','data-video-id']});
 return true
}
let lastPaint=0;
function releaseStage(){
 scrollFilm?.cancel();scrollFilm=null;
 belt.style.transform='none';belt.style.top='0px';
 curtain.width=curtain.height=space.width=space.height=1
}
function finishPage(){
 if(finished||ended)return;
 if(!viewCards)prepareFeed();
 scanCards(true);
 finished=watching=true;hold=false;
 changes.disconnect();tasks=[];scenes=[];paths=paths.map(()=>[]);
 seen=new WeakMap();grid=null;
 curtain.style.opacity='0';lastPaint=time;dirty=true
}
function finishNow(){
 // A timeout may precede the observer's first delivery. Count the
 // existing strip as done so it doesn't immediately start building again.
 if(viewCards&&!visibleCards.size){
  const screen=area(0,0,width,height);
  for(const node of document.querySelectorAll(feedTargets)){
   const card=cardContainer(node);
   if(card&&!visibleCards.has(card)&&inside(rect(card.getBoundingClientRect()),screen))visibleCards.add(card)
  }
 }
 time=max(time,finish+.64);
 finishPage();update();wake()
}

function dispatchCard(r,b,lo,hi){
 if(ended||!watching||!r.node.isConnected)return;
 const img=r.node.querySelector('.bili-video-card__image,.bili-video-card__cover,picture,img,video');
 if(!cards.length)curtain.style.opacity='1';
 const i=cardIndex++,start=time+clamp(b.x/width)*.135;
 cards.push({record:r,node:r.node,code:r.code,img,lo,hi,paint:r.paint,
   x:b.x,y:b.y,start,end:start+1.34+.7*(hi-lo),seed:i%101,color:palette[i%palette.length]});
}
function measureCards(){
 const viewport=area(0,0,width,height),clips=new Map();
 let retired=false;
 cards=cards.filter(c=>{
  if(!c.node.isConnected||recordsByNode.get(c.node)!==c.record){retired=true;return false}
  const b=rect(c.node.getBoundingClientRect());
  c.x=b.x;c.y=b.y;c.bounds=b;
  c.window=cardWindow(c.record,viewport,clips);
  if(time>=c.end||b.w<1||b.h<1||!inside(b,c.window)){
    if(time>=c.start)commit(c.record.done,c.lo,c.hi);
    retired=true;return false
  }
  let im=c.img?.isConnected?intersect(b,rect(c.img.getBoundingClientRect())):null;
  if(!im||im.h<34||im.w<b.w*.55)im=area(b.x,b.y,b.r,b.y+min(b.h,b.w*9/16));
  c.cover=im;prepareTyping(c,b,im);return true
 });
 return retired
}

// Clone slots are reusable. Each copy always returns to its moving parent.
function hasTrips(){return history.some(b=>b.trip)}
function sendCrew(wants){
 const free=[],load=Array(max(1,group.bodies.length)).fill(0);
 for(let i=0;i<count;i++){
   const b=history[i],t=b.trip;
   if(!t){free.push(i);continue}
   load[b.parent]++;
   if(!t.back){
     const goal=t.card?.goals[t.role];
     if(goal){
       goal.owner=i;t.goal=goal;continue
     }
     t.back=true;t.began=time;t.sx=t.x;t.sy=t.y;t.startSize=t.size;
     t.span=.33+.018*(i%6);t.goal=null;t.card=null;
   }
 }
 // Prefer one painter per card. A returning copy is never reassigned mid-flight.
 for(const goal of wants){
   if(goal.owner!=null||goal.until-time<.21)continue;
   const pool=free;
   if(!pool.length)break;
   let best=-1,cost=Infinity;
   for(let k=0;k<pool.length;k++){
     const b=history[pool[k]],t=b.trip;
     const [x,y]=t?[t.x,t.y]:home(b);
     const off=x<D*.25||x>width-D*.25||y<D*.25||y>height-D*.25;
     const distance=hypot(x-goal.x,y-goal.y)+load[b.parent]*D*2+(off?width+height:0);
     if(distance<cost){best=k;cost=distance}
   }
   const i=pool.splice(best,1)[0],b=history[i],t=b.trip;
   const [x,y]=t?[t.x,t.y]:home(b);
   load[b.parent]++;
   const size=D*.22;
   const span=clamp(.235+hypot(x-goal.x,y-goal.y)*.00008,.24,.34);
   group.launch(b.parent,goal.x-x,goal.y-y);
   b.trip={card:goal.card,role:goal.role,goal,sx:x,sy:y,x,y,began:time,span,back:false,startSize:size,size,stamp:time};
   goal.owner=i
 }
}
function drawTrips(){
 for(let i=0;i<count;i++){
   const b=history[i],t=b.trip;
   if(!t)continue;
   const g=t.goal,back=t.back,u=unit(time,t.began,t.began+t.span);
   if(back&&u===1){
     const [px,py]=home(b);
     group.absorb(b.parent,t.sx-px,t.sy-py);
     b.trip=null;continue
   }
   const [tx,ty]=back?home(b):[g.x,g.y];
   const k=ease(u),arc=4*k*(1-k),dx=tx-t.sx,dy=ty-t.sy;
   const bend=min(88,hypot(dx,dy)*(.078+.019*(i%4)));
   const x=mix(t.sx,tx,k)+arc*bend*(i%2?-.42:.42);
   const y=clamp(mix(t.sy,ty,k)-arc*bend,min(ty,t.sy,D*.6),max(ty,t.sy,height-D*.6));
   const dt=max(.001,time-t.stamp);
   const s=1+.052*cos(i*3.7),size=back?t.startSize*(1-step(u,.72,1)):mix(t.startSize,g.size*s,step(u,0,.32));
   const working=!back&&u>=.955;
   const vx=working?g.vx:clamp((x-t.x)/dt,-900,900);
   const vy=working?0:clamp((y-t.y)/dt,-900,900);
   if(arc>.05){
     const len=hypot(vx,vy)||1,v=vx/len,w=vy/len;
     const tail=size*(.62+.64*arc);
     line(ink,x-v*size*.36,y-w*size*.36,x-v*tail,y-w*tail,'rgba(121,156,219,'+(.65*arc)+')',1.65);
     star(ink,x-v*tail*1.25,y-w*tail*1.25,3.5*arc,'#fec355')
   }
   let press=0,spring=b.bounce*(back?k:1-k),joy=0;
   if(working){
     const age=time-t.began-t.span;
     const landing=age>0?.46*Math.exp(-age*12)*sin(age*29):0;
     if(g.tip){
       brush(ink,g.tip.x,g.tip.y,x,y,g.card.color,size);
       star(ink,g.tip.x,g.tip.y,3.2+cos(time*21+i),'#ffcb61');
       press=.12+.12*cos(time*13);spring=.08*sin(time*13)+landing
     }else{
       press=.48*max(0,cos(time*32));spring=.24*sin(time*14)+landing
     }
     joy=g.until-time<.09?1:0
   }
   if(size>.1)puff(ink,x,y,size,time,i,vx,vy,press,spring,joy,
    working?(g.tip?-.5*g.tip.hand:-.85):clamp((tx-x)/120,-.9,.9),working?.45:clamp((ty-y)/120,-.9,.9));
   t.x=x;t.y=y;t.stamp=time;t.size=size
 }
}

function paintCards(){
 const painters=[],writers=[],helpers=[];
 for(const c of cards){
   const {bounds:b,cover:im,window:v,color}=c;
   const from=b.y+b.h*c.lo,to=b.y+b.h*c.hi;
   const a=max(from,im.y),z=min(to,im.b),h=z-a>=5?z-a:0;
   const title=max(from,im.b),textH=to-title;
   const u=unit(time,c.start,c.end),elapsed=time-c.start;
   const windowTop=max(v.y,from),windowEnd=min(v.b,to);
   if(windowEnd<=windowTop)continue;
   const s=clamp(min(D,im.w*.15),20,34);
   paper.save();paper.beginPath();paper.rect(v.x,windowTop,v.w,windowEnd-windowTop);paper.clip();
   let swipe,pen;
   const q=unit(elapsed,.305,1.29);
   if(h>0&&q<1){
     c.lanes??=count===34&&cards.length<=10?2:1;
     const rows=clamp(Math.round(h/48),2,c.lanes===1?3:5);
     swipe=strokes(im.x,a,im.w,h,q,c.lanes,rows,c.seed);
     paper.save();paper.beginPath();paper.roundRect(im.x,im.y,im.w,im.h,min(10,im.h*.1));paper.clip();
     paper.fillStyle=c.paint;paper.fillRect(im.x,a,im.w,h);
     paper.fillStyle=color+'0a';paper.fillRect(im.x,a,im.w,h);
     paper.clip(swipe.path);paper.clearRect(im.x,a,im.w,h);paper.restore()
   }
   if(textH>2)pen=letters(c,b,title,to,step(u,h?.44:.21,.87));
   paper.restore();
   if(elapsed<0)continue;
   ink.save();ink.beginPath();ink.rect(v.x,v.y,v.w,v.h);ink.clip();
   if(swipe&&z>v.y&&a<v.b){
     ink.save();ink.globalAlpha=step(elapsed,.18,.31)*(1-step(q,.925,1));
     ink.setLineDash([4,4]);box(ink,im.x,a,im.w,h,min(8,h*.12),null,color+'ac',1);ink.setLineDash([]);
     ink.restore();
     for(let k=0;k<c.lanes;k++){
       const p=swipe.tips[k],dx=p.hand*s*.57,down=(a<22&&p.y<s);
       const x=clamp(p.x+dx,im.x+7,im.r-7);
       const y=clamp(p.y+(down?1:-1)*s*.55,max(3,a-13),z-2);
       if(y<v.y-s||y>v.b+s)continue;
       const g={x,y,card:c,role:k,size:s,tip:p,vx:p.v*230,until:c.start+1.29};
       c.goals[k]=g;(k?helpers:painters).push(g)
     }
   }
   if(pen&&pen.bottom>v.y&&pen.top<v.b){
     const out=c.type?1-step(time,c.type.until+.02,c.type.until+.22):1-step(u,.86,1);
     const arrival=c.type?step(time,c.type.at-.09,c.type.at+.04):step(u,.18,.27);
     ink.globalAlpha=arrival*out;
     const cy=pen.y,cx=clamp(pen.x+s*.49,b.x+s*.47,b.r-s*.47);
     const at=c.type?c.type.at:c.start+(c.end-c.start)*(h?.44:.21);
     const until=c.type?c.type.until+.06:c.start+(c.end-c.start)*.93;
     if(time>=at-.32&&time<until){
       const g={x:cx,y:cy-3,card:c,role:2,size:s*.91,vx:145,until};
       c.goals[2]=g;writers.push(g)
     }
     if(pen.typing)line(ink,pen.x,pen.top,pen.x,pen.bottom,color,1.6);
     if(pen.p>.98)for(let j=0;j<4;j++)star(ink,cx+cos(j*1.57)*(12+19*(1-out)),cy+sin(j*1.57)*(9+14*(1-out)),4.7*sin(out*PI),j%2?color:'#ffba46')
   }
   ink.restore()
 }
 sendCrew([...painters,...writers,...helpers]);
 drawTrips()
}

function tickCards(dt){
 if(reflow){reflow=false;size()}
 const d=hold?0:fast*dt;
 time+=d;
 if(dirty&&!hold)scanCards();
 dirty=false;
 for(const c of cards)c.goals=[];
 if(measureCards())dirty=true;
 const busy=cards.length||hasTrips();
 const orbit=time>finish+1.01;
 const drift=auto&&!hold?dt:d;
 if(orbit&&!busy){quietOrbit(drift);wake();return}
 if(curtain.width<=1)size(true);
 lastPaint=time;
 if(belt.style.visibility!=='visible')belt.style.visibility='visible';
 align();ink.clearRect(0,-offset,width,canvasH);
 if(cards.length)paper.clearRect(0,-offset,width,canvasH);
 else curtain.style.opacity='0';
 if(busy)paintCards();
 if(orbit)orbitFrame(drift);
 else {moveTeam(d,time);drawLeader();update()}
 wake()
}
function render(dt){
 align();
 ink.clearRect(0,-offset,width,canvasH);
 if(!finished)paint();
 moveTeam(dt,time);drawLeader();update()
}

const changes=new MutationObserver(records=>{
 if(finished||pending)return;
 if(records.some(m=>m.addedNodes.length||m.removedNodes.length)){
  pending=true;changeAt=performance.now()
 }
});
function tick(now){
 raf=0;
 if(ended)return;if(!host.isConnected){close();return}
 if(document.hidden||(hold&&!dirty))return;
 // Update the moving companions on every animation frame.
 const dt=previous?clamp((now-previous)/1000,0,.06):.016;previous=now;
 cursor.step(dt);
 if(!hold)stepBuddies(dt);
 if(watching){tickCards(dt);return}
 const resize=reflow;
 if(resize){reflow=false;size()}
 if(!finished){
  // Ignore unrelated live counters and carousels after the initial load.
  const settling=time<2.85||now-moveAt<1200;
  const renew=settling&&pending&&now-lastScan>460&&now-changeAt>100&&now-moveAt>100;
  assign(false,resize||renew);
 }
 dirty=false;
 const d=hold?0:dt*fast;
 time+=d;
 if(greeting&&time-d<1.8&&time>=1.8)beep('flit',42,true);
 if(!finished&&time>finish+.63)finishPage();
 render(d);wake()
}
function wake(){
 if(!raf&&!ended&&(!hold||dirty)&&!document.hidden)raf=requestAnimationFrame(now=>{try{tick(now)}catch(err){close();console.warn('PuffWorks stopped:',err.name)}})
}
function scroll(){
 if(ended)return;
 dirty=true;moveAt=performance.now();wake()
}

// Detect the actual CSS cursor, never just the time since the last movement.
// A player can hide its pointer without sending another pointer event.
function cursorWatcher(){
 let enabled=true,outside=false,blurred=false,known=false,hover=null;
 let timer=0,goal=1,opacity=1,quick=false,lastCheck=0;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function sample(){
  clearTimeout(timer);timer=0;quick=false;
  if(ended||document.hidden)return;
  lastCheck=performance.now();
  let hidden=false;
  if(enabled&&group.bodies.length){
   hidden=outside||blurred||!!document.pointerLockElement;
   if(hover&&!hover.matches(':hover'))hover=null;
   if(!hidden&&(known||hover)){
    let target=known?document.elementFromPoint(pointer.x,pointer.y):hover;
    if(known){
     // Follow open shadow trees, without reading any frame's document.
     while(target?.shadowRoot?.elementFromPoint){
      const child=target.shadowRoot.elementFromPoint(pointer.x,pointer.y);
      if(!child||child===target||!target.shadowRoot.contains(child))break;
      target=child
     }
    }
    // An embedded document does not forward mouse movement to this page.
    hidden=!!target&&target!==host&&(target.localName==='iframe'||getComputedStyle(target).cursor==='none');
    timer=setTimeout(sample,140)
   }
  }
  const next=hidden?0:1;
  if(next===goal&&(!hold||opacity===goal))return;
  goal=next;
  if(hold||motion.matches)opacity=goal;
  if(hold){dirty=true;wake()}
 }
 function soon(){
  if(!enabled||quick||!group.bodies.length)return;
  clearTimeout(timer);quick=true;timer=setTimeout(sample,0)
 }
 function enter(ev){
  if(ev.pointerType==='touch')return;
  const resume=outside||blurred||!known;
  outside=blurred=false;known=true;hover=null;
  if(resume||(!goal&&performance.now()-lastCheck>=40))soon()
 }
 function leave(ev){
  if(ev.pointerType==='touch'||ev.relatedTarget!=null)return;
  outside=true;soon()
 }
 return {
  bind(value){
   enabled=value!==false;
   if(enabled&&group.bodies.length&&!known){
    const path=document.querySelectorAll(':hover');
    hover=path[path.length-1]||null;
   }
   on(window,'pointerover',ev=>{
    if(ev.pointerType!=='touch'){pointer.x=ev.clientX;pointer.y=ev.clientY;enter(ev)}
   },true,true);
   on(window,'pointermove',ev=>{
    pointer.x=ev.clientX;pointer.y=ev.clientY;pointer.last=time;
    enter(ev)
   },true,true);
   on(window,'pointerout',leave,true,true);
   on(window,'blur',()=>{blurred=true;soon()});
   on(window,'focus',()=>{blurred=false;soon()});
   on(document,'pointerlockchange',soon);
   on(document,'fullscreenchange',soon);
   on(document,'visibilitychange',sample);
   evs.signal.addEventListener('abort',()=>{clearTimeout(timer);hover=null},{once:true});
   sample()
  },
  set(value){enabled=value!==false;sample()},
  step(dt){
   if(opacity===goal)return;
   const delta=dt/(goal ? .14 : .10);
   opacity=hold||motion.matches?goal:clamp(goal,opacity-delta,opacity+delta)
  },
  get alpha(){return ease(opacity)}
 }
}
const cursor=cursorWatcher();

// Edge can restore scroll position while the preference read is pending.
function bindPage(followCursor){
cursor.bind(followCursor);
on(window,'scroll',scroll,true,true);
on(window,'resize',()=>{cancelDockGrab();cancelGrip();if(drop||foldFrame)setFold(folded,true);reflow=true;dirty=true;wake()});
for(const name of ['pointerdown','pointerup','touchend','keydown','click'])on(window,name,unlock,true,true);
on(window,'keydown',ev=>{if(ev.key==='Escape')close()},true);
on(document,'visibilitychange',()=>{
 previous=0;dirty=true;
 if(document.hidden){
  cancelDockGrab();cancelGrip();if(drop||foldFrame)setFold(folded,true);
  cancelAnimationFrame(raf);raf=0;
  dropSound();
  if(flight.live&&!cards.length&&!hasTrips()&&curtain.width>1)releaseStage();
  return
 }
 startSound();readMode();wake()
});
}

on(window,'pagehide',close);
window[key]=close;
function launch(pref){
 startingPrefs=null;
 edge=readEdge(pref?.[edgeKey]);
 folded=pref?.[foldKey]===true;
 if(localPreview){
  try{folded=sessionStorage.getItem(previewKey+'-folded')==='1'}catch{}
 }
 if(ended)return;
 loadLook(pref);
 if(pref?.pwCrewSize===34)crewSize=34;
 followerCount=pref?.pwFollowerCount;
 followerOpacity=readOpacity(pref?.pwFollowerOpacity);
 impulse=pref?.pwImpulse;
 try{
  self.PuffArt.ready.then(()=>{if(tuck&&!ended&&!skins.leader)drawPeek()});
  document.documentElement.append(host);
  mark.title=names.leader+' 和 '+names.helper+' · 收起或展开控制栏';
  setSound(pref?.pwSound!==false);
  const bypass=!!early?.skipped;
  if(bypass)greeting=false;
  reset();bindPage(pref?.pwFollowCursor);readMode();
  if(early){
   // Paint the full first frame synchronously before removing the temporary paper.
   // If it timed out or was dismissed, never cover the already visible page again.
   if(bypass||early.skipped){greeting=false;finishNow()}
   else {align();paint()}
   early.release();early=null
  }
  wake()
 }catch(e){close();throw e}
}
// A hidden tab waits its turn. Do not spend today's greeting on prerendering.
let loading=false;
function startVisible(){
 if(ended||loading||document.hidden)return;
 loading=true;
 document.removeEventListener('visibilitychange',startVisible);
 chrome.storage.onChanged.addListener(applyPreferenceChanges);
 const prefs=chrome.storage.local.get([edgeKey,foldKey,'pwFollowCursor','pwFollowerCount','pwFollowerOpacity','pwImpulse','pwCrewSize','pwSound','pwLeaderName','pwHelperName','pwLeaderImage','pwHelperImage']).catch(()=>({}));
 const opening=!auto||(!early?.skipped&&runtime.sendMessage({type:'pw-claim-greeting'}).catch(()=>false));
 Promise.all([prefs,opening]).then(([pref,first])=>{
  if(ended)return;
  greeting=first===true;
  launch(Object.assign(pref,startingPrefs))
 }).catch(()=>close())
}
if(runtime?.id&&chrome.storage?.local){
 runtime.onMessage?.addListener(stopOnStandby);
 if(document.hidden)on(document,'visibilitychange',startVisible);
 else startVisible()
}else{
 localPreview=true;
 launch(preview?.preferences);
 if(preview)on(preview,'change',()=>{
  const {pwFollowCursor,pwFollowerOpacity,pwImpulse}=preview.preferences;
  applyPreferenceChanges({pwFollowCursor:{newValue:pwFollowCursor},
   pwFollowerOpacity:{newValue:pwFollowerOpacity},pwImpulse:{newValue:pwImpulse}},'local')
 })
}
}
}};
