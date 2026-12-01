/* Graphics check in a normal extension tab: is WebGPU usable here? (compared with the portal page and the AI frame) */
async function probe() {
  const r = { has: !!navigator.gpu };
  if (!r.has) return r;
  try {
    const a = await navigator.gpu.requestAdapter();
    r.adapter = !!a;
    if (a) {
      let i = a.info; if (!i && a.requestAdapterInfo) { try { i = await a.requestAdapterInfo(); } catch (e) {} }
      i = i || {};
      r.info = [i.vendor, i.architecture, i.description].filter(Boolean).join(' · ');
      r.fallback = !!(a.isFallbackAdapter || i.isFallbackAdapter);
      try { const d = await a.requestDevice(); r.device = true; d.destroy(); } catch (e) { r.device = false; r.err = String(e && e.message || e); }
    }
  } catch (e) { r.err = String(e && e.message || e); }
  return r;
}
(async () => {
  const r = await probe();
  r.at = Date.now();
  try { chrome.storage.local.set({ 'fs.gpucheck': r }); } catch (e) {}
  const ok = r.adapter && r.device !== false;
  document.getElementById('res').innerHTML = (ok ? '<p class="ok">WebGPU works in this tab.</p>' : '<p class="bad">WebGPU doesn’t work in this tab.</p>')
    + '<ul><li>navigator.gpu: ' + (r.has ? 'yes' : 'no') + '</li><li>Adapter: ' + (r.adapter ? 'yes' + (r.info ? ' (' + r.info + ')' : '') + (r.fallback ? ', software fallback' : '') : 'none') + '</li>'
    + (r.adapter ? '<li>Device: ' + (r.device ? 'yes' : 'no') + '</li>' : '') + (r.err ? '<li>Error: ' + r.err.replace(/</g, '&lt;') + '</li>' : '') + '</ul>'
    + '<p>The result was sent back to the portal’s Settings page. You can close this tab.</p>';
})();
