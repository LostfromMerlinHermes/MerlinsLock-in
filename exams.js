// Exams v2 (3.128, proposals/exams-v2, option B « la carte des chapitres »): chapters belong to a subject and every exam of
// that subject takes some of them. A chapter has a state, n (not yet), s (shaky) or k (known), set by a mock exam (mock.js),
// by hand on the subject's page (subjects.js) or after a past paper. This file: the chapters, the migration of the old exams
// (3.58-3.127: a name, a date, maybe a subject, a number of chapters), the New exam sheet and the spread of revision sessions.
// S.subjects[i].chapters: [{ id, name, st, at, deck }]
// S.study.exams[i]: { id, name (label shown everywhere), title (typed name), date, subject, chapters: [ids] (empty = all of the
//   subject's), level: none | light | normal | heavy, blocks, eventId, created, v: 2 }. Blocks carry { exam, chapters, xk }.
(() => {
  'use strict';
  const { $, S, t, esc, on, save, uid, today, addDays, toast, emit } = ML;

  ML.addStrings({
    fr: {
      ex2_new: 'Nouvel examen', ex2_edit: 'Examen', ex2_subject: 'Matière', ex2_new_subj: '+ Nouvelle', ex2_subj_ph: 'Nom de la matière', ex2_date: 'Date', ex2_name: 'Nom', ex2_name_ph: 'Partiel',
      ex2_ch: 'Chapitres', ex2_ch_hint: 'un par ligne, ou un nombre', ex2_ch_ph: 'Cellule\nMembranes\nRespiration', ex2_rev: 'Révisions',
      ex2_lv_none: 'Aucune', ex2_lv_light: 'Légères', ex2_lv_normal: 'Normales', ex2_lv_heavy: 'Intenses',
      ex2_in_plan: 'Dans ton Plan', ex2_n_of: '{n} séances de {m}', ex2_n_of_one: '1 séance de {m}', ex2_note: 'Dans tes heures libres. La dernière, la veille : tout revoir.', ex2_far: 'La première le {d}.',
      ex2_place: 'Placer dans le Plan', ex2_add: 'Ajouter l’examen', ex2_save: 'Enregistrer', ex2_delete: 'Supprimer l’examen',
      ex2_prem: 'Avec Premium, les séances de révision se placent seules dans ton Plan.', ex2_need: 'Choisis une matière et une date.', ex2_close: 'Fermer',
      ex2_placed: '{n} séances de {m} placées dans ton Plan.', ex2_placed_some: '{n} séances sur {k} placées : tes journées sont pleines avant l’examen.', ex2_added: 'Examen ajouté.', ex2_saved: 'Examen enregistré.',
      ex2_b_weak: '{s} : chapitres fragiles', ex2_b_all: '{s} : tout revoir', ex2_b_rev: '{s} : révision', ex2_ch_n: 'Chapitre {n}',
      ex2_weak_moved: 'Les {n} prochaines séances portent sur : {c}.', ex2_weak_moved_one: 'La prochaine séance porte sur : {c}.', ex2_no_next: 'Plus de séance prévue avant l’examen.',
      ex2_st_n: 'Pas encore', ex2_st_s: 'Fragile', ex2_st_k: 'Su', ex2_short_weak: 'Fragiles', ex2_short_all: 'Tout', ex2_short_exam: 'Examen',
    },
    en: {
      ex2_new: 'New exam', ex2_edit: 'Exam', ex2_subject: 'Subject', ex2_new_subj: '+ New', ex2_subj_ph: 'Subject name', ex2_date: 'Date', ex2_name: 'Name', ex2_name_ph: 'Midterm',
      ex2_ch: 'Chapters', ex2_ch_hint: 'one per line, or a number', ex2_ch_ph: 'Cells\nMembranes\nRespiration', ex2_rev: 'Revision',
      ex2_lv_none: 'None', ex2_lv_light: 'Light', ex2_lv_normal: 'Normal', ex2_lv_heavy: 'Heavy',
      ex2_in_plan: 'In your Plan', ex2_n_of: '{n} sessions of {m}', ex2_n_of_one: '1 session of {m}', ex2_note: 'In your free hours. The last one is the eve: everything.', ex2_far: 'The first on {d}.',
      ex2_place: 'Place in Plan', ex2_add: 'Add the exam', ex2_save: 'Save', ex2_delete: 'Delete the exam',
      ex2_prem: 'With Premium, revision sessions place themselves in your Plan.', ex2_need: 'Pick a subject and a date.', ex2_close: 'Close',
      ex2_placed: '{n} sessions of {m} placed in your Plan.', ex2_placed_some: '{n} of {k} sessions placed: your days are full before the exam.', ex2_added: 'Exam added.', ex2_saved: 'Exam saved.',
      ex2_b_weak: '{s}: weak chapters', ex2_b_all: '{s}: everything', ex2_b_rev: '{s}: revision', ex2_ch_n: 'Chapter {n}',
      ex2_weak_moved: 'The next {n} sessions now cover: {c}.', ex2_weak_moved_one: 'The next session now covers: {c}.', ex2_no_next: 'No session left before the exam.',
      ex2_st_n: 'Not yet', ex2_st_s: 'Shaky', ex2_st_k: 'Known', ex2_short_weak: 'Weak', ex2_short_all: 'All', ex2_short_exam: 'Exam',
    },
  });

  const prem = () => !!(ML.isPremium && ML.isPremium());
  const subjects = () => S.subjects || (S.subjects = []);
  const subjOf = id => subjects().find(x => x.id === id);
  const exams = () => (S.study && S.study.exams) || [];
  const daysTo = k => Math.round((ML.parseDay(k) - ML.parseDay(today())) / 864e5);
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  const nowMins = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  /* ---------- Chapters ---------- */
  const chs = x => (x && x.chapters) || [];
  const examChs = ex => { const x = subjOf(ex.subject), all = chs(x); if (!ex.chapters || !ex.chapters.length) return all; const set = new Set(ex.chapters); return all.filter(c => set.has(c.id)); };
  const upcoming = subjId => exams().filter(x => (!subjId || x.subject === subjId) && x.date && daysTo(x.date) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  const setStates = (subjId, map) => { const x = subjOf(subjId); if (!x) return; chs(x).forEach(c => { if (map[c.id] && c.st !== map[c.id]) { c.st = map[c.id]; c.at = Date.now(); } }); save(); emit('chapters', subjId); };
  // The next revision session of an exam that has not been done and is not over
  const nextBlock = ex => { const td = today(), nm = nowMins(); return S.blocks.filter(b => b.exam === ex.id && !b.done && (b.date > td || (b.date === td && b.start + b.mins > nm))).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)[0] || null; };
  const blockWhen = b => (ML.planDayLabel ? ML.planDayLabel(b.date) : b.date) + ' ' + hm(b.start);
  // « ch. 1–6 » for an exam that takes a run of the subject's chapters, else « 6 chapters »
  function chRange(ex) {
    const all = chs(subjOf(ex.subject)), mine = examChs(ex); if (!mine.length) return '';
    const idx = mine.map(c => all.indexOf(c) + 1);
    const run = idx.every((v, i) => !i || v === idx[i - 1] + 1);
    if (mine.length === all.length) return ML.tn('ex2_chs', mine.length);
    return run ? t('ex2_ch_run', { a: idx[0], b: idx[idx.length - 1] }) : ML.tn('ex2_chs', mine.length);
  }
  ML.addStrings({ fr: { ex2_chs: '{n} chapitres', ex2_chs_one: '1 chapitre', ex2_ch_run: 'chap. {a} à {b}', ex2_b_ch: '{s} : {c}' }, en: { ex2_chs: '{n} chapters', ex2_chs_one: '1 chapter', ex2_ch_run: 'ch. {a}–{b}', ex2_b_ch: '{s}: {c}' } });

  /* ---------- Migration (old exams → subject + chapter ids) ---------- */
  // Deterministic ids, so two devices that migrate the same exam make the same subject and chapters and the sync merges them.
  function ensure() {
    let changed = false;
    exams().forEach(ex => {
      if (ex.v === 2 && ex.subject && Array.isArray(ex.chapters)) return;
      let x = ex.subject && subjOf(ex.subject);
      if (!x) {
        x = subjects().find(y => norm(y.name) === norm(ex.name)) || subjOf('sj-' + ex.id);
        if (!x) { x = ML.subjectAdd ? ML.subjectAdd(ex.name || t('ex2_edit'), 'sj-' + ex.id) : null; if (!x) return; }
        ex.subject = x.id;
      }
      if (!Array.isArray(ex.chapters)) {
        const n = Math.max(0, Math.min(60, Math.round(+ex.chapters || 0)));
        x.chapters = chs(x);
        for (let k = x.chapters.length + 1; k <= n; k++) x.chapters.push({ id: 'ch-' + x.id + '-' + k, name: t('ex2_ch_n', { n: k }), st: 'n' });
        ex.chapters = n ? x.chapters.slice(0, n).map(c => c.id) : [];
      }
      if (ex.title == null) ex.title = norm(ex.name) === norm(x.name) ? '' : ex.name;
      if (!ex.level) ex.level = ex.blocks && ex.blocks.length ? 'normal' : 'none';
      ex.v = 2; changed = true;
    });
    if (changed) save();
    return changed;
  }

  /* ---------- Spreading the revision ---------- */
  const LV = { light: [30, 45], normal: [60, 60], heavy: [90, 90] }; // minutes per chapter, length of a session
  const NOCH = { light: 240, normal: 480, heavy: 720 }; // total minutes when no chapters are given
  const r15 = m => Math.round(m / 15) * 15;
  // The sessions to place: offsets from the exam (1 = the eve), what each covers (chapter indexes) and its kind
  function spread(date, C, level) {
    const left = date ? daysTo(date) : 0; if (left < 1 || !LV[level]) return null;
    const [perCh, len] = LV[level], total = C ? C * perCh : NOCH[level];
    const first = left <= 2 ? left : left - 1; // from tomorrow, or from today when the exam is that close
    let learn = Math.max(1, Math.ceil(total / len)), weak = C >= 4 && learn >= 3 ? 1 : 0, eve = C >= 2 ? 1 : 0;
    const window = Math.min(first, Math.max(21, Math.ceil((learn + weak + eve) * 1.5)));
    let n = Math.min(learn + weak + eve, window);
    if (n < learn + weak + eve) { if (n <= 2) weak = 0; if (n <= 1) eve = 0; learn = Math.max(0, n - weak - eve); if (!learn) { learn = 1; eve = 0; weak = 0; n = 1; } }
    const per = Math.min(180, Math.max(30, r15((total + (weak + eve) * len) / n)));
    const offs = n === 1 ? [1] : Array.from({ length: n }, (_, i) => Math.round(window - i * (window - 1) / (n - 1)));
    const items = [];
    for (let i = 0; i < learn; i++) {
      let ix = [];
      if (C && learn <= C) { for (let c = Math.floor(i * C / learn); c < Math.floor((i + 1) * C / learn); c++) ix.push(c); }
      else if (C) ix = [i % C];
      items.push({ kind: 'learn', ix });
    }
    if (weak) items.push({ kind: 'weak', ix: [] });
    if (eve) items.push({ kind: 'all', ix: [] });
    items.forEach((it, i) => { it.off = offs[i]; });
    return { items, per };
  }
  const shortNames = names => (names.length <= 2 ? names.join(', ') : names[0] + ' … ' + names[names.length - 1]);
  function titleOf(it, sname, chObjs) {
    if (it.kind === 'weak') return t('ex2_b_weak', { s: sname });
    if (it.kind === 'all') return t('ex2_b_all', { s: sname });
    return it.ix.length ? t('ex2_b_ch', { s: sname, c: shortNames(it.ix.map(i => chObjs[i].name)) }) : t('ex2_b_rev', { s: sname });
  }
  function place(ex) {
    const x = subjOf(ex.subject), list = examChs(ex), sp = spread(ex.date, list.length, ex.level); if (!sp || !x) return { n: 0, k: 0 };
    let n = 0;
    sp.items.forEach(it => {
      const b = ML.planBlock ? ML.planBlock(addDays(ex.date, -it.off), sp.per, titleOf(it, x.name, list), { color: 8, exam: ex.id, chapters: it.ix.map(i => list[i].id), xk: it.kind }) : null;
      if (b) { ex.blocks.push(b.id); n++; }
    });
    return { n, k: sp.items.length, per: sp.per };
  }
  const unplace = ex => { const td = today(); S.blocks = S.blocks.filter(b => !(b.exam === ex.id && !b.done && b.date >= td)); ex.blocks = (ex.blocks || []).filter(id => S.blocks.some(b => b.id === id)); };
  // After a mock exam: the next sessions of the exam (not the eve) take the weak chapters, two per session
  function weakToNext(exId, ids) {
    const ex = exams().find(x => x.id === exId), x = ex && subjOf(ex.subject); if (!ex || !x || !ids.length) return 0;
    const td = today(), byId = new Map(chs(x).map(c => [c.id, c]));
    // sessions planned for weak chapters, or whose chapters are all known now, are taken first; then the nearest ones
    const free = b => b.xk === 'weak' || ((b.chapters || []).length && b.chapters.every(id => (byId.get(id) || {}).st === 'k'));
    const next = S.blocks.filter(b => b.exam === ex.id && !b.done && b.date >= td && b.xk !== 'all').sort((a, b) => (free(b) - free(a)) || a.date.localeCompare(b.date) || a.start - b.start);
    if (!next.length) { toast(t('ex2_no_next')); return 0; }
    const k = Math.min(next.length, Math.ceil(ids.length / 2));
    for (let i = 0; i < k; i++) {
      const part = ids.slice(Math.floor(i * ids.length / k), Math.floor((i + 1) * ids.length / k)), b = next[i];
      b.chapters = part; b.xk = 'weak'; b.title = titleOf({ kind: 'learn', ix: part.map((_, j) => j) }, x.name, part.map(id => byId.get(id)));
    }
    save(); emit('blocks'); if (ML.renderAll) ML.renderAll();
    const names = ids.map(id => (byId.get(id) || {}).name).filter(Boolean).join(', ');
    toast(k === 1 ? t('ex2_weak_moved_one', { c: names }) : t('ex2_weak_moved', { n: k, c: names }), { ms: 6000 });
    return k;
  }

  /* ---------- The New exam sheet ---------- */
  const sheet = document.createElement('div');
  sheet.className = 'pc-sheet ex2-sheet'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'x2-h');
  document.body.appendChild(sheet);
  let sh = null; // { id, subj ('+' = new), level, touched }
  const lines = () => { const v = ($('x2-ch') || {}).value || ''; return v.split('\n').map(s => s.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean); };
  const countOf = ls => (ls.length === 1 && /^\d{1,2}$/.test(ls[0]) ? Math.min(60, +ls[0]) : ls.length);
  function open({ subject = null, exam = null } = {}) {
    ensure();
    const ex = exam && exams().find(x => x.id === exam);
    const subj = ex ? ex.subject : subject || (subjects().length === 1 ? subjects()[0].id : null);
    sh = { id: ex ? ex.id : null, subj, level: ex ? ex.level || 'none' : prem() ? 'normal' : 'none', touched: !!ex };
    const chText = ex ? examChs(ex).map(c => c.name).join('\n') : chs(subjOf(subj)).map(c => c.name).join('\n');
    sheet.innerHTML = `<div class="pc-in ex2">
      <div class="pc-grab" aria-hidden="true"></div>
      <div class="ex2-hd"><h3 class="pc-h" id="x2-h">${esc(t(ex ? 'ex2_edit' : 'ex2_new'))}</h3><button type="button" class="ghost small" data-x2="close">${esc(t('ex2_close'))}</button></div>
      <div class="ex2-f"><span class="label" id="x2-sl">${esc(t('ex2_subject'))}</span>
        <div class="ex2-chips" role="radiogroup" aria-labelledby="x2-sl" id="x2-subjs"></div>
        <input type="text" id="x2-newsubj" maxlength="40" placeholder="${esc(t('ex2_subj_ph'))}" aria-label="${esc(t('ex2_subj_ph'))}" hidden></div>
      <div class="ex2-two"><label class="ex2-f"><span class="label">${esc(t('ex2_date'))}</span><input type="date" id="x2-date" min="${addDays(today(), 1)}" value="${ex ? esc(ex.date) : ''}" required></label>
        <label class="ex2-f"><span class="label">${esc(t('ex2_name'))}</span><input type="text" id="x2-name" maxlength="40" placeholder="${esc(t('ex2_name_ph'))}" value="${ex ? esc(ex.title || '') : ''}"></label></div>
      <label class="ex2-f"><span class="label">${esc(t('ex2_ch'))} <small>${esc(t('ex2_ch_hint'))}</small></span><textarea id="x2-ch" rows="6" placeholder="${esc(t('ex2_ch_ph'))}">${esc(chText)}</textarea></label>
      ${prem() ? `<div class="ex2-f"><span class="label" id="x2-ll">${esc(t('ex2_rev'))}</span><div class="ex2-chips" role="radiogroup" aria-labelledby="x2-ll" id="x2-lv"></div></div><div class="ex2-f" id="x2-prev" aria-live="polite"></div>` : `<p class="pc-hint">${esc(t('ex2_prem'))}</p>`}
      <div class="pc-foot">${ex ? `<button type="button" class="ghost small danger" id="x2-del">${esc(t('ex2_delete'))}</button>` : '<span></span>'}<button type="button" class="primary" data-x2="save" id="x2-go"></button></div>
    </div>`;
    sheet.hidden = false;
    const del = $('x2-del'); if (del) ML.armedButton(del, 'ex2_delete', () => { ML.removeExam(sh.id); toast(t('ex_deleted')); close(); });
    upd();
    const f = !subj ? null : ex ? null : $('x2-date'); if (f && !matchMedia('(pointer: coarse)').matches) f.focus();
  }
  function close() { sheet.hidden = true; sheet.innerHTML = ''; sh = null; emit('chapters'); if (ML.renderSubjects) ML.renderSubjects(); }
  function upd() {
    if (!sh) return;
    const chip = (attr, v, label, onx, c) => `<button type="button" class="chip ${onx ? 'on' : ''}" ${attr}="${esc(v)}" role="radio" aria-checked="${onx}">${c ? `<i class="te-dot" style="background:${esc(c)}"></i>` : ''}${esc(label)}</button>`;
    $('x2-subjs').innerHTML = subjects().map(x => chip('data-x2s', x.id, x.name, sh.subj === x.id, x.color)).join('') + chip('data-x2s', '+', t('ex2_new_subj'), sh.subj === '+');
    $('x2-newsubj').hidden = sh.subj !== '+';
    const lv = $('x2-lv'); if (lv) lv.innerHTML = ['none', 'light', 'normal', 'heavy'].map(k => chip('data-x2l', k, t('ex2_lv_' + k), sh.level === k)).join('');
    const go = $('x2-go'); go.textContent = t(sh.id ? 'ex2_save' : prem() && sh.level !== 'none' ? 'ex2_place' : 'ex2_add');
    preview();
  }
  function preview() {
    const box = $('x2-prev'); if (!box) return;
    const date = $('x2-date').value, sp = sh.level !== 'none' && spread(date, countOf(lines()), sh.level);
    if (!sp) { box.innerHTML = ''; return; }
    const from = Math.max(...sp.items.map(i => i.off)), cols = Math.min(from, 21), at = new Map(sp.items.map(i => [i.off, i]));
    const shortOf = it => it.kind === 'weak' ? t('ex2_short_weak') : it.kind === 'all' ? t('ex2_short_all') : it.ix.length ? (it.ix.length > 1 ? it.ix[0] + 1 + '–' + (it.ix[it.ix.length - 1] + 1) : String(it.ix[0] + 1)) : '·';
    const day = off => { const d = ML.parseDay(addDays(date, -off)); return [d.toLocaleDateString(ML.locale(), { weekday: 'narrow' }), d.getDate()]; };
    const col = off => { const it = at.get(off), [w, n] = day(off); return `<div class="ex2-d ${it ? 'on' : ''}"><em>${it && cols <= 14 ? esc(shortOf(it)) : ''}</em><i></i><span>${esc(w)}</span><span>${n}</span></div>`; };
    const offs = Array.from({ length: cols }, (_, i) => cols - i);
    const [w0, n0] = day(0);
    box.innerHTML = `<span class="label">${esc(t('ex2_in_plan'))} <small>${esc(ML.tn('ex2_n_of', sp.items.length, { m: ML.fmtMins(sp.per) }))}</small></span>
      <div class="ex2-spread" style="grid-template-columns:repeat(${cols + 1},minmax(0,1fr))" aria-hidden="true">${offs.map(col).join('')}<div class="ex2-d x" title="${esc(t('ex2_short_exam'))}"><em></em><i></i><span>${esc(w0)}</span><span>${n0}</span></div></div>
      <p class="pc-hint">${esc(t('ex2_note'))}${from > cols ? ' ' + esc(t('ex2_far', { d: ML.parseDay(addDays(date, -from)).toLocaleDateString(ML.locale(), { day: 'numeric', month: 'long' }) })) : ''}</p>`;
  }
  // Lines → chapter ids of the subject: a known name is reused, a new one is added; « 8 » means chapters 1 to 8
  // When an exam is edited, a line typed over an old one renames that chapter instead of adding a new one.
  function resolve(x, ls, oldIds = []) {
    x.chapters = chs(x);
    if (ls.length === 1 && /^\d{1,2}$/.test(ls[0])) {
      const n = Math.min(60, +ls[0]);
      for (let k = x.chapters.length + 1; k <= n; k++) x.chapters.push({ id: uid(), name: t('ex2_ch_n', { n: k }), st: 'n' });
      return x.chapters.slice(0, n).map(c => c.id);
    }
    const ids = [];
    const kept = new Set(ls.map(norm));
    ls.forEach((name, i) => {
      let c = x.chapters.find(y => norm(y.name) === norm(name));
      const o = !c && oldIds[i] && x.chapters.find(y => y.id === oldIds[i]);
      if (o && !kept.has(norm(o.name)) && !ids.includes(o.id)) { o.name = name.slice(0, 80); c = o; }
      if (!c) { c = { id: uid(), name: name.slice(0, 80), st: 'n' }; x.chapters.push(c); }
      if (!ids.includes(c.id)) ids.push(c.id);
    });
    return ids;
  }
  function submit() {
    const date = $('x2-date').value;
    let x = sh.subj && sh.subj !== '+' ? subjOf(sh.subj) : null;
    if (sh.subj === '+') { const nm = $('x2-newsubj').value.trim(); if (nm) x = subjects().find(y => norm(y.name) === norm(nm)) || ML.subjectAdd(nm); }
    if (!x || !date || daysTo(date) < 0) { toast(t('ex2_need')); return; }
    const title = $('x2-name').value.trim(), name = title && norm(title) !== norm(x.name) ? x.name + ' · ' + title : x.name;
    let ex = sh.id && exams().find(y => y.id === sh.id), r = null;
    const ids = resolve(x, lines(), ex && ex.subject === x.id ? examChs(ex).map(c => c.id) : []), level = prem() ? sh.level : 'none';
    S.study.exams = exams();
    if (ex) {
      const moved = ex.date !== date || ex.level !== level || ex.subject !== x.id || (ex.chapters || []).join() !== ids.join();
      Object.assign(ex, { name, title, date, subject: x.id, chapters: ids, level, v: 2 });
      const ev = S.events.find(e => e.id === ex.eventId); if (ev) { ev.title = t('ex_event', { name }); ev.date = date; }
      if (moved && prem()) { unplace(ex); if (level !== 'none') r = place(ex); }
      save(); emit('events'); if (ML.renderAll) ML.renderAll();
      toast(r && r.k ? (r.n < r.k ? t('ex2_placed_some', { n: r.n, k: r.k }) : t('ex2_placed', { n: r.n, m: ML.fmtMins(r.per) })) : t('ex2_saved'), { ms: 5000 });
    } else {
      ex = { id: uid(), name, title, date, subject: x.id, chapters: ids, level, hours: 0, deckId: null, created: Date.now(), blocks: [], eventId: uid(), v: 2 };
      S.events.push({ id: ex.eventId, title: t('ex_event', { name }), date, start: '', mins: 60, cat: 'deadline', repeat: 'none', remind: 1440, notes: '' });
      exams().push(ex);
      if (level !== 'none') r = place(ex);
      save(); emit('events'); if (ML.renderAll) ML.renderAll();
      toast(r && r.k ? (r.n < r.k ? t('ex2_placed_some', { n: r.n, k: r.k }) : t('ex2_placed', { n: r.n, m: ML.fmtMins(r.per) })) : t('ex2_added'), { ms: 5000 });
    }
    close();
  }
  sheet.addEventListener('click', e => {
    if (e.target === sheet) { close(); return; }
    const b = e.target.closest('button'); if (!b || !sh) return;
    if (b.dataset.x2 === 'close') close();
    else if (b.dataset.x2 === 'save') submit();
    else if (b.dataset.x2s) {
      const v = b.dataset.x2s, ta = $('x2-ch'); sh.subj = v;
      if (!sh.touched && ta && v !== '+') ta.value = chs(subjOf(v)).map(c => c.name).join('\n');
      upd(); if (v === '+') $('x2-newsubj').focus();
    } else if (b.dataset.x2l) { sh.level = b.dataset.x2l; upd(); }
  });
  sheet.addEventListener('input', e => { if (!sh) return; if (e.target.id === 'x2-ch') sh.touched = true; if (e.target.id === 'x2-ch' || e.target.id === 'x2-date') preview(); });
  sheet.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); submit(); }
    e.stopPropagation(); // the app's single-key shortcuts stay out of the form
  });

  ML.ex2 = { ensure, chs, examChs, upcoming, setStates, nextBlock, blockWhen, chRange, weakToNext, open, daysTo, subjOf };
  on('started', () => { if (ensure() && ML.renderAll) ML.renderAll(); });
  on('render', () => { ensure(); }); // an exam made by an older version (another device, the intro) gets its chapters
  on('lang', () => { if (!sheet.hidden && sh) upd(); });
})();
