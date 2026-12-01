/* Firefox and Safari expose promise-based APIs as `browser`; Chrome, Edge, Opera, Brave and Comet use `chrome` (promises in MV3). */
const api = (typeof browser !== 'undefined' && browser.runtime) ? browser : chrome;
/* Opens the new portal from the toolbar button, and reads Viva Engage on request. */
const PORTAL = 'https://my.devinci.fr/?fellowship';
chrome.action.onClicked.addListener(() => { chrome.tabs.create({ url: PORTAL }); });

const sleep = ms => new Promise(r => setTimeout(r, ms));
// Who may ask what: the portal's content scripts, the extension's own pages, and the Outlook tab of a running job
const originOf = s => { try { return new URL(s && s.url).origin; } catch (e) { return ''; } };
const isOurs = s => !!s && s.id === chrome.runtime.id;
const fromPortal = s => isOurs(s) && originOf(s) === 'https://my.devinci.fr';
const fromExtPage = s => isOurs(s) && originOf(s) === new URL(chrome.runtime.getURL('')).origin;
const OUTLOOK_ORIGINS = ['https://outlook.cloud.microsoft', 'https://outlook.office.com'];
const fromOutlook = s => isOurs(s) && OUTLOOK_ORIGINS.includes(originOf(s));
const send = (tabId, kind) => new Promise(resolve => {
  try { chrome.tabs.sendMessage(tabId, { fsEngage: kind }, r => { void chrome.runtime.lastError; resolve(r || { error: 'no-answer' }); }); }
  catch (e) { resolve({ error: String(e) }); }
});

async function refreshEngage() {
  let tabs = await api.tabs.query({ url: 'https://engage.cloud.microsoft/*' });
  let tab = tabs[0], opened = false;
  if (!tab) { tab = await api.tabs.create({ url: 'https://engage.cloud.microsoft/', active: false }); opened = true; }
  try {
    let st = { ready: false };
    for (let i = 0; i < 45 && !st.ready; i++) {              // up to ~45 s for Engage to load and sign in
      await sleep(1000);
      st = await send(tab.id, 'status');
      // stuck on the Microsoft sign-in page: say so after ~8 s instead of keeping the hidden tab open for 45 s
      if (!st.ready && i >= 8) {
        const t = await api.tabs.get(tab.id).catch(() => null);
        if (t && /login\.microsoftonline|login\.live/.test(t.url || '')) return { error: 'signed-out' };
      }
      if (i === 44 && !st.ready) {
        const t = await api.tabs.get(tab.id).catch(() => null);
        const signedOut = t && /login\.microsoftonline|login\.live/.test(t.url || '');
        return { error: signedOut ? 'signed-out' : 'not-ready' };
      }
    }
    const res = await send(tab.id, 'collect');
    if (res.error) return res;
    const data = { at: Date.now(), groups: res.groups };
    await api.storage.local.set({ 'fs.engage': data });
    return { ok: true, count: res.groups.reduce((a, g) => a + g.threads.length, 0) };
  } finally {
    if (opened) api.tabs.remove(tab.id).catch(() => {});
  }
}

let running = null;
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.fs === 'engage-refresh') {
    if (!fromPortal(sender)) return;
    if (!running) running = refreshEngage().catch(e => ({ error: String(e) })).finally(() => { setTimeout(() => { running = null; }, 0); });
    running.then(sendResponse);
    return true;
  }
});

