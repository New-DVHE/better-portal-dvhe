/* Overkill Kibble Defense: the screens (factory floor, research, workshop, pests, dev mode) and the battle, drawn on a
   canvas. The game itself comes from the game file through kibble-core.js; progress is saved by the extension through
   the api the page passes in. Without the game file there's no game, no coins and no XP. */
(function () {
  const C = window.FS_KIBBLE_CORE; if (!C) return;
  const { CELL, COLS, ROWS, DX, DY } = C;
  const W = COLS * CELL, H = ROWS * CELL;
  let TOWERS = {}, ORDER = [], ENEMIES = {}, ITEMS = {}, RESEARCH = [], ZONES = [], FR = {};
  const content = () => { TOWERS = C.TOWERS; ORDER = C.ORDER; ENEMIES = C.ENEMIES; ITEMS = C.ITEMS; RESEARCH = C.RESEARCH; ZONES = C.ZONES; FR = (C.PACK && C.PACK.text && C.PACK.text.fr) || {}; };

  let api = null, root = null, save = null, view = 'floor', battle = null, loop = 0, ui = null;
  let T = s => s;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = n => Math.round(n).toLocaleString(api && api.fr ? 'fr-FR' : 'en-GB');
  const persist = () => api.save(save);
  const TYPE_COL = { default: '#8A8F98', piercing: '#C9A15A', bludgeoning: '#8C6E52', explosive: '#D9541E', fire: '#E8762A', ice: '#5BC0EB', magic: '#9B7BEA' };
  const typeName = t => T({ default: 'Default', piercing: 'Piercing', bludgeoning: 'Bludgeoning', explosive: 'Explosive', fire: 'Fire', ice: 'Ice', magic: 'Magic' }[t] || t);
  const chip = t => '<span class="ok-type" style="--c:' + (TYPE_COL[t] || '#888') + '">' + esc(typeName(t)) + '</span>';

  // ---------- drawing ----------
  const mallowImg = {};
  function mallowPic() {
    const coat = api.coat ? api.coat() : null, key = coat || 'none';
    if (mallowImg[key]) return mallowImg[key];
    // as a picture the drawing needs its namespace and a size, or the canvas can't draw it
    const src = coat ? coat.replace(/^<svg(?![^>]*xmlns=)/, '<svg xmlns="http://www.w3.org/2000/svg"').replace(/^<svg(?![^>]*\swidth=)/, '<svg width="156" height="104"') : '';
    const img = new Image(); if (src) img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
    img.onload = () => { if (root) drawIcons(); };
    mallowImg[key] = img; return img;
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  // one building, centred on (x, y), at scale s; b is the live building (or null for icons)
  function drawB(g, type, x, y, s, b, t) {
    const D = TOWERS[type]; if (!D) return; s = s || 1; t = t || 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    const plate = (c) => { g.fillStyle = 'rgba(0,0,0,.22)'; rr(g, -17, -15, 34, 34, 7); g.fill(); g.fillStyle = c || '#6E747C'; rr(g, -17, -17, 34, 34, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.stroke(); };
    switch (D.role) {
      case 'belt': {
        g.fillStyle = '#3A3F46'; g.fillRect(-20, -20, 40, 40); g.fillStyle = '#4C525A'; g.fillRect(-20, -15, 40, 30);
        g.rotate((b ? b.dir : 0) * Math.PI / 2);
        const off = b ? (t * 40 * (D.speed || 2) / 2) % 13 : 0; g.strokeStyle = '#7E868F'; g.lineWidth = 2.5; g.lineCap = 'round';
        for (let i = -2; i <= 1; i++) { const cx = i * 13 + off; if (cx > 14 || cx < -18) continue; g.beginPath(); g.moveTo(cx - 3, -6); g.lineTo(cx + 3, 0); g.lineTo(cx - 3, 6); g.stroke(); }
        break;
      }
      case 'fab': {
        plate('#3E6E8E'); g.fillStyle = '#2A4A60'; rr(g, -11, -11, 22, 22, 4); g.fill();
        g.strokeStyle = '#9FC4DD'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.stroke();
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + (b && b.out.length < 4 ? t * 2 : 0); g.beginPath(); g.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); g.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); g.stroke(); }
        if (b && b.rec) { g.fillStyle = ITEMS[b.rec].color; g.beginPath(); g.arc(11, -11, 5, 0, 7); g.fill(); g.strokeStyle = '#FFF'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-14, 13, 28 * Math.min(1, b.prog), 2.5); }
        break;
      }
      case 'dist': { plate('#6E5A3E'); g.fillStyle = '#E8C547'; [0, 1, 2, 3].forEach(d => { g.save(); g.rotate(d * Math.PI / 2); g.beginPath(); g.moveTo(9, -4); g.lineTo(15, 0); g.lineTo(9, 4); g.fill(); g.restore(); }); g.fillStyle = '#4A3C28'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); if (b && b.buf.length) { g.fillStyle = ITEMS[b.buf[0]].color; g.beginPath(); g.arc(0, 0, 3.5, 0, 7); g.fill(); } break; }
      case 'ext': { plate('#3E8E6E'); g.strokeStyle = '#DDF5E8'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); g.moveTo(0, -7); g.lineTo(0, 7); g.stroke(); break; }
      case 'boost': {
        const fed = b && b.am > 0; if (fed) { g.shadowColor = D.color; g.shadowBlur = 14; }
        plate(D.color); g.shadowBlur = 0; g.fillStyle = '#FFF6D8';
        if (D.stat === 'rate') { g.beginPath(); g.moveTo(3, -12); g.lineTo(-7, 2); g.lineTo(0, 2); g.lineTo(-3, 12); g.lineTo(7, -2); g.lineTo(0, -2); g.closePath(); g.fill(); }
        else { g.beginPath(); g.moveTo(0, -12); g.lineTo(9, 0); g.lineTo(3, 0); g.lineTo(3, 11); g.lineTo(-3, 11); g.lineTo(-3, 0); g.lineTo(-9, 0); g.closePath(); g.fill(); }
        break;
      }
      default: {
        if (D.hero) {
          g.fillStyle = '#B5523B'; g.beginPath(); g.ellipse(0, 9, 17, 7, 0, 0, 7); g.fill();
          const img = mallowPic(); if (img.complete && img.naturalWidth) g.drawImage(img, -24, -20, 48, 32); else { g.fillStyle = D.color; g.beginPath(); g.arc(0, -2, 11, 0, 7); g.fill(); }
          break;
        }
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(0, 3, 16, 0, 7); g.fill();
        g.fillStyle = '#7A8088'; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.fillStyle = '#9AA0A8'; g.beginPath(); g.arc(0, -1, 13, 0, 7); g.fill();
        g.rotate(b && b.aim != null ? b.aim : -Math.PI / 2);
        g.fillStyle = D.color; g.strokeStyle = D.color; g.lineWidth = 3; g.lineCap = 'round';
        switch (type) {
          case 'ballista': g.beginPath(); g.moveTo(-6, -13); g.quadraticCurveTo(8, 0, -6, 13); g.stroke(); g.strokeStyle = '#3E2A1E'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(16, 0); g.stroke(); g.fillStyle = '#C9C2B4'; g.beginPath(); g.moveTo(20, 0); g.lineTo(14, -3); g.lineTo(14, 3); g.fill(); break;
          case 'catapult': g.fillStyle = '#5A4632'; g.fillRect(-9, -8, 16, 16); g.strokeStyle = '#8C6E52'; g.lineWidth = 4; g.beginPath(); g.moveTo(-4, 0); g.lineTo(14, 0); g.stroke(); g.fillStyle = '#C9A15A'; g.beginPath(); g.arc(15, 0, 5, 0, 7); g.fill(); break;
          case 'flamer': g.fillStyle = '#7A2A12'; rr(g, -11, -7, 14, 14, 3); g.fill(); g.fillStyle = D.color; g.fillRect(2, -3.5, 15, 7); if (b && b.cd > (b.S ? b.S.rate - 0.12 : 0)) { g.fillStyle = 'rgba(255,170,60,.9)'; g.beginPath(); g.moveTo(17, 0); g.lineTo(28, -7); g.lineTo(26, 0); g.lineTo(28, 7); g.fill(); } break;
          case 'ice': g.fillStyle = '#2A6A8A'; rr(g, -11, -7, 14, 14, 3); g.fill(); g.fillStyle = '#CDEFFF'; g.fillRect(2, -3.5, 14, 7); g.fillStyle = D.color; g.beginPath(); g.arc(-4, 0, 4, 0, 7); g.fill(); break;
          case 'mortar': g.fillStyle = '#3A3E46'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.fillStyle = '#1E2024'; g.beginPath(); g.arc(3, 0, 6, 0, 7); g.fill(); break;
          case 'barracks': g.rotate(-(b && b.aim != null ? b.aim : -Math.PI / 2)); g.fillStyle = '#4A5866'; rr(g, -11, -10, 22, 18, 3); g.fill(); g.fillStyle = '#2A323A'; g.fillRect(-5, -2, 10, 10); g.fillStyle = '#7CE0A0'; g.beginPath(); g.arc(0, -13, 2.5, 0, 7); g.fill(); g.strokeStyle = '#2A323A'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, -13); g.stroke(); break;
          case 'missiles': g.fillStyle = '#5A2A20'; rr(g, -10, -11, 20, 22, 3); g.fill(); g.fillStyle = '#1E1C1A'; [[-4, -5], [4, -5], [-4, 5], [4, 5]].forEach(([a, c]) => { g.beginPath(); g.arc(a + 3, c, 2.6, 0, 7); g.fill(); }); break;
          case 'tesla': g.rotate(-(b && b.aim != null ? b.aim : -Math.PI / 2)); g.fillStyle = '#4A3A6A'; g.fillRect(-4, -6, 8, 14); g.strokeStyle = '#C9A15A'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(0, -3 + i * 3, 6, 1.5, 0, 0, 7); g.stroke(); } g.shadowColor = '#B9A8FF'; g.shadowBlur = 12; g.fillStyle = '#D8CCFF'; g.beginPath(); g.arc(0, -10, 5, 0, 7); g.fill(); g.shadowBlur = 0; break;
          default: g.beginPath(); g.arc(8, 0, 6, 0, 7); g.fill();
        }
      }
    }
    g.restore();
    if (b && TOWERS[type].role === 'weapon' && !D.hero) {
      if (b.lvl > 1) { g.fillStyle = '#F5D36A'; for (let i = 0; i < b.lvl - 1; i++) { g.beginPath(); g.arc(x - 15 + i * 6, y - 15, 2.3, 0, 7); g.fill(); } }
      if (b.S && b.S.ammo && b.feedable) { const cap = 8 * b.S.use, k = Math.min(1, b.am / cap); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - 14, y + 15, 28, 3); g.fillStyle = ITEMS[b.S.ammo].color; g.fillRect(x - 14, y + 15, 28 * k, 3); }
      if (b.starved) { g.fillStyle = '#E0533D'; g.beginPath(); g.arc(x + 13, y - 13, 6, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', x + 13, y - 12.5); g.textBaseline = 'alphabetic'; }
    }
  }
  // pests: a handful of shapes, by kind
  const SHAPE = { mouse: 'rodent', rat: 'rodent', frostrat: 'rodent', ratking: 'rodent', roach: 'bug', pigeon: 'bird', raccoon: 'raccoon', salamander: 'lizard', drone: 'drone', vacbot: 'vac', megavac: 'vac', spectre: 'ghost', hoarder: 'ghost' };
  function drawFoe(g, e, t) {
    const D = ENEMIES[e.t], r = D.r, shape = SHAPE[e.t] || 'blob', bob = Math.sin(t * 9 + e.id) * (e.fly ? 3 : 1);
    const ang = e.ang || 0;
    g.save(); g.translate(e.x, e.y + bob - (e.fly ? 8 : 0));
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, e.fly ? 16 : r * 0.7, r * 0.9, r * 0.3, 0, 0, 7); g.fill();
    const body = e.hit > 0 ? '#FFFFFF' : D.color; g.fillStyle = body; g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.3;
    if (D.magic) g.globalAlpha = 0.75 + Math.sin(t * 4 + e.id) * 0.15;
    g.rotate(shape === 'bird' || shape === 'drone' || shape === 'vac' || shape === 'ghost' ? 0 : ang);
    switch (shape) {
      case 'rodent':
        g.strokeStyle = D.color; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(-r * 1.8, -r * 0.6, -r * 2.2, r * 0.2); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.45)';
        g.beginPath(); g.ellipse(0, 0, r * 1.15, r * 0.75, 0, 0, 7); g.fill(); g.stroke();
        g.beginPath(); g.arc(r * 0.55, -r * 0.6, r * 0.38, 0, 7); g.arc(r * 0.55, r * 0.6, r * 0.38, 0, 7); g.fill();
        g.fillStyle = '#E8A0A0'; g.beginPath(); g.arc(r * 1.15, 0, Math.max(1.5, r * 0.14), 0, 7); g.fill();
        if (D.boss) { g.fillStyle = '#F5C542'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(-r * 0.1, i * r * 0.35 - 3); g.lineTo(-r * 0.75, i * r * 0.35); g.lineTo(-r * 0.1, i * r * 0.35 + 3); g.fill(); } }
        break;
      case 'bug': g.strokeStyle = '#2A1A0E'; g.lineWidth = 1.3; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * r * 0.4, -r * 0.5); g.lineTo(i * r * 0.5 + Math.sin(t * 20 + i) * 2, -r * 1.1); g.moveTo(i * r * 0.4, r * 0.5); g.lineTo(i * r * 0.5 - Math.sin(t * 20 + i) * 2, r * 1.1); g.stroke(); }
        g.beginPath(); g.ellipse(0, 0, r * 1.2, r * 0.65, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.stroke(); g.beginPath(); g.moveTo(-r * 0.6, 0); g.lineTo(r * 0.8, 0); g.stroke(); break;
      case 'bird': { const f = Math.sin(t * 14 + e.id) * 5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-r * 1.2, -7 - f, -r * 2, 2); g.quadraticCurveTo(-r, 0, 0, 4); g.quadraticCurveTo(r, 0, r * 2, 2); g.quadraticCurveTo(r * 1.2, -7 - f, 0, 0); g.fill(); g.beginPath(); g.arc(0, 0, r * 0.7, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#E8A93A'; g.beginPath(); g.moveTo(r * 0.6, -2); g.lineTo(r * 1.1, 0); g.lineTo(r * 0.6, 2); g.fill(); break; }
      case 'raccoon': g.beginPath(); g.ellipse(0, 0, r * 1.1, r * 0.85, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#2A2C30'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-r * 1.3 - i * 4, 0, 2.5, 0, 7); g.stroke(); } g.fillStyle = '#2A2C30'; g.fillRect(r * 0.2, -r * 0.45, r * 0.6, r * 0.9); break;
      case 'lizard': g.beginPath(); g.moveTo(-r * 2, 0); g.quadraticCurveTo(-r, -r * 0.6 + Math.sin(t * 10) * 2, 0, -r * 0.55); g.quadraticCurveTo(r * 1.4, 0, 0, r * 0.55); g.quadraticCurveTo(-r, r * 0.6, -r * 2, 0); g.fill(); g.stroke(); g.fillStyle = '#FFE08A'; [[-0.5, -0.3], [-1, 0.25], [0.2, 0.2]].forEach(([a, c]) => { g.beginPath(); g.arc(a * r, c * r, 1.6, 0, 7); g.fill(); }); break;
      case 'drone': g.fillStyle = '#2A3242'; g.fillRect(-r * 0.6, -r * 0.6, r * 1.2, r * 1.2); g.fillStyle = 'rgba(200,210,230,.5)'; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => { g.beginPath(); g.ellipse(a * r * 0.85, c * r * 0.85, r * 0.55, r * 0.18, t * 30, 0, 7); g.fill(); }); g.fillStyle = '#E0533D'; g.beginPath(); g.arc(0, 0, 2.5, 0, 7); g.fill(); break;
      case 'vac': g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#5A6068'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r * 0.65, 0, 7); g.stroke(); g.fillStyle = D.boss ? '#E0533D' : '#7CE0A0'; g.beginPath(); g.arc(0, -r * 0.35, D.boss ? 4 : 2.5, 0, 7); g.fill(); break;
      case 'ghost': g.shadowColor = '#B9C8FF'; g.shadowBlur = 14; g.beginPath(); g.arc(0, -r * 0.2, r * 0.85, Math.PI, 0); g.lineTo(r * 0.85, r * 0.8); for (let i = 0; i < 4; i++) g.lineTo(r * 0.85 - (i + 0.5) * r * 0.425, r * (i % 2 ? 0.8 : 0.5) + Math.sin(t * 6 + i) * 2); g.lineTo(-r * 0.85, r * 0.8); g.closePath(); g.fill(); g.shadowBlur = 0;
        g.beginPath(); g.moveTo(-r * 0.75, -r * 0.6); g.lineTo(-r * 0.45, -r * 1.25); g.lineTo(-r * 0.15, -r * 0.85); g.moveTo(r * 0.75, -r * 0.6); g.lineTo(r * 0.45, -r * 1.25); g.lineTo(r * 0.15, -r * 0.85); g.fill(); g.fillStyle = '#3A3C6A'; g.beginPath(); g.arc(-r * 0.3, -r * 0.2, 2.2, 0, 7); g.arc(r * 0.3, -r * 0.2, 2.2, 0, 7); g.fill(); break;
      default: g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
    }
    g.globalAlpha = 1;
    if (shape === 'rodent' || shape === 'raccoon' || shape === 'lizard') { g.fillStyle = D.boss ? '#FFD25A' : '#1A1A1A'; g.beginPath(); g.arc(r * 0.75, -r * 0.25, Math.max(1.2, r * 0.11), 0, 7); g.arc(r * 0.75, r * 0.25, Math.max(1.2, r * 0.11), 0, 7); g.fill(); }
    g.restore();
    if (e.frozen) { g.fillStyle = 'rgba(190,235,255,.55)'; g.beginPath(); g.arc(e.x, e.y, r + 3, 0, 7); g.fill(); }
    if (e.burnT > 0) { g.fillStyle = 'rgba(255,140,40,' + (0.5 + Math.sin(t * 20 + e.id) * 0.3) + ')'; g.beginPath(); g.moveTo(e.x - 4, e.y - r); g.quadraticCurveTo(e.x, e.y - r - 10, e.x + 4, e.y - r); g.fill(); }
    if (e.hp < e.max) {
      const w = Math.max(18, r * 2), y = e.y - r - (e.fly ? 20 : 9);
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(e.x - w / 2, y, w, 4);
      g.fillStyle = e.hp / e.max > 0.5 ? '#6BCB5A' : e.hp / e.max > 0.25 ? '#E8C547' : '#E0533D'; g.fillRect(e.x - w / 2, y, w * Math.max(0, e.hp / e.max), 4);
      if (e.slowT > 0) { g.fillStyle = '#5BC0EB'; g.fillRect(e.x - w / 2, y + 5, w, 2); }
    }
  }
  function drawMap(g, B) {
    const P = ZONES[B.z - 1].pal, map = B.map;
    g.fillStyle = P[0]; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,.04)'; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if ((x + y) % 2) g.fillRect(x * CELL, y * CELL, CELL, CELL);
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.beginPath(); for (let x = 1; x < COLS; x++) { g.moveTo(x * CELL, 0); g.lineTo(x * CELL, H); } for (let y = 1; y < ROWS; y++) { g.moveTo(0, y * CELL); g.lineTo(W, y * CELL); } g.stroke();
    // the pests' lane, painted on the floor with safety stripes
    const line = (w, c, dash) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.lineJoin = 'miter'; if (dash) g.setLineDash(dash); g.beginPath(); map.segs.forEach((s, i) => { if (!i) g.moveTo(s.ax, s.ay); g.lineTo(s.bx, s.by); }); g.stroke(); g.setLineDash([]); };
    line(CELL, '#E8C547', [12, 12]); line(CELL - 6, P[2]); line(CELL - 14, P[3]);
    g.setLineDash([3, 16]); line(2, 'rgba(0,0,0,.12)'); g.setLineDash([]);
    map.deco.forEach(d => {
      const x = d.x * CELL, y = d.y * CELL;
      if (d.k === 'pillar') { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 9, y + 11, 26, 26); g.fillStyle = '#5E646C'; g.fillRect(x + 7, y + 7, 26, 26); g.save(); g.beginPath(); g.rect(x + 7, y + 25, 26, 8); g.clip(); g.fillStyle = '#E8C547'; g.fillRect(x + 7, y + 25, 26, 8); g.fillStyle = '#2A2C30'; for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo(x + 7 + i * 8, y + 33); g.lineTo(x + 11 + i * 8, y + 25); g.lineTo(x + 15 + i * 8, y + 25); g.lineTo(x + 11 + i * 8, y + 33); g.fill(); } g.restore(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 7, y + 7, 26, 4); }
      else { g.fillStyle = '#A07A4A'; g.fillRect(x + 5, y + 8, 30, 24); g.fillStyle = '#7A5A32'; [0, 1, 2].forEach(i => g.fillRect(x + 5, y + 9 + i * 9, 30, 2)); g.fillStyle = '#C9A86A'; g.fillRect(x + 9, y + 4, 22, 12); }
    });
    // the kibble silo at the lane's end
    const end = map.path[map.path.length - 1], ly = end[1] * CELL + CELL / 2;
    g.fillStyle = '#B5523B'; rr(g, W - 18, ly - 22, 16, 44, 6); g.fill(); g.fillStyle = '#C9A15A'; [[-10, -8], [-9, 4], [-12, 14]].forEach(([a, c]) => { g.beginPath(); g.arc(W + a, ly + c, 3, 0, 7); g.fill(); });
  }
  function drawFx(g, B) {
    B.fx.forEach(f => {
      const a = Math.max(0, Math.min(1, f.t / 0.3));
      switch (f.k) {
        case 'shot': g.strokeStyle = 'rgba(60,50,40,' + a + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x2, f.y2); g.stroke(); break;
        case 'frostline': g.strokeStyle = 'rgba(160,225,255,' + a + ')'; g.lineWidth = 5; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x2, f.y2); g.stroke(); break;
        case 'paw': g.fillStyle = 'rgba(255,240,220,' + a + ')'; [[-5, -4], [0, -7], [5, -4], [0, 2]].forEach(([dx, dy], i) => { g.beginPath(); g.arc(f.x2 + dx, f.y2 + dy, i === 3 ? 4 : 2.2, 0, 7); g.fill(); }); break;
        case 'bolt': g.strokeStyle = f.fed ? 'rgba(255,210,90,' + a + ')' : 'rgba(230,220,200,' + a + ')'; g.lineWidth = f.fed ? 4 : 2.5; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x2, f.y2); g.stroke(); break;
        case 'zap': g.save(); g.shadowColor = '#B9A8FF'; g.shadowBlur = 10; g.strokeStyle = 'rgba(225,215,255,' + a + ')'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(f.x, f.y); for (let i = 1; i < 5; i++) { const k = i / 5; g.lineTo(f.x + (f.x2 - f.x) * k + (Math.random() - 0.5) * 10, f.y + (f.y2 - f.y) * k + (Math.random() - 0.5) * 10); } g.lineTo(f.x2, f.y2); g.stroke(); g.restore(); break;
        case 'boom': g.fillStyle = 'rgba(255,150,60,' + a * 0.55 + ')'; g.beginPath(); g.arc(f.x, f.y, f.r * (1.15 - a * 0.4), 0, 7); g.fill(); break;
        case 'thud': g.fillStyle = 'rgba(140,110,82,' + a * 0.45 + ')'; g.beginPath(); g.arc(f.x, f.y, f.r * (1.1 - a * 0.3), 0, 7); g.fill(); break;
        case 'flame': g.fillStyle = 'rgba(255,130,40,' + a * 0.22 + ')'; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); break;
        case 'frost': g.fillStyle = 'rgba(160,225,255,' + a * 0.25 + ')'; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); break;
        case 'arc': g.strokeStyle = 'rgba(200,185,255,' + a + ')'; g.lineWidth = 2; g.beginPath(); g.arc(f.x, f.y, f.r * (1 - a * 0.4), 0, 7); g.stroke(); break;
        case 'punch': g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.beginPath(); g.arc(f.x, f.y, 6 * (1.4 - a), 0, 7); g.fill(); break;
        case 'scrapfx': g.fillStyle = 'rgba(120,130,140,' + a + ')'; for (let i = 0; i < 4; i++) g.fillRect(f.x + Math.cos(i * 1.7) * 10 * (1 - a), f.y + Math.sin(i * 1.7) * 10 * (1 - a), 3, 3); break;
        case 'coin': g.fillStyle = 'rgba(232,197,71,' + Math.min(1, f.t * 2) + ')'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText('+' + f.v, f.x, f.y - 16 - (0.7 - f.t) * 28); break;
        case 'leak': g.strokeStyle = 'rgba(224,83,61,' + f.t + ')'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); break;
      }
    });
    B.shots.forEach(s => { const k = Math.min(1, s.t / s.dur), x = s.x + (s.tx - s.x) * k, y = s.y + (s.ty - s.y) * k - (s.arc ? Math.sin(k * Math.PI) * 40 : 0);
      g.fillStyle = s.k === 'missile' ? '#E0533D' : '#3A3530'; g.beginPath(); g.arc(x, y, s.k === 'missile' ? 3 : 4.5, 0, 7); g.fill(); if (s.k === 'missile') { g.strokeStyle = 'rgba(220,220,220,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (s.tx - s.x) * 0.08, y - (s.ty - s.y) * 0.08); g.stroke(); } });
    if (B.purr > 0) { g.fillStyle = 'rgba(245,197,66,' + 0.07 * Math.min(1, B.purr) + ')'; g.fillRect(0, 0, W, H); }
  }

  // ---------- screens ----------
  const lvl = () => C.levelOf(save.xpTotal);
  function header() {
    const L = lvl(), pct = Math.round(L.into / L.need * 100);
    return '<div class="fl-head"><div class="fl-title"><span class="ok-logo" aria-hidden="true"></span><div><h2>' + T('Overkill Kibble Defense') + '</h2><p>' + T('Each class you validate gives 5 coins and 1 XP. Waves give a bit of XP; every round won gives a paw token.') + '</p></div></div>'
      + '<div class="fl-stats"><div class="fl-coins" title="' + esc(T('Coins')) + '"><span class="fl-coin" aria-hidden="true"></span><b>' + fmt(save.coins) + '</b><small>' + T('coins') + '</small></div>'
      + '<div class="fl-coins" title="XP"><span class="ok-xp" aria-hidden="true">✦</span><b>' + fmt(save.xp) + '</b><small>XP</small></div>'
      + '<div class="fl-coins" title="' + esc(T('Paw tokens')) + '"><span class="ok-paw" aria-hidden="true">🐾</span><b>' + fmt(save.paw) + '</b><small>' + T('paw tokens') + '</small></div>'
      + '<div class="fl-lvl"><b>' + T('Level') + ' ' + L.level + '</b><div class="fl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div><small>' + fmt(L.into) + ' / ' + fmt(L.need) + ' XP · ' + T('all-time') + '</small></div></div></div>'
      + '<div class="ok-tabrow"><div class="fs-seg fl-tabs" role="tablist">' + [['floor', 'Factory floor'], ['research', 'Research'], ['workshop', 'Workshop'], ['pests', 'Pests']].concat(save.dev.on ? [['dev', 'Dev mode']] : []).map(([k, l]) => '<button type="button" role="tab" data-fl-view="' + k + '" aria-selected="' + (view === k) + '">' + T(l) + '</button>').join('') + '</div>'
      + (C.DEV ? '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost ok-devt" data-ok-dev aria-pressed="' + save.dev.on + '">' + T(save.dev.on ? 'Leave dev mode' : 'Dev mode') + '</button>' : '') + '</div>';
  }
  const stars = n => '<span class="fl-stars" aria-label="' + n + ' ' + T('stars') + '">' + [0, 1, 2].map(i => '<i class="' + (i < n ? 'on' : '') + '">★</i>').join('') + '</span>';
  function floorHTML() {
    const out = [];
    for (let z = 1; z <= ZONES.length; z++) {
      const Z = ZONES[z - 1];
      if (!C.zoneOpen(save, z)) {
        // only the next zone shows, and only as a door
        const prev = ZONES[z - 2], needLvl = (Z.level || 1) > lvl().level, needMap = !C.cleared(save, z - 1, prev.maps.length - 1);
        out.push('<section class="fl-ch fl-locked ok-door"><div class="fl-ch-h"><small>' + T('Zone') + ' ' + z + '</small><h3>???</h3><span class="fl-lock">🔒 ' + [needMap ? esc(T('Win') + ' “' + T(prev.maps[prev.maps.length - 1]) + '”') : '', needLvl ? esc(T('Reach level') + ' ' + Z.level) : ''].filter(Boolean).join(' · ') + '</span></div></section>');
        break;
      }
      let maps = '';
      for (let m = 0; m < Z.maps.length; m++) {
        const open = C.mapOpen(save, z, m), rec = save.maps[z + '-' + m];
        if (!open) { maps += '<button type="button" class="fl-map" disabled><b>???</b><small>' + T('Win the map before') + '</small><span class="fl-go">' + T('Locked') + '</span></button>'; break; }
        maps += '<button type="button" class="fl-map" data-fl-play="' + z + '-' + m + '"><b>' + esc(T(Z.maps[m])) + '</b><small>' + Z.waves + ' ' + T('waves') + (m === Z.maps.length - 1 && C.RULES.bosses[z] ? ' · ' + T('Boss') : '') + '</small>' + stars(rec ? rec.stars : 0) + '<span class="fl-go">' + T(rec && rec.clears ? 'Replay' : 'Play') + '</span></button>';
      }
      out.push('<section class="fl-ch" style="--p0:' + Z.pal[0] + '"><div class="fl-ch-h"><small>' + T('Zone') + ' ' + z + '</small><h3>' + esc(T(Z.name)) + '</h3></div><p class="ok-lore">' + esc((api.fr && Z.lore_fr) || Z.lore) + '</p><div class="fl-maps">' + maps + '</div></section>');
    }
    return '<p class="fl-note">' + T('Win a round to earn a paw token. Paw tokens and coins pay for research; XP and coins pay for the workshop.') + '</p><div class="fl-chapters">' + out.reverse().join('') + '</div>';
  }
  function researchHTML() {
    const top = C.topZone(save);
    return '<p class="fl-note">' + T('Research unlocks new buildings and recipes. Some of it only shows up once you reach deeper into the factory.') + '</p><div class="ok-research">' + RESEARCH.map(x => {
      const st = C.canResearch(save, x), hidden = x.zone && top < x.zone && !(C.DEV && save.dev.reveal) && st !== 'done';
      if (hidden) return '<article class="ok-node fl-locked"><h3>???</h3><p>' + T('Found deeper in the factory') + ' (' + T('Zone') + ' ' + x.zone + ')</p></article>';
      const need = (x.needs || []).filter(n => !save.research[n]).map(n => esc(T(RESEARCH.find(y => y.id === n).name)));
      const icons = (x.gives || []).map(k => '<canvas width="80" height="80" data-ok-icon="' + k + '" aria-hidden="true"></canvas>').join('') + (x.recipes || []).map(k => '<span class="ok-item" style="--c:' + ITEMS[k].color + '" title="' + esc(T(ITEMS[k].name)) + '"></span>').join('');
      const act = st === 'done' ? '<span class="ok-done">✓ ' + T('Done') + '</span>' : st === 'needs' ? '<span class="fl-lock">🔒 ' + T('Needs') + ' ' + need.join(', ') + '</span>'
        : '<button type="button" class="fs-btn fs-btn-s" data-ok-res="' + x.id + '"' + (st === 'ok' ? '' : ' disabled') + '>' + T('Research') + ' · 🐾 ' + x.paw + ' · <span class="fl-coin" aria-hidden="true"></span> ' + fmt(x.coins) + '</button>';
      return '<article class="ok-node' + (st === 'done' ? ' ok-has' : st === 'needs' ? ' fl-locked' : '') + '"><div class="ok-nicons">' + icons + '</div><h3>' + esc(T(x.name)) + '</h3><p>' + esc(T(x.d)) + '</p>' + act + '</article>';
    }).join('') + '</div>';
  }
  function statLine(k) {
    const D = TOWERS[k], bits = [];
    if (D.role === 'weapon') {
      bits.push(chip(D.type)); bits.push(T('Damage') + ' <b>' + D.dmg + '</b>'); bits.push(T('Every') + ' <b>' + D.rate + ' s</b>'); bits.push(T('Range') + ' <b>' + D.range + '</b>');
      bits.push(T(D.air ? 'Hits flyers' : 'Ground only'));
      if (D.ammo) bits.push((D.need ? T('Needs') : T('Fed with')) + ' <span class="ok-item" style="--c:' + ITEMS[D.ammo].color + '"></span> ' + esc(T(ITEMS[D.ammo].name)) + (D.need ? '' : ' (×' + D.fed + ')'));
    }
    bits.push(T('Cost in battle') + ' <b>' + D.cost + '</b> ' + T('scrap'));
    return '<p class="ok-stats">' + bits.join(' · ') + '</p>';
  }
  function workshopHTML() {
    const weapons = ORDER.filter(k => TOWERS[k].role === 'weapon'), mine = weapons.filter(k => C.owned(save, k)), more = weapons.length - mine.length;
    return '<p class="fl-note">' + T('Each weapon has three branches. Only one can be developed at a time; switching gives back 60% of what you spent on it.') + '</p><div class="ok-shop">' + mine.map(k => {
      const D = TOWERS[k], t = save.trees[k], ref = C.refundOf(t);
      const br = Object.keys(D.tree).map(b => {
        const B = D.tree[b], n = t && t.b === b ? t.n : 0, st = C.canTier(save, k, b), cost = n < 3 ? C.tierCost(k, n) : null;
        return '<div class="ok-branch' + (t && t.n && t.b === b ? ' ok-on' : t && t.n ? ' ok-off' : '') + '"><b>' + esc(T(B.name)) + '</b><ol>' + B.tiers.map((x, i) => '<li class="' + (i < n ? 'ok-got' : '') + '">' + esc(T(x.d)) + '</li>').join('') + '</ol>'
          + (st === 'max' ? '<span class="ok-done">✓ ' + T('Complete') + '</span>' : st === 'other' ? '<span class="fl-lock">' + T('Another branch is developed') + '</span>'
            : '<button type="button" class="fs-btn fs-btn-s' + (n ? '' : ' fs-btn-ghost') + '" data-ok-tier="' + k + ':' + b + '"' + (st === 'ok' ? '' : ' disabled') + '>' + T(n ? 'Next tier' : 'Develop') + ' · ✦ ' + cost.xp + ' · <span class="fl-coin" aria-hidden="true"></span> ' + cost.coins + '</button>') + '</div>';
      }).join('');
      return '<article class="ok-wcard"><div class="ok-whead"><canvas width="96" height="96" data-ok-icon="' + k + '" aria-hidden="true"></canvas><div><h3>' + esc(T(D.name)) + '</h3><p>' + esc(T(D.blurb)) + '</p>' + statLine(k) + '</div></div><div class="ok-branches">' + br + '</div>'
        + (t && t.n ? '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-ok-respec="' + k + '">' + T('Switch branch') + ' · ' + T('get back') + ' ✦ ' + ref.xp + ' · ' + ref.coins + ' ' + T('coins') + '</button>' : '') + '</article>';
    }).join('') + '</div>' + (more ? '<p class="fl-note">' + T('More weapons come from research.') + ' (' + more + ')</p>' : '');
  }
  function pestsHTML() {
    const top = C.topZone(save), seenIn = k => { const i = ZONES.findIndex(z => z.pool.includes(k)); if (i >= 0) return i + 1; const b = Object.keys(C.RULES.bosses).find(z => C.RULES.bosses[z] === k); return b ? +b : 99; };
    const rows = Object.keys(ENEMIES).map(k => {
      const E = ENEMIES[k], z = seenIn(k), seen = (C.DEV && save.dev.reveal) || z <= top;
      if (!seen) return '';
      const grp = (lbl, f) => { const ts = Object.keys(E.res).filter(t => f(E.res[t])); return ts.length ? '<span class="ok-resg">' + lbl + ' ' + ts.map(chip).join(' ') + '</span>' : ''; };
      const res = grp(T('immune to'), v => v === 0) + grp(T('resists'), v => v > 0 && v < 1) + grp(T('weak to'), v => v > 1);
      return '<li><canvas width="64" height="64" data-ok-foe="' + k + '" aria-hidden="true"></canvas><div><b>' + esc(T(E.name)) + '</b><small>' + [E.boss ? T('Boss') : '', E.fly ? T('Flies') : '', E.magic ? T('Spectral: only magic hurts it') : ''].filter(Boolean).join(' · ') + '</small><span class="ok-res">' + res + '</span></div></li>';
    }).join('');
    return '<p class="fl-note">' + T('Damage types matter. Some pests shrug off a type, some take double; spectral ones only feel magic, and magic only touches them.') + '</p><ul class="fl-foes ok-pests">' + rows + '</ul>';
  }
  function devHTML() {
    const btn = (k, l) => '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-ok-devdo="' + k + '">' + T(l) + '</button>';
    return '<div class="ok-devbox"><p class="fl-note">' + T('Dev mode is for testing. Changes here are real: they go into your save.') + '</p><div class="ok-devrow">' + btn('coins', '+1,000 coins') + btn('xp', '+500 XP') + btn('paw', '+20 paw tokens') + btn('research', 'Research everything')
      + btn('reveal', save.dev.reveal ? 'Hide locked maps again' : 'Open every map') + btn('clear', 'Win every map (3 stars)') + btn('trees', 'Reset every workshop tree') + '</div><div class="ok-devrow">' + btn('reset', 'Reset progress (keeps validated classes)') + '</div></div>';
  }
  function drawIcons() {
    if (!root) return;
    root.querySelectorAll('[data-ok-icon]').forEach(cv => { const g = cv.getContext('2d'), s = cv.width / 48; g.clearRect(0, 0, cv.width, cv.height); drawB(g, cv.dataset.okIcon, cv.width / 2, cv.height / 2, s * 0.95, null, 0); });
    root.querySelectorAll('[data-ok-foe]').forEach(cv => { const g = cv.getContext('2d'), k = cv.dataset.okFoe, E = ENEMIES[k]; g.clearRect(0, 0, 64, 64); const s = Math.min(1.3, 18 / E.r); g.save(); g.translate(32, 34); g.scale(s, s); drawFoe(g, { t: k, x: 0, y: 0, id: 1, hp: 1, max: 1, fly: !!E.fly, hit: 0, ang: 0 }, 0); g.restore(); });
  }
  function showMenu() {
    cancelAnimationFrame(loop); battle = null; ui = null;
    const body = view === 'research' ? researchHTML() : view === 'workshop' ? workshopHTML() : view === 'pests' ? pestsHTML() : view === 'dev' && save.dev.on ? devHTML() : floorHTML();
    root.innerHTML = '<div class="fl ok">' + header() + '<div class="fl-view">' + body + '</div></div>';
    drawIcons(); mallowPic();
  }

  // ---------- battle ----------
  function startBattle(z, m) {
    battle = C.newBattle(z, m, C.profile(save), save.dev.on);
    const owned = battle.prof.owned;
    ui = { tool: null, dir: 0, sel: null, hover: null, paused: false, speed: save.opts.speed || 1, auto: !!save.opts.auto, autoT: 0, msg: T('Pick a building below, then click the floor next to the lane.'), last: 0, done: false, drag: null };
    const Z = ZONES[z - 1];
    root.innerHTML = '<div class="fl fl-battle ok"><div class="fl-bhead"><div><small>' + T('Zone') + ' ' + z + ' · ' + esc(T(Z.name)) + '</small><h2>' + esc(T(Z.maps[m])) + '</h2></div><div class="fl-hud" id="fl-hud"></div></div>'
      + '<div class="ok-bgrid"><div class="fl-stage ok-stage"><canvas id="fl-cv" width="' + W + '" height="' + H + '" tabindex="0" aria-label="' + esc(T('Overkill Kibble Defense')) + '"></canvas><div class="fl-over" id="fl-over" hidden></div></div>'
      + '<aside class="ok-side"><div class="fl-ctrl"><button type="button" class="fs-btn" data-fl-wave>▶ ' + T('Next wave') + '</button>' + (owned.includes('mallow') ? '<button type="button" class="fs-btn fs-btn-ghost" data-fl-purr>🐾 ' + T('Purr') + '</button>' : '')
      + '<div class="fs-seg" role="group" aria-label="' + T('Speed') + '">' + [1, 2, 3].concat(battle.dev ? [10] : []).map(s => '<button type="button" data-fl-speed="' + s + '" aria-pressed="' + (ui.speed === s) + '">×' + s + '</button>').join('') + '</div>'
      + '<label class="fs-check"><input type="checkbox" data-fl-auto' + (ui.auto ? ' checked' : '') + '> ' + T('Auto') + '</label><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-fl-pause>' + T('Pause') + '</button><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-fl-leave>' + T('Leave') + '</button></div>'
      + '<div class="fl-build ok-palette" id="ok-pal"></div><div class="fl-panel" id="fl-panel"></div>' + (battle.dev ? '<div class="ok-devbar"><b>' + T('Dev') + '</b><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-ok-bd="scrap">+1,000 ' + T('scrap') + '</button><label class="fs-check"><input type="checkbox" data-ok-bdc="free"> ' + T('Free building') + '</label><label class="fs-check"><input type="checkbox" data-ok-bdc="god"> ' + T('Invincible') + '</label>'
        + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-ok-bd="win">' + T('Win this wave') + '</button><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-ok-bd="last">' + T('Skip to the last wave') + '</button>'
        + '<select class="ok-spawn" data-ok-spawn aria-label="' + esc(T('Spawn a pest')) + '">' + Object.keys(ENEMIES).map(k => '<option value="' + k + '">' + esc(T(ENEMIES[k].name)) + '</option>').join('') + '</select><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-ok-bd="spawn">' + T('Spawn') + '</button></div>' : '')
      + '<details class="fl-keys"><summary>' + T('Keyboard') + '</summary>' + T('Space: next wave · 1–9: pick a building · R: turn a conveyor · U: upgrade · S: sell · Esc or right-click: cancel · drag to lay conveyors') + '</details></aside></div></div>';
    const cv = root.querySelector('#fl-cv'), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ui.g = cv.getContext('2d'); ui.g.scale(dpr, dpr); ui.cv = cv;
    const cellAt = ev => { const r = cv.getBoundingClientRect(); return [Math.floor((ev.clientX - r.left) / r.width * COLS), Math.floor((ev.clientY - r.top) / r.height * ROWS)]; };
    cv.addEventListener('mousemove', ev => { const c = cellAt(ev); ui.hover = c; if (ui.drag && ev.buttons & 1) dragTo(c); });
    cv.addEventListener('mouseleave', () => { ui.hover = null; });
    cv.addEventListener('mousedown', ev => { if (ev.button !== 0) return; const c = cellAt(ev); cv.focus(); if (ui.tool && TOWERS[ui.tool].role === 'belt') { ui.drag = { last: c }; buildAt(c[0], c[1]); } else ui.drag = null; });
    window.addEventListener('mouseup', ui.up = () => { if (ui) ui.drag = null; });
    cv.addEventListener('click', ev => { const [x, y] = cellAt(ev); if (ui.tool && TOWERS[ui.tool].role === 'belt') return; clickCell(x, y); });
    cv.addEventListener('contextmenu', ev => { ev.preventDefault(); ui.tool = null; ui.sel = null; palette(); panel(); });
    cv.addEventListener('keydown', onKey);
    palette(); panel(); hud(); ui.last = performance.now(); loop = requestAnimationFrame(frame);
  }
  const ARROWS = ['→', '↓', '←', '↑'];
  function palette() {
    const P = root.querySelector('#ok-pal'); if (!P || !battle) return;
    const B = battle;
    P.innerHTML = B.prof.owned.map((k, i) => { const D = TOWERS[k], no = (B.scrap < D.cost && !(B.dev && B.dev.free)) || (D.unique && B.b.some(o => o.type === k));
      return '<button type="button" class="fl-bt' + (ui.tool === k ? ' ok-tool' : '') + '" data-ok-tool="' + k + '"' + (no ? ' disabled' : '') + ' aria-pressed="' + (ui.tool === k) + '" title="' + esc(T(D.name)) + '"><canvas width="72" height="72" data-ok-icon="' + k + '" aria-hidden="true"></canvas><span class="fs-sr">' + esc(T(D.name)) + '</span><small>' + (i < 9 ? '<kbd>' + (i + 1) + '</kbd> ' : '') + D.cost + '</small></button>'; }).join('');
    drawIcons();
  }
  function clickCell(x, y) {
    const B = battle; if (!B || B.over) return;
    const b = C.at(B, x, y);
    if (ui.tool && !b) { buildAt(x, y); return; }
    ui.tool = null; ui.sel = b || null; if (!b) ui.msg = T('Pick a building below, then click the floor next to the lane.');
    palette(); panel();
  }
  function buildAt(x, y) {
    const B = battle, r = C.place(B, ui.tool, x, y, ui.dir);
    if (r === 'ok') { ui.sel = null; if (TOWERS[ui.tool].role === 'weapon' || TOWERS[ui.tool].role === 'fab') { ui.sel = C.at(B, x, y); if (TOWERS[ui.tool].unique || B.scrap < TOWERS[ui.tool].cost) ui.tool = null; } }
    else if (!(r === 'cell' && C.at(B, x, y))) ui.msg = T(r === 'scrap' ? 'Not enough scrap.' : r === 'unique' ? 'Only one Mallow per battle.' : 'Can’t build here.');
    palette(); panel();
  }
  // laying a conveyor line: each new cell turns the previous belt towards it
  function dragTo(c) {
    const d = ui.drag; if (!d || (c[0] === d.last[0] && c[1] === d.last[1])) return;
    const dx = c[0] - d.last[0], dy = c[1] - d.last[1]; if (Math.abs(dx) + Math.abs(dy) !== 1) { d.last = c; return; }
    const dir = dx === 1 ? 0 : dy === 1 ? 1 : dx === -1 ? 2 : 3, prev = C.at(battle, d.last[0], d.last[1]);
    if (prev && TOWERS[prev.type].role === 'belt') C.rotate(battle, prev, dir);
    ui.dir = dir; buildAt(c[0], c[1]); d.last = c;
  }
  const n1 = v => v >= 10 ? Math.round(v) : (Math.round(v * 10) / 10);
  function panel() {
    const P = root.querySelector('#fl-panel'); if (!P || !battle) return;
    const B = battle, b = ui.sel;
    if (!b || !B.b.includes(b)) { const D = ui.tool && TOWERS[ui.tool]; P.innerHTML = D ? '<div class="fl-tsel"><div><b>' + esc(T(D.name)) + (D.role === 'belt' ? ' ' + ARROWS[ui.dir] : '') + '</b><small>' + esc(T(D.blurb)) + '</small></div></div>' : '<p class="fl-msg">' + esc(ui.msg) + '</p>'; return; }
    const D = TOWERS[b.type]; let info = '', acts = '';
    if (D.role === 'weapon') {
      const S = C.weaponStats(B, b), up = C.upCost(b);
      info = chip(S.type) + ' · ' + T('Damage') + ' ' + n1(S.dmg) + (S.multi > 1 ? ' ×' + S.multi : '') + (S.burst > 1 ? ' ×' + S.burst : '') + ' · ' + T('Every') + ' ' + S.rate.toFixed(2) + ' s · ' + T('Range') + ' ' + n1(S.range)
        + (S.rateB ? ' · <b class="ok-plus">+' + Math.round(S.rateB * 100) + '% ' + T('speed') + '</b>' : '') + (S.dmgB ? ' · <b class="ok-plus">+' + Math.round(S.dmgB * 100) + '% ' + T('damage') + '</b>' : '')
        + (S.ammo && (S.need || B.prof.owned.includes('fab')) ? ' · <span class="ok-item" style="--c:' + ITEMS[S.ammo].color + '"></span> ' + Math.floor(b.am) + ' ' + T('shots') + (S.need && b.am < 1 ? ' · <b class="ok-warn">' + T('Not fed: it can’t fire') + '</b>' : '') : '') + ' · ' + T('Damage dealt') + ' ' + fmt(b.dealt);
      if (!D.hero) acts = up ? '<button type="button" class="fs-btn fs-btn-s" data-fl-up' + (B.scrap < up ? ' disabled' : '') + '>⬆ ' + T('Upgrade') + ' · ' + up + '</button>' : '<span class="fl-max">' + T('Max level') + '</span>';
    } else if (D.role === 'fab') {
      info = T('Makes') + ' ' + (b.rec ? '<span class="ok-item" style="--c:' + ITEMS[b.rec].color + '"></span> ' + esc(T(ITEMS[b.rec].name)) : '—') + ' · ' + T('one every') + ' ' + (b.rate ? (1 / b.rate).toFixed(1) : '—') + ' s · ' + T('ready') + ' ' + b.out.length;
      acts = B.prof.recipes.length ? '<div class="ok-recs" role="group" aria-label="' + esc(T('Recipe')) + '">' + B.prof.recipes.map(k => '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-ok-rec="' + k + '" aria-pressed="' + (b.rec === k) + '"><span class="ok-item" style="--c:' + ITEMS[k].color + '"></span> ' + esc(T(ITEMS[k].name)) + '</button>').join('') + '</div>' : '<span class="fl-msg">' + T('No recipe yet: research one.') + '</span>';
    } else if (D.role === 'belt') { info = T('Direction') + ' ' + ARROWS[b.dir] + (b.item ? ' · ' + T('carrying') + ' <span class="ok-item" style="--c:' + ITEMS[b.item.k].color + '"></span>' : ''); acts = '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-ok-rot>↻ ' + T('Turn') + '</button>'; }
    else if (D.role === 'boost') { C.clusters(B); info = '+' + Math.round(C.boostOf(B, b) * 100) + '% ' + T(D.stat === 'rate' ? 'speed' : 'damage') + ' · ' + T('cluster of') + ' ' + b.cluster + ' · ' + (b.am > 0 ? T('fed') + ' (' + Math.ceil(b.am) + ' s)' : T('not fed')); }
    else if (D.role === 'dist') info = T('Holding') + ' ' + b.buf.length;
    P.innerHTML = '<div class="fl-tsel"><canvas width="104" height="104" data-ok-icon="' + b.type + '" aria-hidden="true"></canvas><div><b>' + esc(T(D.name)) + (D.role === 'weapon' && !D.hero ? ' · ' + T('Level') + ' ' + b.lvl : '') + '</b><small>' + info + '</small></div>' + acts
      + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-fl-sell>' + T(C.isWeapon(b) ? 'Sell' : 'Remove') + ' · +' + C.refundOfB(b) + '</button></div>';
    drawIcons();
  }
  function hud() {
    const B = battle, h = root.querySelector('#fl-hud'); if (!h || !B) return;
    const key = [B.lives, Math.floor(B.scrap), B.wave, B.active, B.purrCd > 0 ? Math.ceil(B.purrCd) : 0, !!C.heroOf(B), B.xp].join();
    if (h.dataset.k === key) return; h.dataset.k = key;
    h.innerHTML = '<span class="fl-h-l">❤ <b>' + B.lives + '</b><small>' + T('Lives') + '</small></span><span class="fl-h-g">⚙ <b>' + fmt(B.scrap) + '</b><small>' + T('Scrap') + '</small></span><span>⚑ <b>' + B.wave + ' / ' + B.W + '</b><small>' + T('Wave') + '</small></span><span>✦ <b>+' + fmt(B.xp) + '</b><small>XP</small></span>';
    const wb = root.querySelector('[data-fl-wave]'); if (wb) wb.disabled = B.active || !!B.over;
    const pb = root.querySelector('[data-fl-purr]'); if (pb) { const has = !!C.heroOf(B); pb.disabled = !has || B.purrCd > 0; pb.textContent = '🐾 ' + T('Purr') + (B.purrCd > 0 ? ' · ' + Math.ceil(B.purrCd) + ' s' : ''); pb.title = has ? T('Mallow purrs: every weapon fires 50% faster for 8 s.') : T('Place Mallow to purr.'); }
    if (ui.sel) panel(); palette();
  }
  function frame(now) {
    if (!battle || !ui) return;
    if (!root || !root.isConnected) { battle = null; if (ui.up) window.removeEventListener('mouseup', ui.up); ui = null; return; }
    const dt = Math.min(0.1, (now - ui.last) / 1000); ui.last = now;
    const B = battle;
    if (!ui.paused && !B.over) {
      const steps = ui.speed * 3, wBefore = B.wave, activeBefore = B.active;
      for (let i = 0; i < steps; i++) { C.step(B, dt / 3); if (activeBefore && !B.active) break; }
      if (activeBefore && !B.active && !B.over || (B.over === 'won' && activeBefore)) bankWave(wBefore);
      if (ui.auto && !B.active && !B.over && B.wave < B.W) { ui.autoT += dt * ui.speed; if (ui.autoT > 3) { ui.autoT = 0; C.startWave(B); } } else ui.autoT = 0;
    }
    render(now / 1000);
    hud();
    if (B.over && !ui.done) { ui.done = true; finish(); }
    loop = requestAnimationFrame(frame);
  }
  // each wave held pays its XP straight into the save: leaving or losing later can't take it back
  function bankWave() {
    const B = battle, x = B.lastWaveXp || 0; if (!x || B.banked === B.wave) return; B.banked = B.wave;
    save.xp += x; save.xpTotal += x; save.stats.waves++; persist();
  }
  function render(t) {
    const g = ui.g, B = battle;
    drawMap(g, B);
    const hv = ui.hover, sel = ui.sel;
    // reach of the selected building or the one about to be placed
    const ring = (x, y, r, c) => { g.fillStyle = c + '22'; g.strokeStyle = c + 'AA'; g.lineWidth = 1.5; g.beginPath(); g.arc(x * CELL + CELL / 2, y * CELL + CELL / 2, r * CELL, 0, 7); g.fill(); g.stroke(); };
    if (sel && B.b.includes(sel)) { const D = TOWERS[sel.type]; if (D.role === 'weapon') ring(sel.x, sel.y, C.weaponStats(B, sel).range, '#FFFFFF'); if (D.role === 'boost') ring(sel.x, sel.y, D.r, D.color); }
    const canFeed = B.prof.owned.includes('fab'); B.b.forEach(b => { b.feedable = canFeed; drawB(g, b.type, b.x * CELL + CELL / 2, b.y * CELL + CELL / 2, 1, b, t); });
    // items riding the conveyors
    B.b.forEach(b => { if (!b.item) return; const p = b.item.p - 0.5, x = b.x * CELL + CELL / 2 + DX[b.dir] * p * CELL, y = b.y * CELL + CELL / 2 + DY[b.dir] * p * CELL; g.fillStyle = ITEMS[b.item.k].color; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.stroke(); });
    if (sel && B.b.includes(sel)) { g.strokeStyle = '#FFF'; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(sel.x * CELL + 1, sel.y * CELL + 1, CELL - 2, CELL - 2); g.setLineDash([]); }
    if (hv && !B.over) {
      const ok = B.map.free(hv[0], hv[1]) && !C.at(B, hv[0], hv[1]);
      if (ui.tool) {
        const D = TOWERS[ui.tool];
        if (ok) { g.globalAlpha = 0.6; drawB(g, ui.tool, hv[0] * CELL + CELL / 2, hv[1] * CELL + CELL / 2, 1, D.role === 'belt' ? { dir: ui.dir, item: null } : null, 0); g.globalAlpha = 1; if (D.role === 'weapon') ring(hv[0], hv[1], D.range, '#FFFFFF'); if (D.role === 'boost') ring(hv[0], hv[1], D.r, D.color); }
        else { g.fillStyle = 'rgba(224,83,61,.25)'; g.fillRect(hv[0] * CELL + 2, hv[1] * CELL + 2, CELL - 4, CELL - 4); }
      } else if (C.at(B, hv[0], hv[1])) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; g.strokeRect(hv[0] * CELL + 2, hv[1] * CELL + 2, CELL - 4, CELL - 4); }
    }
    B.enemies.forEach(e => { const ahead = C.posAt(B.map, e.d + 4); e.ang = Math.atan2(ahead[1] - e.y, ahead[0] - e.x); });
    B.enemies.slice().sort((a, c) => (a.fly - c.fly) || (a.y - c.y)).forEach(e => drawFoe(g, e, t));
    // robots
    B.b.forEach(b => (b.bots || []).forEach(r => { if (r.dead > 0 || r.x == null) return; g.fillStyle = '#5A6B7A'; rr(g, r.x - 6, r.y - 7, 12, 13, 3); g.fill(); g.fillStyle = '#7CE0A0'; g.fillRect(r.x - 3, r.y - 4, 6, 2.5); if (r.hp < r.max) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(r.x - 8, r.y - 12, 16, 2.5); g.fillStyle = '#5BC0EB'; g.fillRect(r.x - 8, r.y - 12, 16 * Math.max(0, r.hp / r.max), 2.5); } }));
    drawFx(g, B);
    if (ui.paused) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H); g.fillStyle = '#FFF'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center'; g.fillText(T('Pause'), W / 2, H / 2); }
  }
  function finish() {
    const B = battle, key = B.z + '-' + B.m, zBefore = C.topZone(save), lBefore = lvl().level, won = B.over === 'won';
    save.stats.battles++;
    const r = save.maps[key] || { stars: 0, clears: 0, best: 0 };
    if (won) { r.stars = Math.max(r.stars, B.stars); r.clears++; r.best = B.W; save.paw += B.paw; save.stats.won++; save.stats.rounds++; }
    else r.best = Math.max(r.best, B.wave - 1);
    save.maps[key] = r; persist();
    const zAfter = C.topZone(save), lAfter = lvl().level, next = won && B.m + 1 < ZONES[B.z - 1].maps.length && r.clears === 1;
    const o = root.querySelector('#fl-over');
    o.innerHTML = '<div class="fl-end"><h2>' + T(won ? 'Round won!' : 'The pests got through…') + '</h2>' + (won ? stars(B.stars) + '<p>' + T('The kibble is safe.') + '</p><p class="fl-xp">+' + B.paw + ' 🐾 · +' + fmt(B.xp) + ' XP</p>' : '<p>' + T('The XP of the waves you held is yours.') + '</p><p class="fl-xp">+' + fmt(B.xp) + ' XP</p>')
      + (lAfter > lBefore ? '<p class="fl-up">' + T('Level up!') + ' ' + T('Level') + ' ' + lAfter + '</p>' : '') + (zAfter > zBefore ? '<p class="fl-up">' + T('A new zone is open:') + ' ' + esc(T(ZONES[zAfter - 1].name)) + '</p>' : next ? '<p>' + T('A new map is open.') + '</p>' : '')
      + '<div class="fl-endb"><button type="button" class="fs-btn" data-fl-back>' + T('Back to the factory') + '</button><button type="button" class="fs-btn fs-btn-ghost" data-fl-play="' + key + '">' + T(won ? 'Play again' : 'Try again') + '</button></div></div>';
    o.hidden = false; const bb = o.querySelector('[data-fl-back]'); if (bb) bb.focus();
  }
  function leave() {
    const B = battle; if (!B) return showMenu();
    if (!B.over && (B.wave > 0 || B.b.length) && !leave.ok) {
      ui.paused = true; const o = root.querySelector('#fl-over');
      o.innerHTML = '<div class="fl-end"><h2>' + T('Leave') + '?</h2><p>' + T('Leave the battle? The XP of the waves you held is already yours; the round won’t count.') + '</p><div class="fl-endb"><button type="button" class="fs-btn" data-fl-leaveok>' + T('Leave') + '</button><button type="button" class="fs-btn fs-btn-ghost" data-fl-stay>' + T('Resume') + '</button></div></div>';
      o.hidden = false; o.querySelector('[data-fl-stay]').focus(); return;
    }
    leave.ok = false;
    if (B && !B.over) { const key = B.z + '-' + B.m, r = save.maps[key] || { stars: 0, clears: 0, best: 0 }; r.best = Math.max(r.best, B.wave - (B.active ? 1 : 0)); save.maps[key] = r; save.stats.battles++; persist(); }
    if (ui && ui.up) window.removeEventListener('mouseup', ui.up);
    showMenu();
  }
  function onKey(e) {
    const B = battle; if (!B) return;
    if (e.key === ' ') { e.preventDefault(); C.startWave(B); return; }
    if (e.key === 'Escape') { ui.tool = null; ui.sel = null; palette(); panel(); return; }
    if (/^[1-9]$/.test(e.key)) { const k = B.prof.owned[+e.key - 1]; if (k) { ui.tool = ui.tool === k ? null : k; ui.sel = null; palette(); panel(); } return; }
    if (e.key === 'r' || e.key === 'R') { if (ui.sel && TOWERS[ui.sel.type].role === 'belt') C.rotate(B, ui.sel); else ui.dir = (ui.dir + 1) % 4; palette(); panel(); return; }
    const b = ui.sel; if (!b) return;
    if (e.key === 'u' || e.key === 'U') { C.upgrade(B, b); panel(); return; }
    if (e.key === 's' || e.key === 'S' || e.key === 'Delete' || e.key === 'Backspace') { C.remove(B, b); ui.sel = null; palette(); panel(); }
  }

  // ---------- dev mode (menu) ----------
  function devDo(k) {
    const all = () => RESEARCH.forEach(x => { save.research[x.id] = 1; });
    switch (k) {
      case 'coins': save.coins += 1000; break;
      case 'xp': save.xp += 500; save.xpTotal += 500; break;
      case 'paw': save.paw += 20; break;
      case 'research': all(); break;
      case 'reveal': save.dev.reveal = !save.dev.reveal; break;
      case 'clear': ZONES.forEach((Z, i) => Z.maps.forEach((m, j) => { save.maps[(i + 1) + '-' + j] = { stars: 3, clears: 1, best: Z.waves }; })); break;
      case 'trees': save.trees = {}; break;
      case 'reset': { const keep = save.claimed, dev = save.dev; save = C.freshSave(); save.claimed = keep; save.dev = dev; break; }
    }
    persist(); showMenu();
  }

  function click(e) {
    const t = e.target, d = s => { const x = t.closest('[' + s + ']'); return x ? x.getAttribute(s) : null; };
    let a;
    if ((a = d('data-fl-view')) != null) { view = a; showMenu(); }
    else if (t.closest('[data-ok-dev]') && C.DEV) { save.dev.on = !save.dev.on; if (!save.dev.on && view === 'dev') view = 'floor'; else if (save.dev.on) view = 'dev'; persist(); showMenu(); }
    else if ((a = d('data-ok-devdo')) != null && C.DEV) { if (a === 'reset' && !t.closest('[data-armed]')) { const b = t.closest('[data-ok-devdo]'); b.dataset.armed = 1; b.textContent = T('Click again to reset'); return; } devDo(a); }
    else if ((a = d('data-fl-play')) != null) { const [z, m] = a.split('-').map(Number); if (C.mapOpen(save, z, m)) { if (ui && ui.up) window.removeEventListener('mouseup', ui.up); startBattle(z, m); } }
    else if ((a = d('data-ok-res')) != null) { if (C.doResearch(save, a)) { persist(); showMenu(); } }
    else if ((a = d('data-ok-tier')) != null) { const [k, b] = a.split(':'); if (C.buyTier(save, k, b)) { persist(); showMenu(); const n = root.querySelector('[data-ok-tier="' + a + '"]'); if (n && !n.disabled) n.focus(); } }
    else if ((a = d('data-ok-respec')) != null) { const b = t.closest('[data-ok-respec]'); if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = T('Click again to switch'); return; } if (C.respec(save, a)) { persist(); showMenu(); } }
    else if (!battle) return;
    else if ((a = d('data-ok-tool')) != null) { ui.tool = ui.tool === a ? null : a; ui.sel = null; palette(); panel(); ui.cv.focus(); }
    else if ((a = d('data-ok-rec')) != null) { if (ui.sel) { C.setRecipe(battle, ui.sel, a); panel(); } }
    else if (t.closest('[data-ok-rot]')) { if (ui.sel) { C.rotate(battle, ui.sel); panel(); } }
    else if (t.closest('[data-fl-up]')) { if (ui.sel) { C.upgrade(battle, ui.sel); panel(); } }
    else if (t.closest('[data-fl-sell]')) { if (ui.sel) { C.remove(battle, ui.sel); ui.sel = null; palette(); panel(); } }
    else if (t.closest('[data-fl-wave]')) { C.startWave(battle); hud(); }
    else if (t.closest('[data-fl-purr]')) { C.purr(battle); hud(); }
    else if ((a = d('data-fl-speed')) != null) { ui.speed = +a; if (ui.speed <= 3) { save.opts.speed = ui.speed; persist(); } root.querySelectorAll('[data-fl-speed]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.flSpeed === ui.speed))); }
    else if (t.closest('[data-fl-pause]')) { ui.paused = !ui.paused; t.closest('[data-fl-pause]').textContent = T(ui.paused ? 'Resume' : 'Pause'); }
    else if (t.closest('[data-fl-leave]')) leave();
    else if (t.closest('[data-fl-back]')) { if (ui && ui.up) window.removeEventListener('mouseup', ui.up); showMenu(); }
    else if (t.closest('[data-fl-leaveok]')) { leave.ok = true; leave(); }
    else if (t.closest('[data-fl-stay]')) { ui.paused = false; root.querySelector('#fl-over').hidden = true; const p = root.querySelector('[data-fl-pause]'); if (p) p.textContent = T('Pause'); }
    else if ((a = d('data-ok-bd')) != null && battle.dev) {
      const B = battle;
      if (a === 'scrap') B.scrap += 1000;
      else if (a === 'win') { const w = B.wave; if (C.winWave(B)) { B.banked = null; bankWave(w); } }
      else if (a === 'last') { if (B.wave < B.W - 1) { B.queue = []; B.enemies = []; B.shots = []; B.active = false; B.wave = B.W - 1; } }
      else if (a === 'spawn') { const s = root.querySelector('[data-ok-spawn]'); C.spawnNow(B, s.value); }
      hud();
    }
  }
  function change(e) {
    if (e.target.matches('[data-fl-auto]') && ui) { ui.auto = e.target.checked; save.opts.auto = ui.auto; persist(); }
    if (e.target.matches('[data-ok-bdc]') && battle && battle.dev) { battle.dev[e.target.dataset.okBdc] = e.target.checked; palette(); }
  }

  // ---------- the game file ----------
  // Several games can run on this kit; the engine holds one game's content at a time, so after looking at another
  // game (its summary, a reward) the content of the game on screen is put back.
  let why = '', loaded = null;
  async function ready(apiIn) { let p = null; why = ''; try { p = await apiIn.pack(); } catch (e) {} if (!p) { why = 'missing'; loaded = null; return false; } if (p.format === 'bpdvhe-game') p = fromEnvelope(p); if (!C.use(p)) { why = C.validate.why || 'invalid'; loaded = null; return false; } content(); loaded = apiIn; return true; }
  async function back(apiIn) { if (api && root && apiIn !== api && loaded !== api) await ready(api); }
  const say = (apiIn, s) => { const fr = (C.PACK && C.PACK.text && C.PACK.text.fr) || {}; return (apiIn.fr && fr[s]) || (apiIn.T ? apiIn.T(s) : s); };
  // coins and XP from attendance (called by the page after a presence is validated)
  async function award(apiIn, key) {
    try {
      if (!(await ready(apiIn))) return 0;            // no game file: no coins, no XP
      const s = C.cleanSave(await apiIn.load());
      if (!key || s.claimed[key]) return 0;
      const R = C.RULES; s.claimed[key] = Date.now(); s.coins += R.coinPerPresence; s.xp += R.xpPerPresence; s.xpTotal += R.xpPerPresence;
      await apiIn.save(s);
      if (save && apiIn === api) { save = s; if (!C.DEV) save.dev = { on: false, reveal: false }; if (root && root.isConnected && !battle) showMenu(); }
      return R.coinPerPresence || R.xpPerPresence ? { coins: R.coinPerPresence, xp: R.xpPerPresence } : 0;
    } finally { await back(apiIn); }
  }
  async function summary(apiIn) {
    try {
      if (!(await ready(apiIn))) return why === 'missing' ? null : { err: why };
      const s = C.cleanSave(await apiIn.load()), L = C.levelOf(s.xpTotal);
      return { level: L.level, into: L.into, need: L.need, coins: s.coins, xp: s.xp, paw: s.paw, nums: [[s.coins, say(apiIn, 'coins')], [s.paw, say(apiIn, 'paw tokens')]] };
    } finally { await back(apiIn); }
  }
  // one line about a save, for Settings
  function line(apiIn, raw) {
    const sv = C.cleanSave(raw), f = n => Math.round(n).toLocaleString(apiIn.fr ? 'fr-FR' : 'en-GB');
    return say(apiIn, 'Level') + ' ' + C.levelOf(sv.xpTotal).level + ' · ' + f(sv.coins) + ' ' + say(apiIn, 'coins') + ' · ' + f(sv.xp) + ' XP · ' + f(sv.paw || 0) + ' ' + say(apiIn, 'paw tokens') + ' · '
      + Object.values(sv.maps).reduce((a, m) => a + m.stars, 0) + ' ★ · ' + sv.stats.battles + ' ' + say(apiIn, sv.stats.battles === 1 ? 'battle' : 'battles');
  }
  async function status(apiIn) { try { return { ok: await ready(apiIn), why }; } finally { await back(apiIn); } }

  async function mount(el, apiIn) {
    unmount(); api = apiIn; root = el; T = s => (api.fr && FR[s]) || (api.T ? api.T(s) : s);
    if (!(await ready(api))) { root.innerHTML = ''; root = null; return false; }
    save = C.cleanSave(await api.load());
    if (!C.DEV) save.dev = { on: false, reveal: false };
    root.addEventListener('click', click); root.addEventListener('change', change);
    showMenu(); return true;
  }
  function unmount() { cancelAnimationFrame(loop); if (ui && ui.up) window.removeEventListener('mouseup', ui.up); battle = null; ui = null; if (root) { root.removeEventListener('click', click); root.removeEventListener('change', change); } root = null; }

  function fromEnvelope(f) { return Object.assign({}, f.content, { format: 'bpdvhe-kibble', engine: f.engine, version: f.version, dev: f.dev === true, name: f.name, text: f.text || { fr: {} } }); }
  // the tower-defense kit: a 'bpdvhe-game' file keeps the game in 'content'; the engine checks it like an older file
  const kit = { id: 'td', name: 'Tower defense', mount, unmount, award, summary, line, status, validate: p => C.validate(p), why: () => C.validate.why, cleanSave: s => C.cleanSave(s), SAVE_V: C.SAVE_V,
    fromEnvelope,
    _debug: () => ({ battle, save, ui, C }) };
  if (window.FS_GAMES) window.FS_GAMES.register(kit);
  window.FS_KIBBLE = window.FS_LANTERN = kit;
})();
