/* Mallow, the portal's cat. Follows the pointer with his eyes, blinks when clicked,
   and tells you about new grades and new documents (never about news or course announcements). */
window.FS_LS.ready.then(function () {
  const FS_LS = window.FS_LS;   // explicit: Firefox/Zen content scripts don't reliably see other scripts' globals by bare name
  if (window.FS_MALLOW || window.top !== window || !window.FS_MALLOW_ART) return;
  const F = window.FS || {};
  const SKEY = 'fellowship.settings', STATE = 'fs.mallow', QUEUE = 'fs.mallowQ', INTRO = 'fs.mallowIntro', SEEN = 'fs.mallowSeen', UPDATED = 'fs.mallowUpdated';
  const CHECK_EVERY = 20 * 60 * 1000;
  const store = chrome.storage && chrome.storage.local;
  const get = k => new Promise(r => { try { store.get(k, v => r(v || {})); } catch (e) { r({}); } });
  const set = o => new Promise(r => { try { store.set(o, () => r()); } catch (e) { r(); } });
  const settings = () => { try { return JSON.parse(FS_LS.getItem(SKEY)) || {}; } catch (e) { return {}; } };
  const FR = (() => { try { return FS_LS.getItem('fellowship.lang') === 'fr'; } catch (e) { return false; } })();
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const L = FR ? {
    name: 'Mallow, le chat du portail', close: 'Fermer', next: 'Suivant', ok: 'Compris', clear: 'Tout marquer comme vu',
    hi1: 'Coucou, moi c’est <b>Mallow</b> ! Je vis dans ce coin du portail.',
    hi2: 'C’est moi qui te donne <b>tous les messages</b> de l’extension : avancement des résumés par IA, ajouts à Outlook, mises à jour, et quand un site te demande de <b>te reconnecter</b>.',
    hi3: 'Je surveille aussi le portail et je te préviens quand une <b>nouvelle note</b> ou un <b>nouveau document</b> arrive. Les actualités du campus et les annonces des cours sont déjà sur l’accueil, donc je ne t’embête pas avec ça.',
    hi4: 'Clique sur moi quand tu veux pour voir les nouveautés. Tu peux changer mon pelage dans les Paramètres, ou me désactiver si tu préfères que je fasse la sieste : les messages s’afficheront alors dans un encadré.',
    idle: ['Rien de neuf pour l’instant. Je surveille tes notes et tes documents.', 'Tout est calme. Je te préviens dès qu’une note ou un document arrive.', 'Miaou ! Rien de nouveau, promis.'],
    updated: v => 'Ta-da ! Je viens d’être mis à jour en version <b>' + v + '</b>.',
    news: n => n === 1 ? '1 nouveauté' : n + ' nouveautés', grade: 'Nouvelle note', doc: 'Nouveau document', open: 'Ouvrir'
  } : {
    name: 'Mallow, the portal cat', close: 'Close', next: 'Next', ok: 'Got it', clear: 'Mark all as seen',
    hi1: 'Hi, I’m <b>Mallow</b>! I live in this corner of the portal.',
    hi2: 'I’m the one who gives you <b>all the extension’s messages</b>: AI summary progress, Outlook, updates, and when a site needs you to <b>sign in again</b>.',
    hi3: 'I also keep an eye on the portal and tell you when a <b>new grade</b> or a <b>new document</b> appears. Campus news and course announcements are already on the home page, so I won’t bother you with those.',
    hi4: 'Click me any time to see what’s new. You can change my coat in Settings, or turn me off if you’d rather I nap: messages will then show in a box instead.',
    idle: ['Nothing new right now. I’m keeping an eye on your grades and documents.', 'All quiet. I’ll tell you as soon as a grade or a document arrives.', 'Meow! Nothing new, promise.'],
    updated: v => 'Ta-da! I’ve just been updated to version <b>' + v + '</b>.',
    news: n => n === 1 ? '1 new thing' : n + ' new things', grade: 'New grade', doc: 'New document', open: 'Open'
  };

  // ---------- Drawing (original design; face from the owner's sketch) ----------
  // drawing and coats live in mallow-art.js (shared with the Settings coat picker)
  const ART = window.FS_MALLOW_ART;
  const catSVG = () => ART.svg(settings().mallowCoat || 'havana', 'm', 'mw-cat');

  const CSS = `
#fs-mallow{position:fixed;left:22px;bottom:14px;z-index:2147483000;font:15px/1.45 "FS Inter","Inter",system-ui,-apple-system,"Segoe UI",sans-serif;color:#2a2220}
#fs-mallow[hidden]{display:none}
#fs-mallow .mw-btn{position:relative;display:block;width:calc(130px * var(--mw-s,1));height:calc(87px * var(--mw-s,1));padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
#fs-mallow .mw-btn:focus-visible{outline:3px solid #8a2432;outline-offset:3px;border-radius:14px}
#fs-mallow .mw-cat{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 3px 6px rgba(0,0,0,.18));transition:transform .25s}
#fs-mallow .mw-btn:hover .mw-cat{transform:translateY(-3px)}
#fs-mallow .mw-eyes{transform-box:fill-box;transform-origin:center;transition:transform .09s}
#fs-mallow.mw-blink .mw-eyes{transform:scaleY(.1)}
#fs-mallow .mw-pupil{transition:transform .08s linear}
#fs-mallow .mw-tail{transform-box:fill-box;transform-origin:0% 60%;animation:mw-wag 3.2s ease-in-out infinite}
@keyframes mw-wag{0%,100%{transform:rotate(0)}50%{transform:rotate(-9deg)}}
#fs-mallow.mw-hop .mw-cat{animation:mw-hop .5s ease 2}
@keyframes mw-hop{0%,100%{transform:translateY(0)}40%{transform:translateY(-10px)}}
#fs-mallow .mw-badge{position:absolute;top:calc(4px * var(--mw-s,1));right:calc(30px * var(--mw-s,1));min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#c62f43;color:#fff;font-size:12px;font-weight:700;line-height:22px;text-align:center;box-shadow:0 0 0 2px #fff}
#fs-mallow .mw-bubble{position:absolute;left:4px;bottom:calc(87px * var(--mw-s,1) + 5px);width:min(360px,calc(100vw - 36px));box-sizing:border-box;padding:14px 16px 12px;border-radius:16px;background:#fff;border:1px solid #e3dcd6;box-shadow:0 10px 30px rgba(0,0,0,.18)}
#fs-mallow .mw-bubble:after{content:"";position:absolute;left:40px;bottom:-8px;width:14px;height:14px;background:#fff;border-right:1px solid #e3dcd6;border-bottom:1px solid #e3dcd6;transform:rotate(45deg)}
#fs-mallow .mw-bubble[hidden]{display:none}
#fs-mallow .mw-bubble p{margin:0 0 8px}
#fs-mallow .mw-title{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;font-weight:700}
#fs-mallow .mw-x{border:0;background:none;width:28px;height:28px;border-radius:8px;cursor:pointer;color:#6b5f59;font-size:18px;line-height:1}
#fs-mallow .mw-x:hover{background:#f3eee9}
#fs-mallow ul{list-style:none;margin:0 0 8px;padding:0;max-height:260px;overflow:auto}
#fs-mallow li{padding:8px 0;border-top:1px solid #efe9e4}
#fs-mallow li:first-child{border-top:0}
#fs-mallow li small{display:block;color:#7a6d66;font-size:12px;text-transform:uppercase;letter-spacing:.03em}
#fs-mallow li a{color:#8a2432;font-weight:600;text-decoration:none}
#fs-mallow li a:hover{text-decoration:underline}
#fs-mallow .mw-say{font-size:14.5px}
#fs-mallow .mw-say b{display:inline-flex;align-items:center;gap:8px;font-size:15px}
#fs-mallow .mw-say p{margin:6px 0 0;line-height:1.45}
#fs-mallow .mw-say .fs-prog{display:block;margin-top:10px}
#fs-mallow .mw-say a:not(.fs-btn){color:inherit}
#fs-mallow .mw-acts{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}
#fs-mallow .mw-b{border:1px solid #d9d0c9;background:#fff;color:#2a2220;border-radius:999px;padding:6px 14px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
#fs-mallow .mw-b.mw-p{background:#2f4a55;border-color:#2f4a55;color:#fff}
#fs-mallow .mw-b:focus-visible,#fs-mallow .mw-x:focus-visible{outline:2px solid #8a2432;outline-offset:2px}
#fs-mallow .mw-dots{color:#9b8f88;font-size:12px;margin-right:auto;align-self:center}
#fs-mallow.mw-dark .mw-bubble,#fs-mallow.mw-dark .mw-bubble:after{background:#26221f;border-color:#3d3631}
#fs-mallow.mw-dark .mw-cat{filter:drop-shadow(0 0 1.5px rgba(255,255,255,.45)) drop-shadow(0 3px 6px rgba(0,0,0,.4))}
#fs-mallow.mw-dark{color:#f1ebe6}#fs-mallow.mw-dark li{border-color:#3d3631}#fs-mallow.mw-dark li a{color:#f0a3ad}#fs-mallow.mw-dark li small{color:#b3a79f}
#fs-mallow.mw-dark .mw-b{background:#26221f;color:#f1ebe6;border-color:#4a423c}#fs-mallow.mw-dark .mw-b.mw-p{background:#5d8796;border-color:#5d8796}
#fs-mallow.mw-dark .mw-x{color:#cfc4bc}#fs-mallow.mw-dark .mw-x:hover{background:#332d29}
@media (max-width:700px){#fs-mallow{left:10px;bottom:calc(80px + env(safe-area-inset-bottom))}#fs-mallow .mw-btn{width:calc(90px * var(--mw-s,1));height:calc(60px * var(--mw-s,1))}#fs-mallow .mw-bubble{bottom:calc(60px * var(--mw-s,1) + 6px)}}
@media (prefers-reduced-motion:reduce){#fs-mallow .mw-tail,#fs-mallow.mw-hop .mw-cat{animation:none}#fs-mallow .mw-cat,#fs-mallow .mw-pupil{transition:none}}
@media print{#fs-mallow{display:none}}`;

  let root, btn, bubble, badge, queue = [], mode = '', introStep = 0;

  function build() {
    const st = document.createElement('style'); st.id = 'fs-mallow-css'; st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'fs-mallow';
    root.innerHTML = '<div class="mw-bubble" role="dialog" aria-live="polite" hidden></div><button type="button" class="mw-btn" aria-label="' + esc(L.name) + '" aria-expanded="false">' + catSVG() + '<span class="mw-badge" hidden></span></button>';
    (document.getElementById('fs') || document.body).appendChild(root);
    btn = root.querySelector('.mw-btn'); bubble = root.querySelector('.mw-bubble'); badge = root.querySelector('.mw-badge');
    if (settings().dark) root.classList.add('mw-dark');
    applySize(settings().mallowSize);
    btn.addEventListener('click', () => { blink(); toggle(); });
    root.addEventListener('click', e => {
      if (e.target.closest('[data-mw-feedback]')) { e.preventDefault(); const u = window.FS && FS.feedbackURL && FS.feedbackURL(); if (u) { try { navigator.clipboard.writeText('Start-up error: ' + window.FS_BOOT_ERR + ' · ' + navigator.userAgent).catch(() => {}); } catch (x) {} window.open(u, '_blank', 'noopener'); } return; }
      const t = e.target;
      if (t.closest('[data-mw-close]')) hide();
      else if (t.closest('[data-mw-next]')) { introStep++; showIntro(); }
      else if (t.closest('[data-mw-done]')) { hide(); set({ [SEEN]: Date.now(), [INTRO]: false }); if (pendingSay) { const p = pendingSay; pendingSay = null; say(p[0], p[1], p[2]); } }
      else if (t.closest('[data-mw-sayclose]')) { hide(); const f = sayClose; sayClose = null; if (f) f(); }
      else if (t.closest('[data-mw-clear]')) { queue = []; set({ [QUEUE]: [] }); drawBadge(); hide(); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !bubble.hidden) { hide(); btn.focus(); } });
    document.addEventListener('pointermove', onMove, { passive: true });
    idleBlink();
  }

  // ---------- Eyes and blinking ----------
  let raf = 0, px = 0, py = 0;
  function onMove(e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(look); }
  function look() {
    raf = 0; if (!root || root.hidden) return;
    const svg = root.querySelector('.mw-cat'), r = svg.getBoundingClientRect(), k = r.width / svg.viewBox.baseVal.width;
    root.querySelectorAll('.mw-eye').forEach(g => {
      const cx = r.left + (+g.dataset.cx) * k, cy = r.top + (+g.dataset.cy) * k;
      const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1, m = Math.min(2.2, d / 40);
      g.querySelector('.mw-pupil').style.transform = 'translate(' + (dx / d * m).toFixed(2) + 'px,' + (dy / d * m).toFixed(2) + 'px)';
    });
  }
  function blink() { root.classList.add('mw-blink'); setTimeout(() => root.classList.remove('mw-blink'), 150); }
  function idleBlink() { setTimeout(() => { if (root && !root.hidden && !document.hidden) blink(); idleBlink(); }, 3500 + Math.random() * 4500); }
  function hop() { root.classList.remove('mw-hop'); void root.offsetWidth; root.classList.add('mw-hop'); setTimeout(() => root.classList.remove('mw-hop'), 1100); }

  // ---------- Bubble ----------
  function show(html, m) { mode = m; bubble.innerHTML = html; bubble.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
  function hide() { bubble.hidden = true; mode = ''; btn.setAttribute('aria-expanded', 'false'); }
  function toggle() {
    if (!bubble.hidden) { hide(); return; }
    if (queue.length) showQueue(); else show('<div class="mw-title"><span>Mallow</span><button type="button" class="mw-x" data-mw-close aria-label="' + L.close + '">×</button></div><p>' + L.idle[Math.floor(Math.random() * L.idle.length)] + '</p>', 'idle');
  }
  function showQueue() {
    show('<div class="mw-title"><span>' + L.news(queue.length) + '</span><button type="button" class="mw-x" data-mw-close aria-label="' + L.close + '">×</button></div><ul>'
      + queue.slice().reverse().map(n => '<li><small>' + (n.kind === 'grade' ? L.grade : L.doc) + '</small><a href="' + esc(n.href) + '"' + (/^https?:/.test(n.href) && !n.href.includes(location.host) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(n.title) + '</a>' + (n.sub ? '<div>' + esc(n.sub) + '</div>' : '') + '</li>').join('')
      + '</ul><div class="mw-acts"><button type="button" class="mw-b mw-p" data-mw-clear>' + L.clear + '</button></div>', 'queue');
  }
  const INTRO_STEPS = () => [L.hi1, L.hi2, L.hi3, L.hi4];
  function showIntro() {
    const s = INTRO_STEPS(), last = introStep >= s.length - 1;
    show('<div class="mw-title"><span>Mallow</span><button type="button" class="mw-x" data-mw-done aria-label="' + L.close + '">×</button></div><p>' + s[Math.min(introStep, s.length - 1)] + '</p>'
      + '<div class="mw-acts"><span class="mw-dots">' + (Math.min(introStep, s.length - 1) + 1) + ' / ' + s.length + '</span>' + (last ? '<button type="button" class="mw-b mw-p" data-mw-done>' + L.ok + '</button>' : '<button type="button" class="mw-b mw-p" data-mw-next>' + L.next + '</button>') + '</div>', 'intro');
    const b = bubble.querySelector('.mw-b'); if (b) b.focus({ preventScroll: true });
  }
  function intro() { introStep = 0; hop(); blink(); showIntro(); }
  function drawBadge() { badge.hidden = !queue.length; badge.textContent = queue.length > 9 ? '9+' : String(queue.length); btn.setAttribute('aria-label', L.name + (queue.length ? ' · ' + L.news(queue.length) : '')); }


  // ---------- The extension's other notifications, in Mallow's bubble ----------
  let sayClose = null, sayTimer = 0, pendingSay = null;
  const sayLabel = FR ? 'Masquer ce message' : 'Hide this message';
  function say(html, hideAfter, onClose) {
    if (!root || root.hidden) return false;
    const fs = document.getElementById('fs'); if (fs && root.parentElement !== fs) fs.appendChild(root);
    if (mode === 'intro') { pendingSay = [html, hideAfter, onClose]; return true; }
    sayClose = onClose || null;
    const box = mode === 'say' && bubble.querySelector('.mw-say');
    if (box) box.innerHTML = html;                       // same message updating (progress): no hop
    else { show('<div class="mw-title"><span>Mallow</span><button type="button" class="mw-x" data-mw-sayclose aria-label="' + sayLabel + '">×</button></div><div class="mw-say">' + html + '</div>', 'say'); hop(); blink(); }
    clearTimeout(sayTimer);
    if (hideAfter) {
      const later = () => { if (mode !== 'say') return; if (root.matches(':hover') || bubble.contains(document.activeElement)) { sayTimer = setTimeout(later, 3000); return; } hide(); };
      sayTimer = setTimeout(later, hideAfter);
    }
    return true;
  }
  const active = () => !!root && !root.hidden && settings().mallow !== false;

  // ---------- Watching grades and documents ----------
  const fmt = v => (Math.round(v * 100) / 100).toString().replace('.', FR ? ',' : '.');
  // A mark is { value, out, text } or { text } (e.g. "ABS"); waiting-for-publication badges aren't grades
  const markOf = m => {
    if (!m) return null;
    if (typeof m === 'number') return { k: String(m), show: fmt(m) + '/20' };
    if (m.value != null && !isNaN(m.value)) return { k: m.value + '/' + (m.out || 20), show: fmt(m.value) + '/' + (m.out || 20) };
    const t = String(m.text || '').trim();
    return t && !/publi|attente|pending|^-$/i.test(t) ? { k: t, show: t } : null;
  };
  function gradeMap(years) {
    const out = {};
    (years || []).forEach(y => (y.semesters || []).forEach(s => (s.units || []).forEach(u => (u.modules || []).forEach(m => {
      const base = (y.id || y.code || y.name || '') + '|' + s.name + '|' + (m.code || m.name);
      if (m.items && m.items.length) m.items.forEach(it => { const v = markOf(it.mark); if (v) out[base + '|' + it.name] = { v: v.k, show: v.show, mod: m.name, item: it.name }; });
      else { const v = markOf(m.avg); if (v) out[base] = { v: v.k, show: v.show, mod: m.name, item: '' }; }
    }))));
    return out;
  }
  function docMap(boxes) {
    const out = {};
    (boxes || []).forEach(b => {
      (b.table || []).forEach(r => { out['T|' + b.title + '|' + r.name + '|' + r.year] = { title: r.name + (r.year ? ' (' + r.year + ')' : ''), sub: b.title, href: (r.links[0] && r.links[0].href) || '/?my=docs' }; });
      (b.groups || []).forEach(g => g.items.forEach(it => { out['G|' + (it.href || it.title)] = { title: it.title, sub: g.name || b.title, href: it.href || '/?my=docs' }; }));
    });
    return out;
  }
  async function check(force) {
    if (!F.grades || !F.documents) return;
    const s = (await get(STATE))[STATE] || {};
    if (!force && s.at && Date.now() - s.at < CHECK_EVERY) return;
    await set({ [STATE]: Object.assign({}, s, { at: Date.now() }) });          // claim the check (other tabs skip)
    let g = null, d = null;
    const out = e => { if (F.SignedOut && e instanceof F.SignedOut && F.needSignIn) F.needSignIn('portal'); };
    try { g = gradeMap(await F.grades()); } catch (e) { out(e); }
    try { d = docMap(await F.documents()); } catch (e) { out(e); }
    const fresh = [];
    if (g && s.g) Object.keys(g).forEach(k => { const o = s.g[k]; if (o == null || o !== g[k].v) fresh.push({ kind: 'grade', id: k + '|' + g[k].v, title: g[k].mod, sub: (g[k].item ? g[k].item + ' · ' : '') + g[k].show, href: '/?my=marks' }); });
    if (d && s.d) Object.keys(d).forEach(k => { if (!s.d.includes(k)) fresh.push(Object.assign({ kind: 'doc', id: k }, d[k])); });
    const next = { at: Date.now(), g: g ? Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.v])) : s.g, d: d ? Object.keys(d) : s.d };
    await set({ [STATE]: next });
    if (fresh.length) {
      const q = ((await get(QUEUE))[QUEUE] || []).filter(x => !fresh.some(f => f.id === x.id)).concat(fresh).slice(-30);
      await set({ [QUEUE]: q });
    }
  }

  // ---------- Start ----------
  function setEnabled(on) {
    const s = settings(); s.mallow = !!on; try { FS_LS.setItem(SKEY, JSON.stringify(s)); } catch (e) {}
    if (on && !root) start(); else if (root) { root.hidden = !on; if (!on) hide(); }
  }
  async function start() {
    if (settings().mallow === false || !document.body || !store) return;
    build();
    const v = await get([QUEUE, INTRO, SEEN, UPDATED]);
    queue = v[QUEUE] || []; drawBadge();
    if (v[INTRO] || !v[SEEN]) { if (v[UPDATED]) set({ [UPDATED]: null }); setTimeout(intro, 900); }
    else if (v[UPDATED]) { set({ [UPDATED]: null }); setTimeout(() => { hop(); blink(); show('<div class="mw-title"><span>Mallow</span><button type="button" class="mw-x" data-mw-close aria-label="' + L.close + '">×</button></div><p>' + L.updated(esc(v[UPDATED])) + '</p>', 'updated'); setTimeout(() => { if (mode === 'updated') hide(); }, 9000); }, 900); }
    else if (queue.length) { hop(); showQueue(); setTimeout(() => { if (mode === 'queue' && !root.matches(':hover') && !bubble.contains(document.activeElement)) hide(); }, 12000); }
    chrome.storage.onChanged.addListener((ch, area) => {
      if (area !== 'local' || !ch[QUEUE]) return;
      const before = queue.length; queue = ch[QUEUE].newValue || []; drawBadge();
      if (queue.length > before && mode !== 'intro') { hop(); blink(); showQueue(); }
      else if (mode === 'queue') { if (queue.length) showQueue(); else hide(); }
    });
    if (window.FS_BOOT_ERR) setTimeout(() => say('<b>' + (FR ? 'Le nouveau design n’a pas pu démarrer sur cette page' : 'The new design couldn’t start on this page') + '</b><p>' + (FR ? 'Le portail classique reste affiché. Envoyez ce message au développeur :' : 'The classic portal stays on screen. Send this message to the developer:') + '</p>' + (window.FS && FS.feedbackURL && FS.feedbackURL() ? '<p><a href="#" data-mw-feedback>' + (FR ? 'Envoyer un retour (pré-rempli)' : 'Send feedback (pre-filled)') + '</a></p>' : '') + '<p><code>' + esc(String(window.FS_BOOT_ERR).slice(0, 300)) + ' · ' + esc(navigator.userAgent.replace(/^Mozilla\/5\.0 /, '').slice(0, 160)) + '</code></p>'), 1200);
    setTimeout(() => check(false).catch(() => {}), 4000);
    setInterval(() => { if (!document.hidden) check(false).catch(() => {}); }, 5 * 60 * 1000);
  }
  const SIZES = { s: .7, m: 1, l: 1.3, xl: 1.6 };
  function applySize(k) { if (root) root.style.setProperty('--mw-s', String(SIZES[k] || 1)); }
  function setSize(k) {
    const s = settings(); s.mallowSize = k; try { FS_LS.setItem(SKEY, JSON.stringify(s)); } catch (e) {}
    applySize(k); if (root) { blink(); hop(); }
  }
  function setCoat(id) {
    const s = settings(); s.mallowCoat = id; try { FS_LS.setItem(SKEY, JSON.stringify(s)); } catch (e) {}
    if (!root) return;
    const old = root.querySelector('.mw-cat'); if (old) old.outerHTML = catSVG();
    blink(); hop();
  }
  window.FS_MALLOW = { setEnabled, setCoat, setSize, say, active, setDark: on => { if (root) root.classList.toggle('mw-dark', !!on); }, intro: () => { if (!root) setEnabled(true); if (root) { root.hidden = false; intro(); } }, check: () => check(true), _maps: { gradeMap, docMap } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
});