// ---------- Outlook: add / remove events by pressing Outlook's own buttons in a background tab ----------
const OUTLOOK = 'https://outlook.cloud.microsoft';
const jobs = {};               // tabId -> job
let outlookChain = Promise.resolve();
function composeURL(ev) {
  // no description here: outlook.js types it into the form, so it doesn't land in the browser history
  const p = new URLSearchParams({ rru: 'addevent', subject: ev.title, location: ev.location || '' });
  if (ev.allDay) { const s = new Date(ev.start), e = new Date(s); e.setDate(e.getDate() + 1); const d = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); p.set('startdt', d(s)); p.set('enddt', d(e)); p.set('allday', 'true'); }
  else { p.set('startdt', new Date(ev.start).toISOString()); p.set('enddt', new Date(ev.end).toISOString()); p.set('allday', 'false'); }
  return OUTLOOK + '/calendar/0/action/compose?' + p.toString();
}
// an event from the portal: plain text fields and real dates only
function validEv(ev) {
  if (!ev || typeof ev !== 'object' || typeof ev.title !== 'string' || !ev.title.trim() || ev.title.length > 300) return false;
  if (isNaN(new Date(ev.start))) return false;
  if (!ev.allDay && (isNaN(new Date(ev.end)) || new Date(ev.end) <= new Date(ev.start))) return false;
  for (const k of ['location', 'body']) if (ev[k] != null && (typeof ev[k] !== 'string' || ev[k].length > 4000)) return false;
  return true;
}
function outlookJob(kind, ev, from) {
  const run = () => new Promise(async resolve => {
    const id = Math.random().toString(36).slice(2);
    const url = kind === 'add' ? composeURL(ev) : OUTLOOK + '/calendar/0/view/month';
    // Removing needs Outlook's calendar drawn on screen (hidden tabs don't draw it): it runs in a normal
    // browser tab, shown for a few seconds next to the portal, then the portal tab comes back
    let tab;
    try {
      // the portal tab's window may have closed meanwhile: then open in the current window
      const win = from && from.windowId != null ? await api.windows.get(from.windowId).then(() => from.windowId, () => undefined) : undefined;
      if (kind === 'remove') tab = await api.tabs.create({ url, active: true, windowId: win, index: win != null && from ? from.index + 1 : undefined });
      else tab = await api.tabs.create({ url, active: false, windowId: win });
    } catch (e) { resolve({ error: 'no-tab' }); return; }       // never leave the queue waiting forever
    let finished = false, timer = 0;
    const onClosed = id2 => { if (id2 === tab.id) finish({ error: 'tab-closed' }); };
    const finish = res => {
      if (finished) return; finished = true;
      delete jobs[tab.id]; clearTimeout(timer);
      chrome.runtime.onMessage.removeListener(onDone); api.tabs.onRemoved.removeListener(onClosed);
      setTimeout(() => { api.tabs.remove(tab.id).catch(() => {}); if (kind === 'remove' && from) api.tabs.update(from.id, { active: true }).catch(() => {}); }, res.ok ? 800 : 300);
      resolve(res);
    };
    const onDone = (m, sender) => { if (m && m.fs === 'outlook-done' && m.jobId === id && fromOutlook(sender) && sender.tab && sender.tab.id === tab.id) finish(m); };
    chrome.runtime.onMessage.addListener(onDone);
    api.tabs.onRemoved.addListener(onClosed);                    // you closed the Outlook tab: stop at once
    jobs[tab.id] = { id, kind, ev, saving: false };
    timer = setTimeout(async () => {
      const t = await api.tabs.get(tab.id).catch(() => null);
      finish({ error: t && /login\.|microsoftonline|live\.com/.test(t.url || t.pendingUrl || '') ? 'signed-out' : 'timeout' });
    }, 120000);
  });
  const p = outlookChain.then(run, run);
  outlookChain = p.catch(() => {});
  return p;
}
// "Add to Outlook" fallback: the form opens in a normal tab, filled in, and you press Save yourself
async function outlookOpen(ev, from) {
  const tab = await api.tabs.create({ url: composeURL(ev), active: true, windowId: from && from.windowId, index: from ? from.index + 1 : undefined });
  jobs[tab.id] = { id: Math.random().toString(36).slice(2), kind: 'fill', ev };
  setTimeout(() => { if (jobs[tab.id] && jobs[tab.id].kind === 'fill') delete jobs[tab.id]; }, 120000);
  return { ok: true };
}
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg) return;
  if (msg.fs === 'check-version') {
    if (!fromPortal(sender) && !fromExtPage(sender)) return; checkVersion().then(sendResponse, e => sendResponse({ error: String(e) })); return true; }
  if (msg.fs === 'open-gpucheck') { if (!fromPortal(sender)) return; chrome.tabs.create({ url: chrome.runtime.getURL('gpucheck.html') }); sendResponse({ ok: true }); return; }
  if (msg.fs === 'outlook-open') { if (!fromPortal(sender) || !validEv(msg.ev)) return; outlookOpen(msg.ev, sender.tab).then(sendResponse, e => sendResponse({ error: String(e) })); return true; }
  if (msg.fs === 'open-updater') {
    if (!fromPortal(sender)) return; chrome.tabs.create({ url: chrome.runtime.getURL('update.html') }); sendResponse({ ok: true }); return; }
  if (msg.fs === 'outlook-hello') {
    // a page that reloads after Save was pressed must not get the job again (that would add the event twice)
    const j = fromOutlook(sender) && sender.tab && jobs[sender.tab.id];
    sendResponse(j && !j.saving ? j : null); return; }
  if (msg.fs === 'outlook-saving') { const j = fromOutlook(sender) && sender.tab && jobs[sender.tab.id]; if (j && j.id === msg.jobId) j.saving = true; sendResponse({ ok: !!j }); return; }
  if (msg.fs === 'outlook-add' || msg.fs === 'outlook-remove') {
    if (!fromPortal(sender) || !validEv(msg.ev)) { sendResponse({ error: 'bad-request' }); return; } outlookJob(msg.fs === 'outlook-add' ? 'add' : 'remove', msg.ev, sender.tab).then(sendResponse, e => sendResponse({ error: String(e) })); return true; }
});

