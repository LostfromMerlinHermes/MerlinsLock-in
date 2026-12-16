// Placing a task in the day (3.111, B1 + B3 of proposals/matieres-today). A task's time is its next block not done
// (from today on). ML.freeSlots gives the next free starts for a length on a day, one per gap; ML.timePop is the small
// « Heure » menu of the add field and of the task form; ML.placeSheet is the « Placer » sheet (the day as a ribbon with
// its free gaps), opened from a task's menu and from the tasks without a time on Today.
(() => {
  'use strict';
  const { S, t, esc, save, today, addDays, fmtMins, toast } = ML;

  ML.addStrings({
    fr: { pc_place: 'Placer', pc_title: 'Placer « {t} »', pc_hint: 'Touche un créneau libre', pc_none: 'Plus de créneau libre ce jour-là.', pc_placed: 'Placé {d} à {h}', pc_no_time: 'Sans heure', pc_time: 'Heure', pc_free: 'libre', pc_other: 'Autre heure', pc_unplaced: 'Retiré du calendrier', pc_undo: 'Annuler', pc_remove: 'Retirer du calendrier', pc_ok: 'OK',
      pc_hint2: 'Ou touche un moment libre de la journée', pc_busy: 'Pris jusqu’à {h}', pc_other_day: 'Autre jour…', pc_at: 'Placer à', pc_keep: 'Touche ailleurs pour garder {h}',
      tf_start: 'Début', tf_end: 'Fin', tf_len: 'Durée', tf_keys: '↑ ↓ 5 min, Entrée pour valider', tf_bad: 'Tape une heure comme 14:30', tf_after: 'La fin vient après le début' },
    en: { pc_place: 'Place', pc_title: 'Place “{t}”', pc_hint: 'Tap a free slot', pc_none: 'No free slot left that day.', pc_placed: 'Placed {d} at {h}', pc_no_time: 'No time', pc_time: 'Time', pc_free: 'free', pc_other: 'Other time', pc_unplaced: 'Taken off the calendar', pc_undo: 'Undo', pc_remove: 'Take off the calendar', pc_ok: 'OK',
      pc_hint2: 'Or tap a free part of the day', pc_busy: 'Busy until {h}', pc_other_day: 'Other day…', pc_at: 'Place at', pc_keep: 'Tap outside to keep {h}',
      tf_start: 'Start', tf_end: 'End', tf_len: 'Length', tf_keys: '↑ ↓ 5 min, Enter to confirm', tf_bad: 'Type a time like 14:30', tf_after: 'The end comes after the start' },
  });

  const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  ML.hm = hm;
  const nowM = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const hours = () => (ML.dg && ML.dg.myHours ? ML.dg.myHours() : [7, 23]);
  const dayWord = k => (ML.planDayLabel ? ML.planDayLabel(k) : k).toLowerCase();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Typed hours (3.136, proposals/plan-heures): one field everywhere a time is set ----------
     Start → End, its length, and a button. Text fields, not the browser's time picker: they read 14, 1430, 14h30, 14:30,
     2pm, 2:30pm; ↑ ↓ move by 5 min (Shift: 1 h); Enter confirms. A start moves the end with it (same length). Each
     field keeps its last good value in data-ok; what cannot be read goes back to it with a line saying why. The root
     ([data-tf]) sends « tf:change » {s, e}; the calendar form's own fields (class tf-in) get the same keys. */
  const DAYM = 1440;
  function parseTime(str, end) {
    let v = String(str == null ? '' : str).trim().toLowerCase().replace(/\s+/g, '');
    if (!v) return null;
    const ap = /(am|pm|a|p)$/.exec(v); if (ap) v = v.slice(0, -ap[1].length);
    let h, m, r;
    if ((r = /^(\d{1,2})[:h.](\d{1,2})?$/.exec(v))) { h = +r[1]; m = r[2] ? +r[2] * (r[2].length === 1 ? 10 : 1) : 0; }
    else if (/^\d{1,4}$/.test(v)) { if (v.length <= 2) { h = +v; m = 0; } else { h = +v.slice(0, -2); m = +v.slice(-2); } }
    else return null;
    if (ap) { if (h < 1 || h > 12) return null; h = h % 12 + (ap[1][0] === 'p' ? 12 : 0); }
    if (m > 59) return null;
    if (end && ((h === 24 && m === 0) || (h === 0 && m === 0))) return DAYM; // an end at midnight is the end of the day
    if (h > 23) return null;
    return h * 60 + m;
  }
  ML.parseTime = parseTime;
  const parseHM = v => parseTime(v);
  // s, e in minutes (e undefined: one field); go = the button's label; lens = lengths to tap; w = what the caller does
  ML.tfHtml = ({ s = null, e, go = '', goSubmit = false, lens = null, w = '', keys = true }) => {
    const one = e === undefined;
    const inp = (k, v, label) => `<label class="tf-l"><span>${esc(label)}</span><input type="text" class="tf-in" data-tfk="${k}" data-ok="${v == null ? '' : v}" value="${v == null ? '' : hm(v)}" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="8" enterkeyhint="done"></label>`;
    return `<div class="tf" data-tf data-tfw="${esc(w)}">
      <div class="tf-row">${inp('s', s, t(one ? 'pc_time' : 'tf_start'))}${one ? '' : `<span class="tf-arr" aria-hidden="true">→</span>${inp('e', e, t('tf_end'))}<span class="tf-len" data-tflen>${s != null && e != null ? esc(fmtMins(e - s)) : ''}</span>`}${go ? `<button type="${goSubmit ? 'submit' : 'button'}" class="primary small tf-go" data-tfgo>${esc(go)}</button>` : ''}</div>
      ${lens && !one ? `<div class="tf-lens" role="group" aria-label="${esc(t('tf_len'))}">${lens.map(m => `<button type="button" data-tfm="${m}" aria-pressed="${s != null && e - s === m}">${esc(fmtMins(m))}</button>`).join('')}</div>` : ''}
      <p class="tf-msg" aria-live="polite"></p>${keys ? `<p class="tf-keys">${esc(t('tf_keys'))}</p>` : ''}
    </div>`;
  };
  const tfRoot = el => el.closest('[data-tf], .dg-ed-time');
  const tfIn = (r, k) => r && r.querySelector(`.tf-in[data-tfk="${k}"]`);
  const okOf = i => (i && i.dataset.ok !== '' && i.dataset.ok != null ? +i.dataset.ok : null);
  const tfMsg = (r, m) => { const p = r && (r.querySelector('.tf-msg') || (r.parentNode && r.parentNode.querySelector(':scope > .tf-msg'))); if (p) p.textContent = m || ''; };
  ML.tfMsg = tfMsg;
  ML.tfRead = r => ({ s: okOf(tfIn(r, 's')), e: okOf(tfIn(r, 'e')) });
  function tfSet(r, s, e) {
    const a = tfIn(r, 's'), b = tfIn(r, 'e');
    if (a && s != null) { a.value = hm(s); a.dataset.ok = s; }
    if (b && e != null) { b.value = hm(e); b.dataset.ok = e; }
    const s0 = okOf(a), e0 = okOf(b), len = r.querySelector('[data-tflen]');
    if (len) len.textContent = s0 != null && e0 != null ? fmtMins(e0 - s0) : '';
    r.querySelectorAll('[data-tfm]').forEach(x => x.setAttribute('aria-pressed', String(s0 != null && e0 - s0 === +x.dataset.tfm)));
    tfMsg(r, '');
    r.dispatchEvent(new CustomEvent('tf:change', { bubbles: true, detail: { s: s0, e: e0 } }));
  }
  ML.tfSet = tfSet;
  // What was typed in one field, read and kept (true) or put back (false)
  function tfCommit(inp) {
    const r = tfRoot(inp); if (!r) return true;
    const k = inp.dataset.tfk, ok = okOf(inp), raw = inp.value.trim();
    if (!raw && ok == null) return true;
    const v = parseTime(raw, k === 'e');
    if (v == null) { inp.value = ok == null ? '' : hm(ok); tfMsg(r, t('tf_bad')); return false; }
    if (v === ok) { inp.value = hm(v); return true; }
    if (k === 's') {
      const e0 = okOf(tfIn(r, 'e'));
      tfSet(r, v, e0 == null ? null : ok != null ? Math.min(DAYM, v + (e0 - ok)) : e0 > v ? e0 : Math.min(DAYM, v + 30));
      return true;
    }
    const s0 = okOf(tfIn(r, 's'));
    if (s0 != null && v <= s0) { inp.value = ok == null ? '' : hm(ok); tfMsg(r, t('tf_after')); return false; }
    tfSet(r, null, v);
    return true;
  }
  function tfStep(inp, dir, big) {
    const r = tfRoot(inp); if (!r) return;
    const k = inp.dataset.tfk, st = big ? 60 : 5, s0 = okOf(tfIn(r, 's')), e0 = okOf(tfIn(r, 'e'));
    let v = parseTime(inp.value, k === 'e'); if (v == null) v = okOf(inp); if (v == null) v = Math.ceil(nowM() / 5) * 5;
    let n = dir > 0 ? Math.floor(v / st) * st + st : Math.ceil(v / st) * st - st;
    if (k === 's') { n = clamp(n, 0, DAYM - 5); tfSet(r, n, e0 != null && s0 != null ? Math.min(DAYM, n + (e0 - s0)) : null); }
    else { n = clamp(n, s0 != null ? s0 + 5 : 5, DAYM); tfSet(r, null, n); }
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  }
  document.addEventListener('keydown', e => {
    const inp = e.target; if (!inp.classList || !inp.classList.contains('tf-in') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); tfStep(inp, e.key === 'ArrowUp' ? 1 : -1, e.shiftKey); return; }
    if (e.key !== 'Enter') return;
    const before = inp.dataset.ok;
    if (!tfCommit(inp)) { e.preventDefault(); return; }
    if (inp.dataset.ok !== before) inp.dispatchEvent(new Event('change', { bubbles: true }));
    const go = tfRoot(inp).querySelector('[data-tfgo]');
    if (go) { e.preventDefault(); go.click(); }
  });
  // A time that cannot be read goes back to the last good one: nothing changed, so forms (the calendar's) are not told
  document.addEventListener('change', e => { if (e.target.classList && e.target.classList.contains('tf-in') && !tfCommit(e.target)) e.stopImmediatePropagation(); }, true);
  document.addEventListener('focusin', e => { const i = e.target; if (i.classList && i.classList.contains('tf-in')) setTimeout(() => { if (document.activeElement === i) i.select(); }, 0); });
  document.addEventListener('click', e => {
    const m = e.target.closest && e.target.closest('[data-tfm]'); if (!m) return;
    const r = tfRoot(m), s = okOf(tfIn(r, 's')); if (s == null) return;
    tfSet(r, null, Math.min(DAYM, s + +m.dataset.tfm));
    const b = tfIn(r, 'e'); if (b) b.dispatchEvent(new Event('change', { bubbles: true }));
  });
  const fine = () => matchMedia('(pointer: fine)').matches;
  ML.tfFocus = (root, all) => { const i = root && root.querySelector('.tf-in'); if (i && (all || fine())) i.focus({ preventScroll: true }); };

  // The next free starts on day k for a length, from now on today (from the start of My hours otherwise), one per gap
  function freeSlots(k, mins, n = 3, exceptId) {
    if (!ML.dg || k < today()) return [];
    const [h0, h1] = hours(), end = h1 * 60, out = [];
    let from = Math.max(h0 * 60, k === today() ? nowM() + 5 : 0);
    while (out.length < n) {
      const s = ML.dg.nextFree(k, from, mins, end, exceptId);
      if (s == null) break;
      out.push(s);
      const nb = ML.dg.busy(k, exceptId).find(([a]) => a >= s + mins); // the next chip is in another gap
      from = nb ? nb[1] : s + mins + 60;
    }
    return out;
  }
  ML.freeSlots = freeSlots;

  const taskBlock = task => (task.repeat && ML.dg && ML.dg.ensureWeek && ML.dg.ensureWeek(), S.blocks || []).filter(b => b.taskId === task.id && !b.done && b.date >= today()).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)[0] || null;
  ML.taskBlock = taskBlock;

  // Give a task a time on day k (moves its next block, else places a new one); at == null takes it off the calendar.
  // Returns an undo function.
  // mins (3.136): the length typed in the time field, when it is not the task's own
  function setTime(task, k, at, mins) {
    // 3.121: a repeating task with a time is a repeating block (one rule for the task, every day it repeats)
    if (task.repeat && ML.dg && ML.dg.setTaskRule) return ML.dg.setTaskRule(task, k, at);
    const b = taskBlock(task), before = b ? { date: b.date, start: b.start, mins: b.mins } : null, hadDue = task.due;
    if (at == null) {
      const gone = (S.blocks || []).filter(x => x.taskId === task.id && !x.done && x.date >= today());
      S.blocks = S.blocks.filter(x => !gone.includes(x));
      return () => { S.blocks.push(...gone); };
    }
    if (!task.due) task.due = k;
    let made = null;
    if (b) Object.assign(b, { date: k, start: at, mins: mins || task.mins || b.mins });
    else { made = ML.dg.placeTask(k, task.id, at); if (made && mins) made.mins = clamp(mins, 5, DAYM - made.start); }
    return () => {
      if (made) S.blocks = S.blocks.filter(x => x !== made);
      else if (b && before) Object.assign(b, before);
      if (!hadDue) delete task.due;
    };
  }
  ML.taskSetTime = setTime;
  // Same, plus save, redraw and a toast with Undo
  ML.placeTaskAt = (task, k, at, mins) => {
    const undo = setTime(task, k, at, mins);
    task.sample = false; save(); ML.renderAll();
    toast(at == null ? t('pc_unplaced') : t('pc_placed', { d: dayWord(k), h: hm(at) }), { key: 'pcplace', action: { label: t('pc_undo'), fn: () => { undo(); save(); ML.renderAll(); } } });
  };
  // What a typed range [s, e) on day k runs into (the end of the first busy item it overlaps), or null
  ML.tfClash = (k, s, e, exceptId) => { const hit = ML.dg ? ML.dg.busy(k, exceptId).find(([a, z]) => a < e && z > s) : null; return hit ? hit[1] : null; };

  // The « Heure » menu (add field, task form): No time, the next free slots, another time (typed, 3.136)
  ML.timePop = (anchor, k, mins, cur, exceptId, apply) => {
    const slots = freeSlots(k, mins, 4, exceptId);
    if (cur != null && !slots.includes(cur)) { slots.push(cur); slots.sort((a, b) => a - b); }
    const it = (v, label, on, aside = '') => `<button type="button" class="pp-it ${on ? 'on' : ''}" data-pv="${esc(JSON.stringify(v))}"><span>${esc(label)}</span>${aside ? `<small>${esc(aside)}</small>` : ''}</button>`;
    const html = `<div class="pp-list pp-at">${it(null, t('pc_no_time'), cur == null)}${slots.map(s => it(s, hm(s), s === cur, s === cur ? '' : t('pc_free'))).join('')}
      <form class="pp-form pp-tff" data-pk="at">${ML.tfHtml({ s: cur, go: t('pc_ok'), goSubmit: true, w: 'pop', keys: false })}</form></div>`;
    ML.planPop(anchor, html, v => { if (typeof v === 'string') v = parseHM(v); apply(v); });
  };

  /* ---------- The « Placer » sheet ---------- */
  const sheet = document.createElement('div'); sheet.className = 'pc-sheet'; sheet.hidden = true;
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
  document.body.appendChild(sheet);
  // 3.136: the time field on top (filled with the first free slot, or the task's time), the ribbon shows where it falls
  // and its free gaps still place in one tap; the slot chips are gone (the field and the gaps say the same).
  let cur = null, day = null, back = null, want = null, len = null;
  const LENS = m => [...new Set([25, 45, 60, 90, 120, m])].sort((a, b) => a - b);
  let ribA = 0, ribZ = DAYM;
  const ribPct = m => ((clamp(m, ribA, ribZ) - ribA) / (ribZ - ribA) * 100).toFixed(2);
  function showWant() {
    const em = sheet.querySelector('.pc-want'); if (!em || !want) return;
    em.hidden = want.e <= ribA || want.s >= ribZ;
    em.style.left = ribPct(want.s) + '%'; em.style.width = (ribPct(want.e) - ribPct(want.s)).toFixed(2) + '%';
  }
  function render() {
    const task = S.tasks.find(x => x.id === cur); if (!task) return close();
    const mins = task.mins || 30, b = taskBlock(task), [h0, h1] = hours(), A = h0 * 60, Z = h1 * 60;
    const td = today(), days = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(td, i)), exc = b && b.date === day ? b.id : undefined;
    if (len == null) len = b ? b.mins : mins;
    if (!want) { const s0 = b && b.date === day ? b.start : freeSlots(day, len, 1, exc)[0]; const s = s0 != null ? s0 : Math.max(A, day === td ? Math.ceil((nowM() + 5) / 5) * 5 : A); want = { s, e: Math.min(DAYM, s + len) }; }
    ribA = Math.min(A, want.s); ribZ = Math.max(Z, want.e); // the ribbon widens to show a time typed outside My hours
    const span = ribZ - ribA, pct = ribPct;
    const busy = ML.dg.busy(day, exc);
    // free gaps of at least the length, inside My hours, from now on today
    const gaps = []; let s = Math.max(A, day === td ? Math.ceil((nowM() + 5) / 15) * 15 : 0);
    busy.forEach(([a, z]) => { if (Math.min(a, Z) - s >= len) gaps.push([s, Math.min(a, Z)]); s = Math.max(s, Math.ceil(z / 15) * 15); });
    if (Z - s >= len) gaps.push([s, Z]);
    const marks = [ribA, ribA + Math.round(span / 3 / 60) * 60, ribA + Math.round(span * 2 / 3 / 60) * 60, ribZ];
    sheet.innerHTML = `<div class="pc-in">
      <div class="pc-grab" aria-hidden="true"></div>
      <h3 class="pc-h">${esc(t('pc_title', { t: ML.titleOf(task) }))} <small>${esc(fmtMins(mins))}</small></h3>
      <div class="pc-days" role="group">${days.map(k => `<button type="button" class="chip ${k === day ? 'on' : ''}" data-pday="${k}" aria-pressed="${k === day}">${esc(ML.planDayLabel ? ML.planDayLabel(k) : k)}</button>`).join('')}</div>
      ${ML.tfHtml({ s: want.s, e: want.e, go: t('pc_place'), lens: LENS(mins), w: 'sheet' })}
      <div class="pc-ribw">
        <div class="pc-rib-h" aria-hidden="true">${marks.map(m => `<span>${hm(m)}</span>`).join('')}</div>
        <div class="pc-rib">
          ${busy.filter(([a, z]) => z > ribA && a < ribZ).map(([a, z]) => `<i class="pc-busy" style="left:${pct(a)}%;width:${(pct(z) - pct(a)).toFixed(2)}%"></i>`).join('')}
          ${gaps.map(([a, z]) => `<button type="button" class="pc-gap" data-pat="${a}" style="left:${pct(a)}%;width:${(pct(z) - pct(a)).toFixed(2)}%" aria-label="${esc(t('pc_place') + ' ' + hm(a) + ' – ' + hm(z))}"></button>`).join('')}
          <em class="pc-want" aria-hidden="true"></em>
          ${day === td && nowM() > ribA && nowM() < ribZ ? `<u class="pc-now" style="left:${pct(nowM())}%"></u>` : ''}
        </div>
        <p class="pc-hint">${esc(t(gaps.length ? 'pc_hint2' : 'pc_none'))}</p>
      </div>
      <div class="pc-foot">${b ? `<button type="button" class="ghost small" data-prm="1">${esc(t('pc_remove'))}</button>` : '<span></span>'}<button type="button" class="ghost small" data-pclose="1">${esc(t('close'))}</button></div>
    </div>`;
    showWant();
  }
  function open(id, k) {
    const task = S.tasks.find(x => x.id === id); if (!task || !ML.dg) return;
    back = document.activeElement; cur = id; want = null; len = null;
    const b = taskBlock(task); day = k || (b ? b.date : task.due && task.due > today() ? task.due : today());
    render(); sheet.hidden = false;
    if (fine()) ML.tfFocus(sheet); else { const f = sheet.querySelector('[data-pclose]'); if (f) f.focus({ preventScroll: true }); }
  }
  function close() { sheet.hidden = true; sheet.innerHTML = ''; cur = null; want = null; if (back && back.focus && document.contains(back)) back.focus({ preventScroll: true }); back = null; }
  ML.placeSheet = open;
  sheet.addEventListener('tf:change', e => { if (e.detail.s != null && e.detail.e != null) { want = { s: e.detail.s, e: e.detail.e }; len = want.e - want.s; showWant(); } });
  sheet.addEventListener('click', e => {
    if (e.target === sheet || e.target.closest('[data-pclose]')) return close();
    const task = S.tasks.find(x => x.id === cur); if (!task) return close();
    const d = e.target.closest('[data-pday]'); if (d) { day = d.dataset.pday; want = null; render(); return; }
    if (e.target.closest('[data-tfgo]')) {
      const r = sheet.querySelector('[data-tf]'), v = ML.tfRead(r), b = taskBlock(task); if (v.s == null || v.e == null) return;
      const until = ML.tfClash(day, v.s, v.e, b && b.date === day ? b.id : undefined);
      if (until != null) { tfMsg(r, t('pc_busy', { h: hm(until) })); return; }
      const k = day; close(); ML.placeTaskAt(task, k, v.s, v.e - v.s); return;
    }
    const p = e.target.closest('[data-pat]'); if (p) { const k = day, l = len; close(); ML.placeTaskAt(task, k, +p.dataset.pat, l); return; }
    if (e.target.closest('[data-prm]')) { close(); ML.placeTaskAt(task, null, null); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) { e.stopPropagation(); close(); } }, true);
  // Right-click (or the Menu key) on a task of the Plan list: Place, Lock in, Edit
  setTimeout(() => {
    if (!ML.ctx) return;
    ML.ctx.add('#tasks .task:not(.editing):not(.done)', el => {
      const x = S.tasks.find(y => y.id === el.dataset.id); if (!x) return [];
      return [
        { label: t('pc_place'), fn: () => open(x.id) },
        { label: t('lock_in'), fn: () => ML.lockIn({ taskId: x.id, mins: x.mins }) },
        { label: t('edit'), fn: () => ML.editTask(x.id) },
      ];
    }, el => { const x = S.tasks.find(y => y.id === el.dataset.id); return x ? ML.titleOf(x) : ''; });
  }, 0);
})();
