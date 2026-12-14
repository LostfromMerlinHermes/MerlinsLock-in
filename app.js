// Timer, moods, tasks, parking lot, focus rating, Grimoire stats, settings sheet, shortcuts.
(() => {
  'use strict';
  const { $, S, t, tn, esc, fmtMins, uid, dayKey, today, save, emit, on, toast, armedButton, bgSend, IS_EXT } = ML;
  const fmtClock = MiniView.fmtClock;

  // Each mood has its own rhythm: gentle sprints, classic blocks, deep work or micro-sprints
  const MOOD_PRESETS = {
    drained:   { focus: [10, 15, 20, 25, 30, 45], brk: [5, 10, 15, 20] },
    steady:    { focus: [25, 30, 40, 45, 50, 60], brk: [5, 10, 15] },
    fired:     { focus: [45, 60, 75, 90, 120, 150], brk: [10, 15, 20, 30] },
    scattered: { focus: [5, 10, 15, 20, 25], brk: [3, 5, 10] },
  };
  const PRI = { high: 0, med: 1, low: 2 };
  const MOODS = {
    drained:   { gone: true, focus: 25, brk: 10, sort: 'short', color: '#5cc8e6', icon: '<path d="M15 4a8 8 0 1 0 5 13A7 7 0 0 1 15 4z"/>' },
    steady:    { focus: 40, brk: 10, sort: 'priority', color: '#a678ff', icon: '<path d="M3 12h4l2-4 3 8 2-4h7"/>' },
    fired:     { focus: 90, brk: 15, sort: 'hard', color: '#ff4fd8', icon: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6.5 1 1 2 2 2 3.5 0-3 0-5 1-7z"/>' },
    scattered: { focus: 20, brk: 5, sort: 'priority', single: true, color: '#ffb547', icon: '<circle cx="6" cy="7" r="1.6"/><circle cx="17" cy="5" r="1.6"/><circle cx="12" cy="13" r="1.6"/><circle cx="5" cy="18" r="1.6"/><circle cx="18" cy="17" r="1.6"/>' },
  };
  // XP thresholds of the seven Circles, 1 to 7 (3.76: replaced the Sequences, which came from a novel). Names: rk_1..rk_7 in strings.js.
  // Paced so ~20 h a week reaches the 7th near the end of a school year, ~8 h a week the 5th or 6th
  const SEQUENCES = [0, 600, 2500, 7000, 16000, 32000, 60000].map((xp, i) => [xp, 'rk_' + (i + 1)]);
  const TIPS = ['tip_water', 'tip_stretch', 'tip_eyes', 'tip_breathe', 'tip_walk', 'tip_posture'];

  ML.MOODS = MOODS;
  // 3.74: the old Drained energy is gone; the former Scattered (key 'scattered', kept so saves and stats stay valid)
  // is now called Drained. Its worlds Sanctuaire and Abysses are sold in the Shop (Premium) for Drained and Steady.
  const MOOD_KEYS = Object.keys(MOODS).filter(k => !MOODS[k].gone);
  ML.MOOD_KEYS = MOOD_KEYS;
  ML.moodKey = m => (m === 'drained' ? 'scattered' : m); // an old session or save in the gone energy counts as the new Drained
  ML.SEQUENCES = SEQUENCES;

  ML.defaults(() => ({
    v: 3, lang: (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en',
    tasks: [
      { id: uid(), title: 'Example 1', sampleN: 1, mins: 60, pri: 'high', done: false, sample: true },
      { id: uid(), title: 'Example 2', sampleN: 2, mins: 15, pri: 'med', done: false, sample: true },
      { id: uid(), title: 'Example 3', sampleN: 3, mins: 120, pri: 'med', done: false, sample: true },
    ],
    parked: [], sessions: [], xp: 0, moodTimers: {},
    mood: 'steady', moodDay: null,
    mode: 'focus', focusMins: 40, breakMins: 10, activeId: null, freeTitle: null, endAt: null, remaining: 2400, total: 2400,
    chime: true, autoBreak: false, autoCompact: true, compact: false,
    longEvery: 4, longBreak: 20, cycle: 0, cycleDay: null, breakTip: null,
    pendingRating: null, tab: 'plan', showAll: false, lastDay: null,
    block: { on: false, domains: ['youtube.com', 'instagram.com', 'tiktok.com', 'twitter.com', 'x.com', 'reddit.com', 'facebook.com', 'twitch.tv'] },
  }));

  /* ---------- XP & sequences ---------- */
  function seqInfo(xp = S.xp) {
    let i = 0;
    while (i + 1 < SEQUENCES.length && xp >= SEQUENCES[i + 1][0]) i++;
    const [from, key] = SEQUENCES[i], next = SEQUENCES[i + 1], name = t(key);
    return { i, num: i + 1, name, from, next: next ? next[0] : null, nextName: next ? t(next[1]) : null, frac: next ? (xp - from) / (next[0] - from) : 1 };
  }
  // goldRate: share of the usual gold (1 per 4 XP) this XP brings; daily quests give half since 3.76
  function addXp(n, goldRate = 1) {
    const before = seqInfo().i;
    S.xp = Math.max(0, Math.round(S.xp + n));
    if (n > 0) { ML.xpGoldRate = goldRate; emit('xp', Math.round(n)); ML.xpGoldRate = 1; }
    const after = seqInfo();
    if (after.i > before) emit('levelup', after);
    renderSeq();
  }
  ML.seqInfo = seqInfo;
  ML.addXp = addXp;
  ML.taskXp = () => 15; // game.js replaces this with rarity-based XP

  function streaks() {
    const days = new Set(S.sessions.map(s => dayKey(new Date(s.at))));
    ((S.econ && S.econ.frozen) || []).forEach(d => days.add(d)); // days protected by a streak seal
    let cur = 0;
    const d = new Date();
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
    while (days.has(dayKey(d))) { cur++; d.setDate(d.getDate() - 1); }
    let best = 0, run = 0, prev = null;
    for (const k of [...days].sort()) {
      const dt = ML.parseDay(k);
      run = prev && Math.round((dt - prev) / 864e5) === 1 ? run + 1 : 1;
      best = Math.max(best, run); prev = dt;
    }
    return { cur, best };
  }
  ML.streaks = streaks;

  function renderSeq() {
    const s = seqInfo();
    $('seq-label').innerHTML = `${esc(t('sequence'))} ${s.num}<span class="seq-nm"> · ${esc(s.name)}</span>`; // the name hides on narrow phones
    $('seq-fill').style.width = (s.frac * 100).toFixed(1) + '%';
    $('seq-badge').title = s.next ? t('seq_title', { xp: S.xp, left: s.next - S.xp, next: s.nextName }) : t('seq_title_top', { xp: S.xp });
    const st = streaks();
    $('streak-pill').innerHTML = `<b>${st.cur}</b> ${esc(tn('streak_label', st.cur))}`;
    $('streak-pill').title = t('streak_title');
  }

  /* ---------- Mood ---------- */
  function setMood(m) {
    const M = MOODS[m];
    S.mood = m; S.moodDay = today(); S.showAll = false;
    let msg = t('mood_set', { mood: t('mood_' + m) });
    if (!running() && S.remaining === S.total && !S.pendingRating) {
      const mine = (S.moodTimers || {})[m] || {}, f = mine.focus || M.focus, b = mine.brk || M.brk; // the last timer used in this mood
      S.focusMins = f; S.breakMins = b;
      S.total = S.remaining = (S.mode === 'focus' ? f : b) * 60;
      msg += ' ' + t('mood_timer', { f: fmtMins(f), b: fmtMins(b) });
    }
    save(); emit('mood', m); renderAll(); toast(msg);
  }
  function renderMood() {
    $('mood-chips').innerHTML = MOOD_KEYS.map(k => [k, MOODS[k]]).map(([k, M]) =>
      `<button type="button" class="mood-chip" data-mood="${k}" style="--mood-c:${M.color}" aria-pressed="${k === S.mood}">${ML.svgIcon(M.icon)}<span>${esc(t('mood_' + k))}</span></button>`).join('');
    $('mood-line').innerHTML = `<b>${esc(t('mood_' + S.mood))} :</b> ${esc(t('mood_line_' + S.mood))}`;
  }
  $('mood-chips').addEventListener('click', e => { const b = e.target.closest('[data-mood]'); if (b && b.dataset.mood !== S.mood) setMood(b.dataset.mood); });

  ML.setMood = setMood;
  // The energy picker (energy.js) asks the day's mood; this opens it to change it (Settings, midnight)
  const showCheckin = () => ML.energyPicker && ML.energyPicker.open({ cancellable: true });
  ML.showCheckin = showCheckin;

  /* ---------- Overlays ---------- */
  function openOverlay(id) {
    $(id).hidden = false;
    setTimeout(() => { const f = $(id).querySelector('button, input, select'); if (f) f.focus(); }, 30);
  }
  function closeOverlay(id) { $(id).hidden = true; }
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-close]'); if (c) closeOverlay(c.dataset.close);
    if (e.target.classList && e.target.classList.contains('overlay')) closeOverlay(e.target.id);
  });
  ML.openOverlay = openOverlay; ML.closeOverlay = closeOverlay;

  /* ---------- Tasks ---------- */
  const expanded = new Set();
  let editingId = null;
  // Example tasks follow the chosen language until the user edits them
  const titleOf = task => (task.sample && task.sampleN ? t('sample_' + task.sampleN) : task.title);
  ML.titleOf = titleOf;
  function orderedOpen() {
    const sort = MOODS[S.mood].sort;
    const open = S.tasks.filter(x => !x.done);
    open.sort((a, b) =>
      sort === 'short' ? (a.mins - b.mins) || (PRI[a.pri] - PRI[b.pri])
      : sort === 'hard' ? (PRI[a.pri] - PRI[b.pri]) || (b.mins - a.mins)
      : (PRI[a.pri] - PRI[b.pri]) || (a.mins - b.mins));
    const day = ML.dayTaskId ? ML.dayTaskId() : null; // the task of the day (the first pinned task, plan.js) comes next
    const di = day ? open.findIndex(x => x.id === day) : -1;
    if (di > 0) open.unshift(open.splice(di, 1)[0]);
    const ai = open.findIndex(x => x.id === S.activeId);
    if (ai > 0) open.unshift(open.splice(ai, 1)[0]);
    return open;
  }
  ML.orderedOpen = orderedOpen;

  function dueChip(task) {
    if (!task.due) return '';
    const d = task.due, td = today();
    const cls = d < td ? 'late' : d === td ? 'soon' : '';
    const label = d === td ? t('today') : d === ML.addDays(td, 1) ? t('tomorrow') : ML.parseDay(d).toLocaleDateString(ML.locale(), { day: 'numeric', month: 'short' });
    return `<span class="chip due ${cls}">${esc(d < td ? t('late') + ' · ' + label : label)}</span>`;
  }
  // On a phone a task is two lines; one tap opens it (its steps, chips and buttons), one tap on its title then edits it
  let mOpen = null;
  const isPhone = () => document.documentElement.classList.contains('mnav-on');
  function taskHtml(task, isNext) {
    if (task.id === editingId) return editHtml(task);
    const active = task.id === S.activeId;
    const subs = task.subs || [];
    const subDone = subs.filter(s => s.done).length;
    const open = expanded.has(task.id) || (active && subs.length && !task.done);
    const stepXp = Math.max(2, Math.round(ML.taskXp(task) / 10));
    const extra = ML.taskBadges ? ML.taskBadges(task) : '';
    const pinned = !!task.pin && !task.done;
    return `<li class="task ${task.done ? 'done' : ''} ${active ? 'active' : ''} ${isNext && !active ? 'next' : ''} ${pinned ? 'pinned' : ''} ${mOpen === task.id ? 'm-open' : ''} ${extra.cls || ''}" data-id="${task.id}">
      ${task.done ? '' : `<span class="t-grip" title="${esc(t('pl_drag'))}" aria-hidden="true"><i></i><i></i></span>`}
      <button type="button" class="check" data-act="toggle" aria-label="${esc(task.done ? t('mark_undone') : t('mark_done'))}">
        <svg viewBox="0 0 12 12"><path d="M2 6.5 L5 9 L10 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
      <div class="t-body">
        <button type="button" class="t-title" data-act="edit" title="${esc(t('edit'))}">${esc(titleOf(task))}</button>
        <div class="t-meta">
          ${isNext && !active ? `<span class="chip next-chip">${esc(t('next_up'))}</span>` : ''}
          ${extra.html || ''}
          <span class="chip t-dur">${task.spent ? fmtMins(task.spent) + ' / ' : ''}${fmtMins(task.mins)}</span>
          ${task.pri === 'high' ? `<span class="chip p-high">${esc(t('pri_high'))}</span>` : ''}
          ${(() => { const b = !task.done && ML.taskBlock && ML.taskBlock(task); return b && ML.hm ? `<span class="chip t-at" title="${esc(t('te_time'))}">${esc((b.date !== (task.due || today()) && ML.planDayLabel ? ML.planDayLabel(b.date) + ' ' : '') + ML.hm(b.start))}</span>` : ''; })()}
          <span class="t-extra">${task.project && ML.projChip ? ML.projChip(task.project) : ''}${dueChip(task)}
          ${task.repeat ? ML.repStrip(task) : ''}
          ${subs.length ? `<button type="button" class="chip subs-chip" data-act="subs" aria-expanded="${open}">☰ ${subDone}/${subs.length}</button>` : task.done ? '' : `<button type="button" class="chip subs-chip ghosty" data-act="subs" aria-expanded="${open}">+ ${esc(t('step'))}</button>`}
          ${task.notes ? `<span class="chip" title="${esc(task.notes)}">✎</span>` : ''}
          ${task.sample ? `<span class="chip sample">${esc(t('example'))}</span>` : ''}</span>
        </div>
        ${(() => { const nx = !task.done && !open && subs.find(s => !s.done); // 3.104: the next step under the title, ticked without opening the task (round mark, not the task's square box)
          return nx ? `<button type="button" class="t-next" data-act="nextsub" data-sid="${nx.id}" aria-label="${esc(t('nx_tick', { s: nx.text }))}"><i class="nx-ring" aria-hidden="true"></i><span><em>${esc(t('nx_then'))}</em>${esc(nx.text)}</span><small>${subDone}/${subs.length}</small></button>` : ''; })()}
        ${subs.length ? `<div class="sub-prog" title="${subDone}/${subs.length}"><b style="width:${(subDone / subs.length * 100).toFixed(1)}%"></b></div>` : ''}
        ${open ? `<ul class="subs">${subs.map(s => `<li class="${s.done ? 'done' : ''}"><label><input type="checkbox" data-sub="${s.id}" ${s.done ? 'checked' : ''}><i class="sub-box" aria-hidden="true"></i><span>${esc(s.text)}</span>${!s.done && !s.xpGiven && !task.done && !task.sample ? `<small class="sub-xp">+${stepXp}</small>` : ''}</label></li>`).join('')}</ul>
          ${task.done ? '' : `<form class="sub-add" autocomplete="off"><input type="text" maxlength="100" placeholder="${esc(t('add_subtask_ph'))}" aria-label="${esc(t('add_subtask_ph'))}"><button type="submit" class="small">+</button></form>`}` : ''}
      </div>
      <div class="t-actions">
        ${task.done || !ML.placeSheet ? '' : `<button type="button" class="icon-btn t-place" data-act="place" aria-label="${esc(t('pc_place'))}" title="${esc(t('pc_place'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v4M10 15h4"/></svg></button>`}
        ${task.done ? '' : `<button type="button" class="icon-btn t-pin ${pinned ? 'on' : ''}" data-act="pin" aria-pressed="${pinned}" aria-label="${esc(t(pinned ? 'pl_unpin' : 'pl_pin'))}" title="${esc(t(pinned ? 'pl_unpin' : 'pl_pin'))}">${ML.PIN_SVG || ''}</button>
        <button type="button" class="${active ? 'is-active' : ''}" data-act="focus">${esc(active ? t('focusing') : t('lock_in'))}</button>`}
        <button type="button" class="icon-btn" data-act="del" aria-label="${esc(t('delete'))}">✕</button>
      </div>
    </li>`;
  }
  // 3.111 (C2 + C3 of proposals/matieres-today): the task form is the title, one chip per setting showing its value (a tap
  // opens only that choice; empty settings wait behind dashed chips), the steps, and « Note, liens » folded. The values live
  // in hidden fields until Save, so Cancel still drops everything. Priority is one « Important » switch.
  const teOpen = new Set(); // forms whose « Note, liens » part is open
  const teDraft = new Map(); // the chips' values while a form is open, so a redraw of the list keeps them
  function editHtml(task) {
    const b = ML.taskBlock ? ML.taskBlock(task) : null;
    const more = teOpen.has(task.id) || !!(task.notes || (task.links && task.links.length));
    const hid = (n, v, extra = '') => `<input type="hidden" name="${n}" value="${esc(v == null ? '' : String(v))}"${extra}>`;
    return `<li class="task editing" data-id="${task.id}"><form class="t-edit te2" data-id="${task.id}">
      <input type="text" name="title" value="${esc(titleOf(task))}" maxlength="120" required aria-label="${esc(t('task'))}">
      ${(() => { const d = teDraft.get(task.id) || teVal(null, task); return ['mins', 'pri', 'due', 'project', 'repeat', 'rdays', 'subject'].map(n => hid(n, d[n])).join(''); })()}
      ${hid('at', teDraft.has(task.id) ? teDraft.get(task.id).at : b ? b.start : '', ` data-was="${b ? b.date + '|' + b.start : ''}" data-blk="${b ? b.id : ''}"`)}
      <div class="te-chips">${teChipsHtml(task, null, teDraft.get(task.id))}</div>
      <div class="t-edit-subs">
        <span class="label">${esc(t('subtasks'))}</span>
        <ul>${(task.subs || []).map(s => `<li><input type="checkbox" data-esub-done="${s.id}" ${s.done ? 'checked' : ''} aria-label="done"><input type="text" data-esub="${s.id}" value="${esc(s.text)}" maxlength="100"><button type="button" class="icon-btn" data-esub-del="${s.id}" aria-label="${esc(t('delete'))}">✕</button></li>`).join('')}</ul>
        <div class="t-edit-addsub"><input type="text" name="newsub" maxlength="100" placeholder="${esc(t('add_subtask_ph'))}"><button type="button" class="small" data-act="addsub">+</button></div>
      </div>
      <div class="te-more" ${more ? '' : 'hidden'}>
        <textarea name="notes" rows="2" placeholder="${esc(t('notes_ph'))}">${esc(task.notes || '')}</textarea>
        ${ML.taskEditExtras ? ML.taskEditExtras(task) : ''}
      </div>
      <div class="t-edit-btns">
        <button type="button" class="small ghost" data-act="cancel">${esc(t('cancel'))}</button>
        <button type="submit" class="small primary">${esc(t('save'))}</button>
      </div>
    </form></li>`;
  }
  // The form's current values: from its hidden fields, or from the task before the form exists
  function teVal(form, task) {
    if (!form) { const b = ML.taskBlock ? ML.taskBlock(task) : null; return { mins: task.mins, pri: task.pri === 'high' ? 'high' : 'med', due: task.due || '', project: task.project || '', repeat: task.repeat || '', rdays: ML.repeatDays(task).join(','), subject: task.subject || '', at: b ? String(b.start) : '' }; }
    const g = n => (form.querySelector(`[name=${n}]`) || {}).value || '';
    return { mins: +g('mins'), pri: g('pri'), due: g('due'), project: g('project'), repeat: g('repeat'), rdays: g('rdays'), subject: g('subject'), at: g('at') };
  }
  function teChipsHtml(task, form, dv) {
    const v = dv || teVal(form, task), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    if (form) teDraft.set(task.id, v);
    const chip = (k, html, onx, ghost) => `<button type="button" class="chip te-chip${onx ? ' on' : ''}${ghost ? ' ghost' : ''}" data-te="${k}"${k === 'pri' ? ` aria-pressed="${onx}"` : ' aria-haspopup="true" aria-expanded="false"'}>${html}</button>`;
    const subs = S.subjects || [], subj = subs.find(x => x.id === v.subject);
    const days = v.rdays ? v.rdays.split(',').filter(Boolean).map(Number) : [];
    const moreShown = form ? !form.querySelector('.te-more').hidden : teOpen.has(task.id) || !!(task.notes || (task.links && task.links.length));
    return chip('due', esc(v.due ? cap(ML.planDayLabel ? ML.planDayLabel(v.due) : v.due) : t('te_date')), !!v.due, !v.due)
      + chip('at', esc(v.at !== '' && ML.hm ? ML.hm(+v.at) : t('te_time')), v.at !== '', v.at === '')
      + chip('mins', esc(fmtMins(v.mins)), false, false)
      + (subs.length ? chip('subject', subj ? `<i class="te-dot" style="background:${esc(subj.color || 'var(--accent)')}"></i>${esc(subj.name)}` : esc(t('te_subject')), !!subj, !subj) : '')
      + chip('pri', esc(t('pri_high')), v.pri === 'high', false)
      + chip('repeat', '↻ ' + esc(v.repeat ? ML.repeatLabel({ repeat: 'days', days }) : t('repeat')), !!v.repeat, !v.repeat)
      + chip('project', esc(v.project || t('pl_project')), !!v.project, !v.project)
      + (moreShown ? '' : chip('more', esc(t('te_more')), false, true));
  }
  // A chip of the task form: Important switches; the others open one small menu (plan.js's pickers, the time menu of place.js)
  $('tasks').addEventListener('click', e => {
    const c = e.target.closest('[data-te]'); if (!c) return;
    const form = c.closest('form.te2'), task = form && S.tasks.find(x => x.id === form.dataset.id); if (!task) return;
    const k = c.dataset.te, inp = n => form.querySelector(`[name=${n}]`), v = teVal(form, task);
    const redraw = () => { form.querySelector('.te-chips').innerHTML = teChipsHtml(task, form); const nb = form.querySelector(`[data-te="${k}"]`); if (nb && (document.activeElement === document.body || !document.contains(document.activeElement))) nb.focus({ preventScroll: true }); };
    if (k === 'pri') { inp('pri').value = v.pri === 'high' ? 'med' : 'high'; redraw(); return; }
    if (k === 'more') { teOpen.add(task.id); form.querySelector('.te-more').hidden = false; redraw(); const ta = inp('notes'); if (ta) ta.focus(); return; }
    if (k === 'at') {
      if (!ML.timePop) return;
      ML.timePop(c, v.due || today(), v.mins, v.at === '' ? null : +v.at, inp('at').dataset.blk || undefined, x => { inp('at').value = x == null ? '' : x; if (x != null && !v.due) inp('due').value = today(); redraw(); });
      return;
    }
    if (k === 'subject') {
      const it = (val, label, onx, dot) => `<button type="button" class="pp-it ${onx ? 'on' : ''}" data-pv="${esc(JSON.stringify(val))}">${dot ? `<i class="te-dot" style="background:${esc(dot)}"></i>` : ''}<span>${esc(label)}</span></button>`;
      ML.planPop(c, `<div class="pp-list">${(S.subjects || []).map(s => it(s.id, s.name, s.id === v.subject, s.color || 'var(--accent)')).join('')}${it(null, t('sj_none'), !v.subject)}</div>`, x => { inp('subject').value = x || ''; redraw(); });
      return;
    }
    if (k === 'repeat') {
      const days = new Set(v.rdays ? v.rdays.split(',').filter(Boolean).map(Number) : []);
      ML.planPicker('repeat', c, { repeat: 'days', days: [...days] }, x => {
        if (x.day == null) { inp('repeat').value = ''; inp('rdays').value = ''; redraw(); return; }
        days.has(x.day) ? days.delete(x.day) : days.add(x.day);
        inp('rdays').value = [...days].join(','); inp('repeat').value = ML.repeatNorm([...days]).repeat;
        ML.repPickSync([...days]); // the day buttons stay open and toggle
        form.querySelector('.te-chips').innerHTML = teChipsHtml(task, form);
      });
      return;
    }
    ML.planPicker(k, c, k === 'mins' ? v.mins : (v[k] || null), x => { inp(k).value = x == null ? '' : x; redraw(); });
  });
  // Scattered shows one task as a tarot-sized card (.single-card / .card, styled per theme in app.css). Long titles get a
  // smaller size; when the card's task is completed, the next one turns over into view (a fade with reduced motion).
  // Web Animations, so the reduced-motion CSS rule (animation: none) doesn't cancel the fade.
  let cardId = null;
  function cardFx(ul, li) {
    ul.classList.toggle('single-card', !!li);
    const prev = cardId; cardId = li ? li.dataset.id : null;
    if (!li) return;
    li.classList.add('card');
    const n = li.querySelector('.t-title').textContent.length;
    li.style.setProperty('--card-fs', (n > 70 ? 15 : n > 40 ? 17 : 20) + 'px');
    const was = prev && prev !== cardId && S.tasks.find(x => x.id === prev);
    if (!was || !was.done || !li.animate) return;
    if (ML.reducedMotion()) li.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
    else li.animate([{ transform: 'perspective(1000px) rotateY(-180deg)', opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1, offset: 0.5 }, { transform: 'perspective(1000px) rotateY(0deg)', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.3,.7,.3,1)' });
  }
  function renderTasks() {
    const M = MOODS[S.mood];
    const open = orderedOpen(), done = S.tasks.filter(x => x.done);
    const ul = $('tasks');
    if (!S.tasks.length) {
      ul.innerHTML = `<li class="empty">${esc(t('no_tasks'))}</li>`;
    } else if (!(M.single && !S.showAll) && ML.planRender) {
      ML.planRender(ul, open, done, taskHtml, editingId); // plan.js: groups, sorting, table (3.35)
    } else {
      const shown = M.single && !S.showAll ? open.slice(0, 1) : open;
      if (editingId && !shown.some(x => x.id === editingId) && open.some(x => x.id === editingId)) shown.push(open.find(x => x.id === editingId));
      let html = shown.map((x, i) => taskHtml(x, i === 0)).join('');
      if (M.single && open.length > 1) {
        html += `<li><button type="button" class="more" data-act="more">${esc(S.showAll ? t('show_one') : tn('show_more', open.length - 1))}</button></li>`;
      }
      if (!M.single || S.showAll) html += done.map(x => taskHtml(x, false)).join('');
      ul.innerHTML = html;
    }
    cardFx(ul, M.single && !S.showAll ? ul.querySelector(':scope > .task:not(.editing)') : null);
    $('sort-note').innerHTML = S.tasks.length && (M.single || !ML.planRender) ? t('sorted_for', { mood: `<b>${esc(t('mood_' + S.mood))}</b>`, sort: esc(t('sort_' + M.sort)) }) + (M.single ? ' ' + esc(t('only_next')) : '') : '';
    // with a project picked in the Plan, the count is that project's (3.70)
    const fp = ML.planRender && S.plan && S.plan.proj, fo = fp ? open.filter(x => x.project === fp) : open;
    $('foot-note').textContent = S.tasks.length ? (fp ? fp + ' · ' : '') + tn('open_planned', fo.length, { m: fmtMins(fo.reduce((a, x) => a + x.mins, 0)) }) : '';
    const ed = ul.querySelector('.t-edit input[name=title]');
    if (ed && document.activeElement === document.body) ed.focus();
    emit('tasks:render');
  }
  ML.renderTasks = renderTasks;
  const startEdit = id => { if (id !== editingId) { teDraft.clear(); teOpen.clear(); } editingId = id; renderTasks(); };
  ML.editTask = startEdit; // plan.js: a title tapped in the table opens the edit form in the list
  ML.editingId = () => editingId;
  // Ticking a step earns a little XP once (a tenth of the task's XP, at least 2); the last step finishes the task.
  // Unticking a step of a finished task reopens it (its XP is not given twice).
  function setSubDone(task, sub, done) {
    if (!task || !sub || !!sub.done === done) return;
    sub.done = done;
    if (done) {
      sub.doneAt = Date.now();
      if (!sub.xpGiven && !task.sample && !task.done) { sub.xpGiven = true; addXp(Math.max(2, Math.round(ML.taskXp(task) / 10))); }
      if (ML.sfx) ML.sfx('sub');
      emit('sub:done', { task, sub });
      if (!task.done && task.subs.every(s => s.done)) { completeTask(task); toast(t('subs_all_done')); }
    } else if (task.done) reopenTask(task);
    save();
  }
  ML.setSubDone = setSubDone;
  function completeTask(task) {
    // 3.120: ticking a repeating task moves its date to its next day (it used to keep the old date and read « Late »)
    let back = null;
    if (task.repeat) {
      task.dueBefore = task.due || ''; back = ML.nextRepeat(task, ML.addDays(today(), 1)); if (back) task.due = back;
      // 3.121: the days it was done, for the strip of the week (two weeks kept)
      const td = today(), lim = ML.addDays(td, -14); task.hist = (task.hist || []).filter(d => d >= lim && d !== td).concat(td);
    }
    task.done = true; task.doneAt = Date.now();
    (task.subs || []).forEach(s => { s.done = true; });
    if (!task.xpGiven && !task.sample) {
      task.xpGiven = true;
      const xp = ML.taskXp(task);
      addXp(xp);
      if (!task.repeat) toast(t('task_done_xp', { xp }));
    }
    // a repeating task says when it comes back, with Undo
    if (task.repeat) toast(back ? t('rep_done', { d: ML.dayWord(back) }) : t('dg_done'), { key: 'repdone', action: { label: t('dg_undo'), fn: () => { reopenTask(task); save(); renderAll(); } } });
    if (S.activeId === task.id && !running()) S.activeId = null;
    emit('task:done', task);
  }
  ML.completeTask = completeTask;
  // Unticking a repeating task gives its date back
  function reopenTask(task) {
    if (task.repeat && task.dueBefore !== undefined) { if (task.dueBefore) task.due = task.dueBefore; else delete task.due; }
    if (task.hist && task.doneAt) { const d = dayKey(new Date(task.doneAt)); task.hist = task.hist.filter(x => x !== d); }
    delete task.dueBefore; task.done = false;
  }
  ML.reopenTask = reopenTask;

  $('tasks').addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (isPhone()) {
      const row = e.target.closest('.task:not(.editing)');
      const tapRow = row && !row.closest('.selecting') && !e.target.closest('input, label, form, select, a') && (!btn ? !e.target.closest('button') : btn.dataset.act === 'edit' && mOpen !== row.dataset.id);
      if (tapRow) { mOpen = mOpen === row.dataset.id ? null : row.dataset.id; renderTasks(); return; }
    }
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'more') { S.showAll = !S.showAll; save(); renderTasks(); return; }
    const li = btn.closest('.task'); if (!li) return;
    const id = li.dataset.id, task = S.tasks.find(x => x.id === id);
    if (!task) return;
    if (act === 'toggle') { if (task.done) reopenTask(task); else completeTask(task); }
    if (act === 'del') {
      let gone = false;
      const del = () => { if (gone) return; gone = true; S.tasks = S.tasks.filter(x => x.id !== id); if (S.activeId === id) S.activeId = null; emit('task:deleted', id); save(); renderAll(); };
      // the row folds up and fades before it goes (skipped with reduced motion)
      if (ML.reducedMotion() || !li.animate || li.dataset.leaving) { if (!li.dataset.leaving) del(); return; }
      li.dataset.leaving = '1'; li.style.overflow = 'hidden';
      li.animate([{ opacity: 1, maxHeight: li.offsetHeight + 'px' }, { opacity: 0, maxHeight: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px' }], { duration: 220, easing: 'ease-in' }).onfinish = del;
      setTimeout(del, 260); // in case the animation never reports (a page in the background)
      return;
    }
    if (act === 'focus') { lockIn({ taskId: id, mins: task.mins }); return; }
    if (act === 'place') { if (ML.placeSheet) ML.placeSheet(id); return; }
    if (act === 'edit') { startEdit(id); return; }
    if (act === 'subs') { expanded.has(id) ? expanded.delete(id) : expanded.add(id); renderTasks(); return; }
    if (act === 'nextsub') {
      const sub = (task.subs || []).find(s => s.id === btn.dataset.sid); if (!sub || btn.classList.contains('pop')) return;
      btn.classList.add('pop'); // the ring fills, then the next step takes its place
      setTimeout(() => { setSubDone(task, sub, true); renderAll(); }, ML.reducedMotion() ? 0 : 380);
      return;
    }
    if (act === 'cancel') { teOpen.delete(id); teDraft.delete(id); editingId = null; renderTasks(); return; }
    if (act === 'addsub') { addSubFromForm(btn.closest('form'), task); return; }
    save(); renderAll();
  });
  $('tasks').addEventListener('change', e => {
    const cb = e.target.closest('[data-sub]'); if (!cb) return;
    const task = S.tasks.find(x => x.id === cb.closest('.task').dataset.id);
    const sub = task && (task.subs || []).find(s => s.id === cb.dataset.sub);
    if (!sub) return;
    if (cb.checked) { const li = cb.closest('li'); li.classList.add('pop'); } // let the tick animation play before re-rendering
    setTimeout(() => { setSubDone(task, sub, cb.checked); renderAll(); }, cb.checked ? 380 : 0);
  });
  // Add a step straight from the task card
  $('tasks').addEventListener('submit', e => {
    const f = e.target.closest('.sub-add'); if (!f) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const task = S.tasks.find(x => x.id === f.closest('.task').dataset.id), inp = f.querySelector('input');
    const text = inp.value.trim(); if (!task || !text) return;
    (task.subs || (task.subs = [])).push({ id: uid(), text, done: false });
    if (task.done) reopenTask(task);
    expanded.add(task.id); save(); renderTasks();
    const again = $('tasks').querySelector(`.task[data-id="${task.id}"] .sub-add input`); if (again) again.focus();
  }, true);
  function readEditForm(form, task) {
    (task.subs || []).forEach(s => {
      const inp = form.querySelector(`[data-esub="${s.id}"]`); if (inp) s.text = inp.value.trim() || s.text;
      const cb = form.querySelector(`[data-esub-done="${s.id}"]`); if (cb) s.done = cb.checked;
    });
  }
  function addSubFromForm(form, task) {
    readEditForm(form, task);
    const inp = form.querySelector('[name=newsub]');
    const text = inp.value.trim(); if (!text) return;
    (task.subs || (task.subs = [])).push({ id: uid(), text, done: false });
    task.title = form.querySelector('[name=title]').value.trim() || task.title;
    renderTasks();
    const n = $('tasks').querySelector('.t-edit [name=newsub]'); if (n) n.focus();
  }
  $('tasks').addEventListener('keydown', e => {
    if (e.target.name === 'newsub' && e.key === 'Enter') { e.preventDefault(); const f = e.target.closest('form'); addSubFromForm(f, S.tasks.find(x => x.id === f.dataset.id)); }
    if (e.key === 'Escape' && editingId) { teDraft.clear(); teOpen.clear(); editingId = null; renderTasks(); }
  });
  $('tasks').addEventListener('click', e => {
    const del = e.target.closest('[data-esub-del]'); if (!del) return;
    const f = del.closest('form'), task = S.tasks.find(x => x.id === f.dataset.id);
    readEditForm(f, task);
    task.subs = (task.subs || []).filter(s => s.id !== del.dataset.esubDel);
    renderTasks();
  });
  $('tasks').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, task = S.tasks.find(x => x.id === f.dataset.id); if (!task) return;
    readEditForm(f, task);
    const fd = new FormData(f);
    task.title = String(fd.get('title')).trim() || task.title;
    task.mins = +fd.get('mins'); task.pri = fd.get('pri');
    task.due = fd.get('due') || null;
    task.project = String(fd.get('project') || '').trim() || null;
    const rep = fd.get('repeat') || '', days = String(fd.get('rdays') || '').split(',').filter(Boolean).map(Number);
    // 3.121: the form holds the seven days; the repeat is set again only when they changed
    if ((rep ? days : []).sort().join() !== ML.repeatDays(task).sort().join()) ML.setTaskRepeat(task, rep ? days : []);
    task.notes = String(fd.get('notes') || '').trim();
    const ns = String(fd.get('newsub') || '').trim();
    if (ns) (task.subs || (task.subs = [])).push({ id: uid(), text: ns, done: false });
    task.sample = false;
    // The time chip: a time places (or moves) the task's next block on its day, « Sans heure » takes it off the calendar
    const atF = f.querySelector('[name=at]');
    if (atF && ML.taskSetTime) {
      const was = atF.dataset.was || '', at = atF.value === '' ? null : +atF.value;
      const k = task.due || (was ? was.split('|')[0] : '') || today();
      if (at != null || was) ML.taskSetTime(task, at == null ? null : k, at);
    }
    emit('task:edit-save', { task, form: f });
    teOpen.delete(task.id); teDraft.delete(task.id);
    editingId = null; save(); renderAll(); toast(t('saved'));
  });
  $('add-form').addEventListener('submit', e => {
    e.preventDefault();
    const raw = $('new-title').value.trim(); if (!raw) return;
    // one-line quick add (plan.js): "Réviser maths 45m demain ! #Partiels" fills duration, date, priority and project
    const q = ML.parseQuick ? ML.parseQuick(raw) : {};
    S.tasks = S.tasks.filter(x => !x.sample);
    const task = { id: uid(), title: q.title || raw, mins: q.mins || +$('new-mins').value, pri: q.pri || $('new-pri').value, done: false, created: Date.now() };
    if (q.due) task.due = q.due;
    const proj = q.project || (S.plan && S.plan.proj) || null; if (proj) task.project = proj;
    if (ML.qaApply) ML.qaApply(task); // plan.js: the chips under the field (project, date, duration, priority, pin)
    S.tasks.push(task);
    $('new-title').value = ''; emit('quick:clear'); save(); renderAll();
    emit('task:added', task); // juice.js slides it in from the field
  });
  ML.planClearDone = () => { S.tasks = S.tasks.filter(x => !x.done || x.repeat); save(); renderAll(); };
  ML.planClearAll = () => { S.tasks = []; S.activeId = null; save(); renderAll(); };

  // Repeating tasks: daily, weekdays, weekly (on task.wd) or chosen days (task.days, 0 = Sunday)
  const repeatsOn = (task, day) => {
    if (!task.repeat) return false;
    const wd = ML.parseDay(day).getDay();
    return task.repeat === 'daily' || (task.repeat === 'weekdays' && wd >= 1 && wd <= 5)
      || (task.repeat === 'weekly' && wd === (task.wd ?? wd)) || (task.repeat === 'days' && (task.days || []).includes(wd));
  };
  ML.repeatsOn = repeatsOn;
  const WD_ORDER = [1, 2, 3, 4, 5, 6, 0];
  ML.WD_ORDER = WD_ORDER;
  ML.wdName = (wd, style = 'short') => new Date(2024, 0, 7 + wd).toLocaleDateString(ML.locale(), { weekday: style }); // 2024-01-07 is a Sunday
  /* Plan v3 (3.121): one way to set a repeat, the seven days. All seven = daily, Mon to Fri = weekdays, the rest = chosen
     days (one day replaces the old « weekly »). The old values still read the same. */
  const ALL7 = [0, 1, 2, 3, 4, 5, 6], WKD = [1, 2, 3, 4, 5];
  ML.repeatDays = task => {
    if (!task || !task.repeat) return [];
    if (task.repeat === 'daily') return ALL7.slice();
    if (task.repeat === 'weekdays') return WKD.slice();
    if (task.repeat === 'weekly') return [task.wd ?? (task.due ? ML.parseDay(task.due) : new Date()).getDay()];
    return task.repeat === 'days' ? (task.days || []).slice() : [];
  };
  ML.repeatNorm = days => {
    const s = [...new Set(days)].sort((a, b) => a - b);
    if (!s.length) return { repeat: '' };
    if (s.length === 7) return { repeat: 'daily' };
    if (s.join() === '1,2,3,4,5') return { repeat: 'weekdays' };
    return { repeat: 'days', days: s };
  };
  ML.repeatLabel = task => {
    const d = ML.repeatDays(task);
    if (!d.length) return '';
    if (d.length === 7) return t('repeat_daily');
    if (d.length === 5 && WKD.every(x => d.includes(x))) return t('repeat_weekdays');
    if (d.length === 1) return t('repeat_weekly_on', { d: ML.wdName(d[0], 'long') });
    return WD_ORDER.filter(x => d.includes(x)).map(x => ML.wdName(x)).join(' ');
  };
  // « demain », « jeudi », « jeu. 10 déc. »
  ML.dayWord = k => {
    const td = today(); if (k === td) return t('today').toLowerCase(); if (k === ML.addDays(td, 1)) return t('tomorrow').toLowerCase();
    const d = ML.parseDay(k); return d.toLocaleDateString(ML.locale(), k <= ML.addDays(td, 6) ? { weekday: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
  };
  // The line under the seven days: what the repeat is, and when it comes back
  ML.repeatSentence = days => {
    if (!days.length) return t('rep_s_none');
    const nx = ML.nextRepeat({ repeat: 'days', days }, today());
    return ML.repeatLabel({ repeat: 'days', days }) + (nx ? ' · ' + t('rep_s_next', { d: ML.dayWord(nx) }) : '');
  };
  // Sets a task's repeat from its days; an open task moves to its next day when its date isn't one of them
  ML.setTaskRepeat = (task, days) => {
    const n = ML.repeatNorm(days);
    delete task.days; delete task.wd;
    if (n.repeat) task.repeat = n.repeat; else delete task.repeat;
    if (n.days) task.days = n.days;
    if (task.repeat && !task.done && (!task.due || !repeatsOn(task, task.due) || task.due < today())) { const nx = ML.nextRepeat(task, today()); if (nx) task.due = nx; }
    emit('task:repeat', task);
  };
  // The seven days of this week under a repeating task: the days it repeats framed, done ones filled, missed ones red
  ML.repStrip = task => {
    const d = ML.repeatDays(task); if (!d.length) return '';
    const td = today(), ws = ML.addDays(td, -((ML.parseDay(td).getDay() + 6) % 7)), hist = new Set(task.hist || []);
    if (task.done && task.doneAt) hist.add(dayKey(new Date(task.doneAt)));
    const born = task.created ? dayKey(new Date(task.created)) : '';
    const lab = ML.repeatLabel(task);
    return `<span class="rp" role="img" title="${esc(lab)}" aria-label="${esc(t('repeat') + ' : ' + lab)}">${ALL7.map(i => {
      const k = ML.addDays(ws, i), wd = ML.parseDay(k).getDay(), onx = d.includes(wd);
      const cls = hist.has(k) ? 'ok' : onx && k < td && k >= born ? 'miss' : onx && k === td ? 'td' : onx ? 'on' : '';
      return `<i class="${cls}">${esc(ML.wdName(wd, 'narrow'))}</i>`;
    }).join('')}</span>`;
  };
  ML.addStrings({
    fr: { rep_s_none: 'Ne répète pas', rep_s_next: 'prochaine fois {d}', rep_done: 'Fait. Revient {d}.', rep_off: 'Ne plus répéter' },
    en: { rep_s_none: 'Does not repeat', rep_s_next: 'next {d}', rep_done: 'Done. Back {d}.', rep_off: 'Stop repeating' },
  });
  // They come back undone on the days they repeat
  // 3.111 (C3): priority is Important or not; old « Basse » tasks become normal (plan.js groups a synced-back « low » with the normal ones)
  const twoPri = () => (S.tasks || []).forEach(x => { if (x.pri === 'low') x.pri = 'med'; });
  on('started', twoPri);
  // first day from `from` (inclusive) the task repeats on, within two weeks
  ML.nextRepeat = (task, from) => { for (let i = 0; i < 14; i++) { const d = ML.addDays(from, i); if (repeatsOn(task, d)) return d; } return null; };
  function resetRepeating() {
    const td = today();
    S.tasks.forEach(task => {
      if (!task.repeat) return;
      const stale = !!task.due && task.due < td;
      if (task.done && task.doneAt) {
        const doneDay = dayKey(new Date(task.doneAt));
        if (doneDay < td) {
          const back = repeatsOn(task, td) || stale || (task.repeat === 'weekly' && doneDay <= ML.addDays(td, -7));
          if (back) { task.done = false; task.xpGiven = false; task.spent = 0; delete task.dueBefore; (task.subs || []).forEach(s => s.done = false); }
        }
      }
      // 3.120 migration: a repeating task stuck on an old date (« Late ») moves to its next day, nothing else changes
      if (task.due && task.due < td) {
        if (!task.done) { const nx = ML.nextRepeat(task, td); if (nx) task.due = nx; }
        else { const nx = ML.nextRepeat(task, ML.addDays(td, 1)); if (nx) task.due = nx; }
      }
    });
  }
  ML.fixRepeating = resetRepeating;

  /* ---------- Parking lot ---------- */
  $('park-form').addEventListener('submit', e => {
    e.preventDefault();
    const text = $('park-input').value.trim(); if (!text) return;
    S.parked.push({ id: uid(), text, at: Date.now() });
    $('park-input').value = ''; save(); renderParked();
    toast(t('parked_ok'));
    emit('parked');
  });
  function renderParked() {
    const n = S.parked.length;
    $('park-count').textContent = n ? n : '';
    // an inbox to sort (3.50): each thought or page caught from the browser becomes a task, a note, or goes (T / N / X)
    if (ML.planRenderViews) ML.planRenderViews();
    $('parked').innerHTML = n ? S.parked.map(p => `<li data-id="${p.id}" tabindex="-1">
        <div class="p-text">${esc(p.text)}${p.url ? `<a class="p-url" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title || p.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60))}</a>` : ''}<span class="p-time">${new Date(p.at).toLocaleString(ML.locale(), { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span></div>
        <div class="t-actions"><button type="button" data-act="task" title="T">${esc(t('make_task'))}</button><button type="button" data-act="note" title="N">${esc(t('make_note'))}</button><button type="button" class="icon-btn" data-act="del" aria-label="${esc(t('let_go'))}" title="X">✕</button></div>
      </li>`).join('')
      : `<li class="empty">${esc(t('park_empty'))}</li>`;
  }
  $('parked').addEventListener('click', e => {
    const btn = e.target.closest('button[data-act]'); if (!btn) return;
    const id = btn.closest('li').dataset.id, p = S.parked.find(x => x.id === id);
    sortParked(p, btn.dataset.act);
  });
  function sortParked(p, act) {
    if (!p) return;
    if (act === 'task') {
      S.tasks = S.tasks.filter(x => !x.sample);
      const task = { id: uid(), title: p.text.slice(0, 120), mins: 30, pri: 'med', done: false, created: Date.now() };
      if (p.url) task.links = [p.url];
      S.tasks.push(task);
      toast(t('park_to_task'));
    }
    if (act === 'note' && ML.notesAppend) {
      ML.notesAppend(`<p>${esc(p.text)}${p.url ? ` <a href="${esc(p.url)}">${esc(p.title || p.url)}</a>` : ''}</p>`);
      toast(t('park_to_note'));
    }
    const i = S.parked.findIndex(x => x.id === p.id);
    S.parked = S.parked.filter(x => x.id !== p.id);
    emit('parked:processed');
    save(); renderAll();
    const next = $('parked').querySelectorAll('li[data-id]')[Math.min(i, S.parked.length - 1)]; if (next && parkKb) next.focus();
  }
  // keyboard on the Inbox view: J / K (or arrows) to move, T task, N note, X let go
  let parkKb = false;
  document.addEventListener('keydown', e => {
    if (S.tab !== 'plan' || !(document.activeElement && document.activeElement.closest && document.activeElement.closest('#tab-park')) || e.ctrlKey || e.metaKey || e.altKey || ML.isTyping(e) || document.querySelector('.overlay:not([hidden])')) return;
    const items = [...$('parked').querySelectorAll('li[data-id]')]; if (!items.length) return;
    const k = e.key.toLowerCase(), at = items.indexOf(document.activeElement && document.activeElement.closest && document.activeElement.closest('#parked li[data-id]'));
    if (k === 'j' || k === 'k' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); e.stopImmediatePropagation(); parkKb = true;
      const d = k === 'j' || e.key === 'ArrowDown' ? 1 : -1;
      items[at < 0 ? (d > 0 ? 0 : items.length - 1) : Math.max(0, Math.min(items.length - 1, at + d))].focus(); return;
    }
    if (at < 0 || !'tnx'.includes(k) || e.key.length !== 1) return;
    e.preventDefault(); e.stopImmediatePropagation();
    sortParked(S.parked.find(x => x.id === items[at].dataset.id), k === 't' ? 'task' : k === 'n' ? 'note' : 'del');
  }, true);
  armedButton($('clear-parked'), 'clear_all', () => { S.parked = []; save(); renderAll(); });

  /* ---------- Modules (3.66): parts of the app that can be switched off in Settings ---------- */
  // ML.module(key, { label, hint, order, def }) registers one; def is a boolean or a function, used while the user never chose.
  // html gets the class mod-off-<key>, so CSS hides [data-mod="<key>"] elements; modules also check ML.modOn(key).
  const MODS = {};
  ML.defaults(() => ({ modules: {} }));
  /* Plain look (3.85, the « pro mode », option A): one switch. While it is on the game and the World read as off, motion
     reads as reduced and the theme is a bare palette (game.js applies it). Nothing else is written: S.modules and the
     worlds keep their values, so switching back restores everything as it was. */
  // 3.105 (F3): a background (black, slate, white) and an accent among six. The old « green » palette reads as black
  // with the green accent; a save without an accent keeps the one its palette had (slate was blue).
  // 3.119: Graphite and Paper (free), Forest, Plum, Ink and Dusk (Premium: tinted text, own hairlines, a soft light,
  // their own accent). Accent « own » = the palette's own colour (no data-sober-acc); picking a background resets to it.
  const SOBER_PALS = ['black', 'slate', 'white', 'graphite', 'paper', 'forest', 'plum', 'ink', 'dusk'];
  const SOBER_PREM = ['forest', 'plum', 'ink', 'dusk'], SOBER_LIGHT = ['white', 'paper', 'ink'];
  const SOBER_ACCS = ['own', 'green', 'blue', 'amber', 'coral', 'lilac', 'grey'];
  // [background, own accent] for the swatches
  ML.SOBER_SW = { black: ['#0e0f10', '#4fb286'], slate: ['#12161c', '#8fb4e0'], white: ['#fafaf7', '#1f7a55'], graphite: ['#1a1917', '#e0b062'], paper: ['#f2ece0', '#9a4a26'],
    forest: ['#0f1c17', '#cdb878'], plum: ['#1a1220', '#e59ab2'], ink: ['#f1ece1', '#b3372b'], dusk: ['#171b2e', '#f2a96b'] };
  ML.SOBER_PALS = SOBER_PALS; ML.SOBER_ACCS = SOBER_ACCS; ML.SOBER_PREM = SOBER_PREM;
  ML.defaults(() => ({ sober: { on: false, pal: 'black', acc: 'green' } }));
  const soberOn = () => !!(S.sober && S.sober.on);
  ML.sober = soberOn;
  const premOk = () => !!(ML.isPremium && ML.isPremium());
  ML.soberPalLocked = p => SOBER_PREM.includes(p) && !premOk();
  // A Premium palette kept after Premium ends shows as White (Ink) or Black; the choice stays saved for when it comes back
  ML.soberPal = () => { const p = S.sober && SOBER_PALS.includes(S.sober.pal) ? S.sober.pal : 'black'; return ML.soberPalLocked(p) ? (p === 'ink' ? 'white' : 'black') : p; };
  ML.soberLight = () => SOBER_LIGHT.includes(ML.soberPal());
  ML.soberAcc = () => (S.sober && SOBER_ACCS.includes(S.sober.acc) ? S.sober.acc : S.sober && S.sober.pal === 'slate' ? 'blue' : 'green');
  // E2: while Plain is on the energies are a plain « Forme » (good / medium / low), still used to pick the next task
  ML.stringLayer('sober', {
    fr: { mood_fired: 'Bonne', mood_steady: 'Moyenne', mood_scattered: 'Basse', ep_label: 'Forme', ep_title: 'Ta forme aujourd’hui', mood_set: 'Forme : {mood}.',
      td_next_e: 'Prochaine', sorted_for: 'Trié pour une forme {mood} : {sort}.', mood_line_fired: 'La plus grosse tâche d’abord, longs blocs.',
      mood_line_steady: 'On avance dans la liste par priorité.', mood_line_scattered: 'Une tâche à la fois, sessions courtes.',
      yh_prog: 'Série de {n} jours', yh_prog0: 'Heures, séries et records' },
    en: { mood_fired: 'High', mood_steady: 'Medium', mood_scattered: 'Low', ep_label: 'Energy', ep_title: 'Your energy today', mood_set: 'Energy: {mood}.',
      td_next_e: 'Next', sorted_for: 'Sorted for {mood} energy: {sort}.', mood_line_fired: 'Biggest task first, long blocks.',
      mood_line_steady: 'Work down the list by priority.', mood_line_scattered: 'One task at a time, short sessions.',
      yh_prog: '{n}-day streak', yh_prog0: 'Hours, streaks and records' },
  });
  // The header logo (3.106): the hooded figure or « ML » in letters, in any look
  ML.defaults(() => ({ logo: 'figure' }));
  const logoStyle = () => (S.logo === 'letters' ? 'letters' : 'figure');
  const applyLogo = () => document.documentElement.classList.toggle('logo-letters', logoStyle() === 'letters');
  on('loaded', applyLogo); on('remote', applyLogo); on('started', applyLogo);
  const syncLayer = () => ML.useLayer(soberOn() ? 'sober' : null);
  syncLayer(); on('loaded', syncLayer); on('remote', syncLayer); on('started', syncLayer);
  {
    const base = ML.reducedMotion;
    ML.reducedMotion = () => base() || soberOn();
    const syncSober = () => { if (soberOn()) document.documentElement.classList.add('reduce-motion'); };
    on('motion', syncSober); on('sober', syncSober); on('started', syncSober); on('loaded', syncSober); on('remote', syncSober);
  }
  ML.setSober = (onNow, pal, acc) => {
    const was = soberOn();
    if (pal && ML.soberPalLocked(pal)) { ML.toast(t('pal_prem', { p: t('pal_' + pal) }), { key: 'soberpal' }); return; }
    const newPal = SOBER_PALS.includes(pal) && pal !== (S.sober && S.sober.pal);
    S.sober = { on: !!onNow, pal: SOBER_PALS.includes(pal) ? pal : (S.sober && S.sober.pal) || 'black', acc: SOBER_ACCS.includes(acc) ? acc : newPal ? 'own' : ML.soberAcc() }; save();
    syncLayer();
    if (was && !onNow) ML.setReducedMotion(ML.motionPref()); // puts html.reduce-motion back to what the device asks
    applyMods(); emit('sober'); emit('motion', ML.reducedMotion()); emit('modules', 'world');
    if (onNow && (S.tab === 'world' || S.tab === 'grim')) setTab('today');
    renderAll();
  };
  function modOn(k) {
    if (k === 'game' && soberOn()) return false;
    const v = S.modules && S.modules[k]; if (v === true || v === false) return v;
    const m = MODS[k]; if (!m) return true;
    return typeof m.def === 'function' ? !!m.def() : m.def !== false;
  }
  // The World (3.82) can be switched off as a whole: the place leaves the navigation and the energy bar keeps only the
  // energies. No setting yet: it is the base of the pro mode to come (S.modules.world === false).
  ML.hasWorld = () => !(S.modules && S.modules.world === false) && !soberOn();
  function applyMods() {
    for (const k of Object.keys(MODS)) document.documentElement.classList.toggle('mod-off-' + k, !modOn(k));
    document.documentElement.classList.toggle('no-world', !ML.hasWorld());
  }
  ML.module = (k, o) => { MODS[k] = o; applyMods(); };
  ML.modules = () => Object.entries(MODS).sort((a, b) => (a[1].order || 50) - (b[1].order || 50));
  ML.modOn = modOn;
  ML.setMod = (k, v) => {
    S.modules = Object.assign({}, S.modules, { [k]: !!v }); save(); applyMods(); emit('modules', k);
    if (!v && ML.SPACE[S.tab] && ((k === 'game' && S.tab === 'grim') || (k === 'wellbeing' && S.tab === 'health'))) setTab(SPACE_FIRST.you);
    if (!v && k === 'world' && S.tab === 'world') setTab('today');
    renderAll();
  };
  on('loaded', applyMods); on('started', applyMods); on('remote', applyMods); on('render', applyMods);
  ML.addStrings({
    fr: { set_mods: 'Modules', set_mods_hint: 'Éteins ce dont tu ne te sers pas. Tes données restent gardées.', mod_game: 'Le jeu', mod_game_d: 'Tour, expéditions, saison, boss de la semaine et échelle des Cercles.' },
    en: { set_mods: 'Modules', set_mods_hint: 'Turn off what you don’t use. Your data is kept.', mod_game: 'The game', mod_game_d: 'Tower, expeditions, season, weekly boss and the Circle ladder.' },
  });
  // The game parts: off for accounts that start with 3.66, on for anyone who already had sessions before it
  const GAME_CUTOFF = new Date(2026, 10, 6).getTime();
  ML.module('game', { label: 'mod_game', hint: 'mod_game_d', order: 10, def: () => (S.sessions || []).some(x => x.at < GAME_CUTOFF) });

  /* ---------- Tabs ---------- */
  // shome and yhome are the phone's home pages (today.js): they have no tab button. Today and World are places of their own (3.82)
  const TABS = { today: ['t-today', 'tab-today'], world: ['t-world', 'tab-world'], shome: [null, 'tab-shome'], yhome: [null, 'tab-yhome'], plan: ['t-plan', 'tab-plan'], day: ['t-day', 'tab-day'], cal: ['t-cal', 'tab-cal'], notes: ['t-notes', 'tab-notes'], focus: ['t-focus', 'tab-focus'], tree: ['t-tree', 'tab-tree'], health: ['t-health', 'tab-health'], grim: ['t-grim', 'tab-grim'], study: ['t-study', 'tab-study'], lib: ['t-lib', 'tab-lib'], learn: ['t-learn', 'tab-learn'], subjects: ['t-subjects', 'tab-subjects'], lectures: ['t-lectures', 'tab-lectures'], room: ['t-room', 'tab-room'], guide: ['t-guide', 'tab-guide'] };
  // Spaces: Plan, Study and You. A computer lists a space's sections in a column, a phone opens its home page (3.60)
  const SPACE = { plan: 'plan', day: 'plan', cal: 'plan', notes: 'study', lib: 'study', study: 'study', subjects: 'study', lectures: 'study', learn: 'study', shome: 'study', focus: 'you', tree: 'you', health: 'you', grim: 'you', room: 'study', guide: 'you', yhome: 'you', today: 'today', world: 'world' };
  // You (3.66): the Tree first, then Progress (Focus + Grimoire stats), The game (module), Wellbeing (Health + Screen time). The Room moved to Study
  const SPACE_FIRST = { plan: 'day', study: 'notes', you: 'tree' }, HOME_OF = { shome: 'study', yhome: 'you' };
  const wideNow = () => !document.documentElement.classList.contains('mnav-on') && matchMedia('(min-width: 900px)').matches;
  ML.SPACE = SPACE;
  ML.addStrings({ fr: { nx_then: 'Ensuite', nx_tick: 'Cocher l’étape : {s}' }, en: { nx_then: 'Next', nx_tick: 'Tick the step: {s}' } });
  ML.addStrings({ fr: { te_date: 'Date', te_time: 'Heure', te_subject: 'Matière', te_more: 'Note, liens' }, en: { te_date: 'Date', te_time: 'Time', te_subject: 'Subject', te_more: 'Note, links' } });
  ML.addStrings({ fr: { sp_study: 'Étude', sp_you: 'Toi', sp_world: 'Monde', tab_cards: 'Cartes' }, en: { sp_study: 'Study', sp_you: 'You', sp_world: 'World', tab_cards: 'Cards' } });
  // The Calendar is two tabs behind one entry: "day" (its Day view, the old Journée) and "cal" (Week and Month)
  const calTab = () => (S.tab === 'day' || S.tab === 'cal' ? S.tab : (S.spaceTab && S.spaceTab.calx) === 'cal' ? 'cal' : 'day');
  ML.calTab = calTab;
  function setTab(name) {
    if (name === 'park') { S.plan.pview = 'inbox'; name = 'plan'; if (ML.renderTasks) ML.renderTasks(); } // Parked became the Plan's Inbox (3.56), a group of the List (3.82)
    if (name === 'screen') name = 'health'; // Screen time is part of Wellbeing (3.66)
    if ((name === 'grim' && !modOn('game')) || (name === 'health' && !modOn('wellbeing'))) name = 'focus';
    if (name === 'world' && !ML.hasWorld()) name = 'today';
    if (!TABS[name]) name = 'plan';
    if (HOME_OF[name] && wideNow()) name = spaceTab(HOME_OF[name]); // the home pages are for phones
    S.tab = name;
    const sp = SPACE[name] || '';
    if (sp && !HOME_OF[name]) { S.spaceTab = Object.assign({}, S.spaceTab, { [sp]: name }, name === 'day' || name === 'cal' ? { calx: name } : null); }
    save();
    for (const [k, [b, p]] of Object.entries(TABS)) { if (b) $(b).setAttribute('aria-selected', k === name); $(p).hidden = k !== name; }
    $('t-plan').setAttribute('aria-selected', sp === 'plan');
    $('t-list').setAttribute('aria-selected', name === 'plan'); $('t-calx').setAttribute('aria-selected', name === 'day' || name === 'cal');
    ['study', 'you'].forEach(k => $('sp-' + k).setAttribute('aria-selected', k === sp));
    $('subtabs').hidden = !SPACE_FIRST[sp]; $('subtabs').dataset.space = sp;
    if (name === 'grim') renderGrimoire();
    emit('tab', name);
  }
  function spaceTab(sp) { const k = S.spaceTab && S.spaceTab[sp]; return k && SPACE[k] === sp && TABS[k] ? k : SPACE_FIRST[sp]; }
  ML.spaceTab = spaceTab;
  for (const k of Object.keys(TABS)) if (TABS[k][0]) $(TABS[k][0]).onclick = () => setTab(k);
  $('t-plan').onclick = () => setTab(calTab()); // 3.121: Plan opens the day (the thread); All tasks is one entry under it
  $('t-list').onclick = () => setTab('plan');
  $('t-calx').onclick = () => setTab(calTab());
  ['study', 'you'].forEach(k => { $('sp-' + k).onclick = () => setTab(spaceTab(k)); });
  $('t-shop').onclick = () => ML.openShop && ML.openShop();
  $('seq-badge').onclick = () => { setTab(modOn('game') ? 'grim' : 'focus'); $('sp-you').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  ML.setTab = setTab;

  /* ---------- Timer ---------- */
  const running = () => S.endAt !== null;
  const remainingNow = () => running() ? (S.endAt - Date.now()) / 1000 : S.remaining;
  ML.running = running; ML.remainingNow = remainingNow;
  let tick = null, wakeLock = null, litCount = -1, autoCompacted = false;

  (function buildSigil() {
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs, parent) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); parent.appendChild(el); return el; };
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2, r1 = i % 5 ? 86 : 83, r2 = 95;
      const p = { x1: 120 + r1 * Math.cos(a), y1: 120 + r1 * Math.sin(a), x2: 120 + r2 * Math.cos(a), y2: 120 + r2 * Math.sin(a) };
      mk('line', p, $('segs-dim'));
      mk('line', Object.assign({ 'data-i': i, visibility: 'hidden', style: '--i:' + i }, p), $('segs-lit')); // --i: the end-of-session light wave
    }
    const runes = $('runes');
    mk('circle', { cx: 120, cy: 120, r: 108, class: 'orbit' }, runes);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, x = 120 + 108 * Math.cos(a), y = 120 + 108 * Math.sin(a), k = i % 4;
      const g = mk('g', { class: 'glyph', transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(i * 30 + 90)})` }, runes);
      if (k === 0) mk('path', { d: 'M0 -4 L3.5 0 L0 4 L-3.5 0 Z' }, g);
      if (k === 1) mk('path', { d: 'M0 -3.5 L3.5 3 L-3.5 3 Z' }, g);
      if (k === 2) { mk('circle', { r: 3 }, g); mk('path', { d: 'M0 -3 V3' }, g); }
      if (k === 3) mk('path', { d: 'M-3 -3 L3 3 M3 -3 L-3 3' }, g);
    }
    const hex = [];
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; hex.push((120 + 68 * Math.cos(a)).toFixed(2) + ',' + (120 + 68 * Math.sin(a)).toFixed(2)); }
    $('hex').setAttribute('points', hex.join(' '));
  })();
  const ARC_C = 2 * Math.PI * 76;
  $('arc').style.strokeDasharray = ARC_C;

  const presetLabel = m => fmtMins(m);
  let durOpen = false;
  function renderPresets() {
    const P = MOOD_PRESETS[S.mood] || MOOD_PRESETS.steady;
    const list = S.mode === 'focus' ? P.focus.slice() : P.brk.slice();
    const cur = S.mode === 'focus' ? S.focusMins : S.breakMins;
    const sug = S.mode === 'focus' ? MOODS[S.mood].focus : MOODS[S.mood].brk;
    if (!list.includes(cur)) { list.push(cur); list.sort((a, b) => a - b); } // a custom time shows as its own chip
    // 3.113 (M1): three durations (the suggested one, its neighbours and the current one) + « Other », which opens them all and the custom time
    let shown = list;
    if (!durOpen && list.length > 3) {
      const keep = new Set([sug, cur].filter(m => list.includes(m)));
      const i = Math.max(0, list.indexOf(list.includes(sug) ? sug : cur));
      for (let d = 1; keep.size < 3 && d < list.length; d++) { if (list[i + d] != null && keep.size < 3) keep.add(list[i + d]); if (list[i - d] != null && keep.size < 3) keep.add(list[i - d]); }
      shown = list.filter(m => keep.has(m));
    }
    $('presets').closest('.full-only').classList.toggle('dur-open', durOpen);
    $('presets').innerHTML = (durOpen ? `<span class="preset-rhythm">${esc(t('rhythm_' + S.mood))}</span>` : '') + shown.map(m => `<button type="button" data-m="${m}" aria-pressed="${m === cur}" class="${m === sug ? 'suggested' : ''}"
      title="${m === sug ? esc(t('suggested')) : ''}">${presetLabel(m)}</button>`).join('')
      + (list.length > 3 ? `<button type="button" class="dur-other" data-other="1" aria-expanded="${durOpen}">${esc(t('dur_other'))}</button>` : '');
  }
  $('presets').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.other) { durOpen = !durOpen; renderPresets(); if (durOpen) { const c = $('custom-mins'); if (c) c.focus({ preventScroll: true }); } return; }
    if (running()) { toast(t('pause_first')); return; }
    setDuration(+b.dataset.m);
  });
  $('custom-set').onclick = () => {
    const m = Math.round((+$('custom-hrs').value || 0) * 60 + (+$('custom-mins').value || 0)); // hours and/or minutes
    if (!(m >= 1 && m <= 600)) { toast(t('custom_range')); return; }
    if (running()) { toast(t('pause_first')); return; }
    setDuration(m); $('custom-hrs').value = $('custom-mins').value = '';
  };
  ['custom-hrs', 'custom-mins'].forEach(id => $(id).addEventListener('keydown', e => { if (e.key === 'Enter') $('custom-set').click(); }));

  function setDuration(m) {
    if (S.mode === 'focus') S.focusMins = m; else S.breakMins = m;
    S.moodTimers = S.moodTimers || {};
    S.moodTimers[S.mood] = { focus: S.focusMins, brk: S.breakMins };
    S.total = S.remaining = m * 60; S.endAt = null;
    save(); renderPresets(); renderTimer();
  }
  function setMode(mode, mins) {
    if (running()) stop();
    S.mode = mode;
    if (mode === 'break') S.breakTip = TIPS[Math.floor(Math.random() * TIPS.length)];
    S.total = S.remaining = (mins || (mode === 'focus' ? S.focusMins : S.breakMins)) * 60;
    save(); renderPresets(); renderTimer();
    emit('timer');
  }
  $('m-focus').onclick = () => { if (S.mode !== 'focus') { if (running()) return toast(t('pause_first')); setMode('focus'); } };
  $('m-break').onclick = () => { if (S.mode !== 'break') { if (running()) return toast(t('pause_first')); setMode('break'); } };

  function activeTitle() { const x = S.tasks.find(y => y.id === S.activeId); return x ? titleOf(x) : S.freeTitle; }
  ML.activeTitle = activeTitle;

  // Start a focus session on a task or a free title (used by tasks, the planner and the calendar)
  function lockIn({ taskId = null, title = null, mins }) {
    if (running()) { toast(t('pause_first')); return false; }
    S.activeId = taskId; S.freeTitle = taskId ? null : title;
    if (S.mode !== 'focus') S.mode = 'focus';
    S.focusMins = mins || S.focusMins;
    S.total = S.remaining = S.focusMins * 60;
    S.pendingRating = null;
    start(); renderAll();
    return true;
  }
  ML.lockIn = lockIn;
  // One duration (3.85, Q3): what was chosen at the welcome is what the dial shows, even without starting
  ML.setFocusMins = m => { if (!running() && S.mode === 'focus' && m > 0) setDuration(m); };

  // Fits a time to the room it has: long times (1:30:00) and small screens shrink it instead of letting it run over the dial or off the screen
  const fitMemo = new WeakMap();
  function fitTime(el, room, tag) {
    if (!el || !(room > 0)) return;
    const key = el.textContent.length + '|' + Math.round(room) + '|' + (tag || '');
    if (fitMemo.get(el) === key) return;
    el.style.fontSize = '';
    const r = document.createRange(); r.selectNodeContents(el);
    const w = r.getBoundingClientRect().width; if (!w) return; // hidden screen: done when it shows
    fitMemo.set(el, key);
    if (w > room) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * room / w).toFixed(1) + 'px';
  }
  ML.fitTime = fitTime;
  // The share of the dial the time may take is per world (--clock-room in app.css): it stays inside the graduations
  function fitClock() {
    const c = $('clock'), wrap = c.closest('.ring-wrap'), w = wrap.clientWidth; if (!w) return;
    const html = document.documentElement;
    fitTime(c, w * (parseFloat(getComputedStyle(wrap).getPropertyValue('--clock-room')) || .62), html.dataset.theme + (html.dataset.light || ''));
  }
  if (window.ResizeObserver) new ResizeObserver(fitClock).observe(document.querySelector('#sigil-card .ring-wrap')); // also fires when the Timer screen comes back on phones
  new MutationObserver(fitClock).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-light'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitMemo.delete($('clock')); fitClock(); });

  function isCompact() { return $('sigil-card').classList.contains('compact'); }
  function renderTimer() {
    const rem = remainingNow(), frac = Math.max(0, rem) / S.total;
    const card = $('sigil-card');
    card.classList.toggle('break-mode', S.mode === 'break');
    card.classList.toggle('running', running());
    card.classList.toggle('compact', !!S.compact);
    $('compact-btn').setAttribute('aria-pressed', !!S.compact);
    $('m-focus').setAttribute('aria-pressed', S.mode === 'focus');
    $('m-break').setAttribute('aria-pressed', S.mode === 'break');
    const clock = fmtClock(rem);
    $('clock').textContent = clock; $('c-clock').textContent = clock;
    fitClock();
    $('arc').style.strokeDashoffset = ARC_C * (1 - frac);
    $('tip').setAttribute('transform', `rotate(${(frac * 360).toFixed(2)} 120 120)`); // chronograph pointer at "now" (shown by themes that want it)
    $('c-prog').style.width = ((1 - frac) * 100).toFixed(2) + '%';
    const lit = Math.ceil(frac * 60);
    if (lit !== litCount && !isCompact()) {
      litCount = lit;
      $('segs-lit').querySelectorAll('line').forEach(l => l.setAttribute('visibility', +l.dataset.i < lit ? 'visible' : 'hidden'));
    }
    const title = activeTitle();
    const state = running() ? (S.mode === 'focus' ? t('locked_in') : t('on_break')) : (rem < S.total ? t('paused') : S.mode === 'focus' ? t('ready') : t('break_ready'));
    $('state').textContent = state; $('c-state').textContent = state;
    // 3.135: a focus started without a task said « Choisis une tâche ou lance-toi » while it ran
    const sub = S.mode === 'break' ? t(S.breakTip || 'tip_water') : title ? t('working_on', { title: '' }) : (running() || rem < S.total) ? t('free_focus') : t('pick_task');
    $('focus-on').innerHTML = S.mode === 'break' || !title ? esc(sub) : esc(sub) + '<b>' + esc(title) + '</b>';
    $('c-task').textContent = S.mode === 'break' ? t(S.breakTip || 'tip_water') : (title || t('free_focus'));
    const btn = running() ? t('pause') : (rem < S.total ? t('resume') : (S.mode === 'focus' ? t('lock_in_big') : t('start_break')));
    $('start').textContent = btn; $('c-start').textContent = btn;
    document.title = running() ? fmtClock(rem) + ' · ' + (S.mode === 'focus' ? 'LockIN' : t('break')) : 'MerlinsLockIN';
    // Global timer state for CSS and the animated backgrounds: idle | running (focus) | break | paused
    const tState = running() ? (S.mode === 'focus' ? 'running' : 'break') : rem < S.total ? 'paused' : 'idle';
    if (document.documentElement.dataset.timer !== tState) document.documentElement.dataset.timer = tState;
    renderFloat(rem);
    emit('tick', rem);
  }
  ML.renderTimer = renderTimer;

  // Screen Wake Lock (3.120): the screen stays on while a focus session runs; released on pause, break and end,
  // asked again when the tab becomes visible (the browser drops the lock when it is hidden)
  let wakeAsking = false;
  function wakeSync() {
    const want = !!(S.endAt && S.mode === 'focus' && document.visibilityState !== 'hidden');
    try {
      if (!want) { if (wakeLock) { const l = wakeLock; wakeLock = null; l.release().catch(() => {}); } return; }
      if (wakeLock || wakeAsking || !navigator.wakeLock) return;
      wakeAsking = true;
      navigator.wakeLock.request('screen').then(l => {
        wakeAsking = false;
        if (!(S.endAt && S.mode === 'focus')) { l.release().catch(() => {}); return; }
        wakeLock = l; l.addEventListener('release', () => { if (wakeLock === l) wakeLock = null; });
      }).catch(() => { wakeAsking = false; });
    } catch (e) { wakeAsking = false; }
  }
  ML.wakeSync = wakeSync;
  document.addEventListener('visibilitychange', wakeSync);

  function start() {
    if (S.remaining <= 0) S.remaining = S.total;
    const fresh = S.remaining >= S.total;
    if (fresh) { S.pauses = 0; S.curDistr = 0; } // a fresh session
    S.endAt = Date.now() + S.remaining * 1000;
    // With the bottom bar (nav.js) the Timer screen is the full dial, and other screens get a running strip instead
    if (S.autoCompact && innerWidth < 900 && !document.documentElement.classList.contains('mnav-on') && S.mode === 'focus' && !S.compact) { S.compact = true; autoCompacted = true; }
    save(); loop(); bgSchedule();
    if (S.mode === 'focus' && S.block.on && (!ML.blockInSession || ML.blockInSession())) bgSend({ type: 'block', on: true, domains: S.block.domains });
    wakeSync();
    emit('timer');
    if (fresh && S.mode === 'focus') emit('focus:start', { taskId: S.activeId, endAt: S.endAt, mins: Math.round(S.total / 60) }); // extras.js: task links, away message
  }
  function stop(keepAlarm = false) {
    if (running()) S.remaining = Math.max(0, remainingNow());
    S.endAt = null; clearInterval(tick); tick = null;
    wakeSync();
    if (!keepAlarm) bgSend({ type: 'clear' });
    bgSend({ type: 'block', on: false });
    if (autoCompacted) { S.compact = false; autoCompacted = false; }
    save(); emit('timer');
  }
  function loop() {
    clearInterval(tick);
    tick = setInterval(() => { if (remainingNow() <= 0) complete(); else renderTimer(); }, 250);
    renderTimer();
  }
  function toggleTimer() { emit('gesture'); if (running()) { if (S.mode === 'focus') S.pauses = (S.pauses || 0) + 1; stop(); } else start(); renderTimer(); }
  ML.toggleTimer = toggleTimer;
  $('start').onclick = toggleTimer; $('c-start').onclick = toggleTimer;
  // Cancel throws the session away: a second tap within 3 s confirms it (it sits next to Pause)
  let resetArmed = 0;
  $('reset').onclick = () => {
    const b = $('reset'), spent = (S.total - Math.max(0, remainingNow())) / 60;
    if (!running() && spent <= 0) return;
    if (!resetArmed) { b.textContent = t('reset_sure'); b.classList.add('armed'); resetArmed = setTimeout(() => { resetArmed = 0; b.textContent = t('reset'); b.classList.remove('armed'); }, 6000); return; }
    clearTimeout(resetArmed); resetArmed = 0; b.textContent = t('reset'); b.classList.remove('armed');
    closeTmMenu();
    if (S.mode === 'focus' && spent >= 5) emit('abandon', { mins: spent });
    stop(); S.remaining = S.total; save(); renderTimer();
    emit('timer'); // the session is over only now: session mode (today.js) must let the energies and durations come back
  };
  const finish = () => { if (S.remaining < S.total || running()) complete(true); else toast(t('start_first')); };
  $('skip').onclick = () => { closeTmMenu(); finish(); }; $('c-skip').onclick = finish;
  // The ⋯ menu next to the main button (3.113, M1). It stays open while Cancel waits for its second tap.
  function closeTmMenu() { const m = $('tm-menu'); if (!m || m.hidden) return; m.hidden = true; $('tm-more-btn').setAttribute('aria-expanded', 'false'); }
  $('tm-more-btn').onclick = e => {
    e.stopPropagation();
    const m = $('tm-menu'), on = m.hidden;
    m.hidden = !on; $('tm-more-btn').setAttribute('aria-expanded', String(on));
    if (on) { const f = m.querySelector('button:not([hidden])'); if (f) f.focus(); }
  };
  document.addEventListener('click', e => { if (!e.target.closest('.tm-more')) closeTmMenu(); });
  $('tm-menu').addEventListener('keydown', e => { if (e.key === 'Escape') { closeTmMenu(); $('tm-more-btn').focus(); } });
  $('tm-float').onclick = () => { closeTmMenu(); openFloat(); };
  $('compact-btn').onclick = () => { S.compact = !S.compact; autoCompacted = false; litCount = -1; save(); renderTimer(); };

  function complete(early = false) {
    const timedOut = running() && remainingNow() <= 0;
    const endedAt = timedOut ? S.endAt : Date.now(); // real end time, even if the panel was closed
    const elapsed = Math.round((S.total - Math.max(0, remainingNow())) / 60);
    // Ending a focus session before half its time counts as abandoning it (the tower loses a floor)
    if (early && S.mode === 'focus' && elapsed >= 1 && elapsed < S.total / 60 / 2) emit('abandon', { mins: elapsed });
    if (timedOut && document.visibilityState === 'visible') bgSend({ type: 'handled', when: S.endAt });
    stop(!early);
    // Under a minute nothing is counted: say so and stay on the focus timer instead of jumping to a break
    if (S.mode === 'focus' && elapsed < 1) { S.remaining = S.total; S.pauses = 0; toast(t('session_short'), { key: 'short' }); save(); renderAll(); return; }
    if (S.mode === 'focus') {
      let longBreak = false;
      if (elapsed > 0) {
        const task = S.tasks.find(x => x.id === S.activeId);
        const session = { at: endedAt, start: endedAt - elapsed * 60000, mins: elapsed, title: activeTitle() || t('free_focus'), taskId: S.activeId, project: (task && task.project) || undefined, mood: S.mood, world: (ML.sessionWorld && ML.sessionWorld(S.mood)) || undefined, light: (ML.sessionLight && ML.sessionLight(S.mood)) || undefined, rating: null, full: !early, pauses: S.pauses || 0, distractions: S.curDistr || 0 };
        S.sessions.push(session);
        if (task) task.spent = (task.spent || 0) + elapsed;
        let xp = early ? elapsed : Math.round(elapsed * 1.25);
        const bonus = ML.sessionBonus ? ML.sessionBonus(session, xp) : null; // mood buff from game.js
        if (bonus && bonus.xp > 0) xp += bonus.xp;
        addXp(xp); session.xp = xp; // kept on the session (end-of-session screen, history)
        S.pendingRating = session.at;
        if (S.cycleDay !== today()) { S.cycle = 0; S.cycleDay = today(); }
        if (elapsed >= 10) S.cycle++;
        longBreak = S.longEvery > 0 && S.cycle > 0 && S.cycle % S.longEvery === 0 && elapsed >= 10;
        toast(t(early ? 'session_xp' : 'session_xp_full', { m: fmtMins(elapsed), xp }) + (bonus && bonus.xp > 0 ? ' · ✦ ' + bonus.label : ''));
        emit('session', session);
      } else toast(t('session_ended'));
      if (S.chime && !early && !(elapsed > 0 && ML.worldEndSound && ML.worldEndSound())) emit('chime'); // the world's own end sound replaces it
      setMode('break', longBreak ? S.longBreak : null);
      if (longBreak) toast(t('long_break', { m: S.longBreak }));
      if (S.parked.length) toast(tn('parked_waiting', S.parked.length));
      if (S.autoBreak && !early) start();
    } else {
      if (S.chime && !early) emit('chime');
      toast(t('break_over'));
      setMode('focus');
    }
    save(); renderAll();
  }

  /* ---------- Focus rating ---------- */
  function renderRating() {
    $('rate').hidden = !S.pendingRating;
    $('rate-btns').innerHTML = [1, 2, 3, 4, 5].map(i => `<button type="button" data-r="${i}"><b>${i}</b>${esc(t('rate_' + i))}</button>`).join('');
  }
  $('rate-btns').addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    const s = S.sessions.find(x => x.at === S.pendingRating);
    if (s) s.rating = +b.dataset.r;
    S.pendingRating = null; save(); renderRating(); renderLog();
    if (S.tab === 'grim') renderGrimoire();
    emit('rated', s);
    toast(t('rated'));
  });
  $('rate-skip').onclick = () => { S.pendingRating = null; save(); renderRating(); };

  /* ---------- Floating timer ---------- */
  // 3.113: quiet by default (mini-view.js); its settings live in S.mini, set here or from its own ⋯ menu
  ML.defaults(() => ({ mini: Object.assign({}, MiniView.DEF) }));
  const miniOpts = () => MiniView.opts(S.mini);
  let pipWin = null, miniAccent = '';
  // The world's accent, kept for the extension popup too (it has no access to the app's styles)
  function readAccent() {
    const a = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    if (a && a !== miniAccent) { miniAccent = a; try { localStorage.setItem('mli-mini-accent', a); } catch (e) {} }
  }
  new MutationObserver(() => { readAccent(); if (pipWin) renderTimer(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-light', 'data-mood', 'data-sober', 'data-sober-acc'] });
  const resizePip = (w, h) => { try { if (pipWin) pipWin.resizeBy(Math.round(w - pipWin.innerWidth), Math.round(h - pipWin.innerHeight)); } catch (e) {} };
  function setMiniOpt(patch) {
    S.mini = Object.assign(miniOpts(), patch); save();
    if (pipWin) { renderTimer(); if ((patch.style || patch.size) && !(pipWin.document.__mini && pipWin.document.__mini.menu)) resizePip(...MiniView.winSize(S.mini)); }
  }
  async function openFloat() {
    if (pipWin) { pipWin.focus(); return; }
    readAccent();
    const [w, h] = MiniView.winSize(S.mini);
    if ('documentPictureInPicture' in window) {
      try {
        pipWin = await window.documentPictureInPicture.requestWindow({ width: w, height: h });
        // the app's fonts, so the time keeps the same face
        document.querySelectorAll('link[rel="stylesheet"]').forEach(l => { const c = pipWin.document.createElement('link'); c.rel = 'stylesheet'; c.href = l.href; if (/fonts/.test(l.href)) pipWin.document.head.appendChild(c); });
        MiniView.mount(pipWin.document, { toggle: toggleTimer, finish: () => { finish(); return true; }, setOpt: setMiniOpt, resize: resizePip, eye: () => ML.eyeTap && ML.eyeTap() });
        pipWin.addEventListener('pagehide', () => { pipWin = null; });
        renderTimer();
        return;
      } catch (e) { pipWin = null; }
    }
    if (IS_EXT && chrome.windows) { chrome.windows.create({ url: chrome.runtime.getURL('mini.html'), type: 'popup', width: w + 16, height: h + 40 }); return; }
    toast(t('float_unavailable'));
  }
  function renderFloat(rem) {
    if (!pipWin) return;
    MiniView.render(pipWin.document, { remaining: rem, total: S.total, running: running(), mode: S.mode, lang: S.lang,
      task: S.mode === 'break' ? t(S.breakTip || 'tip_water') : (activeTitle() || t('free_focus')),
      opts: S.mini, accent: miniAccent, forcePlain: soberOn(),
      eye: ML.eyeState ? ML.eyeState() : null, rm: ML.reducedMotion() });
  }
  // The extension popup asks the open app to finish (only the app records sessions)
  if (IS_EXT && chrome.runtime && chrome.runtime.onMessage) chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (!msg || msg.type !== 'mini-finish') return;
    // the side panel and a tab may both be open: only the first one records the session
    try { if (localStorage.getItem('mli-mini-finish') === String(msg.at)) { reply({ ok: true }); return; } localStorage.setItem('mli-mini-finish', String(msg.at)); } catch (e) {}
    finish(); reply({ ok: true });
  });
  $('float-btn').onclick = openFloat;
  ML.openFloat = openFloat;
  ML.setMiniOpt = setMiniOpt;
  ML.addStrings({
    fr: { mini_h: 'Minuteur flottant', mini_style: 'Style', mini_pill: 'Pastille', mini_bar: 'Barre fine', mini_dial: 'Petit cadran', mini_size: 'Taille', mini_s: 'Petit', mini_m: 'Moyen', mini_l: 'Grand', mini_show: 'Affiché en plus du temps', mini_ring: 'Anneau', mini_task: 'Tâche', mini_btns: 'Boutons', mini_when: 'Tâche et boutons', mini_hover: 'Au survol', mini_always: 'Toujours', mini_bright: 'Luminosité au repos', mini_colors: 'Couleurs', mini_world: 'Du monde', mini_plain: 'Sobres', mini_hint: 'La fenêtre reste opaque : la luminosité éteint son contenu au repos, il revient en entier au survol. Une nouvelle taille s’applique à la prochaine ouverture si la fenêtre refuse de changer.', mini_open: 'Ouvrir le minuteur flottant', tm_more: 'Plus d’actions', dur_other: 'Autre' },
    en: { mini_h: 'Floating timer', mini_style: 'Style', mini_pill: 'Pill', mini_bar: 'Thin bar', mini_dial: 'Small dial', mini_size: 'Size', mini_s: 'Small', mini_m: 'Medium', mini_l: 'Large', mini_show: 'Shown besides the time', mini_ring: 'Ring', mini_task: 'Task', mini_btns: 'Buttons', mini_when: 'Task and buttons', mini_hover: 'On hover', mini_always: 'Always', mini_bright: 'Brightness at rest', mini_colors: 'Colours', mini_world: 'World', mini_plain: 'Plain', mini_hint: 'The window stays opaque: brightness dims its content at rest, it comes back in full on hover. A new size applies next time if the window refuses to change.', mini_open: 'Open the floating timer', tm_more: 'More actions', dur_other: 'Other' },
  });
  queueMicrotask(() => ML.settingsSection({ // ML.settingsSection is defined further down this file
    order: 24, cat: 'timer',
    render: () => {
      const o = miniOpts();
      const seg = (k, vals, label) => `<div class="field"><span id="mini-${k}-l">${esc(t(label))}</span><div class="seg-toggle" role="group" aria-labelledby="mini-${k}-l">${vals.map(([v, l]) => `<button type="button" data-mini="${k}" data-v="${v}" aria-pressed="${String(o[k]) === String(v)}">${esc(t(l))}</button>`).join('')}</div></div>`;
      return `<h3>${esc(t('mini_h'))}</h3>
        ${seg('style', [['pill', 'mini_pill'], ['bar', 'mini_bar'], ['dial', 'mini_dial']], 'mini_style')}
        ${seg('size', [['s', 'mini_s'], ['m', 'mini_m'], ['l', 'mini_l']], 'mini_size')}
        <p class="label">${esc(t('mini_show'))}</p>
        ${chk('mini-ring', t('mini_ring'), o.ring)}${chk('mini-task', t('mini_task'), o.task)}${chk('mini-btns', t('mini_btns'), o.btns)}
        ${seg('hover', [['true', 'mini_hover'], ['false', 'mini_always']], 'mini_when')}
        <label class="d-slider"><span>${esc(t('mini_bright'))} · <b id="mini-bv">${o.bright} %</b></span><input type="range" id="mini-bright" min="25" max="100" step="5" value="${o.bright}"></label>
        ${soberOn() ? '' : seg('colors', [['world', 'mini_world'], ['plain', 'mini_plain']], 'mini_colors')}
        <p class="hint">${esc(t('mini_hint'))}</p>
        ${matchMedia('(pointer: coarse)').matches ? '' : `<button type="button" class="small" id="mini-open">${esc(t('mini_open'))}</button>`}`;
    },
    bind: root => {
      root.querySelectorAll('[data-mini]').forEach(b => { b.onclick = () => { const k = b.dataset.mini, v = b.dataset.v; setMiniOpt({ [k]: k === 'hover' ? v === 'true' : v }); renderSettings(); }; });
      ['ring', 'task', 'btns'].forEach(k => { root.querySelector('#mini-' + k).onchange = e => setMiniOpt({ [k]: e.target.checked }); });
      const r = root.querySelector('#mini-bright');
      r.oninput = () => { root.querySelector('#mini-bv').textContent = r.value + ' %'; setMiniOpt({ bright: +r.value }); };
      const ob = root.querySelector('#mini-open'); if (ob) ob.onclick = openFloat;
    },
  }));

  /* ---------- Notifications ---------- */
  function bgSchedule() { bgSend({ type: 'schedule', when: S.endAt, mode: S.mode, title: activeTitle() }); }
  // Web/PWA notification while the page is open but hidden (the extension uses its background alarms instead)
  ML.notify = (title, body) => {
    if (IS_EXT || !('Notification' in window) || Notification.permission !== 'granted' || document.visibilityState === 'visible') return;
    try { new Notification(title, { body, icon: 'icon192.png' }); } catch (e) {}
  };
  on('session', () => ML.notify(t('notif_session'), t('notif_session_body')));

  /* ---------- Session log ---------- */
  function renderLog() {
    const td = today();
    const todays = S.sessions.filter(s => dayKey(new Date(s.at)) === td).reverse();
    $('log').innerHTML = todays.length
      ? todays.map(l => `<li><span class="mono">${new Date(l.at).toLocaleTimeString(ML.locale(), { hour: '2-digit', minute: '2-digit' })}</span>
          <span class="l-title">${esc(l.title)}</span>
          <span class="stars" title="${esc(l.rating ? t('focus_n', { n: l.rating }) : t('not_rated'))}">${l.rating ? '◆'.repeat(l.rating) + '◇'.repeat(5 - l.rating) : ''}</span>
          <span class="mono">${fmtMins(l.mins)}</span></li>`).join('')
      : `<li class="none">${esc(t('no_sessions'))}</li>`;
  }

  /* ---------- Grimoire (stats) ---------- */
  function bucketOf(ts) { const h = new Date(ts).getHours(); return h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'afternoon' : h >= 17 && h < 22 ? 'evening' : 'night'; }
  function groupStats(keyFn, keys) {
    const out = {};
    keys.forEach(k => out[k] = { mins: 0, n: 0, rSum: 0, rN: 0 });
    S.sessions.forEach(s => { const k = keyFn(s); if (!out[k]) return; const o = out[k]; o.mins += s.mins; o.n++; if (s.rating) { o.rSum += s.rating; o.rN++; } });
    for (const k in out) out[k].avg = out[k].rN ? out[k].rSum / out[k].rN : null;
    return out;
  }
  function bestKey(stats) {
    let best = null;
    for (const [k, o] of Object.entries(stats)) if (o.rN >= 2 && (!best || o.avg > stats[best].avg)) best = k;
    return best;
  }
  function rowsHtml(stats, labelFn) {
    const best = bestKey(stats);
    const maxMins = Math.max(1, ...Object.values(stats).map(o => o.mins));
    return Object.entries(stats).map(([k, o]) => {
      const w = o.avg ? (o.avg / 5) * 100 : (o.mins / maxMins) * 100 * 0.25;
      return `<div class="r"><span>${esc(labelFn(k))}</span><span class="r-bar"><b class="${k === best ? 'best' : ''}" style="width:${w.toFixed(0)}%"></b></span>
        <span class="r-val">${o.avg ? o.avg.toLocaleString(ML.locale(), { maximumFractionDigits: 1 }) + '/5, ' : ''}${fmtMins(o.mins)}</span></div>`;
    }).join('');
  }
  function heatmapHtml() {
    const weeks = 26, cell = 11, gap = 2;
    const byDay = {};
    S.sessions.forEach(s => { const k = dayKey(new Date(s.at)); byDay[k] = (byDay[k] || 0) + s.mins; });
    const end = new Date(); const endDow = (end.getDay() + 6) % 7; // Monday = 0
    const startD = new Date(end); startD.setDate(end.getDate() - endDow - (weeks - 1) * 7);
    let svg = `<svg class="heat" viewBox="0 0 ${weeks * (cell + gap)} ${7 * (cell + gap)}" role="img" aria-label="${esc(t('heat_label'))}">`;
    for (let w = 0; w < weeks; w++) for (let d = 0; d < 7; d++) {
      const dt = new Date(startD); dt.setDate(startD.getDate() + w * 7 + d);
      if (dt > end) continue;
      const k = dayKey(dt), m = byDay[k] || 0;
      const lvl = m === 0 ? 0 : m < 30 ? 1 : m < 90 ? 2 : m < 180 ? 3 : 4;
      svg += `<rect x="${w * (cell + gap)}" y="${d * (cell + gap)}" width="${cell}" height="${cell}" rx="2" class="h${lvl}"><title>${k} · ${fmtMins(m)}</title></rect>`;
    }
    return svg + '</svg>';
  }
  // The game page (3.66, the old Grimoire's game part, a module): the Sequence ladder, then the tower, expeditions,
  // season and weekly boss cards that their modules add on the 'grimoire' event. The level and the stats live in Progress (focus.js)
  function renderGrimoire() {
    const s = seqInfo();
    const ladder = SEQUENCES.map(([xp, key], i) => `<li class="${i < s.i ? 'reached' : ''} ${i === s.i ? 'current' : ''}"><span>${i + 1}</span><span>${esc(t(key))}</span><span>${xp.toLocaleString(ML.locale())}</span></li>`).reverse().join('');
    $('grim').innerHTML = `<details class="g-card y-det"><summary>${esc(t('ladder'))} <small>${esc(s.name)}</small></summary><ul class="ladder">${ladder}</ul></details>`; // folded, under the game cards (CSS order)
    emit('grimoire');
  }
  ML.renderGrimoire = renderGrimoire;
  // For the Progress page: the six months, and what works (energies, hours of the day, estimates)
  ML.heatmapHtml = heatmapHtml;
  ML.bucketOf = bucketOf;
  ML.whatWorksHtml = () => {
    const moodStats = groupStats(x => ML.moodKey(x.mood), MOOD_KEYS), timeStats = groupStats(x => bucketOf(x.at), ['morning', 'afternoon', 'evening', 'night']);
    const bm = bestKey(moodStats), bt = bestKey(timeStats), ins = [], dec = v => v.toLocaleString(ML.locale(), { maximumFractionDigits: 1 });
    if (bm) ins.push(t('insight_mood', { mood: `<b>${esc(t('mood_' + bm))}</b>`, avg: dec(moodStats[bm].avg) }));
    if (bt) ins.push(t('insight_time', { time: `<b>${esc(t('time_' + bt))}</b>` }));
    if (!ins.length) ins.push(esc(t('insight_none')));
    const est = S.tasks.filter(x => x.done && x.spent > 0), r = est.length ? est.reduce((a, x) => a + x.spent, 0) / est.reduce((a, x) => a + x.mins, 0) : null;
    return `<p class="insight">${ins.join(' ')}</p><div class="rows">${rowsHtml(moodStats, k => t('mood_' + k))}</div><div class="rows">${rowsHtml(timeStats, k => t('time_' + k))}</div>${r ? `<p class="insight">${t('estimates', { pct: `<b>${Math.round(r * 100)} %</b>` })}</p>` : ''}`;
  };

  /* ---------- Settings sheet ---------- */
  // Each module adds its own section: ML.settingsSection({ order, cat?, group?, render: () => html, bind: root => {} }).
  // 3.69 (C6): the sheet opens on a short list of pages (Account, General, Look, Timer, Sound, Planning, Advanced, About)
  // and a tap shows that page's sections. A section's page is its `cat`, else `group`, else found from its order.
  const sections = [];
  ML.settingsSection = s => sections.push(s);
  // 3.101: ten pages. Focus (staying in the app, session mode, away message, blocking) and Accessibility left Timer and
  // Sound; goals moved to Planning; sound switches left Look. A search on the list page finds a setting on any page.
  const CATS = ['account', 'general', 'look', 'a11y', 'sound', 'timer', 'focus', 'planning', 'advanced', 'about'];
  ML.addStrings({
    fr: { set_c_account: 'Compte', set_c_account_d: 'Connexion, synchro, Premium', set_c_general: 'Général', set_c_general_d: 'Langue, énergie, raccourcis, modules, visite guidée', set_c_look: 'Apparence', set_c_look_d: 'Mondes ou Sobre, thème, lumière, objet', set_c_a11y: 'Accessibilité', set_c_a11y_d: 'Taille du texte, contraste, animations', set_c_timer: 'Minuteur', set_c_timer_d: 'Repos, fin de session, yeux', set_c_focus: 'Concentration', set_c_focus_d: 'Rester dans l’app, mode séance, message d’absence', set_c_sound: 'Son', set_c_sound_d: 'Volumes, ambiance, effets sonores', set_c_planning: 'Planning', set_c_planning_d: 'Objectif, période, journée, agenda en direct', set_c_advanced: 'Avancé', set_c_advanced_d: 'Sauvegardes, récupération, suppression', set_c_about: 'À propos', set_c_about_d: 'Version, confidentialité, conditions', set_back: 'Réglages',
      set_find: 'Chercher un réglage', set_find_none: 'Aucun réglage ne correspond.', a11y_text: 'Taille du texte', a11y_t1: 'Normale', a11y_t2: 'Grande', a11y_t3: 'Très grande', a11y_contrast: 'Texte secondaire plus contrasté', a11y_hint: 'Ces trois réglages valent pour cet appareil seulement.' },
    en: { set_c_account: 'Account', set_c_account_d: 'Sign-in, sync, Premium', set_c_general: 'General', set_c_general_d: 'Language, energy, shortcuts, modules, guided tour', set_c_look: 'Look', set_c_look_d: 'Worlds or Plain, theme, light, object', set_c_a11y: 'Accessibility', set_c_a11y_d: 'Text size, contrast, motion', set_c_timer: 'Timer', set_c_timer_d: 'Breaks, end of session, eyes', set_c_focus: 'Focus', set_c_focus_d: 'Staying in the app, session mode, away message', set_c_sound: 'Sound', set_c_sound_d: 'Volumes, ambience, sound effects', set_c_planning: 'Planning', set_c_planning_d: 'Goal, period, day, live calendar', set_c_advanced: 'Advanced', set_c_advanced_d: 'Backups, recovery, deletion', set_c_about: 'About', set_c_about_d: 'Version, privacy, terms', set_back: 'Settings',
      set_find: 'Find a setting', set_find_none: 'No setting matches.', a11y_text: 'Text size', a11y_t1: 'Normal', a11y_t2: 'Large', a11y_t3: 'Larger', a11y_contrast: 'Higher-contrast secondary text', a11y_hint: 'These three settings apply to this device only.' },
  });
  const catOf = s => s.cat || (s.group === 'info' ? 'about' : s.group)
    || (s.order < 10 ? 'account' : s.order < 15 ? 'general' : s.order < 20 ? 'look' : s.order < 23 ? 'timer' : s.order < 26 ? 'sound' : s.order < 27 ? 'timer' : 'planning');
  // Accessibility, per device (like reduced motion): text size and contrast live on <html> as data-ts / data-hc
  const devGet = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const devSet = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };
  const applyA11y = () => {
    const r = document.documentElement, ts = devGet('mli-text'), hc = devGet('mli-contrast');
    if (ts) r.dataset.ts = ts; else delete r.dataset.ts;
    if (hc) r.dataset.hc = '1'; else delete r.dataset.hc;
  };
  applyA11y();
  let page = null, find = ''; // page null = the list of pages; find = the search on that list
  function renderSettings() {
    const body = $('settings-body'), sorted = sections.sort((a, b) => a.order - b.order), sheet = body.closest('.sheet');
    if (page && !CATS.includes(page)) page = null;
    let back = sheet.querySelector('.set-back');
    if (!back) {
      back = document.createElement('button'); back.type = 'button'; back.className = 'ghost icon-only set-back';
      back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
      back.onclick = () => { page = null; renderSettings(); body.scrollTop = 0; sheet.scrollTop = 0; };
      $('set-h').before(back);
    }
    back.hidden = !page; back.title = back.ariaLabel = t('set_back');
    $('set-h').textContent = page ? t('set_c_' + page) : t('settings');
    if (!page) {
      // a page shows only if one of its sections has something to say
      const live = CATS.filter(c => sorted.some(s => catOf(s) === c && s.render()));
      const norm = x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const q = norm(find.trim());
      const textOf = h => { const d = document.createElement('div'); d.innerHTML = h; return norm(d.textContent); };
      const hits = q ? sorted.filter(s => CATS.includes(catOf(s))).map(s => [s, s.render()]).filter(([s, h]) => h && (textOf(h).includes(q) || norm(t('set_c_' + catOf(s))).includes(q))) : [];
      body.innerHTML = `<label class="set-find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input type="search" id="set-find" placeholder="${esc(t('set_find'))}" aria-label="${esc(t('set_find'))}" value="${esc(find)}" autocomplete="off"></label>`
        + (q ? (hits.length ? hits.map(([s, h]) => `<section class="set-sec"><p class="set-from">${esc(t('set_c_' + catOf(s)))}</p>${h}</section>`).join('') : `<p class="hint">${esc(t('set_find_none'))}</p>`)
          : `<ul class="set-cats">${live.map(c => `<li><button type="button" class="set-cat" data-set-cat="${c}"><span><b>${esc(t('set_c_' + c))}</b><small>${esc(t('set_c_' + c + '_d'))}</small></span></button></li>`).join('')}</ul>`);
      body.querySelectorAll('[data-set-cat]').forEach(b => { b.onclick = () => { page = b.dataset.setCat; renderSettings(); sheet.scrollTop = 0; const f = body.querySelector('input, select, button, textarea'); if (f && !matchMedia('(pointer: coarse)').matches) f.focus({ preventScroll: true }); }; });
      hits.forEach(([s]) => s.bind && s.bind(body));
      const fi = body.querySelector('#set-find');
      fi.oninput = () => { find = fi.value; const at = fi.selectionStart; renderSettings(); const n = body.querySelector('#set-find'); n.focus(); try { n.setSelectionRange(at, at); } catch (e) {} };
      return;
    }
    const shown = sorted.filter(s => catOf(s) === page).map(s => [s, s.render()]).filter(([, h]) => h);
    body.innerHTML = shown.map(([, h]) => `<section class="set-sec">${h}</section>`).join('');
    const h = body.querySelector('.set-sec:first-child > h3'); if (h && h.textContent.trim() === t('set_c_' + page)) h.hidden = true; // "Timer" under "Timer"
    shown.forEach(([s]) => s.bind && s.bind(body));
  }
  ML.renderSettings = renderSettings;
  ML.openSettings = cat => { page = cat || null; find = ''; renderSettings(); openOverlay('settings'); };
  ML.settingsSection({
    order: 19, cat: 'a11y',
    render: () => `<h3>${esc(t('set_c_a11y'))}</h3>
      <div class="field"><span id="a11y-ts-l">${esc(t('a11y_text'))}</span><div class="seg-toggle" role="group" aria-labelledby="a11y-ts-l">${['', '2', '3'].map((v, i) => `<button type="button" data-ts="${v}" aria-pressed="${devGet('mli-text') === v}">${esc(t('a11y_t' + (i + 1)))}</button>`).join('')}</div></div>
      ${chk('set-hc', t('a11y_contrast'), !!devGet('mli-contrast'))}
      ${chk('set-reduce', t('opt_reduce'), ML.motionPref())}
      <p class="hint">${esc(t('a11y_hint'))}</p>`,
    bind: root => {
      root.querySelectorAll('[data-ts]').forEach(b => { b.onclick = () => { devSet('mli-text', b.dataset.ts); applyA11y(); renderSettings(); }; });
      root.querySelector('#set-hc').onchange = e => { devSet('mli-contrast', e.target.checked ? '1' : ''); applyA11y(); };
      root.querySelector('#set-reduce').onchange = e => ML.setReducedMotion(e.target.checked);
    },
  });
  // Sport is set aside (3.25): a device that was left on it reopens on Work
  on('loaded', () => { if (S.section === 'sport') S.section = 'work'; });
  $('settings-btn').onclick = () => ML.openSettings();

  const sel = (id, opts, cur) => `<select id="${id}">${opts.map(([v, l]) => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const chk = (id, label, on) => `<label class="opt"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}> ${esc(label)}</label>`;
  // 3.114: a switch with an optional one-line hint; still a checkbox underneath (same id, same onchange)
  const sw = (id, label, on, hint) => `<label class="opt-sw"><span class="opt-sw-t">${esc(label)}${hint ? `<small>${esc(hint)}</small>` : ''}</span><input type="checkbox" role="switch" id="${id}" ${on ? 'checked' : ''}></label>`;
  // 3.114: a row of buttons for a short list of choices (data-seg="value")
  const seg = (name, label, opts, cur) => `<div class="field opt-seg"><span id="${name}-l">${esc(label)}</span><div class="seg-toggle" role="group" aria-labelledby="${name}-l" data-segname="${name}">${opts.map(([v, l]) => `<button type="button" data-seg="${v}" aria-pressed="${String(v) === String(cur)}">${esc(l)}</button>`).join('')}</div></div>`;
  ML.ui = { sel, chk, sw, seg };

  ML.addStrings({
    fr: { look_h: 'Apparence', look_worlds: 'Mondes', look_sober: 'Sobre', look_sober_d: 'Sans Monde, sans jeu, sans animations. Tout revient tel quel si tu repasses sur Mondes.', look_pal: 'Couleurs', look_bg: 'Fond', look_acc: 'Accent', pal_black: 'Noir', pal_white: 'Blanc', pal_green: 'Vert', pal_slate: 'Ardoise', acc_green: 'Vert', acc_blue: 'Bleu', acc_amber: 'Ambre', acc_coral: 'Corail', acc_lilac: 'Lilas', acc_grey: 'Gris', mod_sober_off: 'Coupé par l’apparence Sobre.', look_logo: 'Logo', logo_figure: 'Personnage', logo_letters: 'Lettres' },
    en: { look_h: 'Look', look_worlds: 'Worlds', look_sober: 'Plain', look_sober_d: 'No World, no game, no animations. Everything comes back as it was when you return to Worlds.', look_pal: 'Colours', look_bg: 'Background', look_acc: 'Accent', pal_black: 'Black', pal_white: 'White', pal_green: 'Green', pal_slate: 'Slate', acc_green: 'Green', acc_blue: 'Blue', acc_amber: 'Amber', acc_coral: 'Coral', acc_lilac: 'Lilac', acc_grey: 'Grey', mod_sober_off: 'Off while the Plain look is on.', look_logo: 'Logo', logo_figure: 'Character', logo_letters: 'Letters' },
  });
  ML.addStrings({
    en: { pal_graphite: 'Graphite', pal_paper: 'Paper', pal_forest: 'Forest', pal_plum: 'Plum', pal_ink: 'Ink', pal_dusk: 'Dusk', acc_own: 'Palette colour', pal_prem: '{p} comes with Premium.', look_world: 'World' },
    fr: { pal_graphite: 'Graphite', pal_paper: 'Papier', pal_forest: 'Forêt', pal_plum: 'Prune', pal_ink: 'Encre', pal_dusk: 'Crépuscule', acc_own: 'Couleur de la palette', pal_prem: '{p} est avec Premium.', look_world: 'Monde' },
  });
  // 3.119: the swatches shared by Settings › Look and Quick tools. withWorld adds the current world first (leaves Plain).
  const LOCK_SVG = '<svg class="lsw-lk" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  ML.lookSwatches = withWorld => {
    const on = soberOn(), cur = ML.soberPal();
    const world = withWorld && ML.worldArtNow ? `<button type="button" class="lsw lsw-world" data-look="0" aria-pressed="${!on}"><i>${ML.worldArtNow()}</i><span>${esc(t('look_world'))}</span></button>` : '';
    return `<div class="lsw-grid" role="group" aria-label="${esc(t('look_bg'))}">${world}${SOBER_PALS.map(p => {
      const [x, y] = ML.SOBER_SW[p], lk = ML.soberPalLocked(p), name = t('pal_' + p);
      return `<button type="button" class="lsw ${lk ? 'locked' : ''}" data-pal="${p}" aria-pressed="${on && cur === p}" aria-label="${esc(name + (SOBER_PREM.includes(p) ? ' · Premium' : ''))}"><i style="--x:${x};--y:${y}">${SOBER_PREM.includes(p) && lk ? LOCK_SVG : ''}</i><span>${esc(name)}</span></button>`;
    }).join('')}</div>`;
  };
  ML.lookAccents = () => `<div class="look-accs" role="group" aria-label="${esc(t('look_acc'))}">${SOBER_ACCS.map(a => `<button type="button" class="look-acc acc-${a}" data-acc="${a}" aria-pressed="${ML.soberAcc() === a}" aria-label="${esc(t('acc_' + a))}" title="${esc(t('acc_' + a))}"${a === 'own' ? ` style="--c:${ML.SOBER_SW[ML.soberPal()][1]}"` : ''}></button>`).join('')}</div>`;
  ML.settingsSection({
    order: 1, cat: 'look',
    render: () => `<h3>${esc(t('look_h'))}</h3>
      <div class="seg-toggle look-seg" role="group" aria-label="${esc(t('look_h'))}">${[false, true].map(v => `<button type="button" data-look="${v ? 1 : 0}" aria-pressed="${soberOn() === v}">${esc(t(v ? 'look_sober' : 'look_worlds'))}</button>`).join('')}</div>
      <p class="hint">${esc(t('look_sober_d'))}</p>
      <p class="label">${esc(t('look_logo'))}</p><div class="seg-toggle look-seg" role="group" aria-label="${esc(t('look_logo'))}">${['figure', 'letters'].map(v => `<button type="button" data-logo="${v}" aria-pressed="${logoStyle() === v}">${esc(t('logo_' + v))}</button>`).join('')}</div>
      ${soberOn() ? `<p class="label">${esc(t('look_bg'))}</p>${ML.lookSwatches(false)}
      <p class="label">${esc(t('look_acc'))}</p>${ML.lookAccents()}` : ''}`,
    bind: root => {
      root.querySelectorAll('[data-look]').forEach(b => { b.onclick = () => { ML.setSober(b.dataset.look === '1'); renderSettings(); }; });
      root.querySelectorAll('[data-pal]').forEach(b => { b.onclick = () => { ML.setSober(true, b.dataset.pal); renderSettings(); }; });
      root.querySelectorAll('[data-logo]').forEach(b => { b.onclick = () => { S.logo = b.dataset.logo; save(); applyLogo(); renderSettings(); }; });
      root.querySelectorAll('[data-acc]').forEach(b => { b.onclick = () => { ML.setSober(true, null, b.dataset.acc); renderSettings(); }; });
    },
  });
  ML.settingsSection({
    order: 30, cat: 'general',
    render: () => `<h3>${esc(t('set_mods'))}</h3><p class="hint">${esc(t('set_mods_hint'))}</p>${ML.modules().map(([k, m]) => `<label class="opt mod-opt"><input type="checkbox" data-mod-set="${k}" ${modOn(k) ? 'checked' : ''}${k === 'game' && soberOn() ? ' disabled' : ''}><span><b>${esc(t(m.label))}</b>${m.hint ? `<small>${esc(t(m.hint))}</small>` : ''}</span></label>`).join('')}`,
    bind: root => { root.querySelectorAll('[data-mod-set]').forEach(c => { c.onchange = () => ML.setMod(c.dataset.modSet, c.checked); }); },
  });

  ML.settingsSection({
    order: 10,
    render: () => `<h3>${esc(t('set_general'))}</h3>
      <label class="field"><span>${esc(t('language'))}</span>${sel('set-lang', [['fr', 'Français'], ['en', 'English']], S.lang)}</label>
      <button type="button" class="small ghost" id="set-checkin">${esc(t('change_mood_now'))}</button>
      <button type="button" class="small ghost" id="set-keys">${esc(t('shortcuts'))}</button>`,
    bind: root => {
      root.querySelector('#set-lang').onchange = e => { S.lang = e.target.value; save(); ML.applyI18n(); renderAll(); renderSettings(); };
      root.querySelector('#set-checkin').onclick = () => { closeOverlay('settings'); showCheckin(); };
      root.querySelector('#set-keys').onclick = () => { closeOverlay('settings'); showHelp(); };
    },
  });
  ML.settingsSection({
    order: 20,
    render: () => `<h3>${esc(t('set_timer'))}</h3>
      ${chk('set-chime', t('opt_chime'), S.chime)}
      ${chk('set-autobreak', t('opt_autobreak'), S.autoBreak)}
      ${chk('set-autocompact', t('opt_autocompact'), S.autoCompact)}
      <label class="field"><span>${esc(t('long_every'))}</span>${sel('set-longevery', [[0, t('off')], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], S.longEvery)}</label>
      <label class="field"><span>${esc(t('long_len'))}</span>${sel('set-longlen', [[10, '10 min'], [15, '15 min'], [20, '20 min'], [25, '25 min'], [30, '30 min']], S.longBreak)}</label>`,
    bind: root => {
      root.querySelector('#set-chime').onchange = e => { S.chime = e.target.checked; save(); };
      root.querySelector('#set-autobreak').onchange = e => { S.autoBreak = e.target.checked; save(); };
      root.querySelector('#set-autocompact').onchange = e => { S.autoCompact = e.target.checked; save(); };
      root.querySelector('#set-longevery').onchange = e => { S.longEvery = +e.target.value; save(); };
      root.querySelector('#set-longlen').onchange = e => { S.longBreak = +e.target.value; save(); };
    },
  });
  ML.settingsSection({
    order: 40, get cat() { return IS_EXT ? 'focus' : 'timer'; },
    // the web app with Web Push already has its own end-notification section (push.js): no second one
    render: () => !IS_EXT && ML.push && ML.push.supported ? '' : IS_EXT
      ? `<h3>${esc(t('set_block'))}</h3>
        <p class="hint">${esc(t('block_hint'))}</p>
        ${chk('set-block', t('block_on'), S.block.on)}
        <textarea id="set-domains" rows="3">${esc(S.block.domains.join('\n'))}</textarea>`
      : `<h3>${esc(t('set_notifs'))}</h3>
        <p class="hint">${esc(t('notif_hint'))}</p>
        <button type="button" class="small ghost" id="set-notif">${esc(typeof Notification !== 'undefined' && Notification.permission === 'granted' ? t('notif_on') : t('notif_enable'))}</button>`,
    bind: root => {
      if (IS_EXT) {
        root.querySelector('#set-block').onchange = e => { S.block.on = e.target.checked; save(); if (running() && S.mode === 'focus') bgSend({ type: 'block', on: S.block.on, domains: S.block.domains }); };
        root.querySelector('#set-domains').onchange = e => {
          S.block.domains = e.target.value.split(/[\s,]+/).map(d => d.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '')).filter(Boolean);
          save();
        };
      } else {
        root.querySelector('#set-notif').onclick = async e => {
          if (typeof Notification === 'undefined') { toast(t('notif_unsupported')); return; }
          try { const p = await Notification.requestPermission(); e.target.textContent = p === 'granted' ? t('notif_on') : t('notif_enable'); if (p !== 'granted') toast(t('notif_denied')); } catch (err) { toast(t('notif_unsupported')); }
        };
      }
    },
  });
  ML.settingsSection({
    order: 90, group: 'advanced',
    render: () => `<h3>${esc(t('backup'))}</h3>
      <p class="hint">${esc(t('backup_hint'))}</p>
      <div class="backup-btns">
        <button type="button" class="ghost small" id="bk-copy">${esc(t('backup_copy'))}</button>
        ${ML.CAN_DOWNLOAD ? `<button type="button" class="ghost small" id="bk-file">${esc(t('backup_file'))}</button>` : ''}
        <button type="button" class="ghost small" id="bk-restore-open">${esc(t('backup_restore'))}</button>
      </div>
      <div class="restore" id="restore" hidden>
        <textarea id="bk-text" rows="4" placeholder="${esc(t('backup_paste'))}"></textarea>
        <input type="file" id="bk-upload" accept=".json,application/json">
        <button type="button" class="small primary" id="bk-restore">${esc(t('backup_replace'))}</button>
      </div>`,
    bind: root => {
      const dump = () => JSON.stringify(Object.assign({}, S, { endAt: null }));
      root.querySelector('#bk-copy').onclick = () => {
        const text = dump();
        const fallback = () => { root.querySelector('#restore').hidden = false; const ta = root.querySelector('#bk-text'); ta.value = text; ta.select(); toast(t('backup_select')); };
        try { navigator.clipboard.writeText(text).then(() => toast(t('backup_copied')), fallback); } catch (e) { fallback(); }
      };
      if (root.querySelector('#bk-file')) root.querySelector('#bk-file').onclick = () => {
        try {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([dump()], { type: 'application/json' }));
          a.download = `merlinslockin-${today()}.json`;
          document.body.appendChild(a); a.click(); a.remove();
          toast(t('backup_saved'));
        } catch (e) { toast(t('backup_file_fail')); }
      };
      root.querySelector('#bk-restore-open').onclick = () => { const r = root.querySelector('#restore'); r.hidden = !r.hidden; };
      root.querySelector('#bk-upload').onchange = e => {
        const f = e.target.files[0]; if (!f) return;
        const rd = new FileReader(); rd.onload = () => { root.querySelector('#bk-text').value = rd.result; }; rd.readAsText(f);
      };
      armedButton(root.querySelector('#bk-restore'), 'backup_replace', () => {
        let data;
        try { data = JSON.parse(root.querySelector('#bk-text').value); } catch (e) { toast(t('backup_bad')); return; }
        if (!data || !Array.isArray(data.tasks) || !Array.isArray(data.sessions)) { toast(t('backup_missing')); return; }
        // Merged with what's here now (nothing is lost), then sent to the cloud so every device gets it
        stop(); if (ML.snapshot) ML.snapshot('before-restore');
        const merged = ML.auth && ML.auth.merge3 ? ML.auth.merge3(undefined, JSON.parse(JSON.stringify(S)), data, false, '') : data;
        ML.replaceState(Object.assign(merged, { endAt: null }));
        ML.saveNow(); ML.applyI18n(); renderAll(); closeOverlay('settings');
        if (ML.auth && ML.auth.user && ML.auth.forcePush) ML.auth.forcePush().catch(() => {});
        toast(t('backup_restored'));
      });
    },
  });

  /* ---------- Keyboard shortcuts ---------- */
  const KEYS = [['Espace / Space', 'key_space'], ['N', 'key_n'], ['P', 'key_p'], ['S', 'key_s'], ['C', 'key_c'], ['F', 'key_f'], ['1–5', 'key_tabs'], ['?', 'key_help'], ['Échap / Esc', 'key_esc']];
  function showHelp() {
    $('help-keys').innerHTML = [...KEYS, ...(ML.planKeys || [])].map(([k, d]) => `<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(t(d))}</dd>`).join('');
    openOverlay('help');
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { ['help', 'settings'].forEach(id => { if (!$(id).hidden) closeOverlay(id); }); return; }
    const tg = e.target;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (ML.isTyping(e) || (tg && tg.tagName === 'BUTTON' && e.key === ' ')) return;
    if (!$('settings').hidden) return;
    const k = e.key.toLowerCase();
    if (e.key === ' ') { e.preventDefault(); toggleTimer(); }
    else if (k === 'n') { e.preventDefault(); setTab('plan'); if (isPhone() && ML.planSheet) ML.planSheet(true); else $('new-title').focus(); }
    else if (k === 'p') { e.preventDefault(); $('park-input').focus(); }
    else if (k === 's') { emit('gesture'); emit('sound:toggle'); }
    else if (k === 'c') $('compact-btn').click();
    else if (k === 'f') openFloat();
    else if ('12345'.includes(k)) setTab(['today', calTab(), 'plan', spaceTab('study'), 'world'][+k - 1]);
    else if (e.key === '?') showHelp();
  });

  /* ---------- PWA install button ---------- */
  let installEvt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('install-btn').hidden = false; });
  $('install-btn').onclick = async () => {
    if (!installEvt) return;
    installEvt.prompt();
    try { await installEvt.userChoice; } catch (e) {}
    installEvt = null; $('install-btn').hidden = true;
  };
  addEventListener('appinstalled', () => { $('install-btn').hidden = true; toast(t('installed')); });

  // Another window (the mini popup, another tab) changed the saved state
  // Replace the whole state with data from elsewhere (another window, or the cloud via sync.js)
  ML.applyRemote = data => {
    ML.replaceState(data);
    clearInterval(tick); tick = null;
    if (running()) loop();
    // The incoming state can carry another language or mood: re-translate the static text too
    ML.applyI18n(); if (ML.applyTheme) ML.applyTheme();
    renderAll(); emit('timer');
  };
  // Another tab or the mini popup saved: take its copy. If this tab has a change waiting to be saved,
  // merge the two instead of replacing, so neither side's change is lost.
  addEventListener('storage', e => {
    if (e.key !== ML.storageKey() || !e.newValue) return;
    let incoming; try { incoming = JSON.parse(e.newValue); } catch (err) { return; }
    if (ML.savePending && ML.savePending() && ML.auth && ML.auth.merge3) {
      const merged = ML.auth.merge3(undefined, JSON.parse(JSON.stringify(S)), incoming, true, '');
      ML.applyRemote(merged); ML.saveNow();
    } else { ML.applyRemote(incoming); if (ML.markStored) ML.markStored(e.newValue); }
  });

  /* ---------- Render + day change ---------- */
  function renderAll() {
    renderSeq(); renderMood(); ML.keepInputs($('tasks'), renderTasks); renderParked(); renderLog(); renderPresets(); renderRating(); renderTimer();
    if (S.tab === 'grim') renderGrimoire();
    emit('render');
  }
  ML.renderAll = renderAll;

  function dayCheck() {
    const td = today();
    if (S.lastDay === td) return false;
    S.lastDay = td;
    resetRepeating();
    if (S.cycleDay !== td) { S.cycle = 0; S.cycleDay = td; }
    save(); emit('newday', td);
    return true;
  }

  ML.startApp = () => {
    resetRepeating();
    dayCheck();
    setTab(S.tab);
    renderAll();
    if (running()) { if (remainingNow() <= 0) complete(); else { loop(); wakeSync(); } }
    // at launch, energy.js asks the day's energy (or runs the first-launch flow) once the app has started
    setInterval(() => { if (dayCheck()) { renderAll(); if (S.moodDay !== today()) showCheckin(); } emit('minute'); }, 30000);
  };
})();
