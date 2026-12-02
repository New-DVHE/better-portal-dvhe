/* Mallow's drawing and coats (colours and markings inspired by real cat breeds).
   Used by mallow.js (the cat) and by the Settings page (the coat picker). */
(function () {
  const B = 'M34 94c-13-1-17-20-9-34 11-21 42-32 72-32 34 0 52 19 52 40 0 17-8 26-21 26z';   // loaf body
  const H = 'M56 27c25 0 41 14 41 34 0 21-16 33-41 33S15 82 15 61c0-20 16-34 41-34z';        // head
  const EL = 'M22 46 26 12 50 31z', ER = 'M66 31 88 12 90 46z';                               // ears
  const FEL = 'M27 39c-1-8 3-13 9-14 6 1 10 4 12 7z', FER = 'M64 32c2-3 6-6 12-7 6 1 10 6 9 14z';   // folded ears (Scottish Fold)
  const WAVES = [38, 52, 66, 80].map(y => 'M74 ' + y + 'q6-5 12 0t12 0t12 0t12 0t12 0').join('');
  const T = 'M132 89c13 1 19-5 16-11-2-4-8-4-10-1';                                            // tail
  const STRIPES = [84, 95, 106, 117, 128].map(x => 'M' + x + ' 30c-3 9-2 18 3 26').join('');

  // fill, line, hi (sheen), eye (dot colour, or eyes:[left,right]), nose, mouth (mouth and whiskers)
  const COATS = [
    { id: 'havana', name: 'Havana Brown', note: 'Chocolate', fill: '#5b4136', line: '#2e211c', hi: '#8a6a5b', eye: '#f7ece2', nose: '#e8a0a6', mouth: '#f1dccf' },
    { id: 'bombay', name: 'Bombay', note: 'Jet black, copper eyes', fill: '#262224', line: '#0d0b0c', hi: '#4d4649', eye: '#e7b34a', nose: '#6e5c61', mouth: '#d9d2cf', blush: .25 },
    { id: 'russian', name: 'Russian Blue', note: 'Silver-blue, green eyes', fill: '#7f8b98', line: '#353c45', hi: '#aab4bf', eye: '#9fe0a0', nose: '#8d6f7a', mouth: '#e8edf2', blush: .3 },
    { id: 'british', name: 'British Shorthair', note: 'Blue, copper eyes', fill: '#a2abb5', line: '#454c55', hi: '#c6ced6', eye: '#c46f22', nose: '#8a7c86', mouth: '#454c55' },
    { id: 'cream', name: 'British Cream', note: 'Soft cream', fill: '#f0d6ae', line: '#7a5a3e', hi: '#fbebd2', eye: '#3b2a1e', nose: '#e8a0a0', mouth: '#7a5a3e' },
    { id: 'angora', name: 'Turkish Angora', note: 'White, odd eyes', fill: '#f7f5f2', line: '#6d6560', hi: '#ffffff', eyes: ['#4a98d4', '#d39a2c'], nose: '#f2a7b0', mouth: '#6d6560' },
    { id: 'persian', name: 'Persian', note: 'Chinchilla silver', fill: '#efefec', line: '#6a6a68', hi: '#ffffff', spine: '#cfcfcb', eye: '#3c8a64', nose: '#d99a9e', mouth: '#6a6a68' },
    { id: 'siamese', name: 'Siamese', note: 'Seal point, blue eyes', fill: '#efe3cf', line: '#4d3a2d', hi: '#fff7ea', points: '#4b3427', eye: '#8fd0fb', nose: '#2c1f18', mouth: '#efe3cf' },
    { id: 'birman', name: 'Birman', note: 'Seal point, white gloves', fill: '#f2e8da', line: '#4d3a2d', hi: '#fffaf1', points: '#5d4636', paws: '#ffffff', eye: '#8fd0fb', nose: '#2c1f18', mouth: '#f2e8da' },
    { id: 'ragdoll', name: 'Ragdoll', note: 'Blue bicolour', fill: '#f4f1ee', line: '#55575f', hi: '#ffffff', points: '#8e929d', paws: '#ffffff', muzzle: '#ffffff', eye: '#4f9fe0', nose: '#d7a3ab', mouth: '#55575f' },
    { id: 'ginger', name: 'European Shorthair', note: 'Ginger tabby', fill: '#e39a4c', line: '#6b3a14', hi: '#f4c08a', stripes: '#bf6a24', eye: '#3b2414', nose: '#e8857f', mouth: '#6b3a14' },
    { id: 'maine', name: 'Maine Coon', note: 'Brown tabby, ear tufts', fill: '#8a6a4c', line: '#3a2a1e', hi: '#b39373', stripes: '#4a3626', tufts: true, eye: '#e2d06a', nose: '#c98a7a', mouth: '#f0e2cf', blush: .35 },
    { id: 'abyssinian', name: 'Abyssinian', note: 'Ruddy ticked', fill: '#b8743c', line: '#4a2a14', hi: '#dca068', spine: '#8a4f22', eye: '#2a1a0e', nose: '#c96a5a', mouth: '#4a2a14' },
    { id: 'bengal', name: 'Bengal', note: 'Golden with rosettes', fill: '#d9a35a', line: '#4a2e14', hi: '#f0c98e', rosettes: '#5a3a1c', eye: '#2a1a0e', nose: '#b5584a', mouth: '#4a2e14' },
    { id: 'mau', name: 'Egyptian Mau', note: 'Silver spotted', fill: '#c9ccd0', line: '#4a4f56', hi: '#e6e8eb', spots: '#454a52', eye: '#5aa84a', nose: '#c98a8a', mouth: '#4a4f56' },
    { id: 'oriental', name: 'Oriental Shorthair', note: 'Lilac', fill: '#cdb8b6', line: '#6a5654', hi: '#e6d6d4', eye: '#3f8a52', nose: '#d99aa0', mouth: '#6a5654' },
    { id: 'tuxedo', name: 'Tuxedo', note: 'Black and white', fill: '#232022', line: '#0d0b0c', hi: '#4a4447', muzzle: '#f5f3ef', chest: '#f5f3ef', paws: '#f5f3ef', eye: '#d7e36a', nose: '#e5a0a8', mouth: '#3a3436', blush: .3 },
    { id: 'calico', name: 'Japanese Bobtail', note: 'Calico, pom-pom tail', fill: '#f7f3ee', line: '#5a4a40', hi: '#ffffff', tail: 'bob', tailColor: '#e08a3c', eye: '#2b2321', nose: '#f0a3a8', mouth: '#5a4a40',
      patches: [['b', '#e08a3c', 98, 44, 20, 14, -15], ['b', '#2b2626', 124, 66, 14, 16, 10], ['b', '#e08a3c', 80, 84, 11, 7, 0], ['h', '#e08a3c', 36, 40, 16, 13, -20], ['h', '#2b2626', 78, 37, 12, 10, 15]] },
    { id: 'tortie', name: 'Tortoiseshell', note: 'Black and orange', fill: '#2d2422', line: '#120d0c', hi: '#5a4a46', tailColor: '#c86e2c', eye: '#e3b23c', nose: '#8a5a4a', mouth: '#e9d8c8', blush: .3,
      patches: [['b', '#c86e2c', 96, 46, 18, 12, -10], ['b', '#c86e2c', 130, 70, 10, 14, 0], ['b', '#7a4a2a', 112, 60, 14, 10, 20], ['h', '#c86e2c', 34, 46, 12, 10, -10], ['h', '#7a4a2a', 74, 34, 10, 7, 0]] },
    { id: 'sphynx', name: 'Sphynx', note: 'Hairless, pink', fill: '#f0c8b4', line: '#8a5a4c', hi: '#f8dccd', wrinkles: '#c99a86', whiskers: false, eye: '#3a2a24', nose: '#e48f8f', mouth: '#8a5a4c' },
    { id: 'fold', name: 'Scottish Fold', note: 'Cream, folded ears', fill: '#efd9b8', line: '#7a5a3e', hi: '#fbecd6', fold: true, stripes: '#e0c094', eye: '#c98a2a', nose: '#e8a0a0', mouth: '#7a5a3e' },
    { id: 'norwegian', name: 'Norwegian Forest Cat', note: 'Brown tabby and white, ear tufts', fill: '#8b6e52', line: '#3a2a1e', hi: '#b8987a', stripes: '#4e3c2a', tufts: true, chest: '#f4efe6', muzzle: '#f4efe6', paws: '#f4efe6', eye: '#c9b04a', nose: '#d9958a', mouth: '#3a2a1e' },
    { id: 'burmese', name: 'Burmese', note: 'Sable, golden eyes', fill: '#6b4a33', line: '#2e1e14', hi: '#94705a', points: '#4a3222', eye: '#f0c23c', nose: '#5a3a2c', mouth: '#e9d6c6', blush: .3 },
    { id: 'chartreux', name: 'Chartreux', note: 'Blue-grey, orange eyes', fill: '#8a95a1', line: '#3a414a', hi: '#b2bcc6', eye: '#ec8a24', nose: '#5e6670', mouth: '#e6ebf0', blush: .3 },
    { id: 'manx', name: 'Manx', note: 'Grey tabby, no tail', fill: '#a6a49e', line: '#45443f', hi: '#cfcdc8', stripes: '#5e5c56', tail: 'none', eye: '#d9b23a', nose: '#c98a86', mouth: '#45443f' },
    { id: 'snowshoe', name: 'Snowshoe', note: 'Seal point, white face and paws', fill: '#efe3cf', line: '#4d3a2d', hi: '#fff7ea', points: '#5a4130', muzzle: '#ffffff', paws: '#ffffff', eye: '#8fd0fb', nose: '#e8a6a6', mouth: '#4d3a2d' },
    { id: 'himalayan', name: 'Himalayan', note: 'Flame point, blue eyes', fill: '#f7ecdf', line: '#8a5a3a', hi: '#fffaf3', points: '#d9894a', eye: '#6fbaf0', nose: '#e8988c', mouth: '#8a5a3a' },
    { id: 'ocicat', name: 'Ocicat', note: 'Chocolate spotted', fill: '#d8b48a', line: '#5a3a1e', hi: '#eed2ae', spots: '#6a4426', eye: '#c9a43a', nose: '#c07a66', mouth: '#5a3a1e' },
    { id: 'lykoi', name: 'Lykoi', note: 'Black roan, werewolf face', fill: '#6a6764', line: '#1e1c1b', hi: '#9a9692', spine: '#8e8a86', points: '#2e2b29', eye: '#e8c55a', nose: '#3a3634', mouth: '#d6d0ca', blush: .2 },
    { id: 'cornish', name: 'Cornish Rex', note: 'Lilac, wavy coat', fill: '#d8cbc7', line: '#6a5a56', hi: '#ece2df', waves: '#b9a8a3', eye: '#c9a43a', nose: '#d99aa0', mouth: '#6a5a56' },
    { id: 'american', name: 'American Shorthair', note: 'Silver classic tabby', fill: '#cfd2d4', line: '#3a3e43', hi: '#eceef0', stripes: '#3f4348', spine: '#7d8288', eye: '#6aa84a', nose: '#c98a8a', mouth: '#3a3e43' },
    { id: 'van', name: 'Turkish Van', note: 'White, red head and tail', fill: '#f7f4ef', line: '#6a5446', hi: '#ffffff', ears: '#d47a36', tailColor: '#d47a36', eyes: ['#e0a030', '#4a98d4'], nose: '#f0a3a8', mouth: '#6a5446',
      patches: [['h', '#d47a36', 38, 34, 15, 9, -15], ['h', '#d47a36', 75, 34, 15, 9, 15]] },
    // Special Cats: real cats, drawn in Mallow's style
    { id: 'ponyo', special: true, name: 'Ponyo', note: 'Tabby and white', fill: '#f6f3ee', line: '#3a3634', hi: '#ffffff', ears: '#4a4644', tailColor: '#4a4644', stripes: '#2a2727',
      eye: '#6fb3df', nose: '#eaa7a1', noseSpot: '#c06a2c', mouth: '#3a3634', blush: .35,
      patches: [['b', '#4a4644', 104, 40, 42, 20, -8], ['b', '#4a4644', 134, 70, 14, 18, 10], ['b', '#4a4644', 80, 46, 14, 10, 0],
        ['h', '#4a4644', 32, 50, 17, 15, -20], ['h', '#4a4644', 81, 46, 15, 14, 15], ['h', '#4a4644', 40, 33, 15, 8, -10], ['h', '#4a4644', 73, 33, 15, 8, 10]] },
    { id: 'patachon', special: true, name: 'Patachon', note: 'Fluffy cream, ear tufts', fill: '#f1d4ab', line: '#8a5a34', hi: '#fff1dc', tufts: true, tailColor: '#f6dfbf', stripes: '#e2b27c',
      chest: '#fbf1e4', eye: '#a9a64e', nose: '#e9a39a', mouth: '#8a5a34', blush: .3,
      muzzle: '#fbefdf', patches: [['h', '#e9b47a', 56, 38, 18, 8, 0], ['b', '#e5b682', 112, 44, 28, 14, -8]] },
    // Loki: long-haired blue point with white mittens: cream body shading to taupe along the back, slate-blue mask,
    // ears and smoky tail, white chest and paws, bright blue eyes, dark grey nose
    { id: 'loki', special: true, name: 'Loki', note: 'Blue point, white mittens', fill: '#f2ede7', line: '#565a63', hi: '#ffffff',
      points: '#6c717d', ears: '#555a65', tailColor: '#8f9099', paws: '#ffffff', chest: '#ffffff', spine: '#d8cec4',
      eye: '#3f8fe6', nose: '#4a4c55', mouth: '#3c3f47', blush: .2 },
    // Maddy: short-haired blue-grey tabby with soft darker stripes, pale chin, yellow-green eyes, pink nose and ears
    { id: 'maddy', special: true, name: 'Maddy', note: 'Blue-grey tabby, green eyes', fill: '#9ea7b2', line: '#3b424b', hi: '#c6cdd5',
      stripes: '#717a86', spine: '#848d99', chest: '#b9c0c8', muzzle: '#c2c9d1', eye: '#bcd06c', nose: '#d29a9e', mouth: '#3b424b', blush: .3,
      patches: [['h', '#727b87', 50, 36, 1.8, 6, -14], ['h', '#727b87', 56, 34, 1.8, 7, 0], ['h', '#727b87', 62, 36, 1.8, 6, 14],
        ['h', '#7a838f', 30, 62, 5.5, 1.4, -12], ['h', '#7a838f', 82, 62, 5.5, 1.4, 12]] },
    // Maloo: brown mackerel tabby with bold black stripes, big ears, cream muzzle and chin, pale green eyes, pink nose
    { id: 'maloo', special: true, name: 'Maloo', note: 'Brown tabby, big ears', fill: '#8e8472', line: '#2c2722', hi: '#b6ab97',
      stripes: '#2e2924', spine: '#3a342d', tailColor: '#5e5548', chest: '#c8bca6', muzzle: '#e2d6c2', eye: '#b6d58c', nose: '#e6a49c', mouth: '#2c2722', blush: .25,
      patches: [['h', '#2e2924', 49, 36, 2.4, 7, -14], ['h', '#2e2924', 56, 33, 2.4, 8, 0], ['h', '#2e2924', 63, 36, 2.4, 7, 14],
        ['h', '#2e2924', 29, 62, 6, 1.6, -12], ['h', '#2e2924', 83, 62, 6, 1.6, 12], ['h', '#3a342d', 31, 70, 5, 1.4, -6], ['h', '#3a342d', 81, 70, 5, 1.4, 6]] },
    // Bernard: big ginger tabby with soft darker-orange stripes, paler chest and muzzle, ringed tail, yellow-green eyes, pink nose
    { id: 'bernard', special: true, name: 'Bernard', note: 'Ginger tabby, ringed tail', fill: '#d8803e', line: '#6b3514', hi: '#f2a96a',
      stripes: '#b35f27', spine: '#bf6a2f', tailColor: '#e7a468', chest: '#eaa76a', muzzle: '#f0b682', eye: '#ccd277', nose: '#e2907f', mouth: '#6b3514', blush: .25,
      patches: [['h', '#b35f27', 50, 36, 1.9, 6, -14], ['h', '#b35f27', 56, 34, 1.9, 7, 0], ['h', '#b35f27', 62, 36, 1.9, 6, 14],
        ['h', '#b35f27', 30, 62, 5.5, 1.4, -12], ['h', '#b35f27', 82, 62, 5.5, 1.4, 12]] }
  ];
  const byId = id => COATS.find(c => c.id === id) || COATS[0];

  function svg(id, uid, cls) {
    const c = byId(id), u = 'mw' + (uid || 'x'), L = c.line, F = c.fill;
    const ear = c.ears || c.points || F, paw = c.paws || c.points || F, tail = c.tailColor || c.points || F;
    const pat = (on) => (c.patches || []).filter(p => p[0] === on).map(p => '<ellipse cx="' + p[2] + '" cy="' + p[3] + '" rx="' + p[4] + '" ry="' + p[5] + '" transform="rotate(' + p[6] + ' ' + p[2] + ' ' + p[3] + ')" fill="' + p[1] + '"/>').join('');
    let bodyX = pat('b');
    if (c.stripes) bodyX += '<path d="' + STRIPES + '" fill="none" stroke="' + c.stripes + '" stroke-width="4.5" stroke-linecap="round"/>';
    if (c.spine) bodyX += '<path d="M60 36c26-8 56-6 76 14" fill="none" stroke="' + c.spine + '" stroke-width="10" stroke-linecap="round" opacity=".75"/>';
    if (c.spots) bodyX += [[90, 46], [108, 40], [125, 50], [100, 62], [118, 70], [135, 64], [84, 70], [112, 84]].map(p => '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="3.6" ry="2.6" fill="' + c.spots + '"/>').join('');
    if (c.rosettes) bodyX += [[90, 46], [108, 40], [125, 50], [100, 62], [118, 72], [135, 64], [84, 72]].map(p => '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4.8" ry="3.6" fill="#b07a3a" stroke="' + c.rosettes + '" stroke-width="2.2"/>').join('');
    if (c.waves) bodyX += '<path d="' + WAVES + '" fill="none" stroke="' + c.waves + '" stroke-width="3" stroke-linecap="round"/>';
    if (c.chest) bodyX += '<ellipse cx="56" cy="96" rx="26" ry="12" fill="' + c.chest + '"/>';
    let headX = pat('h');
    if (c.points) headX += '<ellipse cx="56" cy="71" rx="25" ry="21" fill="' + c.points + '" filter="url(#' + u + 'f)"/>';
    if (c.muzzle) headX += '<path d="M56 56c9 0 19 10 19 21 0 9-8 15-19 15S37 86 37 77c0-11 10-21 19-21z" fill="' + c.muzzle + '"/>';
    if (c.wrinkles) headX += '<path d="M44 36c8-4 16-4 24 0M46 41c7-3 13-3 20 0" fill="none" stroke="' + c.wrinkles + '" stroke-width="1.8" stroke-linecap="round"/>';
    const eyes = c.eyes || [c.eye, c.eye];
    return '<svg viewBox="0 0 156 104" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>'
      + '<defs><clipPath id="' + u + 'b"><path d="' + B + '"/></clipPath><clipPath id="' + u + 'h"><path d="' + H + '"/></clipPath>'
      + '<filter id="' + u + 'f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter></defs>'
      + '<ellipse cx="80" cy="97" rx="68" ry="5" fill="#000" opacity=".12"/>'
      + (c.tail === 'none' ? '' : c.tail === 'bob'
        ? '<circle class="mw-tail" cx="146" cy="82" r="8.5" fill="' + tail + '" stroke="' + L + '" stroke-width="2.4"/>'
        : '<path class="mw-tail" d="' + T + '" fill="none" stroke="' + L + '" stroke-width="11" stroke-linecap="round"/><path class="mw-tail" d="' + T + '" fill="none" stroke="' + tail + '" stroke-width="6.4" stroke-linecap="round"/>')
      + '<path d="' + B + '" fill="' + F + '"/>'
      + (bodyX ? '<g clip-path="url(#' + u + 'b)">' + bodyX + '</g>' : '')
      + '<path d="' + B + '" fill="none" stroke="' + L + '" stroke-width="2.6" stroke-linejoin="round"/>'
      + '<path d="M84 36c20-3 41 4 50 19" fill="none" stroke="' + c.hi + '" stroke-width="3" stroke-linecap="round" opacity=".55"/>'
      + '<g class="mw-head">'
      + '<path d="' + (c.fold ? FEL : EL) + '" fill="' + ear + '" stroke="' + L + '" stroke-width="2.6" stroke-linejoin="round"/>'
      + '<path d="' + (c.fold ? FER : ER) + '" fill="' + ear + '" stroke="' + L + '" stroke-width="2.6" stroke-linejoin="round"/>'
      + (c.tufts ? '<path d="M26 12l-2-8M26 12l3-7M88 12l2-8M88 12l-3-7" stroke="' + L + '" stroke-width="2" stroke-linecap="round"/>' : '')
      + '<path d="' + H + '" fill="' + F + '"/>'
      + (headX ? '<g clip-path="url(#' + u + 'h)">' + headX + '</g>' : '')
      + '<path d="' + H + '" fill="none" stroke="' + L + '" stroke-width="2.6"/>'
      + '<path d="M35 38c7-5 15-7 22-7" fill="none" stroke="' + c.hi + '" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>'
      + '<ellipse cx="41" cy="94" rx="11" ry="5.8" fill="' + paw + '" stroke="' + L + '" stroke-width="2.4"/><ellipse cx="67" cy="94" rx="11" ry="5.8" fill="' + paw + '" stroke="' + L + '" stroke-width="2.4"/>'
      + '<ellipse cx="30" cy="70" rx="6.5" ry="3.6" fill="#e48e93" opacity="' + (c.blush || .5) + '"/><ellipse cx="82" cy="70" rx="6.5" ry="3.6" fill="#e48e93" opacity="' + (c.blush || .5) + '"/>'
      + '<g class="mw-eyes"><g class="mw-eye" data-cx="41" data-cy="61"><circle class="mw-pupil" cx="41" cy="61" r="3.6" fill="' + eyes[0] + '"/></g>'
      + '<g class="mw-eye" data-cx="71" data-cy="61"><circle class="mw-pupil" cx="71" cy="61" r="3.6" fill="' + eyes[1] + '"/></g></g>'
      + (c.noseSpot ? '<ellipse cx="56" cy="68" rx="7.5" ry="5.2" fill="' + c.noseSpot + '"/>' : '')
      + '<path d="M51.8 65h8.4l-4.2 5z" fill="' + c.nose + '" stroke="' + L + '" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M56 70v3M56 73c-1 2.8-4.6 3.3-6 1M56 73c1 2.8 4.6 3.3 6 1" fill="none" stroke="' + c.mouth + '" stroke-width="1.7" stroke-linecap="round"/>'
      + (c.whiskers === false ? '' : '<path d="M3 65h12M4 71l11-1.5M109 65H97M108 71l-11-1.5" stroke="' + c.mouth + '" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>')
      + '</g></svg>';
  }
  window.FS_MALLOW_ART = { COATS, svg, byId };
})();
