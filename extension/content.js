/* Decides what to do on each my.devinci.fr page. */
window.FS_LS.ready.then(function () {
  const FS_LS = window.FS_LS;   // explicit: Firefox/Zen content scripts don't reliably see other scripts' globals by bare name
  // a new version unzipped into the extension's folder? the background restarts the extension
  // (at most once every 20 seconds per tab)
  try { const last = +sessionStorage.getItem('fs.vcheck') || 0; if (Date.now() - last > 20000) { sessionStorage.setItem('fs.vcheck', String(Date.now())); chrome.runtime.sendMessage({ fs: 'check-version' }, () => void chrome.runtime.lastError); } } catch (e) {}
  const FS = window.FS || {};
  try {
    if (!FS.settings || !FS.boot) throw new Error('the interface script did not load (' + (window.FS_APP_ERR || 'unknown reason') + ')');
    const u = new URL(location.href);
    if (u.searchParams.has('fsclassic')) { FS.addButton(); return; }       // classic page asked for
    const asked = u.searchParams.has('fellowship');
    const on = FS.settings.everywhere !== false || asked;
    const view = FS.viewFor(location.href);
    if (on && view) FS.boot(view);          // pages redrawn from the portal's data
    else if (on) FS.skin();                 // every other page: own content, new look
    else FS.addButton();
  } catch (e) {
    // never leave a blank page: keep the classic portal, and let Mallow say what went wrong
    window.FS_BOOT_ERR = String(e && e.message || e);
    try { console.error('Better Portal DVHE could not start', e); } catch (x) {}
    try { const pre = document.getElementById('fs-pre'); if (pre) pre.remove(); } catch (x) {}
    try { if (FS.addButton) FS.addButton(); } catch (x) {}
  }
});
