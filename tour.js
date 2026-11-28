// Guided tour v2 (3.122): three steps you do rather than read. 1) Quick tools: the real panel opens and you change a
// colour yourself. 2) The energy pill. 3) Where your tools are (only the ones you kept), with a link to Modules.
// Offered once after the first launch (S.tour null → 'later'/'done'), again from Settings › General.
// Accessible: a modal dialog with its title and text, Esc closes, arrows move, each step is announced, the ring does not
// glide when motion is reduced. During step 1 the dim layer lets clicks through to the Quick tools panel.
(() => {
  'use strict';
  const { S, t, esc, on, save } = ML;

  ML.addStrings({
    en: {
      vg_label: 'Tour', vg_of: '{i} of {n}', vg_prev: 'Back', vg_next: 'Next', vg_done: 'Done', vg_skip: 'Skip the tour',
      vg_close: 'Close the tour', vg_keys: 'Arrows ← → to move · Esc to close', vg_step: 'Step {i} of {n}: {title}',
      vg_set: 'Guided tour', vg_set_btn: 'Take the tour again', vg_set_d: 'Three steps: Quick tools and colours, your energy, your tools.',
      vg_1_h: 'Colours, notes and Inbox, one tap away', vg_1_p: 'The button top right opens Quick tools from any screen. Try it now: tap a colour.', vg_1_ok: 'That’s it. Change it again whenever you like.',
      vg_2_h: 'Your energy today', vg_2_p: 'Tap it any time. The session length, the order of your tasks and the world follow it.',
      vg_3_h: 'Your tools are here', vg_3_p: 'Only the tools you kept show up. Add or remove them in Settings, General, Modules.', vg_3_b: 'Open Modules',
    },
    fr: {
      vg_label: 'Visite', vg_of: '{i} sur {n}', vg_prev: 'Retour', vg_next: 'Suivant', vg_done: 'Terminer', vg_skip: 'Passer la visite',
      vg_close: 'Fermer la visite', vg_keys: 'Flèches ← → pour naviguer · Échap pour fermer', vg_step: 'Étape {i} sur {n} : {title}',
      vg_set: 'Visite guidée', vg_set_btn: 'Refaire la visite', vg_set_d: 'Trois étapes : Outils rapides et couleurs, ton énergie, tes outils.',
      vg_1_h: 'Couleurs, notes et Boîte, à un tap', vg_1_p: 'Le bouton en haut à droite ouvre les Outils rapides depuis n’importe quel écran. Essaie : touche une couleur.', vg_1_ok: 'C’est tout. Change-la quand tu veux.',
      vg_2_h: 'Ton énergie du jour', vg_2_p: 'Touche-la quand tu veux. La durée des séances, l’ordre de tes tâches et le monde la suivent.',
      vg_3_h: 'Tes outils sont ici', vg_3_p: 'Seuls les outils que tu as gardés apparaissent. Ajoute ou enlève-les dans Réglages, Général, Modules.', vg_3_b: 'Ouvrir Modules',
    },
  });
  ML.defaults(() => ({ tour: null })); // null = never offered, 'later', 'done'

  const phone = () => document.documentElement.classList.contains('mnav-on');
  const timerView = () => { if (phone() && ML.setMobileView) ML.setMobileView('timer'); };
  const qtOpen = () => { document.documentElement.classList.add('tour-qt'); if (ML.quickTools) ML.quickTools.open(); };
  const qtClose = () => { document.documentElement.classList.remove('tour-qt'); if (ML.quickTools) ML.quickTools.close(); };
  const STEPS = [
    { k: 1, at: ['#quick-btn'], before: () => { timerView(); qtOpen(); }, pass: true, low: true },
    { k: 2, at: ['#ep-pill', '#mood-chips', '#mood-line'], before: () => { qtClose(); timerView(); } },
    { k: 3, at: ['#mnav', '.panel > .tabs'], before: qtClose },
  ];
  const N = STEPS.length;

  const visible = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(el).visibility !== 'hidden'; };
  const targetOf = st => { for (const s of st.at || []) { const el = [...document.querySelectorAll(s)].find(visible); if (el) return el; } return null; };

  let root = null, i = 0, back = null, target = null, look = null, bound = false;
  function close(state) {
    if (!root) return;
    S.tour = state || S.tour || 'later'; save();
    removeEventListener('resize', place); removeEventListener('scroll', place, true); document.removeEventListener('keydown', onKey, true);
    qtClose();
    root.remove(); root = null;
    if (back && back.isConnected) try { back.focus({ preventScroll: true }); } catch (e) {}
  }
  function start(from) {
    if (root) return;
    back = document.activeElement;
    root = document.createElement('div');
    root.className = 'tour';
    root.innerHTML = `<div class="tour-ring" aria-hidden="true"></div>
      <div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-h" aria-describedby="tour-p">
        <div class="tour-top"><p class="tour-label"><i aria-hidden="true"></i>${esc(t('vg_label'))} <span id="tour-of"></span></p>
          <button type="button" class="ghost icon-only tour-x" aria-label="${esc(t('vg_close'))}" title="${esc(t('vg_close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <h2 id="tour-h"></h2><p id="tour-p"></p><div class="tour-extra"></div>
        <div class="tour-dots" aria-hidden="true">${STEPS.map(() => '<i></i>').join('')}</div>
        <div class="tour-btns"><button type="button" class="ghost tour-prev"></button><button type="button" class="primary tour-next"></button></div>
        <p class="tour-keys" aria-hidden="true">${esc(t('vg_keys'))}</p>
        <p class="tour-live" aria-live="polite"></p>
      </div>`;
    document.body.appendChild(root);
    root.querySelector('.tour-x').onclick = () => close(i ? 'done' : 'later');
    root.querySelector('.tour-prev').onclick = () => { if (i === 0) close('later'); else go(i - 1); };
    root.querySelector('.tour-next').onclick = () => { if (i >= N - 1) close('done'); else go(i + 1); };
    root.addEventListener('click', e => { if (e.target === root) e.stopPropagation(); }); // the dimmed screen does nothing
    addEventListener('resize', place); addEventListener('scroll', place, true); document.addEventListener('keydown', onKey, true);
    if (ML.closeOverlay) ['settings', 'help'].forEach(id => { const o = document.getElementById(id); if (o && !o.hidden) ML.closeOverlay(id); });
    // a colour picked during step 1 is acknowledged in the card
    look = () => { if (root && STEPS[i].k === 1) { root.querySelector('#tour-p').textContent = t('vg_1_ok'); root.querySelector('.tour-live').textContent = t('vg_1_ok'); } };
    if (!bound) { bound = true; on('sober', () => look && look()); }
    go(from || 0);
  }
  function go(n) {
    i = n; const st = STEPS[i];
    if (st.before) st.before();
    root.classList.toggle('tour-pass', !!st.pass);
    const card = root.querySelector('.tour-card');
    card.querySelector('#tour-of').textContent = t('vg_of', { i: i + 1, n: N });
    card.querySelector('#tour-h').textContent = t('vg_' + st.k + '_h');
    card.querySelector('#tour-p').textContent = t('vg_' + st.k + '_p');
    const ex = card.querySelector('.tour-extra');
    ex.innerHTML = st.k === 3 ? `<button type="button" class="link tour-mods">${esc(t('vg_3_b'))}</button>` : '';
    if (st.k === 3) ex.querySelector('.tour-mods').onclick = () => { close('done'); ML.openSettings && ML.openSettings('general'); };
    card.querySelectorAll('.tour-dots i').forEach((d, j) => d.classList.toggle('on', j === i));
    card.querySelector('.tour-prev').textContent = i ? t('vg_prev') : t('vg_skip');
    card.querySelector('.tour-next').textContent = i >= N - 1 ? t('vg_done') : t('vg_next');
    card.querySelector('.tour-live').textContent = t('vg_step', { i: i + 1, n: N, title: t('vg_' + st.k + '_h') });
    // the screen may change (timer view on phones, the panel opening): measure on the next frames
    requestAnimationFrame(() => requestAnimationFrame(() => { if (!root) return; target = targetOf(st); if (target && !st.pass) target.scrollIntoView({ block: 'nearest', behavior: 'instant' }); place(); card.querySelector('.tour-next').focus({ preventScroll: true }); }));
  }
  function place() {
    if (!root) return;
    const ring = root.querySelector('.tour-ring'), card = root.querySelector('.tour-card'), W = innerWidth, H = innerHeight, M = 12, st = STEPS[i];
    const r = target && target.isConnected && visible(target) ? target.getBoundingClientRect() : null;
    root.classList.toggle('no-target', !r);
    const cw = Math.min(440, W - 2 * M); card.style.width = cw + 'px';
    const ch = card.offsetHeight;
    if (!r) { card.style.left = (W - cw) / 2 + 'px'; card.style.top = Math.max(M, (H - ch) / 2) + 'px'; return; }
    const p = 6;
    Object.assign(ring.style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + 2 * p + 'px', height: r.height + 2 * p + 'px' });
    if (st.low) { // keep clear of the Quick tools panel: a bottom sheet on phones (card under the button), a drop-down elsewhere (card bottom left)
      const sheet = document.querySelector('#quick:not([hidden])'), sr = sheet && sheet.getBoundingClientRect();
      const under = sr && sr.top > H / 3;
      card.style.left = (under ? (W - cw) / 2 : Math.min(24, M + 12)) + 'px';
      card.style.top = (under ? Math.min(r.bottom + p + 10, Math.max(M, sr.top - ch - 10)) : Math.max(M, H - ch - 24)) + 'px';
      return;
    }
    const below = r.bottom + p + 14, above = r.top - p - 14 - ch;
    const top = below + ch <= H - M ? below : above >= M ? above : Math.max(M, H - ch - M);
    const left = Math.min(W - cw - M, Math.max(M, r.left + r.width / 2 - cw / 2));
    card.style.left = left + 'px'; card.style.top = top + 'px';
  }
  function onKey(e) {
    if (!root) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(i ? 'done' : 'later'); return; }
    if (e.target && e.target.closest && e.target.closest('#quick')) return; // typing in Quick tools during step 1
    if (e.key === 'ArrowRight' && !ML.isTyping(e)) { e.preventDefault(); e.stopPropagation(); if (i < N - 1) go(i + 1); return; }
    if (e.key === 'ArrowLeft' && !ML.isTyping(e)) { e.preventDefault(); e.stopPropagation(); if (i > 0) go(i - 1); return; }
    if (e.key === 'Tab' && !STEPS[i].pass) { // focus stays in the card (step 1 lets it reach the panel)
      const f = [...root.querySelectorAll('.tour-card button')].filter(b => b.offsetParent);
      if (!f.length) return;
      const at = f.indexOf(document.activeElement);
      e.preventDefault(); f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      return;
    }
    if (e.key !== 'Tab') e.stopPropagation(); // single-key shortcuts of the app stay off while the tour is open
  }

  // Offered once: after the first launch is done, when nothing runs and nothing is open
  const busy = () => !S.onboarded || !S.intro || S.tour || // offered to people who went through the intro v2 (3.122)
    (ML.running && ML.running()) || S.endAt || (ML.intro && ML.intro.busy())
    || document.querySelector('.overlay:not([hidden]), #energy:not([hidden]), .tip-card, #auth:not([hidden])');
  let offerT = null;
  const offer = (ms = 1800) => { clearTimeout(offerT); offerT = setTimeout(() => { if (!busy() && !root) start(0); }, ms); };
  on('started', () => offer()); on('tab', () => offer());
  ML.tour = { start: () => start(0), open: start, offer: () => offer(2200) };

  ML.settingsSection({
    order: 11, cat: 'general',
    render: () => `<h3>${esc(t('vg_set'))}</h3><p class="hint">${esc(t('vg_set_d'))}</p><button type="button" class="small ghost" id="set-tour">${esc(t('vg_set_btn'))}</button>`,
    bind: r => { r.querySelector('#set-tour').onclick = () => { if (ML.closeOverlay) ML.closeOverlay('settings'); setTimeout(() => start(0), 60); }; },
  });
})();
