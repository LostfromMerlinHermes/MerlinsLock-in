// Subjects (3.58, Study space): one list of subjects shared by tasks, sessions, decks and exams, with the time spent on
// each, the exams to come (a countdown also sits under the energy on the Timer screen) and the grades: weighted average
// and the mark needed to reach a target. Free. Placing the revision sessions and the mock exam stay Premium.
// 3.128 (exams v2, option B): each subject has chapters with a state (exams.js); the list shows each subject's map of
// chapters and its next exam, the subject's page opens on that map (pick chapters, Mock exam, Revise) with an Edit mode.
// S.subjects: [{ id, name, color, coef, target, grades: [{ id, label, value, max, coef, date }], chapters: [{ id, name, st, at, deck }] }]
(() => {
  'use strict';
  const { $, S, t, esc, on, save, uid, today, toast } = ML;

  ML.addStrings({
    fr: {
      tab_subjects: 'Matières', sj_new_exam: 'Nouvel examen', sj_new: 'Nouvelle matière', sj_close: 'Fermer',sj_h_exams: 'Examens', sj_h_subjects: 'Tes matières', sj_add_ph: 'Nouvelle matière (ex. Droit civil)', sj_add: 'Ajouter', sj_empty: 'Ajoute tes matières : tu verras le temps passé, tes notes et tes examens au même endroit.',
      sj_week: '{m} cette semaine', sj_total: '{m} en tout', sj_avg: 'Moyenne', sj_overall: 'Moyenne générale', sj_no_grade: 'Pas encore de note', sj_grades: 'Notes', sj_grade_label: 'Contrôle', sj_grade_value: 'Note', sj_grade_max: 'Sur', sj_coef: 'Coef', sj_add_grade: 'Ajouter la note',
      sj_target: 'Objectif', sj_next_coef: 'Coef du prochain contrôle', sj_need: 'Il te faut {n}/20 au prochain contrôle.', sj_need_done: 'Objectif déjà atteint, même avec 0 au prochain.', sj_need_no: 'Il faudrait {n}/20 : objectif hors de portée avec ce coef.',
      sj_delete: 'Supprimer la matière', sj_deck: 'Paquet lié', sj_deck_none: 'Aucun', sj_task_field: 'Matière', sj_none: 'Aucune', sj_exam_name: 'Examen', sj_exam_ph: 'Partiel de droit', sj_exam_add: 'Ajouter l’examen', sj_exam_plan: 'Placer des révisions espacées dans mon Calendrier', sj_exam_hours: 'Heures de révision', sj_exam_ch: 'Chapitres', sj_exam_ch_ph: 'Facultatif', sj_exam_prem: 'Avec Premium : des révisions espacées se placent seules dans ton Calendrier.', sj_exam_added: 'Examen ajouté au Calendrier.', sj_exam_none: 'Aucun examen à venir.', sj_countdown: '{name} · {left}', sj_today: 'aujourd’hui', sj_days: 'J-{n}',
    },
    en: {
      tab_subjects: 'Subjects', sj_new_exam: 'New exam', sj_new: 'New subject', sj_close: 'Close',sj_h_exams: 'Exams', sj_h_subjects: 'Your subjects', sj_add_ph: 'New subject (e.g. Civil law)', sj_add: 'Add', sj_empty: 'Add your subjects: time spent, grades and exams in one place.',
      sj_week: '{m} this week', sj_total: '{m} in total', sj_avg: 'Average', sj_overall: 'Overall average', sj_no_grade: 'No grade yet', sj_grades: 'Grades', sj_grade_label: 'Test', sj_grade_value: 'Grade', sj_grade_max: 'Out of', sj_coef: 'Weight', sj_add_grade: 'Add the grade',
      sj_target: 'Target', sj_next_coef: 'Weight of the next test', sj_need: 'You need {n}/20 on the next test.', sj_need_done: 'Target already reached, even with 0 on the next test.', sj_need_no: 'You would need {n}/20: out of reach with this weight.',
      sj_delete: 'Delete the subject', sj_deck: 'Linked deck', sj_deck_none: 'None', sj_task_field: 'Subject', sj_none: 'None', sj_exam_name: 'Exam', sj_exam_ph: 'Law midterm', sj_exam_add: 'Add the exam', sj_exam_plan: 'Place spaced revision in my Day', sj_exam_hours: 'Revision hours', sj_exam_ch: 'Chapters', sj_exam_ch_ph: 'Optional', sj_exam_prem: 'With Premium: spaced revision places itself in your Day.', sj_exam_added: 'Exam added to the Calendar.', sj_exam_none: 'No exam coming up.', sj_countdown: '{name} · {left}', sj_today: 'today', sj_days: 'D-{n}',
    },
  });
  ML.addStrings({
    fr: { sj_less: 'Moins', sj_all: 'Tout voir ({n})', sj_p_exam: '{name} {left}', sj_k_sheet: 'Fiche', sj_k_note: 'Note', sj_k_audio: 'Audio', sj_due: '{n} à revoir', sj_upto: 'à jour', sj_add_items: '+ Ajouter', sj_lock: 'Lock in {s}', sj_review: 'Réviser {n} cartes', sj_todo: 'À faire', sj_task_ph: 'Tâche pour {s}', sj_docs: 'Documents', sj_new_note: '+ Note', sj_docs_hint: 'Ajoute des PDF, des pages du Notebook ou des enregistrements avec « + Ajouter ». Un dossier de la Bibliothèque qui porte le nom de la matière y entre tout seul.', sj_open_n: '{n} tâches', sj_open_n_one: '1 tâche', sj_add_to: 'Ajouter à {s}', sj_add_none: 'Rien d’autre à ajouter ici.', sj_add_n: 'Ajouter {n}', sj_added: '{n} ajouté(s)', sj_grades20: 'Notes sur 20' },
    en: { sj_less: 'Less', sj_all: 'See all ({n})', sj_p_exam: '{name} {left}', sj_k_sheet: 'Sheet', sj_k_note: 'Note', sj_k_audio: 'Audio', sj_due: '{n} to review', sj_upto: 'up to date', sj_add_items: '+ Add', sj_lock: 'Lock in {s}', sj_review: 'Review {n} cards', sj_todo: 'To do', sj_task_ph: 'Task for {s}', sj_docs: 'Documents', sj_new_note: '+ Note', sj_docs_hint: 'Add PDFs, Notebook pages or recordings with “+ Add”. A Library folder named like the subject joins it on its own.', sj_open_n: '{n} tasks', sj_open_n_one: '1 task', sj_add_to: 'Add to {s}', sj_add_none: 'Nothing else to add here.', sj_add_n: 'Add {n}', sj_added: '{n} added', sj_grades20: 'Grades' },
  });
  ML.addStrings({
    fr: {
      sj2_exam: '+ Examen', sj2_subject: '+ Matière', sj2_known: '{k} sur {n} sus', sj2_next: 'prochaine séance : {w}', sj2_chapters: 'Chapitres', sj2_sel: '{n} choisis', sj2_sel_one: '1 choisi', sj2_clear: 'Effacer',
      sj2_edit: 'Modifier', sj2_done: 'Terminé', sj2_mock: 'Examen blanc', sj2_revise: 'Réviser', sj2_edit_exam: 'Modifier l’examen', sj2_hint_sel: 'Touche des chapitres pour les choisir.',
      sj2_no_ch: 'Ajoute tes chapitres, un par ligne. Chacun aura un état : pas encore, fragile, su.', sj2_ch_ph: 'Un chapitre par ligne', sj2_ch_add: 'Ajouter les chapitres', sj2_name: 'Nom de la matière', sj2_deck: 'Paquet', sj2_no_deck: 'Sans paquet',
      sj2_removed: 'Chapitre supprimé', sj2_undo: 'Annuler', sj2_up: 'Monter', sj2_more_ex: 'Autres examens', sj2_last_mock: 'Dernier examen blanc : {r}', sj2_legend: 'Légende', sj2_no_ch_short: 'Pas encore de chapitres',
    },
    en: {
      sj2_exam: '+ Exam', sj2_subject: '+ Subject', sj2_known: '{k} of {n} known', sj2_next: 'next session: {w}', sj2_chapters: 'Chapters', sj2_sel: '{n} selected', sj2_sel_one: '1 selected', sj2_clear: 'Clear',
      sj2_edit: 'Edit', sj2_done: 'Done', sj2_mock: 'Mock exam', sj2_revise: 'Revise', sj2_edit_exam: 'Edit the exam', sj2_hint_sel: 'Tap chapters to pick them.',
      sj2_no_ch: 'Add your chapters, one per line. Each one gets a state: not yet, shaky, known.', sj2_ch_ph: 'One chapter per line', sj2_ch_add: 'Add the chapters', sj2_name: 'Subject name', sj2_deck: 'Deck', sj2_no_deck: 'No deck',
      sj2_removed: 'Chapter removed', sj2_undo: 'Undo', sj2_up: 'Move up', sj2_more_ex: 'Other exams', sj2_last_mock: 'Last mock exam: {r}', sj2_legend: 'Legend', sj2_no_ch_short: 'No chapters yet',
    },
  });
  ML.defaults(() => ({ subjects: [], spaceTab: {}, firstSeen: null }));

  const COLORS = ['#5d8aa8', '#b56e8a', '#8f8a4f', '#7d6bb8', '#4f9a84', '#c0784a', '#a35d5d', '#5f7f58'];
  const list = () => S.subjects || (S.subjects = []);
  const byId = id => list().find(x => x.id === id);
  const exams = () => ((S.study && S.study.exams) || []);
  const daysTo = k => Math.round((ML.parseDay(k) - ML.parseDay(today())) / 864e5);
  const weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
  const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
  const fmt = n => (Math.round(n * 100) / 100).toLocaleString(ML.locale());
  const left = k => (daysTo(k) ? t('sj_days', { n: daysTo(k) }) : t('sj_today'));
  const X = () => ML.ex2;
  const chsOf = x => (x && x.chapters) || [];
  let addingSubj = false;

  // A new subject (also used by exams.js when an exam names one that does not exist yet)
  ML.subjectAdd = (name, id) => {
    const x = { id: id || uid(), name: String(name).slice(0, 40), color: COLORS[list().length % COLORS.length], coef: 1, target: null, nextCoef: null, grades: [], chapters: [] };
    list().push(x); save(); return x;
  };

  /* ---------- Grades ---------- */
  const on20 = g => (g.value / (g.max || 20)) * 20;
  function average(sub) {
    const gs = sub.grades || [], C = gs.reduce((a, g) => a + (g.coef || 1), 0);
    return C ? gs.reduce((a, g) => a + on20(g) * (g.coef || 1), 0) / C : null;
  }
  function overall() {
    const rows = list().map(x => [average(x), x.coef || 1]).filter(r => r[0] != null), C = rows.reduce((a, r) => a + r[1], 0);
    return C ? rows.reduce((a, r) => a + r[0] * r[1], 0) / C : null;
  }
  // The mark out of 20 needed on a next test of weight c to reach the target
  ML.neededMark = (grades, target, c) => { const C = grades.reduce((a, g) => a + (g.coef || 1), 0), sum = grades.reduce((a, g) => a + on20(g) * (g.coef || 1), 0); return (target * (C + c) - sum) / c; };
  const needText = sub => {
    if (sub.target == null || !(sub.nextCoef > 0)) return '';
    const n = ML.neededMark(sub.grades || [], sub.target, sub.nextCoef);
    return n <= 0 ? t('sj_need_done') : n > 20 ? t('sj_need_no', { n: fmt(n) }) : t('sj_need', { n: fmt(n) });
  };

  /* ---------- Time ---------- */
  const minsOf = (id, from = 0) => (S.sessions || []).reduce((a, s) => a + (s.subject === id && s.at >= from ? s.mins : 0), 0);
  const chMins = id => (S.sessions || []).reduce((a, s) => a + (s.chapters && s.chapters.includes(id) ? s.mins / s.chapters.length : 0), 0);
  on('session', s => {
    const task = s && s.taskId && S.tasks.find(x => x.id === s.taskId), sub = task && task.subject; if (!sub) return;
    const stored = S.sessions.find(x => x.at === s.at) || s; stored.subject = sub; save();
  });

  /* ---------- Tasks: a Subject field in the task's form, its name on the row ---------- */
  // 3.111: the Subject is a chip of the task form (app.js), saved from its hidden field here
  on('task:edit-save', ({ task, form }) => { const f = form.querySelector('[name=subject]'); if (f) { if (f.value) task.subject = f.value; else delete task.subject; } });
  let chained = false;
  on('started', () => { // after mail.js has chained its own badges
    if (chained) return; chained = true;
    const prev = ML.taskBadges;
    ML.taskBadges = task => { const r = prev ? prev(task) : { html: '', cls: '' }, x = task.subject && byId(task.subject); return x ? Object.assign({}, r, { html: `<span class="chip sj-chip" style="--pc:${x.color}"><i></i>${esc(x.name)}</span>${r.html || ''}` }) : r; };
    if (ML.renderTasks) ML.renderTasks();
  });

  /* ---------- Exam countdown on the Timer screen ---------- */
  const cd = document.createElement('button');
  cd.type = 'button'; cd.className = 'sj-count'; cd.id = 'sj-count'; cd.hidden = true;
  const foot = document.querySelector('.mood-foot'); if (foot) foot.append(cd);
  cd.onclick = () => { const x = nextExam(); if (x && x.subject && byId(x.subject)) ML.openSubject(x.subject); else ML.setMobileView('subjects'); };
  const nextExam = () => exams().filter(x => daysTo(x.date) >= 0).sort((a, b) => a.date.localeCompare(b.date))[0];
  function renderCount() {
    const x = nextExam(); cd.hidden = !x; if (!x) return;
    const n = daysTo(x.date);
    cd.textContent = t('sj_countdown', { name: x.name, left: n ? t('sj_days', { n }) : t('sj_today') });
    cd.classList.toggle('soon', n <= 3);
  }

  /* ---------- The chapter map ---------- */
  const ST = ['n', 's', 'k'];
  const stOf = c => (ST.includes(c.st) ? c.st : 'n');
  const squares = cs => (cs.length ? `<span class="ex2-sq" aria-hidden="true">${cs.map(c => `<i class="${stOf(c)}"></i>`).join('')}</span>` : '');
  const knownTxt = cs => t('sj2_known', { k: cs.filter(c => stOf(c) === 'k').length, n: cs.length });
  const legend = () => `<div class="ex2-legend" aria-label="${esc(t('sj2_legend'))}">${ST.slice().reverse().map(s => `<span><i class="ex2-mk ${s}"></i>${esc(t('ex2_st_' + s))}</span>`).join('')}</div>`;
  ML.chapterLegend = legend;

  /* ---------- The list ---------- */
  function rowHtml(x) {
    const ex = X().upcoming(x.id)[0], cs = ex ? X().examChs(ex) : chsOf(x), avg = average(x), nb = ex && X().nextBlock(ex);
    const line = [cs.length ? knownTxt(cs) : t('sj2_no_ch_short'), nb ? t('sj2_next', { w: X().blockWhen(nb) }) : '', !ex ? t('sj_week', { m: ML.fmtMins(minsOf(x.id, weekStart())) }) : '', !ex && avg != null ? t('sj_avg') + ' ' + fmt(avg) : ''].filter(Boolean).join(' · ');
    return `<li><button type="button" class="ex2-row" data-sjt="${x.id}" style="--pc:${x.color}">
      <span class="ex2-rh"><i class="sj-dot"></i><b>${esc(x.name)}</b>${ex ? `<span class="ex2-pill ${daysTo(ex.date) <= 3 ? 'soon' : ''}">${esc((ex.title || t('sj_exam_name')) + ' · ' + left(ex.date))}</span>` : ''}</span>
      ${squares(cs)}<small>${esc(line)}</small></button></li>`;
  }
  function gradesHtml(x) {
    return `<div class="sj-body">
        ${(x.grades || []).length ? `<ul class="sj-grades">${x.grades.map(g => `<li><span>${esc(g.label || t('sj_grade_label'))}</span><b>${fmt(g.value)}/${fmt(g.max || 20)}</b><small>${esc(t('sj_coef'))} ${fmt(g.coef || 1)}</small><button type="button" class="icon-btn" data-sj-gdel="${g.id}" data-sj="${x.id}" aria-label="${esc(t('delete'))}">✕</button></li>`).join('')}</ul>` : `<p class="hint">${esc(t('sj_no_grade'))}</p>`}
        <form class="sj-gform" data-sj-gadd="${x.id}" autocomplete="off">
          <label class="sj-gl"><span>${esc(t('sj_grade_label'))}</span><input type="text" name="label" maxlength="40"></label>
          <label><span>${esc(t('sj_grade_value'))}</span><input type="text" inputmode="decimal" name="value" required></label>
          <label><span>${esc(t('sj_grade_max'))}</span><input type="text" inputmode="decimal" name="max" value="20"></label>
          <label><span>${esc(t('sj_coef'))}</span><input type="text" inputmode="decimal" name="coef" value="1"></label>
          <button type="submit" class="small">${esc(t('sj_add_grade'))}</button>
        </form>
        <div class="sj-need"><label><span>${esc(t('sj_target'))}</span><input type="text" inputmode="decimal" data-sj-target="${x.id}" value="${x.target == null ? '' : esc(String(x.target))}"></label>
          <label><span>${esc(t('sj_next_coef'))}</span><input type="text" inputmode="decimal" data-sj-nextcoef="${x.id}" value="${x.nextCoef == null ? '' : esc(String(x.nextCoef))}"></label>
          <p class="sj-need-out" id="sj-need-${x.id}" aria-live="polite">${esc(needText(x))}</p></div>
      </div>`;
  }

  /* ---------- The subject's page (3.111, M2 of proposals/matieres-today; 3.128 the chapter map on top) ---------- */
  let pageId = null, docsCache = { id: null, list: [] }, lockCh = null, editing = false;
  const sel = new Set(), secOpen = new Set();
  const decksOf = id => ((S.study && S.study.decks) || []).filter(d => d.subject === id);
  const dueOf = id => (ML.studyDeckInfo ? decksOf(id).reduce((a, d) => a + (ML.studyDeckInfo(d.id).due || 0), 0) : 0);
  const pagesOf = id => ((S.notes && S.notes.pages) || []).filter(p => p.subject === id);
  const lecturesOf = id => (S.lectures || []).filter(l => l.subject === id);
  const tasksOf = id => S.tasks.filter(x => !x.done && x.subject === id).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
  const KIND = { pdf: 'PDF', image: 'Photo', sheet: 'sj_k_sheet' };
  function refreshDocs(id) {
    if (!ML.libDocsOf) return;
    ML.libDocsOf(id).then(list => { const was = docsCache.id === id ? docsCache.list.map(d => d.id).join() : null; docsCache = { id, list }; if (pageId === id && S.tab === 'subjects' && was !== list.map(d => d.id).join()) render(); }).catch(() => {});
  }
  const sec = (key, title, n, rows, extra = '') => {
    const open = secOpen.has(key), shown = open ? rows : rows.slice(0, 3);
    return `<section class="sjp-sec"><div class="sjp-sh"><h3>${esc(title)}${n ? ` <small>${n}</small>` : ''}</h3>${extra}</div>
      ${rows.length ? `<div class="sjp-list">${shown.join('')}</div>${rows.length > 3 ? `<button type="button" class="sjp-all" data-sjsec="${key}">${esc(open ? t('sj_less') : t('sj_all', { n: rows.length }))}</button>` : ''}` : ''}</section>`;
  };
  const CK = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5 L5 9 L10 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function mapHtml(x, ex) {
    const cs = chsOf(x);
    if (!cs.length) return `<form class="ex2-chadd" data-chadd="${x.id}" autocomplete="off"><p class="hint">${esc(t('sj2_no_ch'))}</p><textarea rows="4" maxlength="3000" placeholder="${esc(t('sj2_ch_ph'))}" aria-label="${esc(t('sj2_ch_ph'))}"></textarea><button type="submit" class="small">${esc(t('sj2_ch_add'))}</button></form>`;
    const inEx = new Set(ex ? X().examChs(ex).map(c => c.id) : cs.map(c => c.id));
    return `<div class="ex2-map">${cs.map((c, i) => `<button type="button" class="ex2-tile ${stOf(c)}${inEx.has(c.id) ? '' : ' out'}${sel.has(c.id) ? ' sel' : ''}" data-chsel="${c.id}" aria-pressed="${sel.has(c.id)}"><small>${i + 1}</small><b>${esc(c.name)}</b><small>${esc(t('ex2_st_' + stOf(c)))}</small></button>`).join('')}</div>`;
  }
  function editHtml(x) {
    const decks = (S.study && S.study.decks) || [], mine = decksOf(x.id), rest = decks.filter(d => d.subject !== x.id);
    const deckOpts = c => `<option value="">${esc(t('sj2_no_deck'))}</option>${mine.concat(rest).map(d => `<option value="${d.id}" ${c.deck === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}`;
    return `<div class="ex2-edit">
      <label class="ex2-f"><span class="label">${esc(t('sj2_name'))}</span><input type="text" maxlength="40" data-sjname="${x.id}" value="${esc(x.name)}"></label>
      <ol class="ex2-elist">${chsOf(x).map((c, i) => `<li>
        <div class="seg-toggle ex2-seg" role="group" aria-label="${esc(c.name)}">${ST.map(s => `<button type="button" data-chst="${c.id}" data-v="${s}" aria-pressed="${stOf(c) === s}" title="${esc(t('ex2_st_' + s))}"><i class="ex2-mk ${s}"></i><span class="sr">${esc(t('ex2_st_' + s))}</span></button>`).join('')}</div>
        <input type="text" maxlength="80" data-chname="${c.id}" value="${esc(c.name)}" aria-label="${esc(t('ex2_ch'))} ${i + 1}">
        ${decks.length ? `<select data-chdeck="${c.id}" aria-label="${esc(t('sj2_deck'))}">${deckOpts(c)}</select>` : ''}
        <small>${chMins(c.id) ? esc(ML.fmtMins(Math.round(chMins(c.id)))) : ''}</small>
        ${i ? `<button type="button" class="icon-btn" data-chup="${c.id}" aria-label="${esc(t('sj2_up'))}">↑</button>` : '<span></span>'}
        <button type="button" class="icon-btn" data-chdel="${c.id}" aria-label="${esc(t('delete'))}">✕</button></li>`).join('')}</ol>
      <form class="ex2-chadd" data-chadd="${x.id}" autocomplete="off"><textarea rows="2" maxlength="3000" placeholder="${esc(t('sj2_ch_ph'))}" aria-label="${esc(t('sj2_ch_ph'))}"></textarea><button type="submit" class="small">${esc(t('sj2_ch_add'))}</button></form>
      <div class="ex2-edfoot"><button type="button" class="small ghost danger" id="sj-del-${x.id}">${esc(t('sj_delete'))}</button><button type="button" class="primary small" data-sjp="edit">${esc(t('sj2_done'))}</button></div>
    </div>`;
  }
  function pageHtml(x) {
    const exs = X().upcoming(x.id), ex = exs[0], avg = average(x), due = dueOf(x.id), prem = !!(ML.isPremium && ML.isPremium());
    const cs = ex ? X().examChs(ex) : chsOf(x), nb = ex && X().nextBlock(ex);
    const last = (S.mocks || []).find(m => m.subject === x.id);
    const sub = [cs.length ? knownTxt(cs) : '', nb ? t('sj2_next', { w: X().blockWhen(nb) + ' · ' + (nb.title || '') }) : '', !ex ? t('sj_week', { m: ML.fmtMins(minsOf(x.id, weekStart())) }) : ''].filter(Boolean).join(' · ');
    const tasks = tasksOf(x.id).map(y => `<div class="sjp-row"><button type="button" class="td-ck" data-sjck="${y.id}" aria-label="${esc(t('mark_done') + ' : ' + ML.titleOf(y))}">${CK}</button><button type="button" class="sjp-t" data-sjedit="${y.id}">${esc(ML.titleOf(y))}</button><small>${esc(y.due ? ML.planDayLabel(y.due) : ML.fmtMins(y.mins))}</small></div>`);
    const docs = (docsCache.id === x.id ? docsCache.list : []).map(d => `<div class="sjp-row"><span class="sjp-tag k-${esc(d.kind)}">${esc(KIND[d.kind] && KIND[d.kind].startsWith('sj_') ? t(KIND[d.kind]) : KIND[d.kind] || 'Doc')}</span><button type="button" class="sjp-t" data-sjdoc="${d.id}">${esc(d.name)}</button></div>`)
      .concat(pagesOf(x.id).map(p => `<div class="sjp-row"><span class="sjp-tag k-note">${esc(t('sj_k_note'))}</span><button type="button" class="sjp-t" data-sjpage="${p.id}">${esc(p.title || t('rm_untitled'))}</button></div>`))
      .concat(lecturesOf(x.id).map(l => `<div class="sjp-row"><span class="sjp-tag k-audio">${esc(t('sj_k_audio'))}</span><button type="button" class="sjp-t" data-sjlec="${l.id}">${esc(l.title)}</button></div>`));
    const decks = decksOf(x.id).map(d => { const n = ML.studyDeckInfo ? ML.studyDeckInfo(d.id).due : 0; return `<div class="sjp-row"><span class="sjp-tag k-deck">${esc(t('tab_cards'))}</span><button type="button" class="sjp-t" data-sjdeck="${d.id}">${esc(d.name)}</button><small>${n ? esc(t('sj_due', { n })) : esc(t('sj_upto'))}</small></div>`; });
    const others = exs.slice(1).map(e => `<div class="sjp-row"><b class="sjp-cd">${esc(left(e.date))}</b><button type="button" class="sjp-t" data-sjex="${e.id}">${esc(e.title || e.name)}</button><small>${esc(ML.parseDay(e.date).toLocaleDateString(ML.locale(), { day: 'numeric', month: 'short' }))}</small></div>`);
    const nSel = sel.size;
    return `<div class="sj sjp ex2-page" style="--pc:${x.color}">
      <div class="sjp-top"><button type="button" class="ghost small" data-sjp="back">‹ ${esc(t('tab_subjects'))}</button>${editing ? '' : `<button type="button" class="ghost small" data-sjp="edit">${esc(t('sj2_edit'))}</button>`}</div>
      <div class="ex2-main">
        <div class="ex2-band"><h2>${esc(x.name)}</h2>
          ${ex ? `<button type="button" class="ex2-exam" data-sjex="${ex.id}" aria-label="${esc(t('sj2_edit_exam'))}"><b class="ex2-cd ${daysTo(ex.date) <= 3 ? 'soon' : ''}">${esc(left(ex.date))}</b><span>${esc([ex.title || t('sj_exam_name'), ML.parseDay(ex.date).toLocaleDateString(ML.locale(), { weekday: 'short', day: 'numeric', month: 'short' }), X().chRange(ex)].filter(Boolean).join(' · '))}</span></button>`
            : `<button type="button" class="ghost small ex2-addex" data-sjp="exam">${esc(t('sj2_exam'))}</button>`}
          ${sub ? `<small>${esc(sub)}</small>` : ''}
          ${last ? `<small>${esc(t('sj2_last_mock', { r: last.label || (last.n ? last.score + '/' + last.n : '') }))}</small>` : ''}</div>
        ${editing ? editHtml(x) : `${chsOf(x).length ? `<div class="ex2-mh"><h3>${esc(t('sj2_chapters'))}</h3>${nSel ? `<span>${esc(ML.tn('sj2_sel', nSel))}</span><button type="button" class="link" data-sjp="clear">${esc(t('sj2_clear'))}</button>` : `<span>${esc(t('sj2_hint_sel'))}</span>`}</div>` : ''}
          ${mapHtml(x, ex)}
          ${chsOf(x).length ? legend() : ''}
          <div class="td-btns ex2-acts"><button type="button" class="primary" data-sjp="mock">${esc(t('sj2_mock'))}</button><button type="button" class="ghost" data-sjp="lock">${esc(t('sj2_revise'))}</button>${due && prem ? `<button type="button" class="ghost" data-sjp="review" aria-label="${esc(t('sj_review', { n: due }))}">${esc(t('tab_cards') + ' · ' + due)}</button>` : ''}</div>`}
      </div>
      <div class="ex2-side">
        ${sec('tasks', t('sj_todo'), tasks.length, tasks)}
        <form class="sjp-add" data-sjtask="${x.id}" autocomplete="off"><input type="text" maxlength="120" placeholder="${esc(t('sj_task_ph', { s: x.name }))}" aria-label="${esc(t('sj_task_ph', { s: x.name }))}"><button type="submit" class="small">${esc(t('sj_add'))}</button></form>
        ${sec('docs', t('sj_docs'), docs.length, docs, `<span class="ex2-sh-btns"><button type="button" class="ghost small" data-sjp="note">${esc(t('sj_new_note'))}</button><button type="button" class="ghost small" data-sjp="add">${esc(t('sj_add_items'))}</button></span>`)}
        ${!docs.length ? `<p class="hint sjp-hint">${esc(t('sj_docs_hint'))}</p>` : ''}
        ${decks.length ? sec('decks', t('tab_cards'), decks.length, decks) : ''}
        ${others.length ? sec('exams', t('sj2_more_ex'), others.length, others) : ''}
        ${ML.sharedHtml ? ML.sharedHtml(x) : ''}
        <details class="sjp-grades"${secOpen.has('grades') ? ' open' : ''}><summary data-sjsum="grades">${esc(t('sj_grades20'))}${avg != null ? ` · ${esc(t('sj_avg'))} <b>${fmt(avg)}</b>` : ''}</summary>${gradesHtml(x)}</details>
      </div>
    </div>`;
  }
  ML.renderSubjects = () => { if (S.tab === 'subjects') ML.keepInputs($('subjects'), render); };
  ML.openSubject = id => { if (!byId(id)) return; pageId = id; secOpen.clear(); sel.clear(); editing = false; ML.setTab('subjects'); render(); refreshDocs(id); scrollTo(0, 0); };
  // M3: one tile per subject at the top of the Study home, with what is pressing (exam, cards to review)
  ML.subjectTiles = () => {
    if (!list().length) return '';
    const prem = !!(ML.isPremium && ML.isPremium());
    return `<div class="sj-tiles">${list().map(x => {
      const ex = X().upcoming(x.id)[0], due = prem ? dueOf(x.id) : 0, open = tasksOf(x.id).length;
      const bits = [ex ? t('sj_p_exam', { name: ex.title || ex.name, left: left(ex.date) }) : '', due ? t('sj_due', { n: due }) : '', !ex && !due && open ? ML.tn('sj_open_n', open) : ''].filter(Boolean).join(' · ');
      return `<button type="button" class="sj-tile" data-sjt="${x.id}" style="--pc:${x.color}"><b>${esc(x.name)}</b><small>${esc(bits || t('sj_week', { m: ML.fmtMins(minsOf(x.id, weekStart())) }))}</small></button>`;
    }).join('')}</div>`;
  };
  // A small menu to pick a subject (library documents, the Add sheet)
  ML.subjectPick = (anchor, cur, apply) => {
    if (!ML.planPop) return;
    const it = (v, label, onx, c) => `<button type="button" class="pp-it ${onx ? 'on' : ''}" data-pv="${esc(JSON.stringify(v))}">${c ? `<i class="te-dot" style="background:${esc(c)}"></i>` : ''}<span>${esc(label)}</span></button>`;
    ML.planPop(anchor, `<div class="pp-list">${list().map(x => it(x.id, x.name, x.id === cur, x.color)).join('')}${it(null, t('sj_none'), !cur)}</div>`, apply);
  };
  on('session', s => { // a Lock in started from a subject's page counts for it, and for the chapters picked there
    if (!lockCh) return; const stored = S.sessions.find(x => x.at === s.at) || s;
    if (!stored.subject) stored.subject = lockCh.subject;
    if (lockCh.chapters.length && !stored.chapters) stored.chapters = lockCh.chapters;
    save(); lockCh = null;
  });
  on('lib:subject', () => { if (pageId) refreshDocs(pageId); });

  /* ---------- « Ajouter » (D3): pick existing documents, pages, decks and recordings for the subject ---------- */
  const add = document.createElement('div'); add.className = 'pc-sheet sj-addsheet'; add.hidden = true; add.setAttribute('role', 'dialog'); add.setAttribute('aria-modal', 'true');
  document.body.appendChild(add);
  let addTab = 'lib', addSel = new Set(), addDocs = [];
  function renderAdd() {
    const x = byId(pageId); if (!x) { add.hidden = true; return; }
    const sj = id => { const s = id && byId(id); return s ? s.name : ''; };
    const rows = addTab === 'lib' ? addDocs.filter(d => (ML.libSubjectOf ? ML.libSubjectOf(d) : d.subject) !== x.id).map(d => [d.id, d.name, sj(ML.libSubjectOf ? ML.libSubjectOf(d) : d.subject)])
      : addTab === 'notes' ? ((S.notes && S.notes.pages) || []).filter(p => p.subject !== x.id).slice(0, 80).map(p => [p.id, p.title || t('rm_untitled'), sj(p.subject)])
      : addTab === 'decks' ? ((S.study && S.study.decks) || []).filter(d => d.subject !== x.id).map(d => [d.id, d.name, sj(d.subject)])
      : (S.lectures || []).filter(l => l.subject !== x.id).map(l => [l.id, l.title, sj(l.subject)]);
    const tabs = [['lib', t('nav_lib')], ['notes', t('tab_notes')], ['decks', t('tab_cards')], ['lect', t('tab_lectures')]];
    add.innerHTML = `<div class="pc-in">
      <div class="pc-grab" aria-hidden="true"></div>
      <h3 class="pc-h">${esc(t('sj_add_to', { s: x.name }))}</h3>
      <div class="pc-days" role="tablist">${tabs.map(([k, l]) => `<button type="button" class="chip ${k === addTab ? 'on' : ''}" data-sjatab="${k}" role="tab" aria-selected="${k === addTab}">${esc(l)}</button>`).join('')}</div>
      ${rows.length ? `<div class="sja-list">${rows.map(([id, name, other]) => `<label class="sja-row"><input type="checkbox" data-sjasel="${esc(id)}" ${addSel.has(addTab + ':' + id) ? 'checked' : ''}><span>${esc(name)}</span>${other ? `<small>${esc(other)}</small>` : ''}</label>`).join('')}</div>` : `<p class="pc-hint">${esc(t('sj_add_none'))}</p>`}
      <div class="pc-foot"><button type="button" class="ghost small" data-sjaclose="1">${esc(t('close'))}</button><button type="button" class="primary small" data-sjago="1" ${addSel.size ? '' : 'disabled'}>${esc(addSel.size ? t('sj_add_n', { n: addSel.size }) : t('sj_add'))}</button></div>
    </div>`;
  }
  function openAdd() {
    addSel = new Set(); addTab = 'lib'; add.hidden = false; renderAdd();
    if (ML.libDocs) ML.libDocs().then(d => { addDocs = d || []; if (!add.hidden) renderAdd(); }).catch(() => {});
  }
  add.addEventListener('click', e => {
    if (e.target === add || e.target.closest('[data-sjaclose]')) { add.hidden = true; return; }
    const tb = e.target.closest('[data-sjatab]'); if (tb) { addTab = tb.dataset.sjatab; renderAdd(); return; }
    if (e.target.closest('[data-sjago]')) {
      const id = pageId;
      addSel.forEach(k => {
        const [kind, v] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
        if (kind === 'lib' && ML.libSetSubject) ML.libSetSubject(v, id);
        if (kind === 'notes') { const p = (S.notes.pages || []).find(y => y.id === v); if (p) p.subject = id; }
        if (kind === 'decks') { const d = (S.study.decks || []).find(y => y.id === v); if (d) d.subject = id; }
        if (kind === 'lect') { const l = (S.lectures || []).find(y => y.id === v); if (l) l.subject = id; }
      });
      toast(t('sj_added', { n: addSel.size })); add.hidden = true; save(); render(); setTimeout(() => refreshDocs(id), 50);
    }
  });
  add.addEventListener('change', e => { const c = e.target.closest('[data-sjasel]'); if (!c) return; const k = addTab + ':' + c.dataset.sjasel; c.checked ? addSel.add(k) : addSel.delete(k); const go = add.querySelector('[data-sjago]'); go.disabled = !addSel.size; go.textContent = addSel.size ? t('sj_add_n', { n: addSel.size }) : t('sj_add'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !add.hidden) { e.stopPropagation(); add.hidden = true; } }, true);

  function render() {
    const root = $('subjects'); if (!root) return;
    if (X()) X().ensure();
    if (pageId && byId(pageId)) {
      const x = byId(pageId);
      [...sel].forEach(id => { if (!chsOf(x).some(c => c.id === id)) sel.delete(id); });
      root.innerHTML = pageHtml(x);
      const b = $('sj-del-' + x.id); if (b) ML.armedButton(b, 'sj_delete', () => { removeSubject(x.id); });
      return;
    }
    pageId = null; editing = false;
    const avg = overall(), any = list().some(x => chsOf(x).length);
    root.innerHTML = `<div class="sj ex2-home">
      <div class="ex2-top">${avg != null ? `<span class="sj-overall">${esc(t('sj_overall'))} <b>${fmt(avg)}</b></span>` : ''}
        <span class="ex2-top-btns">${list().length ? `<button type="button" class="ghost small" data-sjplus="subj" aria-expanded="${addingSubj}">${esc(addingSubj ? t('sj_close') : t('sj2_subject'))}</button>` : ''}<button type="button" class="ghost small" data-sjp2="exam">${esc(t('sj2_exam'))}</button></span></div>
      ${list().length ? `<ul class="ex2-rows">${list().map(rowHtml).join('')}</ul>` : `<p class="hint">${esc(t('sj_empty'))}</p>`}
      ${any ? legend() : ''}
      ${addingSubj || !list().length ? `<form class="sj-add" id="sj-add" autocomplete="off"><input type="text" id="sj-add-in" maxlength="40" placeholder="${esc(t('sj_add_ph'))}" aria-label="${esc(t('sj_add_ph'))}" required><button type="submit" class="small">${esc(t('sj_add'))}</button></form>` : ''}
      ${ML.sharedJoinHtml ? ML.sharedJoinHtml() : ''}
    </div>`;
  }
  function removeSubject(id) {
    S.subjects = list().filter(x => x.id !== id);
    S.tasks.forEach(x => { if (x.subject === id) delete x.subject; });
    ((S.study && S.study.decks) || []).forEach(d => { if (d.subject === id) delete d.subject; });
    exams().filter(x => x.subject === id).forEach(x => ML.removeExam(x.id)); // an exam has no meaning without its subject's chapters
    if (pageId === id) pageId = null;
    ((S.notes && S.notes.pages) || []).forEach(p => { if (p.subject === id) delete p.subject; });
    (S.lectures || []).forEach(l => { if (l.subject === id) delete l.subject; });
    save(); render(); ML.renderAll();
  }
  // Revise: a Lock in on the picked chapters (or the weakest of the exam), worked wherever the student likes
  function revise(x) {
    const ex = X().upcoming(x.id)[0], pool = ex ? X().examChs(ex) : chsOf(x);
    let picked = chsOf(x).filter(c => sel.has(c.id));
    if (!picked.length) { const w = pool.find(c => stOf(c) === 'n') || pool.find(c => stOf(c) === 's'); if (w) picked = [w]; }
    const title = picked.length ? t('ex2_b_ch', { s: x.name, c: picked.map(c => c.name).join(', ') }).slice(0, 120) : x.name;
    const y = !picked.length && tasksOf(x.id)[0];
    if (y) { ML.lockIn({ taskId: y.id, mins: y.mins }); return; }
    if (ML.lockIn({ title, mins: S.focusMins || 25 })) lockCh = { subject: x.id, chapters: picked.map(c => c.id) };
  }
  const root = $('subjects');
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.sjplus) { addingSubj = !addingSubj; render(); const f = addingSubj && $('sj-add-in'); if (f) f.focus(); return; }
    if (d.sjp2 === 'exam') { X().open({}); return; }
    if (d.sjt) { ML.openSubject(d.sjt); return; }
    if (d.sjex) { X().open({ exam: d.sjex }); return; }
    if (d.chsel) { sel.has(d.chsel) ? sel.delete(d.chsel) : sel.add(d.chsel); render(); return; }
    const x = byId(pageId);
    if (x && d.chst) { const c = chsOf(x).find(y => y.id === d.chst); if (c) { c.st = d.v; c.at = Date.now(); save(); render(); } return; }
    if (x && d.chup) { const cs = chsOf(x), i = cs.findIndex(y => y.id === d.chup); if (i > 0) { [cs[i - 1], cs[i]] = [cs[i], cs[i - 1]]; save(); render(); } return; }
    if (x && d.chdel) {
      const cs = chsOf(x), i = cs.findIndex(y => y.id === d.chdel); if (i < 0) return;
      const [c] = cs.splice(i, 1); sel.delete(c.id); save(); render();
      toast(t('sj2_removed'), { action: { label: t('sj2_undo'), fn: () => { const y = byId(x.id); if (y) { y.chapters = chsOf(y); y.chapters.splice(Math.min(i, y.chapters.length), 0, c); save(); render(); } } } });
      return;
    }
    if (d.sjp) {
      if (!x) return;
      if (d.sjp === 'back') { pageId = null; editing = false; render(); scrollTo(0, 0); }
      else if (d.sjp === 'edit') { editing = !editing; render(); }
      else if (d.sjp === 'clear') { sel.clear(); render(); }
      else if (d.sjp === 'exam') X().open({ subject: x.id });
      else if (d.sjp === 'mock') { if (ML.mockOpen) ML.mockOpen(x.id, [...sel]); }
      else if (d.sjp === 'lock') revise(x);
      else if (d.sjp === 'add') openAdd();
      else if (d.sjp === 'note' && ML.notesNew) ML.notesNew(x.name, x.id);
      else if (d.sjp === 'review') { const dk = decksOf(x.id).find(y => ML.studyDeckInfo(y.id).due) || decksOf(x.id)[0]; if (dk) { ML.setTab('study'); ML.studyReview(dk.id); } }
      return;
    }
    if (d.sjck) { const y = S.tasks.find(z => z.id === d.sjck); if (y) { b.classList.add('on'); setTimeout(() => { ML.completeTask(y); save(); ML.renderAll(); render(); }, ML.reducedMotion() ? 0 : 260); } return; }
    if (d.sjedit) { ML.setTab('plan'); if (ML.editTask) ML.editTask(d.sjedit); return; }
    if (d.sjdoc) { if (ML.libOpen) ML.libOpen(d.sjdoc); return; }
    if (d.sjpage) { if (ML.notesOpen) ML.notesOpen(d.sjpage); return; }
    if (d.sjlec) { if (ML.lectureOpen) ML.lectureOpen(d.sjlec); return; }
    if (d.sjdeck) { const n = ML.studyDeckInfo ? ML.studyDeckInfo(d.sjdeck).due : 0; ML.setTab('study'); if (n && ML.studyReview) ML.studyReview(d.sjdeck); return; }
    if (d.sjsec) { secOpen.has(d.sjsec) ? secOpen.delete(d.sjsec) : secOpen.add(d.sjsec); render(); return; }
    if (d.sjGdel) { const y = byId(d.sj); if (y) { y.grades = y.grades.filter(g => g.id !== d.sjGdel); save(); render(); } }
  });
  root.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (f.dataset.chadd) { // chapters, one per line
      const x = byId(f.dataset.chadd), ta = f.querySelector('textarea'); if (!x || !ta) return;
      const names = ta.value.split('\n').map(s => s.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean).slice(0, 60); if (!names.length) return;
      x.chapters = chsOf(x); names.forEach(n => x.chapters.push({ id: uid(), name: n.slice(0, 80), st: 'n' })); save(); render();
      return;
    }
    if (f.dataset.sjtask) { // a task for this subject, for today unless the line says otherwise (« demain 14h 45min »)
      const inp = f.querySelector('input'), raw = inp.value.trim(); if (!raw) return;
      const q = ML.parseQuick ? ML.parseQuick(raw) : {};
      S.tasks = S.tasks.filter(x => !x.sample);
      const task = { id: uid(), title: q.title || raw, mins: q.mins || 25, pri: q.pri || 'med', done: false, created: Date.now(), subject: f.dataset.sjtask, due: q.due || today() };
      if (q.project) task.project = q.project;
      S.tasks.push(task); save(); ML.emit('task:added', task);
      if (q.at != null && ML.placeTaskAt) ML.placeTaskAt(task, task.due, q.at); else ML.renderAll();
      render(); const again = root.querySelector('[data-sjtask] input'); if (again) again.focus();
      return;
    }
    if (f.id === 'sj-add') {
      const v = $('sj-add-in').value.trim(); if (!v) return;
      ML.subjectAdd(v); addingSubj = false; render(); return;
    }
    if (f.dataset.sjGadd) {
      const x = byId(f.dataset.sjGadd), value = num(f.value.value), max = num(f.max.value) || 20, coef = num(f.coef.value) || 1;
      if (!x || value == null || value < 0 || value > max) { f.value.focus(); return; }
      (x.grades = x.grades || []).push({ id: uid(), label: f.label.value.trim(), value, max, coef, date: today() }); save(); render();
    }
  });
  root.addEventListener('input', e => {
    const d = e.target.dataset;
    if (d.sjname) { const x = byId(d.sjname), v = e.target.value.trim(); if (x && v) { x.name = v.slice(0, 40); save(); } return; }
    if (d.chname) { const x = byId(pageId), c = x && chsOf(x).find(y => y.id === d.chname), v = e.target.value.trim(); if (c && v) { c.name = v.slice(0, 80); save(); } return; }
    if (!d.sjTarget && !d.sjNextcoef) return;
    const x = byId(d.sjTarget || d.sjNextcoef); if (!x) return;
    if (d.sjTarget) x.target = num(e.target.value); else x.nextCoef = num(e.target.value);
    save(); const o = $('sj-need-' + x.id); if (o) o.textContent = needText(x);
  });
  root.addEventListener('change', e => {
    const d = e.target.dataset;
    if (d.chdeck) { const x = byId(pageId), c = x && chsOf(x).find(y => y.id === d.chdeck); if (c) { if (e.target.value) c.deck = e.target.value; else delete c.deck; save(); } }
  });
  root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.ctrlKey && e.target.closest('[data-chadd]')) { e.preventDefault(); e.target.closest('form').requestSubmit(); } });

  root.addEventListener('toggle', e => { const dt = e.target.closest && e.target.closest('details.sjp-grades'); if (!dt) return; dt.open ? secOpen.add('grades') : secOpen.delete('grades'); }, true);
  on('tab', n => { if (n === 'subjects') { render(); if (pageId) refreshDocs(pageId); } });
  on('render', () => { renderCount(); if (S.tab === 'subjects') ML.keepInputs($('subjects'), render); });
  on('chapters', () => { renderCount(); if (S.tab === 'subjects') ML.keepInputs($('subjects'), render); });
  on('minute', renderCount);
  on('lang', () => { if (S.tab === 'subjects') render(); renderCount(); });
  on('started', () => { renderCount(); if (S.tab === 'subjects') render(); });
})();
