// Offline checks of the unpacked MV3 extension. Run with node --test.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '../extension');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const manifest = JSON.parse(read('manifest.json'));
const sites = ['http://*/*', 'https://*/*'];
const common = ['art.js', 'motion.js', 'sound.js', 'engine.js'];
const manual = [...common, 'manual.js'];
const automatic = ['paper.js', ...common, 'auto.js'];
const id = 'puffworks-auto';
const flush = () => new Promise(resolve => setImmediate(resolve));

function fixture() {
  const state = {
    listeners: {}, requests: 0, grant: true, allowed: false, script: null,
    injected: [], kept: [], stopped: [], stored: {}, writes: 0, day: 1
  };
  const event = name => ({ addListener(fn) { state.listeners[name] = fn; } });
  const checkSites = arg => assert.deepEqual(structuredClone(arg), { origins: sites });
  const chrome = {
    action: {
      onClicked: event('click'),
      async setBadgeText() {}, async setBadgeBackgroundColor() {}, async setTitle() {}
    },
    runtime: {
      id: 'test-extension', getManifest: () => manifest,
      onMessage: event('message'), onStartup: event('startup'), onInstalled: event('installed')
    },
    permissions: {
      onRemoved: event('removed'),
      async contains(arg) { checkSites(arg); return state.allowed; },
      async request(arg) {
        checkSites(arg);
        state.requests++;
        if (state.grant) state.allowed = true;
        return state.grant;
      },
      async remove(arg) { checkSites(arg); state.allowed = false; return true; }
    },
    scripting: {
      async executeScript(arg) { state.injected.push(structuredClone(arg)); },
      async getRegisteredContentScripts(arg) {
        assert.deepEqual(structuredClone(arg), { ids: [id] });
        return state.script ? [structuredClone(state.script)] : [];
      },
      async registerContentScripts(scripts) {
        assert.ok(state.allowed && !state.script && scripts.length === 1);
        if (state.failRegistration) throw new Error('registration failed');
        state.script = structuredClone(scripts[0]);
      },
      async updateContentScripts([script]) {
        assert.ok(state.script && state.allowed);
        state.script = structuredClone(script);
      },
      async unregisterContentScripts(arg) {
        assert.deepEqual(structuredClone(arg), { ids: [id] });
        state.script = null;
      }
    },
    tabs: {
      async query() { return [{ id: 2 }, {}, { id: 7 }]; },
      async sendMessage(tab, message, options) {
        if (message.keep) state.kept.push(tab);
        state.stopped.push([tab, message.type, options.frameId]);
        if (tab === 2) throw new Error('tab already closed');
      }
    },
    storage: { local: {
      async get(key) {
        assert.equal(key, 'pwGreetingDay');
        const snapshot = { ...state.stored };
        await flush();
        return snapshot;
      },
      async set(data) { state.writes++; Object.assign(state.stored, data); }
    } }
  };
  class LocalDate extends Date {
    constructor() { super(2027, 0, state.day, 12); }
  }
  const context = vm.createContext({ chrome, Date: LocalDate });
  context.self = context;
  context.importScripts = (...files) => {
    for (const file of files) vm.runInContext(read(file), context, { filename: file });
  };
  context.importScripts(manifest.background.service_worker);
  state.mode = context.PuffModes;
  state.claim = () => new Promise(resolve => {
    const sender = { id: chrome.runtime.id, frameId: 0, tab: { id: 4 } };
    assert.equal(state.listeners.message({ type: 'pw-claim-greeting' }, sender, resolve), true);
  });
  return state;
}

test('the manifest needs no permanent site grant and all packaged entry points resolve', () => {
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual([...manifest.permissions].sort(), ['activeTab', 'scripting', 'storage']);
  assert.deepEqual(manifest.host_permissions ?? [], []);
  assert.deepEqual(manifest.optional_host_permissions, sites);
  assert.deepEqual(manifest.content_scripts ?? [], []);
  for (const size of [16, 32, 48, 128]) {
    const icon = fs.readFileSync(path.join(root, manifest.icons[size]));
    assert.equal(icon.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.equal(icon.readUInt32BE(16), size);
    assert.equal(icon.readUInt32BE(20), size);
  }
  const html = read(manifest.options_page);
  assert.ok(html.includes('modes.js') && html.includes('options.js'));
  // Only the credit is a clickable external link. Automatic resources stay local.
  const anchors = html.match(/<a\s[^>]+>/gi) || [];
  assert.equal(anchors.length, 1);
  assert.match(anchors[0], /href="https:\/\/www\.pixiv\.net\/artworks\/148186519"/);
  assert.match(anchors[0], /rel="noopener noreferrer nofollow"/);
  const localMarkup = html.replace(anchors[0], '');
  for (const [, file] of localMarkup.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)) {
    assert.match(file, /^[\w.-]+$/);
    assert.ok(fs.statSync(path.join(root, file)).isFile());
  }
  for (const file of new Set([...manual, ...automatic, manifest.background.service_worker, 'options.js', 'modes.js'])) {
    new vm.Script(read(file), { filename: file });
  }
  const starts = [];
  const self = { PuffWorks: { run: auto => starts.push(auto) } };
  for (const file of ['manual.js', 'auto.js']) vm.runInNewContext(read(file), { self });
  assert.deepEqual(starts, [false, true]);
});

