/* Runs a small AI model in the browser (WebLLM + WebGPU) for the portal page that embeds it.
   The model is downloaded once from Hugging Face and kept in the browser's cache. */
import * as webllm from './web-llm.js';

const PARENT = 'https://my.devinci.fr';
let engine = null, current = null, loading = null;
// Only the extension's own content script knows this key (it is kept in the extension's storage, which the
// portal's scripts can't read): messages without it, e.g. from the portal page itself, are ignored.
// Each frame has its own slot (named in the address after #; the slot's name alone is useless without storage access).
const SLOT = 'fs.aiKey.' + location.hash.slice(1).replace(/[^a-f0-9]/g, '');
const KEY = new Promise(r => { try { chrome.storage.local.get(SLOT, v => r((v && v[SLOT]) || null)); } catch (e) { r(null); } });

const post = (msg) => { try { parent.postMessage(Object.assign({ fsAi: 1 }, msg), PARENT); } catch (e) {} };

async function load(model) {
  if (engine && current === model) return;
  if (loading) return loading;
  loading = (async () => {
    if (engine) { try { await engine.unload(); } catch (e) {} engine = null; }
    engine = await webllm.CreateMLCEngine(model, {
      initProgressCallback: p => post({ kind: 'progress', progress: p.progress, text: p.text })
    });
    current = model;
  })();
  try { await loading; } finally { loading = null; }
}

window.addEventListener('message', async ev => {
  if (ev.origin !== PARENT || ev.source !== parent || !ev.data || !ev.data.fsAi) return;
  const key = await KEY;
  if (!key || ev.data.key !== key) return;
  const { id, kind } = ev.data;
  const reply = d => post(Object.assign({ id }, d));
  try {
    if (kind === 'status') {
      let cached = false;
      try { cached = ev.data.model ? await webllm.hasModelInCache(ev.data.model) : false; } catch (e) {}
      // one adapter request per check: when there's none, Chrome logs "No available adapters."
      let gpu = !!engine, why = '', info = '', err = '';
      if (!gpu) {
        if (!navigator.gpu) why = 'no-webgpu';
        else {
          try { const ad = await navigator.gpu.requestAdapter(); gpu = !!ad; if (ad) { const i = ad.info || {}; info = [i.vendor, i.architecture, i.description].filter(Boolean).join(' · '); } } catch (e) { err = String(e && e.message || e); }
          if (!gpu) why = 'no-adapter';
        }
      }
      reply({ ok: true, webgpu: gpu, why, info, err, ready: !!engine && current === ev.data.model, cached });
    } else if (kind === 'load') {
      await load(ev.data.model);
      reply({ ok: true });
    } else if (kind === 'summarize') {
      await load(ev.data.model);
      const r = await engine.chat.completions.create({
        messages: ev.data.messages, temperature: 0, top_p: 1, max_tokens: ev.data.maxTokens || 220
      });
      reply({ ok: true, text: (r.choices[0].message.content || '').trim() });
      try { await engine.resetChat(); } catch (e) {}
    } else if (kind === 'delete') {
      if (engine) { try { await engine.unload(); } catch (e) {} engine = null; current = null; }
      await webllm.deleteModelAllInfoInCache(ev.data.model);
      reply({ ok: true });
    }
  } catch (e) {
    reply({ ok: false, error: String(e && e.message || e) });
  }
});
post({ kind: 'hello' });