// ---------- De Vinci Learning (Moodle): fetch pages with your own session ----------
const DVL = 'https://learning.devinci.fr';
let dvlSession = null;
async function dvlLogin() {
  // a short background tab lets the school's single sign-on finish, then closes
  if (dvlSession) return dvlSession;
  dvlSession = (async () => {
    const tab = await api.tabs.create({ url: DVL + '/my/', active: false });
    try {
      for (let i = 0; i < 40; i++) {
        await sleep(1000);
        const t = await api.tabs.get(tab.id).catch(() => null);
        if (!t) return false;
        if (t.status === 'complete' && (t.url || '').startsWith(DVL + '/')) return true;
      }
      return false;
    } finally { api.tabs.remove(tab.id).catch(() => {}); }
  })().finally(() => { setTimeout(() => { dvlSession = null; }, 0); });
  return dvlSession;
}
// Requests to De Vinci Learning. Chrome-family browsers send your DVL sign-in with the background's own requests.
// Firefox and Zen don't (their cookie protection keeps extensions apart), so if the direct request looks signed out,
// the same request is made from a De Vinci Learning tab through dvl-bridge.js, exactly as the site itself would.
let dvlViaTab = false, dvlTab = null, dvlTabIdle = 0;
const dvlOK = url => (url || '').startsWith(DVL + '/') && !/\/login\/|adfs|microsoftonline/.test(url);
async function dvlTabReady() {
  clearTimeout(dvlTabIdle);
  dvlTabIdle = setTimeout(() => { if (dvlTab != null) { api.tabs.remove(dvlTab).catch(() => {}); dvlTab = null; } }, 30000);
  if (dvlTab != null) { const t = await api.tabs.get(dvlTab).catch(() => null); if (t && dvlOK(t.url) && t.status === 'complete') return dvlTab; if (!t) dvlTab = null; }
  if (dvlTab == null) { const tab = await api.tabs.create({ url: DVL + '/my/', active: false }); dvlTab = tab.id; }
  for (let i = 0; i < 40; i++) {
    await sleep(500);
    const t = await api.tabs.get(dvlTab).catch(() => null);
    if (!t) { dvlTab = null; return null; }
    if (t.status === 'complete' && dvlOK(t.url)) { await sleep(300); return dvlTab; }
  }
  return null;                                      // still on the sign-in page: you need to sign in
}
async function dvlViaPage(path, init) {
  const id = await dvlTabReady();
  if (id == null) return { error: 'signed-out' };
  const r = await api.tabs.sendMessage(id, { fs: 'dvl-run', path, method: init && init.method, body: init && init.body }).catch(e => ({ error: String(e && e.message || e) }));
  if (!r || r.error) return { error: (r && r.error) || 'no-answer' };
  if (!dvlOK(r.url)) return { error: 'signed-out' };
  return { text: r.text };
}
async function dvlFetch(path, init) {
  if (dvlViaTab) return dvlViaPage(path, init);
  for (let attempt = 0; attempt < 2; attempt++) {
    // Firefox and Zen: the background's request isn't signed in, gets sent to the school's sign-in server and can fail
    // outright (a network error, not a page). That means "use the page route", not "give up".
    let r = null; try { r = await fetch(DVL + path, Object.assign({ credentials: 'include' }, init || {})); } catch (e) { r = null; }
    if (r && dvlOK(r.url)) return { text: await r.text() };
    if (attempt === 0 && !(await dvlLogin())) return { error: 'signed-out' };
    if (!r) break;
  }
  // signed in (the sign-in tab reached DVL) but the background's requests still look signed out: use the page route
  const viaPage = await dvlViaPage(path, init);
  if (!viaPage.error) dvlViaTab = true;
  return viaPage;
}
let dvlKey = null;
async function dvlAjax(name, args) {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (!dvlKey) { const p = await dvlFetch('/my/'); if (p.error) return p; const m = /"sesskey":"(\w+)"/.exec(p.text); if (!m) return { error: 'no-sesskey' }; dvlKey = m[1]; }
    const r = await dvlFetch('/lib/ajax/service.php?sesskey=' + dvlKey + '&info=' + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([{ index: 0, methodname: name, args }]) });
    if (r.error) return r;
    let j; try { j = JSON.parse(r.text)[0]; } catch (e) { j = { error: true }; }
    if (j && !j.error) return { ok: true, data: j.data };
    dvlKey = null;
    if (attempt === 1) return { error: (j && j.exception && j.exception.errorcode) || 'ajax' };
  }
}
const DVL_PATHS = /^\/(course\/(view|recent)\.php|mod\/forum\/(view|discuss)\.php)\?[A-Za-z0-9_=&.%-]*$/;
const DVL_SERVICES = new Set(['core_course_get_enrolled_courses_by_timeline_classification']);
const dvlPathOK = p => { if (typeof p !== 'string' || !DVL_PATHS.test(p)) return false; try { return new URL(p, DVL).origin === DVL; } catch (e) { return false; } };
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || (msg.fs !== 'dvl-get' && msg.fs !== 'dvl-ajax')) return;
  if (!fromPortal(sender)) return;
  if (msg.fs === 'dvl-get' && !dvlPathOK(msg.path)) { sendResponse({ error: 'bad-path' }); return; }
  if (msg.fs === 'dvl-ajax' && (!DVL_SERVICES.has(msg.name) || (msg.args != null && typeof msg.args !== 'object'))) { sendResponse({ error: 'bad-request' }); return; }
  if (msg.fs === 'dvl-get') { dvlFetch(msg.path).then(sendResponse, e => sendResponse({ error: String(e) })); return true; }
  if (msg.fs === 'dvl-ajax') { dvlAjax(msg.name, msg.args).then(sendResponse, e => sendResponse({ error: String(e) })); return true; }
});