test('manual launch injects only into the selected page without requesting site access', async () => {
  const f = fixture();
  assert.equal(await f.mode.read(), false);
  assert.equal(await f.listeners.click({ id: 8, url: 'https://example.test/' }), true);
  assert.equal(await f.listeners.click({ id: 9, url: 'chrome://settings/' }), false);
  assert.deepEqual(f.injected, [{ target: { tabId: 8 }, files: manual }]);
  assert.equal(f.requests, 0);
  assert.equal(f.script, null);
});

test('denial and registration failure leave no automatic script or retained grant', async () => {
  const f = fixture();
  f.grant = false;
  const attempt = f.mode.enable();
  assert.equal(f.requests, 1, 'request must run during the original click');
  assert.equal(await attempt, false);
  assert.equal(f.script, null);
  f.grant = true;
  f.failRegistration = true;
  await assert.rejects(f.mode.enable(), /registration failed/);
  assert.equal(f.allowed, false);
  assert.equal(f.script, null);
  assert.equal(await f.mode.read(), false);
});

test('opt-in registers one top-level script and opt-out stops existing tabs and releases access', async () => {
  const f = fixture();
  assert.equal(await f.mode.enable(), true);
  assert.equal(await f.mode.read(), true);
  assert.deepEqual(f.script, {
    id, matches: sites, js: automatic, runAt: 'document_start',
    allFrames: false, persistAcrossSessions: true
  });
  assert.deepEqual(f.stopped.splice(0), [[2, 'pw-resident-on', 0], [7, 'pw-resident-on', 0]]);
  assert.equal(await f.mode.disable(), false);
  assert.equal(f.script, null);
  assert.equal(f.allowed, false);
  assert.deepEqual(f.stopped, [[2, 'pw-resident-off', 0], [7, 'pw-resident-off', 0]]);
});

test('startup upgrades a stale registration and external revocation stops it without a new prompt', async () => {
  const f = fixture();
  f.allowed = true;
  f.script = { id, runAt: 'document_idle', js: ['auto.js'] };
  f.listeners.startup();
  await flush();
  assert.equal(f.script.runAt, 'document_start');
  assert.deepEqual(f.script.js, automatic);
  f.allowed = false;
  assert.equal(await f.mode.read(), false);
  f.listeners.removed({ origins: sites });
  await flush();
  assert.equal(f.script, null);
  assert.deepEqual(f.stopped, [[2, 'pw-resident-off', 0], [7, 'pw-resident-off', 0]]);
  assert.equal(f.requests, 0);
});

test('only one concurrent top-level request gets the greeting each local calendar day', async () => {
  const f = fixture();
  for (const sender of [
    { id: 'another-extension', frameId: 0, tab: {} },
    { id: 'test-extension', frameId: 1, tab: {} },
    { id: 'test-extension', frameId: 0 }
  ]) {
    assert.equal(f.listeners.message({ type: 'pw-claim-greeting' }, sender, assert.fail), undefined);
  }
  for (const day of [1, 2]) {
    f.day = day;
    const replies = await Promise.all(Array.from({ length: 12 }, () => f.claim()));
    assert.equal(replies.filter(value => value === true).length, 1);
    assert.equal(await f.claim(), false);
    assert.equal(f.stored.pwGreetingDay, '2027-01-0' + day);
    assert.equal(f.writes, day);
  }
});

// Exercise the same worker path that handles a trusted click in the dock.
const toolbarSender = {id:'test-extension', frameId:0, tab:{id:7}};
function ask(f, action) {
  return new Promise(resolve => f.listeners.message({type:'pw-mode',action}, toolbarSender,
    reply => resolve(structuredClone(reply))));
}
test('the dock displays actual mode, keeps the requesting tab, and releases access', async () => {
  const f = fixture();
  assert.deepEqual(await ask(f, 'read'), {ok:true, resident:false});
  const activation = ask(f, 'enable');
  assert.equal(f.requests, 1, 'activation must be handed off before the click expires');
  assert.deepEqual(await activation, {ok:true, resident:true});
  assert.deepEqual(await ask(f, 'read'), {ok:true, resident:true});
  assert.deepEqual(await ask(f, 'disable'), {ok:true, resident:false});
  assert.deepEqual(f.kept, [7]);
  assert.equal(f.script,null);
  assert.equal(f.allowed,false);
});
test('denying a dock request leaves standby active without registering a script', async () => {
  const f=fixture();
  f.grant=false;
  assert.deepEqual(await ask(f,'enable'),{ok:false,resident:false,error:'denied'});
  assert.equal(f.script,null);
  assert.equal(f.requests,1);
  f.grant=true;
  f.failRegistration=true;
  assert.deepEqual(await ask(f,'enable'),{ok:false,resident:false,error:'failed'});
  assert.equal(f.allowed,false);
  assert.equal(f.script,null);
});
test('foreign contexts, subframes and malformed dock requests have no effect', async () => {
  const f=fixture();
  for (const sender of [{...toolbarSender,id:'unknown'}, {...toolbarSender,frameId:2},
    {...toolbarSender,tab:null},{...toolbarSender,tab:{}}]) {
    assert.equal(f.listeners.message({type:'pw-mode',action:'enable'},sender,assert.fail),undefined);
  }
  assert.equal(f.listeners.message({type:'pw-mode',action:'other'},toolbarSender,assert.fail),undefined);
  assert.equal(f.requests,0);
  assert.equal(f.script,null);
});
test('concurrent dock clicks cannot open duplicate activation requests', async () => {
  const f=fixture();
  const first=ask(f,'enable');
  assert.deepEqual(await ask(f,'enable'),{ok:false,error:'busy'});
  assert.equal((await first).resident,true);
  assert.equal(f.requests,1);
});
