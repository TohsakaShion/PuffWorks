importScripts('modes.js');
function reconcile(){ PuffModes.reconcile().catch(()=>{}); }
chrome.permissions.onRemoved.addListener(reconcile);
chrome.runtime.onStartup.addListener(reconcile);
chrome.runtime.onInstalled.addListener(reconcile);
// Manually triggered tours use the activeTab grant.
const title = chrome.runtime.getManifest().action.default_title;
async function runPuffWorks(tab) {
  if (!Number.isInteger(tab.id)) return;
  const tabId = tab.id;
  try {
    if (tab.url && !/^(https?|file):/i.test(tab.url)) throw Error("Unsupported page");
    await chrome.scripting.executeScript({target: {tabId}, files: ["art.js","motion.js","sound.js","engine.js","manual.js"]});
    await chrome.action.setBadgeText({tabId,text:""});
    await chrome.action.setTitle({tabId,title});
    return true;
  } catch {
    try {
      await chrome.action.setBadgeBackgroundColor({tabId,color:"#935556"});
      await chrome.action.setBadgeText({tabId,text:"×"});
      await chrome.action.setTitle({tabId,title:"此页无法开工。请换一个普通网页，或检查本地文件访问权限。"});
    } catch {}
    return false;
  }
}
chrome.action.onClicked.addListener(runPuffWorks);

// Visible tabs share one greeting per local calendar day. Serialize the
// read and write across windows, including when a session restores many tabs.
// Only top-level instances of this extension may change the launch policy.
// Keep the permission request in the original trusted gesture's message task.
let changingMode = false;
function switchMode(action, tabId, respond) {
  if (action === 'read') {
    PuffModes.read().then(resident => respond({ok:true, resident}),
      () => respond({ok:false, error:'unavailable'}));
    return true;
  }
  if (!Number.isInteger(tabId) || !['enable', 'disable'].includes(action)) return;
  if (changingMode) { respond({ok:false, error:'busy'}); return; }
  changingMode = true;
  const requested = action === 'enable';
  const result = requested ? PuffModes.enable() : PuffModes.disable(tabId);
  result.then(resident => {
    changingMode = false;
    if (resident === requested) respond({ok:true, resident});
    else respond({ok:false, resident, error:requested?'denied':'failed'});
  }, async () => {
    const resident = await PuffModes.read().catch(() => undefined);
    changingMode = false;
    respond({ok:false, resident, error:'failed'});
  });
  return true;
}

let nextGreeting = Promise.resolve();
async function claimGreeting() {
  const now = new Date();
  const day = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'),
    String(now.getDate()).padStart(2,'0')].join('-');
  const { pwGreetingDay } = await chrome.storage.local.get('pwGreetingDay');
  if (day === pwGreetingDay) return false;
  await chrome.storage.local.set({ pwGreetingDay: day });
  return true;
}
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id || sender.frameId !== 0 || !sender.tab) return;
  if (message?.type === 'pw-mode') return switchMode(message.action, sender.tab.id, respond);
  if (message?.type !== 'pw-claim-greeting') return;
  const claim = nextGreeting.then(claimGreeting);
  nextGreeting = claim.catch(() => false);
  claim.then(value => respond(value), () => respond(false));
  return true;
});
