// Both the options page and the MV3 service worker use the actual registration.
(() => {
  'use strict';

  const id = 'puffworks-auto';
  const origins = ['http://*/*', 'https://*/*'];
  const allowed = () => chrome.permissions.contains({ origins });
  const resident = () => ({
    id, matches: origins, js: ['paper.js', 'art.js', 'motion.js', 'sound.js', 'engine.js', 'auto.js'], allFrames: false,
    persistAcrossSessions: true, runAt: 'document_start'
  });
  async function registration() {
    const scripts = await chrome.scripting.getRegisteredContentScripts({ ids: [id] });
    return scripts.find(script => script.id === id);
  }
  const registered = async () => !!await registration();
  async function upgrade(script) {
    if (script.runAt === 'document_start' && script.js?.join(',') === resident().js.join(',')) return;
    // Migrate existing residents in place without asking for site access again.
    await chrome.scripting.updateContentScripts([resident()]);
  }
  async function notifyTabs(active, keepTabId) {
    const type = active ? 'pw-resident-on' : 'pw-resident-off';
    // The options page may be open alongside a dock on another monitor.
    try { chrome.runtime.sendMessage({type:'pw-mode-changed'}).catch(()=>{}); } catch {}
    // No tab metadata is needed for this extension-internal signal.
    if (!chrome.tabs?.query || !chrome.tabs.sendMessage) return;
    try {
      const tabs = await chrome.tabs.query({});
      await Promise.allSettled(tabs.filter(t => Number.isInteger(t.id)).map(t =>
        chrome.tabs.sendMessage(t.id, {type,keep:t.id===keepTabId}, {frameId:0})));
    } catch { /* Tabs can close while switching modes. */ }
  }
  async function unregister() {
    if (!await registered()) return;
    try {
      await chrome.scripting.unregisterContentScripts({ ids: [id] });
    } catch (error) {
      // Another extension context may already have removed the same script.
      if (await registered()) throw error;
    }
  }
  async function read() {
    return await registered() && await allowed();
  }
  async function reconcile() {
    const script = await registration();
    if (!script) return false;
    if (await allowed()) {
      await upgrade(script);
      return true;
    }
    await unregister();
    await notifyTabs(false);
    return false;
  }
  async function disable(keepTabId) {
    // Dropping the grant is important even if unregistering failed.
    try {
      await unregister();
      await notifyTabs(false, keepTabId);
    } finally {
      await chrome.permissions.remove({ origins });
    }
    if (await allowed()) throw new Error('Site access was not released');
    return false;
  }
  async function enable() {
    // This must be the first call, while the click still has user activation.
    if (!await chrome.permissions.request({ origins })) return reconcile();
    try {
      if (!await allowed()) return reconcile();
      const script = await registration();
      if (script) await upgrade(script);
      else await chrome.scripting.registerContentScripts([resident()]);
      if (await read()) { await notifyTabs(true); return true; }
      throw new Error('Automatic launch unavailable');
    } catch (error) {
      // A second open options tab may have won the registration race.
      if (await read().catch(() => false)) return true;
      await disable();
      throw error;
    }
  }

  self.PuffModes = Object.freeze({ read, enable, disable, reconcile });
})();
