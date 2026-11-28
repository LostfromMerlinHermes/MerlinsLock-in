// Energy picker: the one screen where the day's energy (the mood) is chosen — at the first opening of the day,
// from the energy pill on phones, from Settings and at midnight. It opens on yesterday's energy; arrows, a swipe,
// the four buttons or keys 1–4 browse, and the real world switches behind while you do (ML.previewMood in game.js).
// Closing without choosing puts the world back. On a first launch (3.72) it is two screens instead: how long → on what + Lock in.
(() => {
  'use strict';
  const { S, t, esc, save, on, $, uid, today, svgIcon } = ML;

  ML.addStrings({
    fr: {
      ep_title: 'Énergie du jour', ep_yday: 'Hier', ep_now: 'Actuelle', ep_choose: 'Choisir', ep_close: 'Fermer', ep_prev: 'Énergie précédente', ep_next: 'Énergie suivante',
      ep_mins: '{m} min', ep_buff: '{b} +XP', ep_label: 'Énergie', ep_change: 'Changer',
      ep_sort_drained: 'Petites victoires d’abord', ep_sort_steady: 'Par priorité', ep_sort_fired: 'Tâche la plus dure d’abord', ep_sort_scattered: 'Une tâche à la fois',
      ob_intro: 'Le minuteur, l’ordre des tâches et le décor suivent ton énergie.', ob_task_h: 'Sur quoi ?', ob_task_p: 'Une tâche suffit. Tu peux laisser vide.',
      ob_sugg: 'Réviser|Projet perso|Lire 20 pages|Ranger mes mails', ob_next: 'Suivant',
      ob_look_h: 'Quel style pour l’app ?', ob_look_p: 'Tu pourras changer dans Réglages › Apparence.', ob_look_worlds: 'Mondes', ob_look_worlds_p: 'Décors, énergies, or et progression.', ob_look_sober: 'Sobre', ob_look_sober_p: 'Un minuteur et tes tâches, sans décor.',
      ob_later: 'Plus tard', ob_step: 'Étape {n} sur 3', ob_dur_h: 'Combien de temps veux-tu travailler ?', ob_dur_p: 'Tu pourras changer à chaque session.', ob_dur_25: 'Pour se lancer', ob_dur_40: 'Le plus courant', ob_dur_other: 'Autre', ob_dur_pick: 'Choisir', ob_dur_min: 'Durée en minutes',
      ep_world: 'Monde', ep_clock: 'Suivre l’heure ({night} après 21 h)',
    },
    en: {
      ep_title: 'Energy today', ep_yday: 'Yesterday', ep_now: 'Current', ep_choose: 'Choose', ep_close: 'Close', ep_prev: 'Previous energy', ep_next: 'Next energy',
      ep_mins: '{m} min', ep_buff: '{b} +XP', ep_label: 'Energy', ep_change: 'Change',
      ep_sort_drained: 'Quick wins first', ep_sort_steady: 'By priority', ep_sort_fired: 'Hardest task first', ep_sort_scattered: 'One task at a time',
      ob_intro: 'The timer, task order and look follow your energy.', ob_task_h: 'On what?', ob_task_p: 'One task is enough. You can leave it empty.',
      ob_sugg: 'Revise|Side project|Read 20 pages|Clear my inbox', ob_next: 'Next',
      ob_look_h: 'Which style for the app?', ob_look_p: 'You can change it in Settings › Look.', ob_look_worlds: 'Worlds', ob_look_worlds_p: 'Scenery, energies, gold and progress.', ob_look_sober: 'Plain', ob_look_sober_p: 'A timer and your tasks, no scenery.',
      ob_later: 'Later', ob_step: 'Step {n} of 3', ob_dur_h: 'How long do you want to work?', ob_dur_p: 'You can change it for every session.', ob_dur_25: 'To get going', ob_dur_40: 'The most common', ob_dur_other: 'Other', ob_dur_pick: 'Choose', ob_dur_min: 'Length in minutes',
      ep_world: 'World', ep_clock: 'Follow the hour ({night} after 9 pm)',
    },
  });
  ML.defaults(() => ({ onboarded: false }));

  // Plain look (3.105): good, medium, low, in that order
  const KEYS = () => (ML.sober && ML.sober() ? ['fired', 'steady', 'scattered'] : ML.MOOD_KEYS || Object.keys(ML.MOODS));
  const focusOf = m => ((S.moodTimers || {})[m] || {}).focus || ML.MOODS[m].focus;
  const clockOf = mins => { const s = mins * 60, h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + ML.pad2(m) : ML.pad2(m)) + ':00'; };
  const ARROW = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;

  // The real dial, cloned, so each world's own dial styles apply; shown full, with the given duration and label
  function dialHtml(mins, label) {
    const src = document.querySelector('#sigil-card .ring-wrap'); if (!src) return '';
    const d = src.cloneNode(true);
    // A gradient or filter the dial refers to gets its own id: a reference back into the real dial paints black when that screen is hidden (phone)
    const REF = /(url\((?:&quot;|["'])?#|href="#)([\w:-]+)/g, html0 = d.outerHTML, refs = new Set([...html0.matchAll(REF)].map(m => m[2])), own = new Set();
    d.querySelectorAll('[id]').forEach(n => { if (refs.has(n.id)) { own.add(n.id); n.id = 'ep-' + n.id; } else n.removeAttribute('id'); });
    d.querySelectorAll('.segs-lit line').forEach(l => l.setAttribute('visibility', 'visible'));
    d.querySelectorAll('.segs-lit').forEach(g => g.classList.remove('wave'));
    const arc = d.querySelector('.arc'); if (arc) arc.style.strokeDashoffset = '0';
    const tip = d.querySelector('.tip'); if (tip) tip.setAttribute('transform', 'rotate(360 120 120)');
    const q = s => d.querySelector(s);
    if (q('.state')) q('.state').textContent = t('ready');
    if (q('.clock')) { q('.clock').textContent = clockOf(mins); q('.clock').removeAttribute('role'); q('.clock').style.fontSize = ''; } // the real dial's size was fitted to its own time
    if (q('.focus-on')) q('.focus-on').textContent = label || '';
    d.setAttribute('aria-hidden', 'true');
    return d.outerHTML.replace(REF, (m, a, id) => own.has(id) ? a + 'ep-' + id : m);
  }
  // The dial shown by the current step
  const dialNow = () => st.onboard ? [st.mins, st.title || ''] : [focusOf(st.pick), ''];
  // A canvas dial (Brouillard, Arcade) has no bitmap in the clone, and each world swaps its dial just after the theme changes:
  // while a dial is on screen, follow the real one.
  let mirrorT = 0;
  // The dial's scale for the row it gets: its bezel reaches 14 % past the 290 px wrap
  function fitDial(box) {
    const stage = box.parentElement, s = Math.min(1, (Math.min(stage.clientWidth, stage.clientHeight) - 6) / 331).toFixed(3);
    if (box.dataset.s !== s) { box.dataset.s = s; box.style.setProperty('--ep-s', s); }
  }
  function mirrorDial() {
    mirrorT = 0; if (!st) return;
    const box = el.querySelector('.ep-dial'), src = document.querySelector('#sigil-card .ring-wrap');
    if (box && src) {
      fitDial(box);
      const [mins, label] = dialNow(), text = clockOf(mins), sig = [...src.children].map(c => c.tagName + c.getAttribute('class')).join() + text;
      if (!ML.dialText || ML.dialText.time !== text) { ML.dialText = { time: text, label: t('ready').toUpperCase() }; if (ML.fogPaint) ML.fogPaint(); }
      if (box.dataset.sig !== sig) { box.dataset.sig = sig; box.innerHTML = dialHtml(mins, label); }
      const to = box.querySelectorAll('canvas');
      src.querySelectorAll('canvas').forEach((c, i) => {
        const o = to[i]; if (!o || !c.width) return;
        if (o.width !== c.width || o.height !== c.height) { o.width = c.width; o.height = c.height; }
        const g = o.getContext('2d'); g.clearRect(0, 0, o.width, o.height); g.drawImage(c, 0, 0);
      });
    }
    mirrorT = setTimeout(mirrorDial, 80);
  }

  /* ---------- The overlay ---------- */
  const el = document.createElement('div');
  el.className = 'ep'; el.id = 'energy'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'ep-h');
  document.body.appendChild(el);

  let st = null; // { pick, cancellable, onboard, step, title, mins }
  ML.energyOpen = () => !!st;

  const head = (title, sub) => `<header class="ep-top">
      ${st.cancellable ? `<button type="button" class="ghost icon-only ep-x" data-ep="close" aria-label="${esc(t('ep_close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>` : ''}
      <p class="ep-brand">Merlins<b>LockIN</b></p>
      ${st.onboard ? `<div class="ep-steps" role="img" aria-label="${esc(t('ob_step', { n: st.step }))}">${[1, 2, 3].map(n => `<i class="${n <= st.step ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      <h2 id="ep-h">${esc(title)}</h2>${sub ? `<p class="ep-sub">${esc(sub)}</p>` : ''}</header>`;

  // First launch (3.72, D1 A): two screens. 1) How long? 25 / 40 / Other. 2) On what? with the dial and Lock in.
  // The energy stays Steady for the first day, unexplained; it is offered the next morning with one line (S.epIntro).
  const OB_MINS = [25, 40];
  function renderLook() {
    const on = ML.sober();
    el.innerHTML = `<div class="ep-in ep-form">
      ${head(t('ob_look_h'), t('ob_look_p'))}
      <div class="ep-durs" role="radiogroup" aria-label="${esc(t('ob_look_h'))}">
        ${[['worlds', !on], ['sober', on]].map(([k, sel]) => `<button type="button" role="radio" class="ep-dur" aria-checked="${sel}" data-ep-look="${k}"><b>${esc(t('ob_look_' + k))}</b><small>${esc(t('ob_look_' + k + '_p'))}</small></button>`).join('')}
      </div>
      <div class="ep-foot"><button type="button" class="primary ep-go" data-ep="look-next">${esc(t('ob_next'))}</button></div></div>`;
  }
  function renderDur() {
    const other = !OB_MINS.includes(st.mins);
    el.innerHTML = `<div class="ep-in ep-form">
      ${head(t('ob_dur_h'), t('ob_dur_p'))}
      <div class="ep-durs" role="radiogroup" aria-label="${esc(t('ob_dur_h'))}">
        ${OB_MINS.map(m => `<button type="button" role="radio" class="ep-dur" aria-checked="${!other && st.mins === m}" data-ep-dur="${m}"><b>${esc(ML.fmtMins(m))}</b><small>${esc(t('ob_dur_' + m))}</small></button>`).join('')}
        <button type="button" role="radio" class="ep-dur" aria-checked="${other}" data-ep-dur="other"><b>${esc(t('ob_dur_other'))}</b><small>${other ? '' : esc(t('ob_dur_pick'))}</small></button>
        ${other ? `<label class="ep-dur-in"><input type="number" id="ep-mins" min="5" max="180" step="5" inputmode="numeric" value="${st.mins}" aria-label="${esc(t('ob_dur_min'))}"><span>min</span></label>` : ''}
      </div>
      <div class="ep-foot"><button type="button" class="primary ep-go" data-ep="dur-next">${esc(t('ob_next'))}</button></div></div>`;
  }
  function renderTaskGo() {
    el.innerHTML = `<div class="ep-in ep-form">
      ${head(t('ob_task_h'), t('ob_task_p'))}
      <form class="ep-task" data-ep="task-form" autocomplete="off">
        <input type="text" class="ep-input" id="ep-task" maxlength="120" aria-label="${esc(t('ob_task_h'))}" value="${esc(st.title || '')}">
        <div class="ep-sugg">${t('ob_sugg').split('|').map(s => `<button type="button" class="chip-btn" data-ep-sugg="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      </form>
      <div class="ep-stage ep-stage-sm"><div class="ep-dial">${dialHtml(st.mins, st.title || '')}</div></div>
      <div class="ep-foot"><button type="button" class="primary ep-go ep-lock" data-ep="go">${esc(t('lock_in_big'))}</button>
        <button type="button" class="link" data-ep="later">${esc(t('ob_later'))}</button></div></div>`;
  }

  function renderPick() {
    const k = st.pick;
    el.innerHTML = `<div class="ep-in">
      ${head(t('ep_title'), S.epIntro === false ? t('ob_intro') : '')}
      <div class="ep-stage" data-ep="swipe"><div class="ep-dial">${dialHtml(focusOf(k))}</div></div>
      <div class="ep-pick">
        <div class="ep-row">
          <button type="button" class="ghost icon-only ep-arr" data-ep="prev" aria-label="${esc(t('ep_prev'))}">${ARROW(-1)}</button>
          <div class="ep-name" aria-live="polite">
            <span class="ep-yday"${k === S.mood && !st.onboard ? '' : ' hidden'}>${esc(t(st.fresh ? 'ep_yday' : 'ep_now'))}</span>
            <b>${esc(t('mood_' + k))}</b><small>${esc(ML.worldName && ML.hasWorld() ? ML.worldName(k) : '')}</small>
          </div>
          <button type="button" class="ghost icon-only ep-arr" data-ep="next" aria-label="${esc(t('ep_next'))}">${ARROW(1)}</button>
        </div>
        <div class="ep-chips"><span>${esc(t('ep_mins', { m: focusOf(k) }))}</span><span>${esc(t('ep_sort_' + k))}</span><span data-mod="game">${esc(t('ep_buff', { b: t('buff_' + k) }))}</span></div>
        <div class="ep-seg" role="radiogroup" aria-label="${esc(t('ep_label'))}">${KEYS().map((m, i) =>
          `<button type="button" role="radio" aria-checked="${m === k}" data-ep-mood="${m}" style="--mood-c:${ML.MOODS[m].color}">${svgIcon(ML.MOODS[m].icon)}<span>${esc(t('mood_' + m))}</span><kbd>${i + 1}</kbd></button>`).join('')}</div>
        ${ML.worldTiles && !ML.worldsFixed() && ML.hasWorld() ? `<div class="ep-worlds"><span class="label">${esc(t('ep_world'))}</span>
          <div class="wtiles">${ML.worldTiles(k, ML.worldSel(st.wp), 'data-ep-world')}</div>
          <button type="button" class="ep-clock" role="switch" aria-checked="${st.wp.clock}" data-ep="clock"><i></i>${esc(t('ep_clock', ML.worldClockText(k, st.wp.w)))}</button></div>` : ''}
        <button type="button" class="primary ep-go" data-ep="choose">${esc(t('ep_choose'))}</button>
      </div></div>`;
  }

  const render = () => (st.onboard ? (st.step === 3 ? renderTaskGo() : st.step === 2 ? renderDur() : renderLook()) : renderPick());

  function open(opts = {}) {
    if (st) return;
    // fresh: today's energy isn't set yet, so the current one is yesterday's
    st = { pick: S.mood in ML.MOODS ? S.mood : 'steady', cancellable: !!opts.cancellable, onboard: !!opts.onboard, fresh: S.moodDay !== today(), step: 1, title: '', mins: 40 };
    st.wp = pickOf(st.pick);
    document.documentElement.classList.add('ep-on');
    el.hidden = false; el.classList.remove('out');
    render();
    if (!mirrorT) mirrorDial();
    addEventListener('keydown', onKey, true);
    setTimeout(() => { const b = el.querySelector('.ep-go'); if (b && !st.onboard) b.focus({ preventScroll: true }); }, 40);
  }
  function close() {
    if (!st) return;
    st = null; ML.dialText = null; ML.previewMood && ML.previewMood(null);
    removeEventListener('keydown', onKey, true);
    el.classList.add('out');
    setTimeout(() => { if (!st) { el.hidden = true; el.innerHTML = ''; document.documentElement.classList.remove('ep-on'); } }, 280);
  }
  ML.energyPicker = { open, close };

  // The saved world of an energy (a light world without Premium falls back to the day one)
  const pickOf = k => { const p = ML.worldPick ? ML.worldPick(k) : { w: 'day', clock: true }; if (p.w === 'light' && ML.worldsFor(k)[2].locked) p.w = 'day'; return p; };
  function pick(k) {
    if (!st || !(k in ML.MOODS) || k === st.pick) return;
    st.pick = k; st.wp = pickOf(k);
    if (ML.previewMood) ML.previewMood(k === S.mood ? null : k);
    renderPick();
  }
  // Browsing the worlds of the energy shown: the real world switches behind, saved only on Choose
  function pickWorld(w) {
    if (w === 'light' && ML.worldsFor(st.pick)[2].locked) { ML.toast(t('wb_locked', { w: ML.worldsFor(st.pick)[2].name }), { key: 'daynight' }); return; }
    if (w === 'extra' && (ML.worldsFor(st.pick).find(x => x.w === 'extra') || { locked: true }).locked) { ML.worldLocked(st.pick, 'extra'); return; }
    if (w) st.wp = ML.withWorld(st.wp, w); else st.wp = { w: st.wp.w, clock: !st.wp.clock };
    ML.previewMood(st.pick === S.mood ? null : st.pick, Object.assign({}, st.wp));
    renderPick();
  }
  const step = d => { const ks = KEYS(); pick(ks[(ks.indexOf(st.pick) + d + ks.length) % ks.length]); };

  function choose() {
    const k = st.pick;
    ML.previewMood && ML.previewMood(null);
    if (ML.setWorld && !ML.worldsFixed()) ML.setWorld(k, st.wp, true);
    if (k !== S.mood) ML.setMood(k); else { S.moodDay = today(); ML.renderAll(); }
    if (S.juice) S.juice.titleDay = today(); // the daily title screen would only repeat this
    save(); ML.emit('gesture');
    if (S.epIntro === false) S.epIntro = true; // the one line about energies, shown once the day after the first launch
    close();
  }
  // Step 1 → 2: the length is kept for this first session only; the energy stays as it is (Steady) for today
  function durNext() {
    const i = $('ep-mins'); if (i) st.mins = Math.max(5, Math.min(180, Math.round(+i.value || 40)));
    S.moodDay = today(); if (S.juice) S.juice.titleDay = today();
    save(); st.step = 3; render();
    setTimeout(() => { const f = $('ep-task'); if (f && !matchMedia('(pointer: coarse)').matches) f.focus(); }, 60);
  }
  function finish(go) {
    const title = (($('ep-task') || {}).value || '').trim();
    S.tasks = S.tasks.filter(x => !x.sample);
    let id = null;
    if (title) { const task = { id: uid(), title, mins: st.mins, pri: 'med', done: false, created: Date.now() }; S.tasks.push(task); id = task.id; }
    const mins = st.mins;
    S.onboarded = true; S.epIntro = false; save();
    close(); ML.renderAll();
    if (go) setTimeout(() => ML.lockIn(id ? { taskId: id, mins } : { mins }), 300);
    else if (ML.setFocusMins) ML.setFocusMins(mins);
  }

  el.addEventListener('click', e => {
    if (!st) return;
    const m = e.target.closest('[data-ep-mood]'); if (m) return pick(m.dataset.epMood);
    const w = e.target.closest('[data-ep-world]'); if (w) return pickWorld(w.dataset.epWorld);
    const s = e.target.closest('[data-ep-sugg]'); if (s) { const i = $('ep-task'); if (i) { i.value = s.dataset.epSugg; i.focus(); setTitle(i.value); } return; }
    const lk = e.target.closest('[data-ep-look]'); if (lk) { const on = lk.dataset.epLook === 'sober'; if (on !== ML.sober()) ML.setSober(on); return renderLook(); }
    const d = e.target.closest('[data-ep-dur]'); if (d) { st.mins = d.dataset.epDur === 'other' ? (OB_MINS.includes(st.mins) ? 30 : st.mins) : +d.dataset.epDur; renderDur(); if (d.dataset.epDur === 'other') { const i = $('ep-mins'); if (i) i.focus(); } return; }
    const a = e.target.closest('[data-ep]'); if (!a) return;
    ({ close, prev: () => step(-1), next: () => step(1), choose, clock: () => pickWorld(null), 'look-next': () => { st.step = 2; render(); }, 'dur-next': durNext, go: () => finish(true), later: () => finish(false) })[a.dataset.ep]?.();
  });
  // The task's name shows on the dial as it is typed
  const setTitle = v => { st.title = v.trim(); const f = el.querySelector('.ep-dial .focus-on'); if (f) f.textContent = st.title; };
  el.addEventListener('input', e => { if (!st) return; if (e.target.id === 'ep-task') setTitle(e.target.value); if (e.target.id === 'ep-mins') st.mins = Math.max(5, Math.min(180, Math.round(+e.target.value || 40))); });
  el.addEventListener('submit', e => { e.preventDefault(); if (st && st.onboard && st.step === 3) finish(true); });
  // Swipe left / right on the dial to browse
  let sx = null;
  el.addEventListener('pointerdown', e => { sx = st && !st.onboard && e.target.closest('[data-ep="swipe"], .ep-name') ? { x: e.clientX, y: e.clientY } : null; });
  el.addEventListener('pointerup', e => {
    if (!sx) return; const dx = e.clientX - sx.x, dy = e.clientY - sx.y; sx = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  });
  function onKey(e) {
    if (!st) return;
    if (ML.isTyping(e)) { if (e.key === 'Escape' && st.cancellable) { e.preventDefault(); close(); } else if (e.key === 'Enter' && e.target.id === 'ep-mins') { e.preventDefault(); durNext(); } return; } // the task field types freely
    const k = e.key, n = +k;
    if (k === 'Tab') return;
    if (st.onboard) { if (k === 'Enter' && !(e.target && e.target.tagName === 'BUTTON')) { if (st.step === 1) { st.step = 2; render(); } else if (st.step === 2) durNext(); else finish(true); } else if (k === 'Enter' || k === ' ') return; }
    else if (n >= 1 && n <= KEYS().length) pick(KEYS()[n - 1]);
    else if (k === 'ArrowRight' || k === 'ArrowLeft') step(k === 'ArrowRight' ? 1 : -1);
    else if (k === 'Enter' && !(e.target && e.target.tagName === 'BUTTON')) choose();
    else if (k === 'Escape' && st.cancellable) close();
    else if (k === 'Enter' || k === ' ') return; // a focused button handles it
    e.preventDefault(); e.stopPropagation(); // nothing reaches the app's shortcuts behind
  }

  /* ---------- Energy pill (phone and side panel: replaces the four mood buttons) ---------- */
  const pill = document.createElement('button');
  pill.type = 'button'; pill.className = 'ep-pill'; pill.id = 'ep-pill';
  const bar = document.querySelector('.moodbar'); if (bar) bar.prepend(pill);
  function renderPill() {
    const k = S.mood, M = ML.MOODS[k]; if (!M) return;
    pill.innerHTML = `<span class="ep-ico" style="--mood-c:${M.color}">${svgIcon(M.icon)}</span>
      <span class="ep-tx"><small>${esc(t('ep_label'))}</small><b>${esc(t('mood_' + k))}<em data-mod="game">${esc(t('buff_' + k))}</em></b><span>${esc(t('ep_mins', { m: focusOf(k) }))} · ${esc(t('ep_sort_' + k))}</span></span>
      <span class="ep-chg">${esc(t('ep_change'))}</span>`;
    pill.setAttribute('aria-label', `${t('ep_label')} : ${t('mood_' + k)}. ${t('ep_change')}`);
  }
  pill.onclick = () => open({ cancellable: true });
  on('render', renderPill); on('mood', renderPill);

  /* ---------- Launch: first-launch flow, or today's energy ---------- */
  const used = () => !!((S.sessions || []).length || (S.tasks || []).some(x => !x.sample) || +S.xp > 0 || (S.events || []).length || (S.parked || []).length);
  on('started', () => setTimeout(async () => {
    // a signed-in device with nothing local yet waits for its first sync: the account may already have data
    if (!S.onboarded && !used() && ML.auth && ML.auth.user) await Promise.race([ML.auth.syncNow(true), new Promise(r => setTimeout(r, 5000))]).catch(() => {});
    if (!S.onboarded && used()) { S.onboarded = true; save(); }
    if (!S.onboarded) { if (ML.intro) ML.intro.open(); else open({ onboard: true }); } // first launch v2 lives in intro.js (3.122)
    else if (S.moodDay !== today()) open();
  }, 0));
})();
