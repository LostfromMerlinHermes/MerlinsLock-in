// World transitions (3.128, proposals/world-transitions): when the energy or the world changes, eight worlds play their own
// short arrival on a canvas over the screen. The canvas is filled with the previous world's colour (read from the
// theme-color meta before game.js changed it) and the new world is cut in through it. Each world has a free one and one
// sold in the shop (category dial, keys tr_*, slot equip.tr<World>, economy.js). Reduced motion: a 300 ms fade, for every world.
(() => {
  'use strict';
  const { S, t } = ML;
  ML.addStrings({
    fr: { sk_tr: 'Transitions',
      dial_tr_bubbles: 'Bulles', dial_tr_bubbles_d: 'Abysses · transition : une colonne de bulles monte du fond, l’eau suit.',
      dial_tr_descent: 'La plongée', dial_tr_descent_d: 'Abysses · transition : l’ancien monde remonte, on passe la surface et le fond s’assombrit un instant.',
      dial_tr_ripple: 'La goutte', dial_tr_ripple_d: 'Sanctuaire · transition : une goutte de lune tombe dans l’étang, trois ronds dorés ouvrent le jardin.',
      dial_tr_lotus: 'Le lotus', dial_tr_lotus_d: 'Sanctuaire · transition : huit pétales s’ouvrent depuis le cadran.',
      dial_tr_windows: 'Les fenêtres', dial_tr_windows_d: 'Ville néon · transition : la ville s’allume fenêtre par fenêtre, du bas vers le haut.',
      dial_tr_trail: 'La traînée', dial_tr_trail_d: 'Ville néon · transition : une traînée de phares balaie l’écran en diagonale.',
      dial_tr_stripes: 'Les bandes', dial_tr_stripes_d: 'Arcade · transition : l’écran s’ouvre en bandes, comme le soleil rayé du lac.',
      dial_tr_iris: 'L’iris', dial_tr_iris_d: 'Arcade · transition : un losange en gros pixels s’ouvre depuis le cadran.',
      dial_tr_fogpart: 'La brume se lève', dial_tr_fogpart_d: 'Brouillard · transition : la brume roule sur l’écran puis s’écarte.',
      dial_tr_stars: 'Les étoiles pourpres', dial_tr_stars_d: 'Brouillard · transition : six étoiles pourpres s’allument, la brume se dissipe autour.',
      dial_tr_pen: 'La plume', dial_tr_pen_d: 'Codex · transition : un trait d’encre sépia traverse l’écran et dessine le monde.',
      dial_tr_page: 'La page', dial_tr_page_d: 'Codex · transition : la page se tourne, avec son revers et son ombre.',
      dial_tr_ink: 'L’encre', dial_tr_ink_d: 'Estampe · transition : une tache d’encre s’étale, l’estampe apparaît au cœur.',
      dial_tr_stamp: 'Le sceau', dial_tr_stamp_d: 'Estampe · transition : un sceau rouge frappe le centre, l’estampe se déploie autour.',
      dial_tr_tiles: 'Les tuiles', dial_tr_tiles_d: 'Cartouche · transition : la carte se pose tuile par tuile en serpentin.',
      dial_tr_shades: 'Les quatre verts', dial_tr_shades_d: 'Cartouche · transition : l’écran descend au vert le plus sombre en quatre pas, puis remonte.' },
    en: { sk_tr: 'Transitions',
      dial_tr_bubbles: 'Bubbles', dial_tr_bubbles_d: 'Abyss · transition: a column of bubbles rises, the water follows.',
      dial_tr_descent: 'The dive', dial_tr_descent_d: 'Abyss · transition: the old world rises away, you pass the surface and the deep darkens for a moment.',
      dial_tr_ripple: 'The drop', dial_tr_ripple_d: 'Sanctuary · transition: a drop of moonlight falls in the pond, three gold rings open the garden.',
      dial_tr_lotus: 'The lotus', dial_tr_lotus_d: 'Sanctuary · transition: eight petals open from the dial.',
      dial_tr_windows: 'Windows', dial_tr_windows_d: 'Neon city · transition: the city lights up window by window, from the bottom up.',
      dial_tr_trail: 'Light trail', dial_tr_trail_d: 'Neon city · transition: a trail of headlights sweeps across the screen.',
      dial_tr_stripes: 'Stripes', dial_tr_stripes_d: 'Arcade · transition: the screen opens in bands, like the striped sun over the lake.',
      dial_tr_iris: 'Iris', dial_tr_iris_d: 'Arcade · transition: a diamond of big pixels opens from the dial.',
      dial_tr_fogpart: 'Fog lifts', dial_tr_fogpart_d: 'Fog · transition: the fog rolls over the screen, then parts.',
      dial_tr_stars: 'Crimson stars', dial_tr_stars_d: 'Fog · transition: six crimson stars light up and the fog clears around them.',
      dial_tr_pen: 'The pen', dial_tr_pen_d: 'Codex · transition: a sepia ink line crosses the screen and draws the world.',
      dial_tr_page: 'The page', dial_tr_page_d: 'Codex · transition: the page turns, with its back and its shadow.',
      dial_tr_ink: 'Ink', dial_tr_ink_d: 'Print · transition: an ink blot spreads, the print shows at its heart.',
      dial_tr_stamp: 'The seal', dial_tr_stamp_d: 'Print · transition: a red seal strikes the centre, the print opens around it.',
      dial_tr_tiles: 'Tiles', dial_tr_tiles_d: 'Cartouche · transition: the map is laid tile by tile.',
      dial_tr_shades: 'Four greens', dial_tr_shades_d: 'Cartouche · transition: the screen steps down to the darkest green, then back up.' },
  });

  // world -> [free, shop]; the shop items are listed in economy.js (CATALOG.dial, DIAL_WORLD, ITEM_SLOT)
  const PAIRS = { abyss: ['tr_bubbles', 'tr_descent'], sanctuary: ['tr_ripple', 'tr_lotus'], neoncity: ['tr_windows', 'tr_trail'], arcade: ['tr_stripes', 'tr_iris'],
    fog: ['tr_fogpart', 'tr_stars'], atelier: ['tr_pen', 'tr_page'], tokyo: ['tr_ink', 'tr_stamp'], cartouche: ['tr_tiles', 'tr_shades'] };
  const BASE = { abyss: '#062433', sanctuary: '#18264a', neoncity: '#2a0f3a', arcade: '#7a3a6a', fog: '#2a292f', atelier: '#EFE4CB', tokyo: '#F3ECDD', cartouche: '#9bbc0f' };
  const slotOf = w => 'tr' + w[0].toUpperCase() + w.slice(1);
  const pick = w => { const p = PAIRS[w], e = (S.econ && S.econ.equip) || {}; return p.includes(e[slotOf(w)]) ? e[slotOf(w)] : p[0]; };
  ML.TRANS_PAIRS = PAIRS;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = x => 1 - Math.pow(1 - x, 3);
  const easeIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const lin = (x, a, b, stops) => { const g = x.createLinearGradient(...a, ...b); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  sd = 21; const BUB = Array.from({ length: 34 }, () => ({ x: rnd(), d: rnd() * .5, r: 2 + rnd() * 7, w: rnd() * 6 }));
  sd = 31; const STARS = Array.from({ length: 6 }, () => ({ x: .1 + rnd() * .8, y: .1 + rnd() * .75, d: rnd() * .3 }));
  sd = 41; const FOG = Array.from({ length: 22 }, () => ({ x: rnd(), y: rnd(), r: .2 + rnd() * .25, s: rnd() < .5 ? -1 : 1 }));
  sd = 51; const CELL = Array.from({ length: 4096 }, () => rnd());

  // Each effect draws one frame: o = { x (ctx), W, H, cx, cy, k (scale), prev (old colour) }, p in [0,1].
  // Pattern: paint the old colour where the old world still shows, cut holes with destination-out, then decorations.
  const cover = o => { o.x.fillStyle = o.prev; o.x.fillRect(0, 0, o.W, o.H); };
  const cut = (o, path) => { const x = o.x; x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); path(); x.fillStyle = '#000'; x.fill(); x.restore(); };
  const veil = (o, c, a) => { if (a <= 0) return; o.x.globalAlpha = a; o.x.fillStyle = c; o.x.fillRect(0, 0, o.W, o.H); o.x.globalAlpha = 1; };
  const FX = {
    tr_bubbles(o, p) { const { x, W, H, k } = o, line = H * (1.05 - easeIO(p) * 1.15);
      cover(o); cut(o, () => { x.moveTo(0, H); for (let xx = 0; xx <= W + 10; xx += 12) x.lineTo(xx, line + Math.sin(xx * .05 + p * 12) * 7 * k); x.lineTo(W, H); });
      BUB.forEach(b => { const q = clamp((p - b.d * .5) / .7); if (q <= 0 || q >= 1) return; const y = H + 20 - q * (H + 60), bx = b.x * W + Math.sin(q * 9 + b.w) * 6 * k, r = b.r * k;
        x.globalAlpha = 1 - q * .6; x.strokeStyle = '#9ff3e2'; x.lineWidth = 1.2; x.beginPath(); x.arc(bx, y, r, 0, 7); x.stroke();
        x.fillStyle = '#dffcf5'; x.beginPath(); x.arc(bx - r * .35, y - r * .35, r * .22, 0, 7); x.fill(); x.globalAlpha = 1; }); },
    tr_descent(o, p) { const { x, W, H, k } = o, sy = H * (1 - easeIO(p));
      x.fillStyle = o.prev; x.fillRect(0, 0, W, sy);
      x.fillStyle = lin(x, [0, sy - 10], [0, sy + 60 * k], [[0, 'rgba(159,243,226,0)'], [.25, 'rgba(159,243,226,.55)'], [1, 'rgba(6,36,51,0)']]);
      x.beginPath(); x.moveTo(0, sy + 60 * k); for (let xx = 0; xx <= W + 10; xx += 10) x.lineTo(xx, sy + Math.sin(xx * .06 + p * 10) * 5 * k); x.lineTo(W, sy + 60 * k); x.fill();
      veil(o, '#020b12', Math.sin(p * Math.PI) * .45); },
    tr_ripple(o, p) { const { x, cx, H } = o, cy = H * .8; cover(o);
      if (p < .18) { x.fillStyle = '#f2e0b0'; x.beginPath(); x.arc(cx, H * .12 + p / .18 * (cy - H * .12), 3 * o.k, 0, 7); x.fill(); return; }
      const q = ease((p - .18) / .82), R = q * Math.hypot(o.W, H) * 1.1;
      cut(o, () => x.ellipse(cx, cy, R, R * .78, 0, 0, 7));
      x.strokeStyle = '#E8D3A0'; x.lineWidth = 1.5; [1, .78, .58].forEach((m, i) => { x.globalAlpha = (1 - q) * (.9 - i * .25); x.beginPath(); x.ellipse(cx, cy, R * m, R * m * .78, 0, 0, 7); x.stroke(); }); x.globalAlpha = 1; },
    tr_lotus(o, p) { const { x, cx, cy } = o, q = easeIO(p), L = q * Math.hypot(o.W, o.H) * 1.15;
      const petals = (ring) => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + q * .6, ex = cx + Math.cos(a) * L * .5, ey = cy + Math.sin(a) * L * .5;
        x.moveTo(ex + Math.cos(a) * L * .55, ey + Math.sin(a) * L * .55); x.ellipse(ex, ey, L * .55, L * .26 + 2, a, 0, 7); } if (!ring) { x.moveTo(cx + L * .35, cy); x.arc(cx, cy, L * .35, 0, 7); } };
      cover(o); cut(o, () => petals(false));
      x.strokeStyle = 'rgba(240,198,212,.85)'; x.lineWidth = 1.4; x.globalAlpha = 1 - q; x.beginPath(); petals(true); x.stroke(); x.globalAlpha = 1; },
    tr_windows(o, p) { const { x, W, H, k } = o, s = Math.max(10, Math.round(12 * k)), cols = Math.ceil(W / s), rows = Math.ceil(H / s);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const n = CELL[(r * cols + c) % 4096], d = p - ((rows - 1 - r) / rows * .6 + n * .25);
        if (d < 0) { x.fillStyle = o.prev; x.fillRect(c * s, r * s, s, s); }
        else if (d < .1) { x.globalAlpha = 1 - d / .1; x.fillStyle = n < .5 ? '#ff3fa4' : n < .8 ? '#3ff0ff' : '#ffa34a'; x.fillRect(c * s + 1, r * s + 1, s - 2, s - 2); x.globalAlpha = 1; } } },
    tr_trail(o, p) { const { x, W, H, k } = o, D = (W + H) * 1.25, d = -.2 * D + easeIO(p) * D * 1.2;
      cover(o); cut(o, () => { x.moveTo(0, H); x.lineTo(0, H - d); x.lineTo(d * .9, H); });
      x.save(); x.lineCap = 'round'; const sx = 0, sy = H - d, ex = d * .9, ey = H;
      [[18 * k, 'rgba(255,63,164,.25)'], [7 * k, 'rgba(255,120,120,.75)'], [2.4 * k, '#ffd2a0']].forEach(([w, c]) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(sx, sy); x.lineTo(ex, ey); x.stroke(); });
      x.strokeStyle = 'rgba(63,240,255,.8)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(sx, sy - 12 * k); x.lineTo(ex + 12 * k, ey); x.stroke(); x.restore(); },
    tr_stripes(o, p) { const { x, W, H } = o, n = 14, bh = H / n;
      for (let i = 0; i < n; i++) { const q = Math.floor(clamp(p * 1.7 - (n - 1 - i) * .05) * 6) / 6, th = bh * q, y = i * bh + (bh - th) / 2;
        x.fillStyle = o.prev; x.fillRect(0, i * bh, W, (bh - th) / 2 + .5); x.fillRect(0, y + th - .5, W, (bh - th) / 2 + 1);
        if (q > 0 && q < 1) { x.fillStyle = i % 2 ? '#f2a57a' : '#ffd79a'; x.fillRect(0, y, W, 2); x.fillRect(0, y + th - 2, W, 2); } } },
    tr_iris(o, p) { const { x, W, H, cx, cy, k } = o, s = Math.max(10, Math.round(12 * k)), R = Math.floor(easeIO(p) * 9) / 9 * (W + H) * .95;
      for (let yy = 0; yy < H; yy += s) for (let xx = 0; xx < W; xx += s) { const dd = Math.abs(xx + s / 2 - cx) + Math.abs(yy + s / 2 - cy);
        if (dd < R) continue; x.fillStyle = dd < R + s * 1.4 ? (dd < R + s * .7 ? '#ffd79a' : '#7a3a6a') : o.prev; x.fillRect(xx, yy, s, s); } },
    tr_fogpart(o, p) { const { x, W, H } = o, m = Math.min(W, H) * 1.6;
      const fill = p < .42 ? ease(p / .42) : 1, part = p < .42 ? 0 : easeIO((p - .42) / .58);
      if (p < .42) cover(o);
      FOG.forEach(b => { const fx = b.x * W + b.s * part * W, fy = b.y * H, r = b.r * m, a = .6 * fill * (1 - part * .5); const g = x.createRadialGradient(fx, fy, 0, fx, fy, r);
        g.addColorStop(0, `rgba(176,174,182,${a})`); g.addColorStop(1, 'rgba(176,174,182,0)'); x.fillStyle = g; x.fillRect(fx - r, fy - r, r * 2, r * 2); });
      veil(o, '#9d9ba3', fill * (1 - part) * .55); },
    tr_stars(o, p) { const { x, W, H, k } = o, R = easeIO(clamp((p - .25) / .75)) * Math.hypot(W, H) * .8;
      cover(o); veil(o, '#77757d', Math.sin(clamp(p / .5) * Math.PI / 2) * .6);
      cut(o, () => STARS.forEach(s => { const r = clamp(R - s.d * Math.hypot(W, H) * .6, 0, 1e5); x.moveTo(s.x * W + r, s.y * H); x.arc(s.x * W, s.y * H, r, 0, 7); }));
      STARS.forEach(s => { const g = clamp((p - s.d * .4) / .25), a = g * (1 - clamp((p - .25) / .75) * .8); if (a <= 0) return; const sx = s.x * W, sy = s.y * H, l = 9 * g * k;
        x.globalAlpha = a; x.fillStyle = '#d23a50'; x.beginPath(); x.arc(sx, sy, 2.4 * k, 0, 7); x.fill();
        x.strokeStyle = 'rgba(210,58,80,.6)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(sx - l, sy); x.lineTo(sx + l, sy); x.moveTo(sx, sy - l); x.lineTo(sx, sy + l); x.stroke(); x.globalAlpha = 1; }); },
    tr_pen(o, p) { const { x, W, H, k } = o, px = -.15 * W + easeIO(p) * W * 1.3;
      x.fillStyle = o.prev; x.fillRect(Math.max(0, px), 0, W, H);
      x.fillStyle = lin(x, [px - 50 * k, 0], [px, 0], [[0, 'rgba(239,228,203,0)'], [1, 'rgba(239,228,203,.95)']]); x.fillRect(px - 50 * k, 0, 50 * k, H);
      x.strokeStyle = '#5a4022'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, 0); for (let y = 0; y <= H; y += 14) x.lineTo(px + Math.sin(y * .04 + p * 6) * 2.5, y); x.stroke(); },
    tr_page(o, p) { const { x, W, H } = o, q = easeIO(p), fx = W - q * (W * 1.35), flap = Math.min(W * .35, W - fx) * (1 - q * .3);
      if (fx > 0) { x.fillStyle = o.prev; x.fillRect(0, 0, fx, H); }
      x.fillStyle = lin(x, [fx, 0], [fx + flap + 30, 0], [[0, 'rgba(60,40,15,.35)'], [1, 'rgba(60,40,15,0)']]); x.fillRect(fx, 0, flap + 30, H);
      x.fillStyle = lin(x, [fx, 0], [fx + flap, 0], [[0, '#d9c8a2'], [.6, '#f3e9d2'], [1, '#e6d6b2']]);
      x.beginPath(); x.moveTo(fx, 0); x.lineTo(fx + flap * .9, 0); x.quadraticCurveTo(fx + flap, H / 2, fx + flap * .9, H); x.lineTo(fx, H); x.fill(); },
    tr_ink(o, p) { const { x, cx, cy, W, H } = o, R = ease(p) * Math.hypot(W, H) * .95;
      const blot = m => { x.moveTo(cx + R * m, cy); for (let a = 0; a <= 6.3; a += .1) { const r = R * m * (1 + .16 * Math.sin(5 * a + 1) + .08 * Math.sin(13 * a)); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } };
      cover(o); x.fillStyle = '#151515'; x.beginPath(); blot(1);
      [[.9, .3], [2.4, .22], [4.1, .26]].forEach(([a, d]) => { const r = R * (1.12 + d), s = R * .06; x.moveTo(cx + Math.cos(a) * r + s, cy + Math.sin(a) * r); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s, 0, 7); }); x.fill();
      cut(o, () => blot(clamp(ease(p) * 1.25 - .25, 0) * 1.15)); },
    tr_stamp(o, p) { const { x, cx, cy, W, H, k } = o, h0 = 26 * k;
      cover(o);
      if (p < .32) { const s = 1.7 - ease(p / .32) * .7; x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(cx - h0 * s + 6 * k, cy - h0 * s + 8 * k, h0 * 2 * s, h0 * 2 * s);
        x.fillStyle = '#E3001B'; x.fillRect(cx - h0 * s, cy - h0 * s, h0 * 2 * s, h0 * 2 * s); return; }
      const q = easeIO((p - .32) / .68), half = h0 + q * Math.max(W, H), j = p < .4 ? (Math.random() - .5) * 3 * k : 0;
      cut(o, () => x.rect(cx - half + j, cy - half + j, half * 2, half * 2));
      x.globalAlpha = 1 - q * .85; x.fillStyle = '#E3001B'; x.fillRect(cx - h0 + j, cy - h0 + j, h0 * 2, h0 * 2);
      x.fillStyle = '#f3ecdd'; x.fillRect(cx - h0 * .64 + j, cy - 2.5 * k + j, h0 * 1.28, 5 * k); x.fillRect(cx - 2.5 * k + j, cy - h0 * .64 + j, 5 * k, h0 * 1.28); x.globalAlpha = 1; },
    tr_tiles(o, p) { const { x, W, H, k } = o, s = Math.max(16, Math.round(22 * k)), cols = Math.ceil(W / s), rows = Math.ceil(H / s), n = cols * rows;
      for (let i = 0; i < n; i++) { const row = Math.floor(i / cols), r = rows - 1 - row, cc = i % cols, c = row % 2 ? cols - 1 - cc : cc;
        const q = Math.floor(clamp((p * 1.25 - i / n * .95) / .12) * 4) / 4, hh = s * q, y0 = r * s + (s - hh) / 2;
        x.fillStyle = o.prev; x.fillRect(c * s, r * s, s, (s - hh) / 2 + .5); x.fillRect(c * s, y0 + hh - .5, s, (s - hh) / 2 + 1);
        if (q > 0 && q < 1) { x.fillStyle = '#0f380f'; x.fillRect(c * s, y0, s, 2); } } },
    tr_shades(o, p) { const C = ['#0f380f', '#306230', '#8bac0f'];
      if (p < .45) { cover(o); const n = Math.min(3, Math.floor(p / .45 * 4)); if (n) veil(o, C[3 - n], [0, .45, .75, 1][n]); return; }
      const n = Math.floor((p - .45) / .55 * 4); if (n < 3) veil(o, C[n], [1, .7, .35][n]); },
  };
  const DUR = { tr_bubbles: 850, tr_descent: 900, tr_ripple: 900, tr_lotus: 850, tr_windows: 850, tr_trail: 800, tr_stripes: 800, tr_iris: 750, tr_fogpart: 900, tr_stars: 900, tr_pen: 850, tr_page: 900, tr_ink: 850, tr_stamp: 850, tr_tiles: 850, tr_shades: 800 };

  // The previous world's colour: game.js writes the new theme-color before it asks for a transition, so keep the one before
  let cur = null, prev = null;
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) { cur = meta.content; new MutationObserver(() => { if (meta.content !== cur) { prev = cur; cur = meta.content; } }).observe(meta, { attributes: true, attributeFilter: ['content'] }); }

  let cv = null, raf = 0, fadeT = 0;
  function canvas() {
    if (cv) return cv;
    cv = document.createElement('canvas'); cv.id = 'world-trans'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv); return cv;
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; clearTimeout(fadeT); if (cv) { cv.classList.remove('on', 'fade'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); } }
  function size() {
    const c = canvas(), W = innerWidth, H = innerHeight; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } // 1:1 pixels: soft shapes, cheap frames
    const d = document.querySelector('#timer, .timer, .dial, .clock'), r = d && d.getBoundingClientRect();
    const ok = r && r.width > 20 && r.bottom > 0 && r.top < H;
    return { x: c.getContext('2d'), W, H, cx: ok ? r.left + r.width / 2 : W / 2, cy: ok ? r.top + r.height / 2 : H * .4, k: clamp(Math.min(W, H) / 380, .8, 2.2) };
  }
  // Plays the world's transition; returns true when it took over (game.js then skips its CSS one)
  function play(world, key, from) {
    if (!PAIRS[world] || document.documentElement.dataset.sober) return false;
    stop(); const o = size(); o.prev = from || prev || '#0b0d14';
    if (ML.reducedMotion()) { // a plain fade of the old colour
      cover(o); cv.classList.add('on'); void cv.offsetWidth; cv.classList.add('fade'); fadeT = setTimeout(stop, 360); return true;
    }
    const k = key || pick(world), fx = FX[k], dur = DUR[k]; let t0 = 0;
    cv.classList.add('on');
    const step = now => { if (!t0) t0 = now; const p = (now - t0) / dur; if (p >= 1) { stop(); return; }
      o.x.clearRect(0, 0, o.W, o.H); fx(o, clamp(p)); raf = requestAnimationFrame(step); };
    // the old colour covers at once; the clock starts two frames later, once a heavy first world frame is past
    o.x.clearRect(0, 0, o.W, o.H); fx(o, 0); raf = requestAnimationFrame(() => { raf = requestAnimationFrame(step); });
    return true;
  }
  ML.worldTransition = play;
  // the shop sheet's « See the effect »: plays it over the world you are in, from a dark neutral
  ML.playTransItem = k => { const w = Object.keys(PAIRS).find(x => PAIRS[x].includes(k)); if (w) play(w, k, document.documentElement.dataset.light ? '#0b0d14' : '#e9e4d8'); };

  // Shop picture: the middle frame on a small square, over the world's own colour
  const pics = {};
  ML.transShopPic = k => {
    if (!pics[k]) { const w = Object.keys(PAIRS).find(x => PAIRS[x].includes(k)); if (!w) return '';
      const c = document.createElement('canvas'); c.width = c.height = 120; const x = c.getContext('2d');
      x.fillStyle = BASE[w]; x.fillRect(0, 0, 120, 120);
      const L = document.createElement('canvas'); L.width = L.height = 120; const o = { x: L.getContext('2d'), W: 120, H: 120, cx: 60, cy: 60, k: .55, prev: /^#[EF9]/i.test(BASE[w]) ? '#1a1d28' : '#3a3f52' };
      FX[k](o, { tr_ripple: .45, tr_shades: .62, tr_stamp: .5, tr_fogpart: .7, tr_ink: .2 }[k] || .45); x.drawImage(L, 0, 0);
      pics[k] = c.toDataURL(); }
    return `<img class="trans-pic" src="${pics[k]}" alt="">`;
  };
  ML.on('motion', () => { if (ML.reducedMotion()) stop(); });
})();
