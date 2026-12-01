/* Wallpapers for the new design: original gradients, scenes and patterns drawn in code (no downloads). */
(function () {
  const svg = (w, h, body, extra) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="' + (extra || 'xMidYMid slice') + '">' + body + '</svg>') + '")';
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const lg = (id, stops, x2, y2) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 0 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '">' + stops.map((c, i) => '<stop offset="' + (i / (stops.length - 1)) + '" stop-color="' + c + '"/>').join('') + '</linearGradient>';

  // scenes (cover the screen)
  const mountains = svg(1600, 1000, '<defs>' + lg('s', ['#f9d8b6', '#f4a9a0', '#a7b8e8']) + '</defs><rect width="1600" height="1000" fill="url(#s)"/><circle cx="1150" cy="330" r="90" fill="#fff4dc" opacity=".9"/>'
    + '<path d="M0 640 260 380 430 520 640 300 880 560 1060 420 1300 600 1600 380V1000H0z" fill="#8c86b8"/><path d="M0 720 220 560 420 690 700 470 980 700 1220 560 1600 720V1000H0z" fill="#6d6799"/>'
    + '<path d="M0 820 300 690 560 800 860 660 1180 820 1420 730 1600 790V1000H0z" fill="#4f4a78"/>');
  seed = 11;
  const night = svg(1600, 1000, '<defs>' + lg('n', ['#0b1026', '#1d2350', '#3b2f63']) + '</defs><rect width="1600" height="1000" fill="url(#n)"/>' + many(160, () => '<circle cx="' + (rnd() * 1600 | 0) + '" cy="' + (rnd() * 700 | 0) + '" r="' + (rnd() * 1.6 + .4).toFixed(1) + '" fill="#fff" opacity="' + (rnd() * .7 + .3).toFixed(2) + '"/>')
    + '<circle cx="1280" cy="200" r="60" fill="#f6f1d5"/><circle cx="1305" cy="185" r="55" fill="#1d2350"/>');
  seed = 23;
  const city = svg(1600, 1000, '<defs>' + lg('c', ['#1a1c3a', '#4a2c63', '#e0729a', '#f7b48a']) + '</defs><rect width="1600" height="1000" fill="url(#c)"/>' + many(90, () => '<circle cx="' + (rnd() * 1600 | 0) + '" cy="' + (rnd() * 380 | 0) + '" r="1.2" fill="#fff" opacity=".7"/>')
    + (() => { let x = 0, s = ''; seed = 5; while (x < 1600) { const w = 50 + rnd() * 90, h = 160 + rnd() * 330; s += '<rect x="' + x.toFixed(0) + '" y="' + (1000 - h).toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '" fill="#241834"/>'; for (let wy = 1000 - h + 20; wy < 980; wy += 26) for (let wx = x + 10; wx < x + w - 12; wx += 18) if (rnd() > .55) s += '<rect x="' + wx.toFixed(0) + '" y="' + wy.toFixed(0) + '" width="7" height="10" fill="#ffd98a" opacity=".85"/>'; x += w + 6; } return s; })());
  const dunes = svg(1600, 1000, '<defs>' + lg('d', ['#fde2b8', '#f7b98b']) + '</defs><rect width="1600" height="1000" fill="url(#d)"/><circle cx="420" cy="300" r="110" fill="#fff3d6" opacity=".85"/>'
    + '<path d="M0 600C300 520 520 660 820 600S1340 520 1600 590V1000H0z" fill="#eaa16c"/><path d="M0 720C260 660 560 780 900 700S1400 660 1600 720V1000H0z" fill="#d98252"/><path d="M0 850C380 780 700 900 1060 820S1480 800 1600 840V1000H0z" fill="#c06a3f"/>');
  const waves = svg(1600, 1000, '<defs>' + lg('w', ['#dff6ff', '#9fd8f0']) + '</defs><rect width="1600" height="1000" fill="url(#w)"/>'
    + ['#7cc3e3', '#4fa3cf', '#2f7fb3', '#1b5f8f'].map((c, i) => '<path d="M0 ' + (520 + i * 110) + 'C200 ' + (470 + i * 110) + ' 400 ' + (570 + i * 110) + ' 600 ' + (520 + i * 110) + 'S1000 ' + (470 + i * 110) + ' 1200 ' + (520 + i * 110) + 'S1500 ' + (570 + i * 110) + ' 1600 ' + (520 + i * 110) + 'V1000H0z" fill="' + c + '"/>').join(''));
  const hills = svg(1600, 1000, '<defs>' + lg('h', ['#d8f1ff', '#f3fbe9']) + '</defs><rect width="1600" height="1000" fill="url(#h)"/><circle cx="1260" cy="260" r="80" fill="#fff6c9"/>'
    + '<path d="M0 620C300 520 600 560 900 640S1400 600 1600 560V1000H0z" fill="#a9d68a"/><path d="M0 760C360 660 720 700 1040 780S1460 740 1600 720V1000H0z" fill="#7fbf63"/><path d="M0 880C420 800 820 840 1200 900S1560 880 1600 870V1000H0z" fill="#5a9e47"/>');
  seed = 41;
  const lake = svg(1600, 1000, '<defs>' + lg('l', ['#ffb88c', '#de6262', '#5b2a5e']) + lg('r', ['#5b2a5e', '#2a1d3f']) + '</defs><rect width="1600" height="560" fill="url(#l)"/><rect y="560" width="1600" height="440" fill="url(#r)"/>'
    + '<circle cx="800" cy="520" r="120" fill="#ffe3a8"/>' + many(14, i => '<rect x="' + (690 + rnd() * 30).toFixed(0) + '" y="' + (580 + i * 22) + '" width="' + (220 - i * 12 - rnd() * 20).toFixed(0) + '" height="5" rx="2.5" fill="#ffe3a8" opacity="' + (.7 - i * .045).toFixed(2) + '"/>')
    + '<path d="M0 560 200 470 360 520 520 440 700 560z" fill="#2a1d3f" opacity=".85"/><path d="M900 560 1120 450 1300 510 1460 430 1600 480V560z" fill="#2a1d3f" opacity=".85"/>');
  const aurora = svg(1600, 1000, '<defs>' + lg('a', ['#04121f', '#0b2a3a']) + '<filter id="b"><feGaussianBlur stdDeviation="40"/></filter></defs><rect width="1600" height="1000" fill="url(#a)"/>'
    + '<g filter="url(#b)" opacity=".85"><path d="M-100 380C200 200 500 420 800 260S1300 120 1700 300" stroke="#3cf0a4" stroke-width="110" fill="none"/><path d="M-100 520C300 380 600 560 950 400S1400 330 1700 460" stroke="#6b8cff" stroke-width="90" fill="none" opacity=".7"/></g>'
    + (() => { seed = 3; return many(90, () => '<circle cx="' + (rnd() * 1600 | 0) + '" cy="' + (rnd() * 1000 | 0) + '" r="1.1" fill="#fff" opacity=".6"/>'); })());
  seed = 77;
  const bokeh = svg(1600, 1000, '<defs>' + lg('k', ['#2b1d4d', '#6a3a7a', '#c2588a'], 1, 1) + '<filter id="b"><feGaussianBlur stdDeviation="6"/></filter></defs><rect width="1600" height="1000" fill="url(#k)"/><g filter="url(#b)">'
    + many(40, () => '<circle cx="' + (rnd() * 1600 | 0) + '" cy="' + (rnd() * 1000 | 0) + '" r="' + (20 + rnd() * 70 | 0) + '" fill="' + ['#ffd3a5', '#ff9ac1', '#a3c4ff', '#fff'][rnd() * 4 | 0] + '" opacity="' + (.12 + rnd() * .3).toFixed(2) + '"/>') + '</g>');
  seed = 91;
  const blobs = svg(1600, 1000, '<rect width="1600" height="1000" fill="#f6efe9"/><path d="M-80 120C120-40 420 40 460 240S300 560 80 520-280 280-80 120z" fill="#ffc9b9"/><path d="M1180 640C1380 540 1700 620 1700 840S1420 1100 1220 1040 980 740 1180 640z" fill="#b9d8ff"/>'
    + '<path d="M900 80C1060 0 1260 60 1250 200S1060 380 940 330 740 160 900 80z" fill="#c9f0d6"/><path d="M380 760C520 700 700 760 680 880S480 1040 380 980 240 820 380 760z" fill="#f4d9ff"/>');
  seed = 19;
  const sky = svg(1600, 1000, '<defs>' + lg('k', ['#8ec9f5', '#d7eefc', '#ffffff']) + '<filter id="b"><feGaussianBlur stdDeviation="8"/></filter></defs><rect width="1600" height="1000" fill="url(#k)"/><g fill="#fff" filter="url(#b)" opacity=".92">'
    + many(7, () => { const x = rnd() * 1500, y = 120 + rnd() * 600, s = .6 + rnd() * .9; return '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') scale(' + s.toFixed(2) + ')"><ellipse cx="0" cy="0" rx="120" ry="40"/><ellipse cx="-50" cy="-25" rx="60" ry="45"/><ellipse cx="40" cy="-35" rx="70" ry="55"/></g>'; }) + '</g>');
  seed = 61;
  const sakura = svg(1600, 1000, '<defs>' + lg('p', ['#fff1f4', '#ffd6e0']) + '</defs><rect width="1600" height="1000" fill="url(#p)"/>'
    + many(55, () => { const x = rnd() * 1600, y = rnd() * 1000, r = rnd() * 360, s = .6 + rnd() * .9; return '<path transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') rotate(' + r.toFixed(0) + ') scale(' + (s * 3).toFixed(2) + ')" d="M0 0C8-14 22-12 20 2S4 16 0 0z" fill="' + (rnd() > .5 ? '#f7a8bd' : '#fbc5d3') + '" opacity=".85"/>'; }));
  // tiled patterns
  const dots = svg(24, 24, '<rect width="24" height="24" fill="#f3f1ec"/><circle cx="12" cy="12" r="2" fill="#c9c1b6"/>', 'none');
  const grid = svg(32, 32, '<rect width="32" height="32" fill="#f5f8fb"/><path d="M32 0H0V32" fill="none" stroke="#d3e0ec" stroke-width="1.2"/>', 'none');
  const stripes = svg(40, 40, '<rect width="40" height="40" fill="#fdf3e7"/><path d="M-10 10 10-10M0 40 40 0M30 50 50 30" stroke="#f6dcbf" stroke-width="9"/>', 'none');
  seed = 13;
  const terrazzo = svg(300, 300, '<rect width="300" height="300" fill="#f4efe9"/>' + many(46, () => '<path transform="translate(' + (rnd() * 300 | 0) + ' ' + (rnd() * 300 | 0) + ') rotate(' + (rnd() * 360 | 0) + ')" d="M0 0l' + (4 + rnd() * 10 | 0) + ' ' + (rnd() * 6 | 0) + ' ' + (-rnd() * 6 | 0) + ' ' + (4 + rnd() * 8 | 0) + 'z" fill="' + ['#e3a587', '#7fa8a0', '#e8c46f', '#b3a2c9', '#9a8f86'][rnd() * 5 | 0] + '"/>'), 'none');
  seed = 29;
  const confetti = svg(260, 260, '<rect width="260" height="260" fill="#fbfaf7"/>' + many(34, () => '<rect x="' + (rnd() * 260 | 0) + '" y="' + (rnd() * 260 | 0) + '" width="' + (4 + rnd() * 6 | 0) + '" height="' + (2 + rnd() * 3 | 0) + '" rx="1" transform="rotate(' + (rnd() * 360 | 0) + ' 130 130)" fill="' + ['#ff7a90', '#ffc75a', '#6ad1c4', '#7f9cff', '#c88cff'][rnd() * 5 | 0] + '"/>'), 'none');
  const topo = svg(600, 600, '<rect width="600" height="600" fill="#eef3ef"/><g fill="none" stroke="#bfd3c4" stroke-width="2">' + many(9, i => '<ellipse cx="180" cy="200" rx="' + (24 + i * 30) + '" ry="' + (16 + i * 24) + '" transform="rotate(' + (i * 6) + ' 180 200)"/>') + many(6, i => '<ellipse cx="470" cy="460" rx="' + (20 + i * 26) + '" ry="' + (28 + i * 20) + '" transform="rotate(' + (-20 + i * 5) + ' 470 460)"/>') + '</g>', 'none');
  const paws = svg(120, 120, '<rect width="120" height="120" fill="#f7efe8"/><g fill="#e6cfc1"><g transform="translate(30 34) rotate(-15)"><ellipse cx="0" cy="6" rx="9" ry="7.5"/><circle cx="-9" cy="-6" r="3.6"/><circle cx="-3" cy="-11" r="3.6"/><circle cx="4" cy="-11" r="3.6"/><circle cx="10" cy="-6" r="3.6"/></g>'
    + '<g transform="translate(88 92) rotate(20)"><ellipse cx="0" cy="6" rx="9" ry="7.5"/><circle cx="-9" cy="-6" r="3.6"/><circle cx="-3" cy="-11" r="3.6"/><circle cx="4" cy="-11" r="3.6"/><circle cx="10" cy="-6" r="3.6"/></g></g>', 'none');
  const checks = svg(48, 48, '<rect width="48" height="48" fill="#eef1fb"/><rect width="24" height="24" fill="#e2e7f7"/><rect x="24" y="24" width="24" height="24" fill="#e2e7f7"/>', 'none');
  const hex = svg(56, 100, '<rect width="56" height="100" fill="#f2f0f7"/><path d="M28 66 0 50V16L28 0l28 16v34L28 66zm0 0v34" fill="none" stroke="#d9d3ea" stroke-width="1.5"/>', 'none');

  const mesh = (base, spots) => spots.map(s => 'radial-gradient(at ' + s[0] + ' ' + s[1] + ', ' + s[2] + ' 0, transparent ' + (s[3] || '55%') + ')').join(', ') + ', ' + base;
  const W = [
    { id: 'none', name: 'None', group: 'Plain' },
    { id: 'pastel', name: 'Pastel mesh', group: 'Gradients', bg: mesh('#eef2f7', [['15%', '20%', '#ffd6e5'], ['85%', '15%', '#cfe6ff'], ['70%', '85%', '#d9f5e5'], ['20%', '90%', '#fff0c9']]) },
    { id: 'aurorag', name: 'Northern mesh', group: 'Gradients', bg: mesh('#e9f1f7', [['20%', '20%', '#a8e6cf', '50%'], ['80%', '10%', '#8ec5ff', '50%'], ['50%', '90%', '#d4a5ff']]) },
    { id: 'peach', name: 'Peach', group: 'Gradients', bg: mesh('#fff1e8', [['10%', '10%', '#ffc6a8'], ['90%', '30%', '#ffd9e1'], ['40%', '100%', '#ffe9b8']]) },
    { id: 'lavender', name: 'Lavender', group: 'Gradients', bg: mesh('#f1ecfb', [['0%', '0%', '#d8c7ff'], ['100%', '20%', '#f6d1f2'], ['30%', '100%', '#c9d8ff']]) },
    { id: 'mint', name: 'Mint', group: 'Gradients', bg: mesh('#ecfaf5', [['10%', '80%', '#b6f0d8'], ['90%', '10%', '#bfe9f2'], ['60%', '50%', '#e1f7c9', '45%']]) },
    { id: 'sunset', name: 'Sunset', group: 'Gradients', bg: 'linear-gradient(160deg, #ff9a8b 0%, #ff6a88 45%, #ff99ac 100%)' },
    { id: 'ocean', name: 'Ocean', group: 'Gradients', bg: 'linear-gradient(180deg, #0f4c75 0%, #3282b8 55%, #bbe1fa 100%)' },
    { id: 'forest', name: 'Forest', group: 'Gradients', bg: 'linear-gradient(160deg, #134e5e 0%, #71b280 100%)' },
    { id: 'dusk', name: 'Dusk', group: 'Gradients', bg: 'linear-gradient(170deg, #2c3e50 0%, #6a4c7c 50%, #fd746c 100%)' },
    { id: 'citrus', name: 'Citrus', group: 'Gradients', bg: mesh('#fff8e1', [['0%', '100%', '#ffd36b'], ['100%', '0%', '#ffb199'], ['80%', '90%', '#c7f0a8']]) },
    { id: 'midnight', name: 'Midnight', group: 'Gradients', bg: mesh('#0d1128', [['20%', '30%', '#3a2a7a', '50%'], ['80%', '70%', '#0f5a7a', '50%'], ['50%', '0%', '#5a2a5a', '40%']]) },
    { id: 'mountains', name: 'Mountains', group: 'Scenes', bg: mountains + ' center/cover, #a7b8e8' },
    { id: 'hills', name: 'Green hills', group: 'Scenes', bg: hills + ' center/cover, #a9d68a' },
    { id: 'dunes', name: 'Dunes', group: 'Scenes', bg: dunes + ' center/cover, #eaa16c' },
    { id: 'waves', name: 'Waves', group: 'Scenes', bg: waves + ' center/cover, #4fa3cf' },
    { id: 'sky', name: 'Clouds', group: 'Scenes', bg: sky + ' center/cover, #d7eefc' },
    { id: 'lake', name: 'Lake sunset', group: 'Scenes', bg: lake + ' center/cover, #5b2a5e' },
    { id: 'city', name: 'City at dusk', group: 'Scenes', bg: city + ' center/cover, #241834' },
    { id: 'night', name: 'Starry night', group: 'Night sky', bg: night + ' center/cover, #1d2350' },
    { id: 'aurora', name: 'Aurora', group: 'Night sky', bg: aurora + ' center/cover, #04121f' },
    { id: 'bokeh', name: 'Bokeh', group: 'Scenes', bg: bokeh + ' center/cover, #6a3a7a' },
    { id: 'blobs', name: 'Soft shapes', group: 'Scenes', bg: blobs + ' center/cover, #f6efe9' },
    { id: 'sakura', name: 'Petals', group: 'Scenes', bg: sakura + ' center/cover, #ffd6e0' },
    { id: 'dots', name: 'Dots', group: 'Patterns', bg: dots + ' 0 0/24px 24px repeat, #f3f1ec' },
    { id: 'grid', name: 'Graph paper', group: 'Patterns', bg: grid + ' 0 0/32px 32px repeat, #f5f8fb' },
    { id: 'stripes', name: 'Stripes', group: 'Patterns', bg: stripes + ' 0 0/40px 40px repeat, #fdf3e7' },
    { id: 'checks', name: 'Checks', group: 'Patterns', bg: checks + ' 0 0/48px 48px repeat, #eef1fb' },
    { id: 'hex', name: 'Honeycomb', group: 'Patterns', bg: hex + ' 0 0/56px 100px repeat, #f2f0f7' },
    { id: 'terrazzo', name: 'Terrazzo', group: 'Patterns', bg: terrazzo + ' 0 0/300px 300px repeat, #f4efe9' },
    { id: 'confetti', name: 'Confetti', group: 'Patterns', bg: confetti + ' 0 0/260px 260px repeat, #fbfaf7' },
    { id: 'topo', name: 'Contour lines', group: 'Patterns', bg: topo + ' 0 0/600px 600px repeat, #eef3ef' },
    { id: 'paws', name: 'Paw prints', group: 'Patterns', bg: paws + ' 0 0/120px 120px repeat, #f7efe8' },
    { id: 'custom', name: 'Your picture', group: 'Yours' }
  ];

  // ---- night sky ----
  const stars = (n, w, h, sd, maxR, op) => { seed = sd; return many(n, () => '<circle cx="' + (rnd() * w | 0) + '" cy="' + (rnd() * h | 0) + '" r="' + (rnd() * (maxR || 1.4) + .3).toFixed(1) + '" fill="#fff" opacity="' + ((op || .3) + rnd() * .6).toFixed(2) + '"/>'); };
  // constellation figures: [x, y, size] stars, then index pairs for the lines (shapes after the real asterisms)
  const FIG = {
    orion: { s: [[0, 0, 3.2], [70, -8, 2.6], [22, 70, 2], [35, 66, 2], [48, 62, 2], [-6, 140, 2.6], [78, 132, 3.2], [36, -40, 1.6]], l: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 7], [1, 7]] },
    dipper: { s: [[0, 0, 2.4], [60, 10, 2.2], [110, 30, 2.2], [150, 60, 2], [150, 110, 2.4], [215, 115, 2.4], [215, 55, 2.2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
    cassiopeia: { s: [[0, 0, 2.4], [45, 50, 2.2], [95, 20, 2.6], [140, 60, 2.2], [190, 15, 2.4]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    cygnus: { s: [[0, 0, 3], [0, 70, 2.2], [0, 150, 2], [0, 220, 2.4], [-80, 70, 2.2], [80, 70, 2.2]], l: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]] },
    lyra: { s: [[0, 0, 3.2], [18, 30, 1.8], [8, 70, 1.8], [40, 78, 1.8], [50, 38, 1.8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]] }
  };
  const fig = (f, x, y, k, line, star) => { const F = FIG[f]; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + F.l.map(p => '<line x1="' + F.s[p[0]][0] + '" y1="' + F.s[p[0]][1] + '" x2="' + F.s[p[1]][0] + '" y2="' + F.s[p[1]][1] + '" stroke="' + line + '" stroke-width="' + (1.4 / k).toFixed(2) + '"/>').join('')
    + F.s.map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] * 2.6 / k).toFixed(1) + '" fill="' + star + '" opacity=".25"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] / k).toFixed(1) + '" fill="' + star + '"/>').join('') + '</g>'; };
  const allFigs = (line, star) => fig('dipper', 160, 140, 1.3, line, star) + fig('cassiopeia', 1150, 120, 1.2, line, star) + fig('orion', 980, 520, 1.5, line, star) + fig('cygnus', 380, 560, 1.1, line, star) + fig('lyra', 700, 220, 1.3, line, star);
  const constellations = svg(1600, 1000, '<defs>' + lg('cn', ['#060b1f', '#101a3d', '#1b1f4a']) + '</defs><rect width="1600" height="1000" fill="url(#cn)"/>' + stars(260, 1600, 1000, 101) + allFigs('rgba(160,190,255,.55)', '#ffffff'));
  const starchart = svg(1600, 1000, '<rect width="1600" height="1000" fill="#eaf1fb"/><g fill="none" stroke="#c4d3ea" stroke-width="1.2">' + many(8, i => '<circle cx="800" cy="500" r="' + (120 + i * 110) + '"/>') + many(12, i => '<line x1="800" y1="500" x2="' + (800 + Math.cos(i * Math.PI / 6) * 1100).toFixed(0) + '" y2="' + (500 + Math.sin(i * Math.PI / 6) * 1100).toFixed(0) + '"/>') + '</g>'
    + (() => { seed = 202; return many(160, () => '<circle cx="' + (rnd() * 1600 | 0) + '" cy="' + (rnd() * 1000 | 0) + '" r="' + (rnd() * 1.3 + .4).toFixed(1) + '" fill="#6b7fa8" opacity=".6"/>'); })() + allFigs('#5a6f9c', '#2d3e66'));
  const nebula = svg(1600, 1000, '<defs><filter id="b"><feGaussianBlur stdDeviation="70"/></filter></defs><rect width="1600" height="1000" fill="#0a0714"/><g filter="url(#b)"><ellipse cx="560" cy="420" rx="420" ry="220" fill="#7b2ff7" opacity=".55"/><ellipse cx="900" cy="560" rx="380" ry="200" fill="#f72585" opacity=".45"/><ellipse cx="1100" cy="360" rx="300" ry="160" fill="#4cc9f0" opacity=".35"/></g>' + stars(240, 1600, 1000, 303, 1.6));
  const milky = svg(1600, 1000, '<defs>' + lg('mk', ['#05060f', '#141a33']) + '<filter id="b"><feGaussianBlur stdDeviation="45"/></filter></defs><rect width="1600" height="1000" fill="url(#mk)"/><g filter="url(#b)" transform="rotate(-24 800 500)"><ellipse cx="800" cy="500" rx="900" ry="120" fill="#c9b8ff" opacity=".35"/><ellipse cx="820" cy="510" rx="700" ry="50" fill="#ffe7c2" opacity=".35"/></g>'
    + (() => { seed = 404; return many(700, () => { const t = rnd() * 1800 - 100, off = (rnd() - .5) * (rnd() < .7 ? 220 : 900); const x = 800 + (t - 800) * Math.cos(-.42) - off * Math.sin(-.42), y = 500 + (t - 800) * Math.sin(-.42) + off * Math.cos(-.42); return '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + (rnd() * 1.1 + .3).toFixed(1) + '" fill="#fff" opacity="' + (.3 + rnd() * .6).toFixed(2) + '"/>'; }); })());
  const moon = svg(1600, 1000, '<defs>' + lg('mn', ['#0e1630', '#27315a']) + '<radialGradient id="g"><stop offset=".7" stop-color="#fff8e1" stop-opacity=".25"/><stop offset="1" stop-color="#fff8e1" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="1000" fill="url(#mn)"/>' + stars(150, 1600, 1000, 505)
    + '<circle cx="1120" cy="330" r="260" fill="url(#g)"/><circle cx="1120" cy="330" r="170" fill="#f4efdc"/><g fill="#ddd5bb"><circle cx="1070" cy="290" r="30"/><circle cx="1170" cy="380" r="22"/><circle cx="1150" cy="260" r="14"/><circle cx="1060" cy="390" r="16"/><circle cx="1210" cy="300" r="10"/></g>');
  const shooting = svg(1600, 1000, '<defs>' + lg('sh', ['#0b1030', '#3a1f5d', '#7a3b6e']) + lg('tr', ['rgba(255,255,255,0)', '#ffffff'], 1, 0) + '</defs><rect width="1600" height="1000" fill="url(#sh)"/>' + stars(200, 1600, 1000, 606)
    + [[300, 160], [900, 90], [1250, 300], [600, 420]].map(p => '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(28)"><rect x="-220" y="-1.5" width="220" height="3" rx="1.5" fill="url(#tr)"/><circle r="3" fill="#fff"/></g>').join(''));
  const desertnight = svg(1600, 1000, '<defs>' + lg('dn', ['#0b1033', '#2a2457', '#6b4a7a']) + '</defs><rect width="1600" height="1000" fill="url(#dn)"/>' + stars(220, 1600, 600, 707)
    + '<path d="M0 640C300 560 520 690 820 630S1340 560 1600 620V1000H0z" fill="#3d2b4f"/><path d="M0 760C260 700 560 820 900 740S1400 700 1600 760V1000H0z" fill="#2c1f3d"/><path d="M0 880C380 810 700 930 1060 850S1480 830 1600 870V1000H0z" fill="#1d142a"/>');
  // ---- more scenes ----
  const snowy = svg(1600, 1000, '<defs>' + lg('sn', ['#cfe8ff', '#f4fbff']) + '</defs><rect width="1600" height="1000" fill="url(#sn)"/>'
    + '<path d="M0 700 300 330 480 520 700 260 960 560 1180 380 1600 680V1000H0z" fill="#9fb7d6"/><path d="M300 330 250 392 300 380 340 410 355 370zM700 260 640 335 700 318 750 350 770 320zM1180 380 1130 440 1180 430 1220 455 1240 430z" fill="#fff"/>'
    + '<path d="M0 800 260 620 520 760 820 600 1120 780 1400 660 1600 760V1000H0z" fill="#7d97bc"/><path d="M0 900C400 850 800 920 1200 870S1500 890 1600 880V1000H0z" fill="#ffffff"/>');
  seed = 808;
  const lowpoly = svg(1600, 1000, (() => { let o = ''; const cs = ['#6a8dff', '#7aa2ff', '#8f7bff', '#b07cff', '#5fc8ff', '#7ee0e0', '#9fb4ff']; for (let y = 0; y < 1000; y += 125) for (let x = 0; x < 1600; x += 160) { const j = () => (rnd() - .5) * 40; o += '<path d="M' + x + ' ' + y + 'L' + (x + 160 + j()) + ' ' + y + 'L' + x + ' ' + (y + 125) + 'z" fill="' + cs[rnd() * 7 | 0] + '"/><path d="M' + (x + 160) + ' ' + y + 'L' + (x + 160) + ' ' + (y + 125) + 'L' + x + ' ' + (y + 125) + 'z" fill="' + cs[rnd() * 7 | 0] + '"/>'; } return o; })());
  // ---- more patterns ----
  const circuit = svg(200, 200, '<rect width="200" height="200" fill="#0f2b24"/><g fill="none" stroke="#2f8f6f" stroke-width="2"><path d="M0 40h60l20 20h60M100 0v30l20 20v40M40 200v-50l30-30h80M200 130h-40l-20 20v50M0 160h30l20-20"/></g><g fill="#5fd3a6"><circle cx="140" cy="60" r="4"/><circle cx="120" cy="90" r="4"/><circle cx="150" cy="120" r="4"/><circle cx="50" cy="140" r="4"/><circle cx="60" cy="40" r="4"/></g>', 'none');
  const scale = (cx, cy) => [20, 15, 10, 5].map(r => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#e9f2f7" stroke="#8fb9d2" stroke-width="1.6"/>').join('');
  const seigaiha = svg(40, 20, '<rect width="40" height="20" fill="#e9f2f7"/>' + scale(20, 0) + scale(0, 20) + scale(40, 20), 'none');
  const hearts = svg(90, 90, '<rect width="90" height="90" fill="#fff0f3"/><g fill="#f7b6c6"><path d="M22 30c-6-8-18-2-12 8l12 12 12-12c6-10-6-16-12-8z"/><path d="M67 75c-5-6-14-1-9 6l9 9 9-9c5-7-4-12-9-6z" opacity=".7"/></g>', 'none');
  const cats = svg(140, 140, '<rect width="140" height="140" fill="#f3efe9"/><g fill="#ddd3c7"><g transform="translate(30 40)"><path d="M0 30C0 12 8 4 20 4S40 12 40 30 32 44 20 44 0 40 0 30zM4 12 2 0 14 6zM36 12 38 0 26 6z"/><path d="M38 34c12 0 14-14 6-14" fill="none" stroke="#ddd3c7" stroke-width="5" stroke-linecap="round"/></g><g transform="translate(92 98) scale(.7)"><path d="M0 30C0 12 8 4 20 4S40 12 40 30 32 44 20 44 0 40 0 30zM4 12 2 0 14 6zM36 12 38 0 26 6z"/></g></g>', 'none');
  const W2 = [
    { id: 'constellations', name: 'Constellations', group: 'Night sky', bg: constellations + ' center/cover, #101a3d' },
    { id: 'starchart', name: 'Star chart', group: 'Night sky', bg: starchart + ' center/cover, #eaf1fb' },
    { id: 'nebula', name: 'Nebula', group: 'Night sky', bg: nebula + ' center/cover, #0a0714' },
    { id: 'milky', name: 'Milky Way', group: 'Night sky', bg: milky + ' center/cover, #05060f' },
    { id: 'moon', name: 'Full moon', group: 'Night sky', bg: moon + ' center/cover, #0e1630' },
    { id: 'shooting', name: 'Shooting stars', group: 'Night sky', bg: shooting + ' center/cover, #3a1f5d' },
    { id: 'desertnight', name: 'Desert night', group: 'Night sky', bg: desertnight + ' center/cover, #2a2457' },
    { id: 'snowy', name: 'Snowy peaks', group: 'Scenes', bg: snowy + ' center/cover, #cfe8ff' },
    { id: 'lowpoly', name: 'Low poly', group: 'Scenes', bg: lowpoly + ' center/cover, #7aa2ff' },
    { id: 'sunrise', name: 'Sunrise', group: 'Gradients', bg: 'linear-gradient(180deg, #ffecd2 0%, #fcb69f 100%)' },
    { id: 'cotton', name: 'Cotton candy', group: 'Gradients', bg: mesh('#fbeffd', [['0%', '0%', '#ffc8dd'], ['100%', '0%', '#bde0fe'], ['50%', '100%', '#cdb4db']]) },
    { id: 'deepsea', name: 'Deep sea', group: 'Gradients', bg: 'linear-gradient(180deg, #021b2e 0%, #05445e 55%, #0b7a75 100%)' },
    { id: 'matcha', name: 'Matcha', group: 'Gradients', bg: mesh('#f1f6e8', [['10%', '20%', '#cfe3a8'], ['90%', '80%', '#e6efcf'], ['70%', '10%', '#d8ecc2']]) },
    { id: 'circuit', name: 'Circuit board', group: 'Patterns', bg: circuit + ' 0 0/200px 200px repeat, #0f2b24' },
    { id: 'seigaiha', name: 'Wave pattern', group: 'Patterns', bg: seigaiha + ' 0 0/48px 24px repeat, #e9f2f7' },
    { id: 'hearts', name: 'Hearts', group: 'Patterns', bg: hearts + ' 0 0/90px 90px repeat, #fff0f3' },
    { id: 'cats', name: 'Cats', group: 'Patterns', bg: cats + ' 0 0/140px 140px repeat, #f3efe9' }
  ];
  const ORDER = ['Plain', 'Gradients', 'Night sky', 'Scenes', 'Patterns', 'Yours'];
  const ALL = W.concat(W2).sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group));
  window.FS_WALLPAPERS = ALL;
})();
