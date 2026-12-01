/* Mallow Run: a hidden endless-runner (opened from the invisible spot next to "More" in the menu bar).
   Mallow runs, jumps over piles of books, coffee cups and cucumbers, and crouches under paper planes.
   Everything is drawn in code; the best score is kept in the extension's storage. */
(function () {
  const W = 800, H = 260, GROUND = 214;
  const BEST = 'fellowship.runBest';
  let open = false;

  window.FS_MALLOW_RUN = { open: start };

  function start(opts) {
    if (open) return;
    open = true;
    const T = (opts && opts.T) || (s => s);
    const LS = window.FS_LS || { getItem: () => null, setItem: () => {} };
    const host = document.getElementById('fs') || document.body;
    const prevFocus = document.activeElement;

    // ---------- overlay ----------
    const ov = document.createElement('div');
    ov.className = 'fs-run';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Mallow Run');
    ov.innerHTML = '<div class="fs-run-box" tabindex="-1">'
      + '<div class="fs-run-h"><b>Mallow Run</b>'
      + '<button type="button" class="fs-run-x" aria-label="' + T('Close') + '">×</button></div>'
      + '<canvas class="fs-run-c" width="' + W + '" height="' + H + '"></canvas>'
      + '<p class="fs-run-help">' + T('Space or ↑ to jump (hold for higher) · ↓ to crouch · tap to jump · Esc to quit') + '</p></div>';
    host.appendChild(ov);
    const box = ov.querySelector('.fs-run-box'), cv = ov.querySelector('canvas');
    const ctx = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    box.focus();

    // colours from the current theme
    const css = getComputedStyle(host);
    const v = (n, d) => (css.getPropertyValue(n) || '').trim() || d;
    const dark = (host.dataset && host.dataset.theme === 'dark');
    const FONT = host.classList && host.classList.contains('fs-min') ? '"FS Grotesk", ' : '';
    const C = {
      ink: v('--ink', dark ? '#E8ECEE' : '#1E2A30'), muted: v('--muted', '#6B7A80'), brand: v('--brand', '#7A1F2B'),
      sky: dark ? '#161B1F' : '#F7F5F0', line: dark ? '#3A444A' : '#C9CFCB', cloud: dark ? '#232A2F' : '#E9ECE8'
    };

    // ---------- Mallow sprite (the user's coat, turned to face right) ----------
    const ART = window.FS_MALLOW_ART;
    let sprite = null;
    if (ART) {
      const img = new Image();
      img.onload = () => { sprite = img; };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ART.svg((opts && opts.coat) || 'havana', 'run').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="156" height="104" '));
    }

    // ---------- state ----------
    const P = { x: 70, y: 0, vy: 0, w: 66, h: 44, crouch: false, ground: true, hold: false };
    let obs = [], clouds = [], puffs = [], fish = [];
    let speed, dist, score, bonus, nextGap, state = 'ready', t = 0, flash = 0, last = 0, raf = 0;
    let best = +(LS.getItem(BEST) || 0) || 0;
    for (let i = 0; i < 4; i++) clouds.push({ x: Math.random() * W, y: 30 + Math.random() * 80, s: .6 + Math.random() * .6 });

    function reset() {
      obs = []; puffs = []; fish = [];
      speed = 380; dist = 0; score = 0; bonus = 0; nextGap = 380; t = 0;
      P.y = 0; P.vy = 0; P.crouch = false; P.ground = true; P.hold = false;
    }
    reset();

    // ---------- input ----------
    const isJump = k => k === ' ' || k === 'Spacebar' || k === 'ArrowUp' || k === 'w' || k === 'W';
    const isDuck = k => k === 'ArrowDown' || k === 's' || k === 'S';
    function jump() {
      if (state === 'ready' || state === 'over') { if (state === 'over' && performance.now() - overAt < 350) return; reset(); state = 'run'; }
      if (state === 'paused') { state = 'run'; }
      if (P.ground) { P.vy = -770; P.ground = false; P.hold = true; P.crouch = false; }
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (isJump(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) jump(); return; }
      if (isDuck(e.key)) { e.preventDefault(); e.stopPropagation(); if (state === 'run') { P.crouch = true; if (!P.ground) P.vy = Math.max(P.vy, 900); } return; }
      if (e.key === 'Tab') { e.preventDefault(); box.querySelector('.fs-run-x').focus(); return; }
      e.stopPropagation();
    }
    function onKeyUp(e) {
      if (isJump(e.key)) { P.hold = false; e.stopPropagation(); }
      if (isDuck(e.key)) { P.crouch = false; e.stopPropagation(); }
    }
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keyup', onKeyUp, true);
    cv.addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
    cv.addEventListener('pointerup', () => { P.hold = false; });
    ov.addEventListener('pointerdown', e => { if (e.target === ov) close(); });
    ov.querySelector('.fs-run-x').addEventListener('click', close);
    const onVis = () => { if (document.hidden && state === 'run') state = 'paused'; };
    document.addEventListener('visibilitychange', onVis);

    let overAt = 0;
    function close() {
      if (!open) return;
      open = false; cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('keyup', onKeyUp, true);
      document.removeEventListener('visibilitychange', onVis);
      ov.remove();
      try { if (prevFocus && prevFocus.focus) prevFocus.focus(); } catch (e) {}
    }

    // ---------- obstacles ----------
    const BOOK = ['#7A1F2B', '#1E4A3B', '#5B2A86', '#2E4A55', '#B5651D', '#3F6FB5'];
    function spawn() {
      const r = Math.random(), lvl = score;
      if (lvl > 350 && r < .22) {
        // paper plane: low (jump it), mid (crouch under it) or high (just keep running)
        const kind = Math.random();
        const y = kind < .4 ? GROUND - 22 : kind < .85 ? GROUND - 54 : GROUND - 92;
        obs.push({ type: 'plane', x: W + 20, y: y - 14, w: 42, h: 14, bob: Math.random() * 6 });
      } else if (r < .55) {
        const n = 1 + Math.floor(Math.random() * (lvl > 250 ? 3 : 2)), cols = [];
        for (let i = 0; i < n; i++) cols.push(BOOK[Math.floor(Math.random() * BOOK.length)]);
        const w = 34 + Math.floor(Math.random() * 8);
        obs.push({ type: 'books', x: W + 20, y: GROUND - n * 13, w, h: n * 13, cols });
        if (lvl > 600 && Math.random() < .3) obs.push({ type: 'books', x: W + 20 + w + 4, y: GROUND - 13, w: 30, h: 13, cols: [BOOK[Math.floor(Math.random() * BOOK.length)]] });
      } else if (r < .8) {
        obs.push({ type: 'cup', x: W + 20, y: GROUND - 30, w: 24, h: 30 });
      } else {
        obs.push({ type: 'cucumber', x: W + 20, y: GROUND - 46, w: 16, h: 46 });
      }
      if (Math.random() < .18) fish.push({ x: W + 160 + Math.random() * 120, y: GROUND - 64 - Math.random() * 40, ph: Math.random() * 6.3, got: false });
    }

    // ---------- loop ----------
    function step(dt) {
      t += dt;
      if (state !== 'run') return;
      speed = Math.min(920, speed + dt * 9);
      const dx = speed * dt;
      dist += dx; score = Math.floor(dist / 12) + bonus;
      if (Math.floor(score / 500) > Math.floor((score - dx / 12) / 500)) flash = 1;
      // player physics
      const g = P.hold && P.vy < 0 ? 1700 : 2900;
      if (!P.ground) {
        P.vy += g * dt; P.y += P.vy * dt;
        if (P.y >= 0) { P.y = 0; P.vy = 0; P.ground = true; for (let i = 0; i < 4; i++) puffs.push({ x: P.x + 10 + Math.random() * 20, y: GROUND - 2, r: 2 + Math.random() * 3, life: .4 }); }
      }
      if (P.ground && Math.random() < dt * 14) puffs.push({ x: P.x + 4, y: GROUND - 3, r: 1.5 + Math.random() * 2, life: .35 });
      // world
      nextGap -= dx;
      if (nextGap <= 0) { spawn(); nextGap = Math.max(240, speed * (.62 + Math.random() * .7)); }
      obs.forEach(o => { o.x -= dx * (o.type === 'plane' ? 1.18 : 1); });
      obs = obs.filter(o => o.x + o.w > -40);
      fish.forEach(f => { f.x -= dx; });
      fish = fish.filter(f => f.x > -30 && !f.got);
      clouds.forEach(c => { c.x -= dx * .12 * c.s; if (c.x < -80) { c.x = W + 40; c.y = 30 + Math.random() * 80; } });
      puffs.forEach(p => { p.x -= dx * .6; p.life -= dt; p.y -= dt * 10; });
      puffs = puffs.filter(p => p.life > 0);
      if (flash > 0) flash = Math.max(0, flash - dt * 2);
      // collisions (generous hitboxes)
      const b = box_();
      for (const o of obs) {
        const oy = o.type === 'plane' ? o.y + Math.sin(t * 6 + o.bob) * 3 : o.y;
        const ix = o.type === 'plane' ? 4 : 3;
        if (b.x < o.x + o.w - ix && b.x + b.w > o.x + ix && b.y < oy + o.h - 2 && b.y + b.h > oy + 3) { gameOver(); return; }
      }
      for (const f of fish) {
        if (Math.abs((b.x + b.w / 2) - f.x) < 30 && Math.abs((b.y + b.h / 2) - f.y) < 28) { f.got = true; bonus += 50; for (let i = 0; i < 6; i++) puffs.push({ x: f.x, y: f.y, r: 2 + Math.random() * 2, life: .5, gold: 1 }); }
      }
    }
    function box_() {
      const h = P.crouch && P.ground ? 28 : P.h - 6, w = P.crouch && P.ground ? P.w + 4 : P.w - 14;
      return { x: P.x + 8, y: GROUND + P.y - h, w, h };
    }
    function gameOver() {
      state = 'over'; overAt = performance.now();
      if (score > best) { best = score; try { LS.setItem(BEST, String(best)); } catch (e) {} }
    }

    // ---------- drawing ----------
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.sky; ctx.fillRect(0, 0, W, H);
      // clouds
      ctx.fillStyle = C.cloud;
      clouds.forEach(c => { ctx.beginPath(); ctx.ellipse(c.x, c.y, 34 * c.s, 11 * c.s, 0, 0, 7); ctx.ellipse(c.x + 18 * c.s, c.y - 7 * c.s, 20 * c.s, 10 * c.s, 0, 0, 7); ctx.fill(); });
      // ground
      ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, GROUND + 1); ctx.lineTo(W, GROUND + 1); ctx.stroke();
      ctx.fillStyle = C.line;
      const off = (dist * 1) % 40;
      for (let x = -off; x < W; x += 40) ctx.fillRect(x, GROUND + 8 + ((x + dist) % 3), 6 + ((x * 7 + 40) % 9), 2);
      // fish treats
      fish.forEach(f => drawFish(f.x, f.y + Math.sin(t * 3 + f.ph) * 3));      // a slow, smooth bob (its phase no longer depends on x, which made it shake)
      // obstacles
      obs.forEach(o => {
        if (o.type === 'books') drawBooks(o);
        else if (o.type === 'cup') drawCup(o);
        else if (o.type === 'cucumber') drawCucumber(o);
        else drawPlane(o.x, o.y + Math.sin(t * 6 + o.bob) * 3);
      });
      // puffs
      puffs.forEach(p => { ctx.globalAlpha = Math.max(0, p.life * 2); ctx.fillStyle = p.gold ? '#E9B949' : C.line; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      drawMallow();
      // score
      const s = String(score).padStart(5, '0');
      ctx.font = '600 15px ' + FONT + '"FS Inter", Inter, system-ui, sans-serif'; ctx.textAlign = 'right';
      ctx.fillStyle = flash > 0 && Math.floor(flash * 8) % 2 ? C.brand : C.ink;
      ctx.fillText(s, W - 16, 26);
      ctx.fillStyle = C.muted; ctx.fillText(T('Best') + ' ' + String(best).padStart(5, '0'), W - 86, 26);
      ctx.textAlign = 'center';
      if (state === 'ready') banner(T('Press Space or tap to start'), T('Jump the books, cups and cucumbers. Crouch under paper planes. Fish are worth 50.'));
      else if (state === 'paused') banner(T('Paused'), T('Press Space or tap to go on'));
      else if (state === 'over') banner(T('Mallow tripped!') + '  ' + score, (score >= best && score > 0 ? T('New best score!') + ' · ' : '') + T('Space or tap to try again'));
    }
    function banner(a, b) {
      ctx.fillStyle = C.ink; ctx.font = '700 22px ' + FONT + '"FS Display", "FS Inter", Inter, system-ui, sans-serif'; ctx.fillText(a, W / 2, 96);
      ctx.fillStyle = C.muted; ctx.font = '500 14px ' + FONT + '"FS Inter", Inter, system-ui, sans-serif'; ctx.fillText(b, W / 2, 122);
    }
    function drawMallow() {
      const crouch = P.crouch && P.ground;
      const running = state === 'run' && P.ground;
      const bob = running ? Math.abs(Math.sin(t * 16)) * 3 : 0;
      const w = crouch ? P.w + 8 : P.w, h = crouch ? 32 : P.h;
      const x = P.x, y = GROUND + P.y - h - bob + 3;
      ctx.save();
      if (state === 'over') { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-.18); ctx.translate(-(x + w / 2), -(y + h / 2)); }
      if (sprite) {
        // the drawing faces left: mirror it so Mallow runs to the right
        ctx.translate(x + w, y); ctx.scale(-1, 1);
        ctx.drawImage(sprite, 0, 0, w, h);
      } else {
        ctx.fillStyle = '#6b4a35'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); ctx.fill();
      }
      ctx.restore();
      if (state === 'over') { ctx.fillStyle = C.ink; ctx.font = '700 13px system-ui'; ctx.textAlign = 'left'; ctx.fillText('✶ ✶', x + w - 6, y - 4); }
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function drawBooks(o) {
      o.cols.forEach((c, i) => {
        const by = GROUND - (i + 1) * 13, sh = (i % 2 ? 3 : -2);
        ctx.fillStyle = c; rr(o.x + sh, by, o.w, 12, 2); ctx.fill();
        ctx.fillStyle = '#F4EFE3'; ctx.fillRect(o.x + sh + o.w - 5, by + 2, 3, 8);
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(o.x + sh + 5, by + 4, o.w * .4, 2);
      });
    }
    function drawCup(o) {
      ctx.fillStyle = dark ? '#E8E2D6' : '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(o.x, o.y + 6); ctx.lineTo(o.x + o.w, o.y + 6); ctx.lineTo(o.x + o.w - 3, o.y + o.h); ctx.lineTo(o.x + 3, o.y + o.h); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(o.x + o.w + 1, o.y + 16, 5, -1.3, 1.3); ctx.stroke();
      ctx.fillStyle = C.brand; ctx.fillRect(o.x + 4, o.y + 14, o.w - 8, 6);
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.5;
      for (let i = 0; i < 2; i++) { const sx = o.x + 8 + i * 8, ph = t * 5 + i; ctx.beginPath(); ctx.moveTo(sx, o.y + 2); ctx.bezierCurveTo(sx - 4, o.y - 4 + Math.sin(ph) * 2, sx + 4, o.y - 8, sx, o.y - 14); ctx.stroke(); }
    }
    function drawCucumber(o) {
      ctx.fillStyle = '#3E8E41'; ctx.strokeStyle = '#2A6A2E'; ctx.lineWidth = 2;
      rr(o.x, o.y, o.w, o.h, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9BD18F';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(o.x + 5 + (i % 2) * 6, o.y + 9 + i * 9, 1.6, 0, 7); ctx.fill(); }
    }
    function drawPlane(x, y) {
      ctx.fillStyle = dark ? '#DDE3E6' : '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x + 42, y); ctx.lineTo(x + 30, y + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x + 30, y + 14); ctx.lineTo(x + 24, y + 7); ctx.stroke();
      ctx.strokeStyle = C.line; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(x + 46, y + 4); ctx.lineTo(x + 70, y + 1); ctx.stroke(); ctx.setLineDash([]);
    }
    function drawFish(x, y) {
      ctx.fillStyle = '#E9B949'; ctx.strokeStyle = '#A97A12'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(x, y, 11, 6, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 9, y); ctx.lineTo(x + 18, y - 6); ctx.lineTo(x + 18, y + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5A3E06'; ctx.beginPath(); ctx.arc(x - 5, y - 1.5, 1.4, 0, 7); ctx.fill();
    }

    function frame(now) {
      if (!open) return;
      const dt = Math.min(1 / 30, last ? (now - last) / 1000 : 0); last = now;
      step(dt); draw();
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    window.FS_MALLOW_RUN._debug = { state: () => state, score: () => score, P, obs: () => obs, close };
  }
})();
