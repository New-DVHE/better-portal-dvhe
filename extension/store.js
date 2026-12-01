/* The extension's own data (settings, quick links, flags, follows, events added to Outlook…) lives in the
   extension's storage (chrome.storage.local), which the portal's own scripts can't read or change.
   Older versions kept it in my.devinci.fr's localStorage: it is moved here once, then removed from there.
   The other scripts wait for FS_LS.ready (a few milliseconds) before they start. */
(function () {
  if (window.FS_LS) return;
  const KEY = 'fs.ls', DONE = 'fs.lsMigrated';
  const st = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  const mem = {};
  const save = () => { if (st) { try { st.set({ [KEY]: Object.assign({}, mem) }); } catch (e) {} } };
  const LS = {
    getItem: k => (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null),
    setItem: (k, v) => { mem[k] = String(v); if (st) save(); else try { localStorage.setItem(k, String(v)); } catch (e) {} },
    removeItem: k => { const had = Object.prototype.hasOwnProperty.call(mem, k); delete mem[k]; if (st) { if (had) save(); } else try { localStorage.removeItem(k); } catch (e) {} }
  };
  const oldKeys = () => { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('fellowship.')) out.push(k); } } catch (e) {} return out; };
  LS.ready = new Promise(resolve => {
    if (!st) { oldKeys().forEach(k => { try { mem[k] = localStorage.getItem(k); } catch (e) {} }); resolve(); return; }
    let done = false; const fin = () => { if (!done) { done = true; resolve(); } };
    setTimeout(fin, 1500);                                  // never hold the portal up
    try {
      st.get([KEY, DONE], v => {
        const saved = v && v[KEY];
        if (saved && typeof saved === 'object') for (const k in saved) if (typeof saved[k] === 'string') mem[k] = saved[k];
        if (!(v && v[DONE])) {
          oldKeys().forEach(k => { try { if (!(k in mem)) mem[k] = localStorage.getItem(k); localStorage.removeItem(k); } catch (e) {} });
          try { st.set({ [KEY]: Object.assign({}, mem), [DONE]: Date.now() }); } catch (e) {}
        }
        fin();
      });
    } catch (e) { fin(); }
  });
  // other portal tabs write too: keep this tab's copy current
  try {
    chrome.storage.onChanged.addListener((ch, area) => {
      if (area !== 'local' || !ch[KEY] || !ch[KEY].newValue) return;
      const nv = ch[KEY].newValue;
      Object.keys(mem).forEach(k => { if (!(k in nv)) delete mem[k]; });
      for (const k in nv) if (typeof nv[k] === 'string') mem[k] = nv[k];
    });
  } catch (e) {}
  window.FS_LS = LS;
})();
