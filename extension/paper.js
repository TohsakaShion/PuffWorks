// First paint for automatic launches only. This part needs neither a body nor
// the extension worker. The page keeps laying out underneath the paper.
(() => {
 'use strict';
 const stageKey=Symbol.for('pw.crew.current.1'),paperKey=Symbol.for('pw.crew.paper.1');
 if(window!==top||window[stageKey]||window[paperKey]||
    !['text/html','application/xhtml+xml'].includes(document.contentType))return;
 const runtime=typeof chrome!=='undefined'&&chrome.runtime;
 const events=new AbortController(),limit=3000;
 const on=(target,event,fn)=>target.addEventListener(event,fn,{capture:true,signal:events.signal});
 const layer=document.createElement('div');
 layer.id='puffworks-paper';layer.setAttribute('aria-hidden','true');
 const style={all:'initial',position:'fixed',inset:'0',display:'block',opacity:'1',
   'z-index':'2147483647',margin:'0',padding:'0',border:'0',contain:'strict',
   'pointer-events':'none','color-scheme':'light',
   background:'#fff radial-gradient(circle at 10.5px 10.5px,rgba(83,119,180,.19) .55px,transparent .96px) 0 0 / 23px 23px'};
 for(const [property,value] of Object.entries(style))layer.style.setProperty(property,value,property==='all'?'':'important');
 let released=false,skipped=false,started=false,run=null,rootWatch=null,guard=null;
 let deadline=0,timer=0,frame=0;
 function mount(){
  if(!document.documentElement||released||skipped)return;
  rootWatch?.disconnect();
  document.documentElement.append(layer)
 }
 function drop(){
  clearTimeout(timer);guard?.cancel();guard=null;
  rootWatch?.disconnect();layer.remove()
 }
 function skip(){
  if(released||skipped)return;
  skipped=true;drop()
 }
 function release(){
  if(released)return;
  released=true;drop();events.abort();cancelAnimationFrame(frame);
  try{runtime?.onMessage?.removeListener(standby)}catch{}
  if(window[stageKey]===cancel)delete window[stageKey];
  delete window[paperKey];run=null
 }
 function cancel(){
  if(released)return;
  const stop=window[stageKey];
  release();
  if(started&&stop&&stop!==cancel)stop()
 }
 function standby(message){
  if(message?.type==='pw-resident-off')cancel()
 }
 function expire(){
  if(!skipped&&((deadline&&performance.now()>=deadline)||!layer.isConnected))skip();
  return skipped
 }
 function start(){
  frame=0;
  if(document.hidden||released||started||!run||document.readyState==='loading')return;
  if(!(document.body instanceof HTMLElement)||!document.documentElement){cancel();return}
  started=true;
  if(window[stageKey]===cancel)delete window[stageKey];
  expire();
  try{run(ticket)}catch(error){cancel();throw error}
 }
 function ready(){
  if(released||document.hidden)return;
  if(!deadline&&!skipped){
   deadline=performance.now()+limit;
   timer=setTimeout(skip,limit);
   // The browser can hide the paper even if the content script is interrupted.
   try{guard=layer.animate([{visibility:'visible'},{visibility:'hidden'}],
     {delay:limit-1,duration:1,fill:'forwards'})}catch{}
  }
  if(!started&&!frame&&run&&document.readyState!=='loading'){
   frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(start)})
  }
 }
 const ticket={connect(fn){run=fn;ready()},release,cancel,get skipped(){return expire()}};
 window[stageKey]=cancel;window[paperKey]=ticket;
 on(window,'pagehide',cancel);
 on(window,'keydown',ev=>{
  if(ev.key==='Escape'){cancel();return}
 });
 on(document,'DOMContentLoaded',ready);
 on(document,'visibilitychange',ready);
 try{
  runtime?.onMessage?.addListener(standby);
  if(document.documentElement)mount();
  else{
   rootWatch=new MutationObserver(mount);
   rootWatch.observe(document,{childList:true})
  }
  ready()
 }catch(error){cancel()}
})();
