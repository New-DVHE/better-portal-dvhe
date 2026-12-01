/* Runs on Outlook on the web. When the extension opened this tab for a job, it presses
   Outlook's own buttons: Save on a pre-filled new event, or Delete on an event it added. */
(() => {
  if (window.top !== window) return;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const L = { save: /^(save|enregistrer)$/i, del: /^(delete|supprimer)$/i };
  const label = el => ((el.getAttribute('aria-label') || el.textContent || '').trim());
  const btn = (re, root) => [...(root || document).querySelectorAll('button,[role=button],[role=menuitem],[role=tab],[role=radio]')].find(b => re.test(label(b)) && b.offsetParent !== null);
  async function waitFor(fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { const v = fn(); if (v) return v; await sleep(300); } return null; }

  async function add(ev, fillOnly, jobId) {
    // the compose form opens from the address; check it holds our event before saving
    const save = await waitFor(() => btn(L.save), 40000);
    if (!save) return { error: 'no-form' };
    const want = ev.title.trim().replace(/\s+/g, ' ');
    const title = await waitFor(() => [...document.querySelectorAll('input')].find(i => i.value.trim().replace(/\s+/g, ' ') === want), 8000);
    if (!title) return { error: 'form-mismatch' };
    await sleep(400);
    // the description isn't put in the address (it would end up in the browser history): type it into the form
    if (ev.body) {
      const box = [...document.querySelectorAll('[contenteditable=true][role=textbox],div[contenteditable=true]')].find(b => b.offsetParent !== null && /body|corps|message|description/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('aria-describedby') || '')));
      if (box && !(box.textContent || '').trim()) {
        try { box.focus(); document.execCommand('insertText', false, ev.body); } catch (e) {}
        await sleep(300);
        title.focus();
      }
    }
    if (fillOnly) return { ok: true };            // you check the event and press Save yourself
    // tell the extension Save is being pressed, so a reload of this page can't add the event a second time
    const claimed = await new Promise(r => { try { chrome.runtime.sendMessage({ fs: 'outlook-saving', jobId }, x => { void chrome.runtime.lastError; r(!!(x && x.ok)); }); } catch (e) { r(false); } });
    if (!claimed) return { error: 'cancelled' };
    save.click();
    const gone = await waitFor(() => !btn(L.save), 15000);
    return gone ? { ok: true } : { error: 'not-saved' };
  }

  const W = { week: /^(week|semaine)$/i, today: /^(go to today|aller à aujourd|today$|aujourd’hui$)/i, next: /^(go to next week|accéder à la semaine suivante|semaine suivante)/i, prev: /^(go to previous week|accéder à la semaine précédente|semaine précédente)/i };
  const norm = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  // An event only counts when its title AND its date match (Outlook in English or French); never the title alone
  function findEvent(ev) {
    const s = new Date(ev.start), o = { month: 'long', day: 'numeric', year: 'numeric' };
    const days = [s.toLocaleDateString('en-US', o), s.toLocaleDateString('fr-FR', o), s.toLocaleDateString('en-GB', o)].map(norm);
    const want = norm(ev.title);
    const all = [...document.querySelectorAll('[role=button][aria-label]')].filter(b => {
      if (b.offsetParent === null) return false;
      const l = b.getAttribute('aria-label'), m = l.match(/^(.*?), (?:\d{1,2}(?::\d\d)? ?(?:AM|PM)? to |all day|toute la journée|de \d)/i);
      return norm(m ? m[1] : l.split(',')[0]) === want;
    });
    const hits = all.filter(b => { const l = norm(b.getAttribute('aria-label')); return days.some(d => { const i = l.indexOf(d); return i >= 0 && !/[0-9]/.test(l[i - 1] || ''); }); });
    return hits.length === 1 ? hits[0] : null;       // two identical events the same day: don't guess
  }
  // Deleting one occurrence of a repeating event: pick "this event" only; anything else is cancelled
  const SERIES = /series|série|serie|occurrence|recurr|périodique|repeat/i;
  const ONE = /^(this event|this occurrence|delete this event|cet événement|cette occurrence|supprimer cet événement)/i;
  const CANCEL = /^(cancel|annuler|don.t delete|ne pas supprimer)$/i;
  async function confirmIn(dlg) {
    if (SERIES.test(dlg.textContent || '')) {
      const one = btn(ONE, dlg) || [...dlg.querySelectorAll('[role=radio],input[type=radio]')].find(r => ONE.test(label(r) || (r.labels && r.labels[0] && r.labels[0].textContent.trim()) || ''));
      if (!one) { const c = btn(CANCEL, dlg); if (c) c.click(); return 'series'; }
      one.click(); await sleep(300);
      if (one.matches('[role=radio],input[type=radio]')) { const ok = await waitFor(() => btn(L.del, dlg) || btn(/^(ok|delete|supprimer)$/i, dlg), 2000); if (ok) ok.click(); }
      return 'ok';
    }
    const ok = await waitFor(() => btn(L.del, dlg), 3000);
    if (ok) { ok.click(); return 'ok'; }
    return 'none';
  }
  // Week view (month view hides events behind "+3"), starting from today, moving week by week
  async function remove(ev) {
    const weekBtn = await waitFor(() => btn(W.week), 40000);
    if (!weekBtn) return { error: 'no-calendar' };
    const before = [...document.querySelectorAll('button[aria-pressed=true],[role=radio][aria-checked=true],button[aria-checked=true]')].find(b => /day|week|month|semaine|jour|mois/i.test(label(b)));
    const beforeLabel = before && label(before);
    weekBtn.click(); await sleep(1500);
    const t = btn(W.today); if (t) { t.click(); await sleep(1500); }
    const weeks = Math.round((new Date(ev.start) - new Date()) / 6048e5);
    let el = await waitFor(() => findEvent(ev), 3000);
    for (let i = 0; !el && i < Math.min(Math.abs(weeks) + 2, 26); i++) {
      const b = btn(weeks >= 0 ? W.next : W.prev); if (!b) break;
      b.click(); el = await waitFor(() => findEvent(ev), 3000);
    }
    let res = null;
    if (!el) res = { error: 'not-found' };
    else {
      el.scrollIntoView({ block: 'center' }); await sleep(300);
      el.click();
      let d = await waitFor(() => btn(L.del), 4000);
      if (!d) {   // the event card didn't open: select it and use the Delete key instead
        el.focus();
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', code: 'Delete', keyCode: 46, which: 46, bubbles: true }));
        const dlg0 = await waitFor(() => document.querySelector('[role=dialog],[role=alertdialog]'), 3000);
        if (dlg0 && (await confirmIn(dlg0)) === 'series') res = { error: 'series' };
        else await sleep(2000);
        d = null;
      }
      if (res) {}
      else if (!d) res = (await waitFor(() => !findEvent(ev), 4000)) ? { ok: true } : { error: 'no-delete' };
      else {
        d.click();
        const dlg = await waitFor(() => document.querySelector('[role=dialog],[role=alertdialog]'), 4000);
        if (dlg && (await confirmIn(dlg)) === 'series') res = { error: 'series' };
        else res = (await waitFor(() => !findEvent(ev), 8000)) ? { ok: true } : { error: 'not-deleted' };
      }
    }
    if (beforeLabel && beforeLabel !== label(weekBtn)) { const b2 = [...document.querySelectorAll('button,[role=radio],[role=menuitem]')].find(b => label(b) === beforeLabel && b.offsetParent !== null); if (b2) { b2.click(); await sleep(800); } }
    return res;
  }

  async function run() {
    const job = await new Promise(r => { try { chrome.runtime.sendMessage({ fs: 'outlook-hello' }, x => { void chrome.runtime.lastError; r(x); }); } catch (e) { r(null); } });
    if (!job || !job.kind) return;
    let res;
    try { res = job.kind === 'add' || job.kind === 'fill' ? await add(job.ev, job.kind === 'fill', job.id) : await remove(job.ev); } catch (e) { res = { error: String(e) }; }
    if (job.kind === 'fill') return;
    chrome.runtime.sendMessage(Object.assign({ fs: 'outlook-done', jobId: job.id }, res));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true }); else run();
})();
