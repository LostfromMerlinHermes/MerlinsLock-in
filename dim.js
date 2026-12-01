// Dim (3.127): during a focus session, after a few seconds without a gesture, the screen fades to black and only the
// time is left, in thin outlined digits in the world's colour, with a one-pixel progress line. The time moves a few
// pixels each minute (OLED burn-in). A tap, click or key brings the screen back, and that first gesture presses nothing.
// Off by default: Settings > Focus. Pause, break and the end of the session bring the screen back too.
(() => {
  'use strict';
  const { S, t, esc, on, save } = ML;

  ML.addStrings({
    fr: { dim_h: 'Assombrir l’écran', dim_on: 'Assombrir l’écran pendant un focus', dim_hint: 'Sans geste, l’écran passe au noir et ne garde que le temps. Un toucher le rallume.', dim_after: 'Après', dim_level: 'Niveau', dim_l1: 'Léger', dim_l2: 'Moyen', dim_l3: 'Profond', dim_wake: 'Toucher pour rallumer' },
    en: { dim_h: 'Dim the screen', dim_on: 'Dim the screen during focus', dim_hint: 'With no gesture, the screen goes black and keeps only the time. A tap brings it back.', dim_after: 'After', dim_level: 'Level', dim_l1: 'Light', dim_l2: 'Medium', dim_l3: 'Deep', dim_wake: 'Tap to wake' },
  });
  ML.defaults(() => ({ dim: { on: false, after: 5, level: 2 } }));
  const cfg = () => { if (!S.dim || typeof S.dim !== 'object') S.dim = { on: false, after: 5, level: 2 }; return S.dim; };

  const el = document.createElement('div');
  el.id = 'dim'; el.hidden = true; el.setAttribute('role', 'button'); el.setAttribute('aria-label', t('dim_wake'));
  el.innerHTML = '<div class="dim-c"><span class="dim-time"></span><span class="dim-line"><b></b></span></div>';
  document.body.appendChild(el);
  const box = el.firstChild, timeEl = box.firstChild, fill = box.lastChild.firstChild;

  let dimmed = false, timer = null, lastMin = -1;
  const active = () => !!(cfg().on && S.endAt && S.mode === 'focus' && document.visibilityState !== 'hidden');

  function paint(rem) {
    if (!dimmed) return;
    timeEl.textContent = MiniView.fmtClock(Math.max(0, rem));
    fill.style.width = (S.total ? Math.min(100, Math.max(0, (1 - rem / S.total) * 100)) : 0).toFixed(1) + '%';
    const m = Math.floor(Date.now() / 60000);
    if (m !== lastMin) { // a small new place each minute, never the same pixels lit for long
      lastMin = m;
      const r = n => Math.round((Math.random() * 2 - 1) * n);
      box.style.translate = `${r(Math.min(40, innerWidth * .08))}px ${r(Math.min(40, innerHeight * .06))}px`;
    }
  }
  function dim() {
    timer = null;
    if (!active() || dimmed) return;
    dimmed = true; lastMin = -1;
    el.dataset.level = String(cfg().level || 2);
    el.style.transitionDuration = ML.reducedMotion() ? '0s' : '3s';
    el.hidden = false; paint(Math.max(0, Math.round((S.endAt - Date.now()) / 1000)));
    requestAnimationFrame(() => requestAnimationFrame(() => { if (dimmed) el.classList.add('on'); }));
    document.documentElement.classList.add('dim-on');
  }
  function undim() {
    if (!dimmed) return;
    dimmed = false; el.classList.remove('on'); el.hidden = true;
    document.documentElement.classList.remove('dim-on');
  }
  function arm() {
    clearTimeout(timer); timer = null;
    if (active() && !dimmed) timer = setTimeout(dim, Math.max(3, +cfg().after || 5) * 1000);
  }
  function sync() { if (!active()) { clearTimeout(timer); timer = null; undim(); } else if (!dimmed && !timer) arm(); }

  // Any gesture restarts the countdown; while dimmed, the first one only wakes the screen and is swallowed
  const wakeBy = e => {
    if (dimmed) { e.preventDefault(); e.stopPropagation(); undim(); }
    arm();
  };
  el.addEventListener('pointerdown', wakeBy);
  el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
  document.addEventListener('keydown', wakeBy, true);
  ['pointerdown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { if (!dimmed) arm(); }, { capture: true, passive: true }));
  let lastMove = 0;
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const n = Date.now(); if (n - lastMove < 250) return; lastMove = n; // the mouse wakes the screen too
    if (dimmed) undim(); arm();
  }, { passive: true });

  on('tick', paint);
  on('timer', sync);
  on('session', sync);
  document.addEventListener('visibilitychange', sync);
  setInterval(sync, 2000); // pause, break and end from any path

  ML.settingsSection({
    order: 41, cat: 'focus',
    render: () => {
      const c = cfg(), sel = (id, opts, cur) => `<select id="${id}"${c.on ? '' : ' disabled'}>${opts.map(([v, l]) => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
      return `<h3>${esc(t('dim_h'))}</h3>
        <label class="opt"><input type="checkbox" id="set-dim" ${c.on ? 'checked' : ''}> ${esc(t('dim_on'))}</label>
        <p class="hint">${esc(t('dim_hint'))}</p>
        <label class="field"><span>${esc(t('dim_after'))}</span>${sel('set-dim-after', [[5, '5 s'], [15, '15 s'], [30, '30 s'], [60, '1 min']], c.after)}</label>
        <label class="field"><span>${esc(t('dim_level'))}</span>${sel('set-dim-level', [[1, t('dim_l1')], [2, t('dim_l2')], [3, t('dim_l3')]], c.level)}</label>`;
    },
    bind: root => {
      const a = root.querySelector('#set-dim-after'), l = root.querySelector('#set-dim-level');
      root.querySelector('#set-dim').onchange = e => { cfg().on = e.target.checked; a.disabled = l.disabled = !e.target.checked; save(); sync(); };
      a.onchange = () => { cfg().after = +a.value; save(); arm(); };
      l.onchange = () => { cfg().level = +l.value; save(); };
    },
  });
})();