// Mallow introduces himself after a fresh install
chrome.runtime.onInstalled.addListener(d => {
  if (d.reason === 'install') chrome.storage.local.set({ 'fs.mallowIntro': true });
  if (d.reason !== 'update') return;
  const v = chrome.runtime.getManifest().version;
  if (d.previousVersion && d.previousVersion !== v) chrome.storage.local.set({ 'fs.mallowUpdated': v });
  // after an update from the updater page: reload the portal tabs (or open the portal) so the new version runs
  chrome.storage.local.get('fs.updateFlow', r => {
    if (!r['fs.updateFlow'] || Date.now() - r['fs.updateFlow'] > 5 * 60 * 1000) return;
    chrome.storage.local.remove('fs.updateFlow');
    chrome.tabs.query({ url: 'https://my.devinci.fr/*' }, tabs => {
      if (tabs && tabs.length) { tabs.forEach(t => chrome.tabs.reload(t.id)); chrome.tabs.update(tabs[0].id, { active: true }); }
      else chrome.tabs.create({ url: 'https://my.devinci.fr/' });
    });
  });
});

// Updates: when the files in the extension's folder are replaced by a new version (unzipped by hand or by the
// update script), the version on disk no longer matches the running one: restart so the new files run.
async function diskVersion() {
  const r = await fetch(chrome.runtime.getURL('manifest.json') + '?t=' + Date.now(), { cache: 'no-store' });
  return (await r.json()).version;
}
let versionCheck = null;
function checkVersion() {
  if (versionCheck) return versionCheck;
  versionCheck = (async () => {
    const running = chrome.runtime.getManifest().version;
    let disk; try { disk = await diskVersion(); } catch (e) { return { running, error: 'unreadable' }; }
    if (disk && disk !== running) {
      await new Promise(r => setTimeout(r, 4000));                 // let the copy finish
      try { disk = await diskVersion(); } catch (e) { return { running, error: 'unreadable' }; }
      if (disk && disk !== running) {
        await api.storage.local.set({ 'fs.updateFlow': Date.now() });
        setTimeout(() => chrome.runtime.reload(), 300);
        return { running, disk, reloading: true };
      }
    }
    return { running, disk };
  })().finally(() => { versionCheck = null; });
  return versionCheck;
}
