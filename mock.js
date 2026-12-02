// Mock exam (3.59; 3.128 exams v2, Premium): a timed exam on a subject's chapters, opened from the subject's page (subjects.js).
// Cards alone are not how students revise, so there are three ways: a past paper or exercises done outside the app (the app
// keeps the time, then you rate each chapter), from memory (write all you remember for each chapter, then check it against
// your notes), and cards (questions from the decks linked to the chapters, plus fill-in sentences from the subject's documents:
// no AI, the rarest words of a sentence are the ones blanked). The result is read per chapter and sets the chapters' states;
// the weak ones can take the exam's next revision sessions. S.mocks keeps the last 20 results.
(() => {
  'use strict';
  const { $, S, t, esc, save, uid, today, toast } = ML;

  ML.addStrings({
    fr: {
      mk_h: 'Examen blanc', mk_prem: 'L’examen blanc fait partie de Premium.', mk_q: 'Question {i} sur {n}', mk_ans_ph: 'Ta réponse', mk_prev: 'Précédente', mk_next: 'Suivante', mk_finish: 'Rendre ma copie',
      mk_right: 'Juste', mk_wrong: 'Faux', mk_noans: 'Pas de réponse', mk_cards: 'Faire des cartes de mes erreurs', mk_cards_ok: '{n} cartes ajoutées au paquet « {d} ».', mk_deck: 'Erreurs d’examen blanc', mk_close: 'Fermer', mk_time: 'Temps écoulé : copie rendue.', mk_empty: 'Pas assez de questions dans ces chapitres.',
      mk2_chs: 'Chapitres', mk2_all: 'Tous', mk2_weak: 'Les plus faibles', mk2_how: 'Comment', mk2_mins: 'Minutes', mk2_n: 'Questions', mk2_start: 'Commencer', mk2_pick: 'Choisis au moins un chapitre.',
      mk2_k_paper: 'Sujet ou exercices', mk2_k_paper_d: 'Sur papier, une annale ou un PDF. L’app tient le temps, puis tu notes chaque chapitre.',
      mk2_k_memory: 'De mémoire', mk2_k_memory_d: 'Pour chaque chapitre, écris tout ce dont tu te souviens, puis compare avec tes notes.',
      mk2_k_cards: 'Cartes', mk2_k_cards_d: 'Des questions tirées des paquets liés aux chapitres.', mk2_k_cards_n: '{n} cartes', mk2_k_cards_none: 'Lie un paquet à un chapitre (Modifier) pour utiliser tes cartes.',
      mk2_cloze: 'Ajouter des phrases à trous tirées des documents de la matière',
      mk2_paper_h: 'Travaille sur ton sujet', mk2_paper_p: 'Sujet, exercices ou annale : fais-le comme le jour J, sans tes notes. Rends ta copie quand tu as fini.',
      mk2_mem_q: 'Écris tout ce dont tu te souviens sur « {c} » : idées, définitions, formules, exemples.', mk2_mem_n: 'Chapitre {i} sur {n}', mk2_mem_ph: 'Sans regarder tes notes',
      mk2_check: 'Corrige tes réponses', mk2_check_n: '{i} sur {n}', mk2_yours: 'Ta réponse', mk2_expected: 'Attendu', mk2_keys: 'Touches 1 et 2',
      mk2_res: 'Résultat', mk2_rate: 'Où en est chaque chapitre ?', mk2_rate_paper: 'Compare avec le corrigé et note chaque chapitre.', mk2_rate_mem: 'Ouvre tes notes, compare avec ce que tu as écrit, et note chaque chapitre.',
      mk2_score: 'Note (facultatif)', mk2_on: 'sur', mk2_wrote: 'Ce que tu as écrit', mk2_nothing: 'Rien d’écrit', mk2_remains: 'Ce qui reste', mk2_all_known: 'Tout est su pour ces chapitres.',
      mk2_to_next: 'Les mettre dans les prochaines séances', mk2_back: '{n} cartes ratées reviennent dans tes révisions du jour.', mk2_back_one: '1 carte ratée revient dans tes révisions du jour.', mk2_checked: '{n} chapitres notés', mk2_other: 'Autres', mk2_known_n: '{k} sur {n} sus',
    },
    en: {
      mk_h: 'Mock exam', mk_prem: 'Mock exams are part of Premium.', mk_q: 'Question {i} of {n}', mk_ans_ph: 'Your answer', mk_prev: 'Previous', mk_next: 'Next', mk_finish: 'Hand it in',
      mk_right: 'Right', mk_wrong: 'Wrong', mk_noans: 'No answer', mk_cards: 'Make cards from my mistakes', mk_cards_ok: '{n} cards added to the deck "{d}".', mk_deck: 'Mock exam mistakes', mk_close: 'Close', mk_time: 'Time is up: handed in.', mk_empty: 'Not enough questions in these chapters.',
      mk2_chs: 'Chapters', mk2_all: 'All', mk2_weak: 'Weakest', mk2_how: 'How', mk2_mins: 'Minutes', mk2_n: 'Questions', mk2_start: 'Start', mk2_pick: 'Pick at least one chapter.',
      mk2_k_paper: 'Past paper or exercises', mk2_k_paper_d: 'On paper, a past exam or a PDF. The app keeps the time, then you rate each chapter.',
      mk2_k_memory: 'From memory', mk2_k_memory_d: 'For each chapter, write all you remember, then check it against your notes.',
      mk2_k_cards: 'Cards', mk2_k_cards_d: 'Questions from the decks linked to the chapters.', mk2_k_cards_n: '{n} cards', mk2_k_cards_none: 'Link a deck to a chapter (Edit) to use your cards.',
      mk2_cloze: 'Add fill-in sentences from the subject’s documents',
      mk2_paper_h: 'Work on your paper', mk2_paper_p: 'A past exam, exercises or a test: do it as on the day, without your notes. Hand it in when you are done.',
      mk2_mem_q: 'Write all you remember about “{c}”: ideas, definitions, formulas, examples.', mk2_mem_n: 'Chapter {i} of {n}', mk2_mem_ph: 'Without looking at your notes',
      mk2_check: 'Correct your answers', mk2_check_n: '{i} of {n}', mk2_yours: 'Your answer', mk2_expected: 'Expected', mk2_keys: 'Keys 1 and 2',
      mk2_res: 'Result', mk2_rate: 'Where is each chapter?', mk2_rate_paper: 'Check against the answers and rate each chapter.', mk2_rate_mem: 'Open your notes, compare with what you wrote, and rate each chapter.',
      mk2_score: 'Mark (optional)', mk2_on: 'out of', mk2_wrote: 'What you wrote', mk2_nothing: 'Nothing written', mk2_remains: 'What remains', mk2_all_known: 'Everything is known for these chapters.',
      mk2_to_next: 'Put them in the next sessions', mk2_back: '{n} missed cards are back in today’s review.', mk2_back_one: '1 missed card is back in today’s review.', mk2_checked: '{n} chapters rated', mk2_other: 'Other', mk2_known_n: '{k} of {n} known',
    },
  });
  ML.defaults(() => ({ mocks: [] }));

  /* ---------- Fill-in-the-blank from a text ---------- */
  const STOP = new Set('alors aussi autre autres avant avec avoir cette cela celle celles celui ceux comme comment dans depuis donc elle elles encore entre étaient était être faire leur leurs lorsque mais même moins notre nous parce pendant plus plusieurs pour pourquoi quand quelle quelles quelque quels sans selon sera seront sont sous tous tout toute toutes très vers votre vous about above after again against among because been before being between both could does doing down during each from further have having here into itself more most much once only other over same should some such than that their them then there these they this those through under until very were what when where which while whom will with would your'.split(' '));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const lev = (a, b) => { if (Math.abs(a.length - b.length) > 1) return 2; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
  // A blank is right when it matches once case and accents are gone; one typo is forgiven on words of 6 letters or more
  ML.mockCheck = (given, expected) => { const a = norm(given), b = norm(expected); return !!a && (a === b || (b.length >= 6 && lev(a, b) <= 1)); };
  ML.mockCloze = (pages, count, src) => {
    const freq = new Map(), words = s => s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || [];
    pages.forEach(p => words(p || '').forEach(w => { const k = w.toLowerCase(); freq.set(k, (freq.get(k) || 0) + 1); }));
    const seen = new Set(), found = [];
    pages.forEach((p, pi) => {
      (String(p || '').match(/[^.!?\n]+[.!?]/g) || []).forEach(raw => {
        const s = raw.replace(/\s+/g, ' ').trim(); if (s.length < 50 || s.length > 240) return;
        const ws = words(s); if (ws.length < 8 || ws.join('').length / s.length < .7) return; // tables and page furniture have little running text
        let best = null, score = 0;
        ws.forEach((w, i) => {
          const k = w.toLowerCase(), isNum = /^\d{2,4}$/.test(w); if (STOP.has(k) || (!isNum && (w.length < 5 || !/^\p{L}/u.test(w)))) return;
          const n = freq.get(k), v = (n === 1 ? 2 : n <= 4 ? 3 : n <= 12 ? 1.5 : .3) + (i > 0 && /^\p{Lu}/u.test(w) ? 2 : 0) + (isNum ? 1.5 : 0) + Math.min(w.length, 12) / 12;
          if (v > score) { score = v; best = w; }
        });
        if (!best || seen.has(best.toLowerCase())) return;
        seen.add(best.toLowerCase());
        found.push({ kind: 'cloze', prompt: s.replace(best, '_____'), answer: best, src, where: pi, score });
      });
    });
    // the best ones, spread across the document rather than all from its first pages
    found.sort((a, b) => b.score - a.score);
    const buckets = new Map(); found.forEach(q => { const b = Math.floor(q.where / Math.max(1, Math.ceil(pages.length / Math.max(1, count)))); if (!buckets.has(b)) buckets.set(b, []); buckets.get(b).push(q); });
    const out = [], lists = [...buckets.values()];
    while (out.length < count && lists.some(l => l.length)) lists.forEach(l => { if (l.length && out.length < count) out.push(l.shift()); });
    return out;
  };

  /* ---------- State ---------- */
  const X = () => ML.ex2;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ST = ['n', 's', 'k'];
  const stOf = c => (ST.includes(c.st) ? c.st : 'n');
  let cfg = null, run = null, result = null, tickT = 0, phase = 'setup';
  const subj = () => cfg && X().subjOf(cfg.subj);
  const chsOf = () => ((subj() || {}).chapters || []);
  const chName = id => (chsOf().find(c => c.id === id) || {}).name || t('mk2_other');
  const DEF_MINS = { paper: 60, memory: 0, cards: 30 };
  // Cards of the picked chapters (by the deck each chapter links); with no chapter deck, the subject's decks count as « Other »
  function cardPool(ids) {
    const D = (S.study && S.study.decks) || [], C = (S.study && S.study.cards) || [], out = [];
    const linked = chsOf().filter(c => c.deck && ids.includes(c.id));
    const underOf = id => { const s = new Set([id]); let grew = true; while (grew) { grew = false; D.forEach(d => { if (d.parent && s.has(d.parent) && !s.has(d.id)) { s.add(d.id); grew = true; } }); } return s; }; // a deck and its sub-decks
    linked.forEach(c => { const under = underOf(c.deck); C.filter(k => under.has(k.deck)).forEach(k => out.push({ k, ch: c.id })); });
    if (!chsOf().some(c => c.deck)) D.filter(d => d.subject === cfg.subj).forEach(d => C.filter(k => k.deck === d.id).forEach(k => out.push({ k, ch: null })));
    const seen = new Set(); return out.filter(o => !seen.has(o.k.id) && seen.add(o.k.id));
  }

  /* ---------- The overlay ---------- */
  const ov = document.createElement('div');
  ov.className = 'overlay mk-ov'; ov.id = 'mock'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'mk-title');
  document.body.append(ov);
  const left = () => Math.max(0, (run.endAt - Date.now()) / 1000);
  const clock = s => (window.MiniView && MiniView.fmtClock ? MiniView.fmtClock(s) : Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'));

  ML.mockOpen = (subjId, picked = []) => {
    if (!(ML.isPremium && ML.isPremium())) { toast(t('mk_prem'), { ms: 4000 }); return; }
    const x = X().subjOf(subjId); if (!x) return;
    const ex = X().upcoming(subjId)[0], all = x.chapters || [];
    const ids = picked.length ? picked : (ex ? X().examChs(ex) : all).map(c => c.id);
    cfg = { subj: subjId, exam: ex ? ex.id : null, ids: new Set(ids), kind: 'paper', n: 20, mins: null, cloze: false };
    cfg.kind = cardPool([...cfg.ids]).length >= 5 && !picked.length ? 'cards' : 'paper';
    phase = 'setup'; run = null; result = null;
    ov.hidden = false; document.documentElement.classList.add('mk-on'); renderSetup();
  };
  const defMins = () => (cfg.kind === 'memory' ? Math.max(5, cfg.ids.size * 5) : DEF_MINS[cfg.kind]);
  function renderSetup() {
    const cs = chsOf(), pool = cardPool([...cfg.ids]).length, mins = cfg.mins || defMins();
    const kind = (k, extra = '') => `<label class="mk2-kind ${cfg.kind === k ? 'on' : ''}"><input type="radio" name="mk2-kind" value="${k}" ${cfg.kind === k ? 'checked' : ''}><span><b>${esc(t('mk2_k_' + k))}</b><small>${esc(t('mk2_k_' + k + '_d'))}${extra}</small></span></label>`;
    ov.innerHTML = `<div class="mk-in"><header class="mk-top"><h2 id="mk-title">${esc(t('mk_h'))} <small>${esc((subj() || {}).name || '')}</small></h2><button type="button" class="ghost small" data-mk="close">${esc(t('mk_close'))}</button></header>
      ${cs.length ? `<div class="mk2-sec"><div class="mk2-sh"><span class="label">${esc(t('mk2_chs'))}</span><span><button type="button" class="link" data-mk="all">${esc(t('mk2_all'))}</button> · <button type="button" class="link" data-mk="weak">${esc(t('mk2_weak'))}</button></span></div>
        <div class="mk2-chips">${cs.map(c => `<button type="button" class="chip ${cfg.ids.has(c.id) ? 'on' : ''}" data-mkch="${c.id}" aria-pressed="${cfg.ids.has(c.id)}"><i class="ex2-mk ${stOf(c)}"></i>${esc(c.name)}</button>`).join('')}</div></div>` : ''}
      <fieldset class="mk2-sec mk2-kinds"><legend class="label">${esc(t('mk2_how'))}</legend>
        ${kind('paper')}${kind('memory')}${kind('cards', pool ? ' ' + t('mk2_k_cards_n', { n: pool }) : '')}
        ${cfg.kind === 'cards' && !pool ? `<p class="hint">${esc(t('mk2_k_cards_none'))}</p>` : ''}</fieldset>
      <div class="mk2-row">${cfg.kind === 'cards' ? `<label><span>${esc(t('mk2_n'))}</span><select id="mk-n">${[10, 20, 30].map(v => `<option ${v === cfg.n ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` : ''}
        <label><span>${esc(t('mk2_mins'))}</span><input type="number" id="mk-mins" min="1" max="300" value="${mins}" inputmode="numeric"></label></div>
      ${cfg.kind === 'cards' ? `<label class="mk2-opt"><input type="checkbox" id="mk-cloze" ${cfg.cloze ? 'checked' : ''}> ${esc(t('mk2_cloze'))}</label>` : ''}
      <div class="mk-nav"><button type="button" class="primary" data-mk="start">${esc(t('mk2_start'))}</button></div></div>`;
  }
  const keepSetup = () => { const m = $('mk-mins'), n = $('mk-n'), c = $('mk-cloze'); if (m && +m.value) cfg.mins = +m.value; if (n) cfg.n = +n.value; if (c) cfg.cloze = c.checked; };
  async function start() {
    keepSetup();
    const ids = [...cfg.ids].filter(id => chsOf().some(c => c.id === id));
    if (chsOf().length && !ids.length) { toast(t('mk2_pick')); return; }
    const mins = Math.max(1, Math.min(300, cfg.mins || defMins()));
    let items = [];
    if (cfg.kind === 'cards') {
      const cards = shuffle(cardPool(ids)).map(o => ({ kind: 'card', prompt: o.k.front, answer: o.k.back, ch: o.ch, cardId: o.k.id }));
      let blanks = [];
      if (cfg.cloze && ML.Library && ML.libDocsOf) {
        try {
          const mine = new Set((await ML.libDocsOf(cfg.subj)).map(d => d.id)), docs = (await ML.Library.sources()).filter(d => mine.has(d.id));
          const per = docs.length ? Math.ceil((cards.length ? cfg.n / 2 : cfg.n) / docs.length) : 0;
          blanks = docs.flatMap(d => ML.mockCloze(d.pages, per, d.name)).map(q => Object.assign(q, { ch: null }));
        } catch (e) { blanks = []; }
      }
      const part = cards.slice(0, blanks.length ? Math.max(cfg.n - blanks.length, Math.floor(cfg.n / 2)) : cfg.n);
      items = shuffle([...part, ...blanks]).slice(0, cfg.n);
      if (items.length < 3) { toast(t('mk_empty')); return; }
    } else if (cfg.kind === 'memory') items = ids.map(id => ({ kind: 'memory', ch: id, given: '' }));
    run = { kind: cfg.kind, ids, items, i: 0, endAt: Date.now() + mins * 60000, startedAt: Date.now() };
    phase = 'run'; renderRun();
    clearInterval(tickT);
    tickT = setInterval(() => { if (!run || phase !== 'run') return clearInterval(tickT); const c = $('mk-clock'); if (c) c.textContent = clock(left()); if (left() <= 0) { toast(t('mk_time'), { ms: 5000 }); finish(); } }, 1000);
  }

  /* ---------- Taking it ---------- */
  function renderRun() {
    const head = `<header class="mk-top"><h2 id="mk-title">${esc((subj() || {}).name || t('mk_h'))} <small>${esc(t('mk_h'))}</small></h2><b class="mk-clock" id="mk-clock" role="timer">${esc(clock(left()))}</b></header>`;
    if (run.kind === 'paper') {
      ov.innerHTML = `<div class="mk-in">${head}<h3 class="mk2-big">${esc(t('mk2_paper_h'))}</h3><p class="mk2-lead">${esc(t('mk2_paper_p'))}</p>
        ${run.ids.length ? `<ul class="mk2-list">${run.ids.map(id => `<li>${esc(chName(id))}</li>`).join('')}</ul>` : ''}
        <div class="mk-nav"><button type="button" id="mk-end" class="primary">${esc(t('mk_finish'))}</button></div></div>`;
      ML.armedButton($('mk-end'), 'mk_finish', () => finish());
      return;
    }
    const q = run.items[run.i], n = run.items.length, mem = run.kind === 'memory';
    ov.innerHTML = `<div class="mk-in">${head}
      <div class="mk-prog"><i style="width:${((run.i + 1) / n * 100).toFixed(1)}%"></i></div>
      <span class="label mk2-qh"><span>${esc(mem ? t('mk2_mem_n', { i: run.i + 1, n }) : t('mk_q', { i: run.i + 1, n }))}</span><span>${esc(q.ch ? chName(q.ch) : q.src || '')}</span></span>
      <p class="mk-prompt">${esc(mem ? t('mk2_mem_q', { c: chName(q.ch) }) : q.prompt)}</p>
      ${q.kind === 'cloze' ? `<input type="text" id="mk-a" class="mk-a" autocomplete="off" spellcheck="false" value="${esc(q.given || '')}" aria-label="${esc(t('mk_ans_ph'))}" placeholder="${esc(t('mk_ans_ph'))}">` : `<textarea id="mk-a" class="mk-a" rows="${mem ? 10 : 4}" aria-label="${esc(t('mk_ans_ph'))}" placeholder="${esc(t(mem ? 'mk2_mem_ph' : 'mk_ans_ph'))}">${esc(q.given || '')}</textarea>`}
      <div class="mk-nav"><button type="button" data-mk="prev" ${run.i ? '' : 'disabled'}>${esc(t('mk_prev'))}</button>${run.i < n - 1 ? `<button type="button" class="primary" data-mk="next">${esc(t('mk_next'))}</button>` : ''}<button type="button" id="mk-end" class="${run.i === n - 1 ? 'primary' : 'ghost'}">${esc(t('mk_finish'))}</button></div></div>`;
    ML.armedButton($('mk-end'), 'mk_finish', () => finish());
    const a = $('mk-a'); if (a && !matchMedia('(pointer: coarse)').matches) a.focus();
  }
  const keep = () => { const a = $('mk-a'); if (a && run && run.items[run.i]) run.items[run.i].given = a.value; };
  function finish() {
    if (!run || phase !== 'run') return;
    keep(); clearInterval(tickT);
    run.mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
    ML.addXp(Math.min(120, run.mins)); // 1 XP a minute, like a session
    run.items.forEach(q => { if (q.kind === 'cloze') q.right = ML.mockCheck(q.given, q.answer); else if (q.kind === 'card' && !String(q.given || '').trim()) q.right = false; });
    run.toCheck = run.items.map((q, i) => i).filter(i => run.items[i].kind === 'card' && run.items[i].right === undefined);
    run.ci = 0;
    if (run.toCheck.length) { phase = 'check'; renderCheck(); } else toResult();
  }
  function renderCheck() {
    const q = run.items[run.toCheck[run.ci]], n = run.toCheck.length;
    ov.innerHTML = `<div class="mk-in"><header class="mk-top"><h2 id="mk-title">${esc(t('mk2_check'))}</h2><span class="hint">${esc(t('mk2_check_n', { i: run.ci + 1, n }))}</span></header>
      <div class="mk-prog"><i style="width:${(run.ci / n * 100).toFixed(1)}%"></i></div>
      <span class="label mk2-qh"><span>${esc(q.ch ? chName(q.ch) : '')}</span></span>
      <p class="mk-prompt">${esc(q.prompt)}</p>
      <div class="mk2-ans"><span class="label">${esc(t('mk2_yours'))}</span><p>${esc(q.given)}</p></div>
      <div class="mk2-ans exp"><span class="label">${esc(t('mk2_expected'))}</span><p>${esc(q.answer)}</p></div>
      <div class="mk-nav mk2-judge"><button type="button" data-mkj="0">${esc(t('mk_wrong'))} <kbd>2</kbd></button><button type="button" class="primary" data-mkj="1">${esc(t('mk_right'))} <kbd>1</kbd></button></div></div>`;
  }
  function judge(v) { run.items[run.toCheck[run.ci]].right = v; run.ci++; if (run.ci < run.toCheck.length) renderCheck(); else toResult(); }

  /* ---------- The result ---------- */
  const rule = (a, b) => (a / b >= .8 ? 'k' : a / b >= .5 ? 's' : 'n');
  function toResult() {
    phase = 'result';
    const cs = chsOf(), per = {};
    run.items.forEach(q => { if (q.kind === 'memory') return; const k = q.ch || '_'; (per[k] = per[k] || [0, 0])[1]++; if (q.right) per[k][0]++; });
    const ids = run.kind === 'cards' ? [...new Set(run.items.map(q => q.ch).filter(Boolean))] : run.ids;
    const states = {};
    ids.forEach(id => { const c = cs.find(y => y.id === id); states[id] = per[id] ? rule(per[id][0], per[id][1]) : c ? stOf(c) : 'n'; });
    // missed cards come back for review today
    let back = 0;
    run.items.forEach(q => { if (q.kind === 'card' && !q.right && q.cardId) { const c = S.study.cards.find(x => x.id === q.cardId); if (c) { c.due = today(); back++; } } });
    if (back) save();
    result = { kind: run.kind, ids, per, states, back, items: run.items, mins: run.mins, score: null, out: null, at: Date.now(), cardsMade: false };
    renderResult();
  }
  const weakIds = () => result.ids.filter(id => result.states[id] !== 'k').sort((a, b) => ST.indexOf(result.states[a]) - ST.indexOf(result.states[b]));
  function remainsHtml() {
    const w = weakIds();
    return w.length ? `${esc(w.map(chName).join(', '))}.` : esc(t('mk2_all_known'));
  }
  function renderResult() {
    const r = result, scored = r.items.filter(q => q.kind !== 'memory'), right = scored.filter(q => q.right).length;
    const ex = r.ids.length && cfg.exam, clozeMiss = r.items.some(q => q.kind === 'cloze' && !q.right);
    const big = r.kind === 'cards' ? `<span class="mk2-score">${right} / ${scored.length}</span>`
      : r.kind === 'paper' ? `<label class="mk2-mark"><span class="label">${esc(t('mk2_score'))}</span><span><input type="text" inputmode="decimal" id="mk-sc" value="${r.score ?? ''}" aria-label="${esc(t('mk2_score'))}"> ${esc(t('mk2_on'))} <input type="text" inputmode="decimal" id="mk-out" value="${r.out ?? 20}" aria-label="${esc(t('mk2_on'))}"></span></label>` : '';
    const row = id => {
      const p = r.per[id], it = r.kind === 'memory' && r.items.find(q => q.ch === id);
      return `<li><div class="mk2-rh"><b>${esc(chName(id))}</b>${p ? `<small>${p[0]}/${p[1]}</small>` : ''}</div>
        <div class="seg-toggle mk2-seg" role="group" aria-label="${esc(chName(id))}">${ST.map(s => `<button type="button" data-mkst="${id}" data-v="${s}" aria-pressed="${r.states[id] === s}"><i class="ex2-mk ${s}"></i>${esc(t('ex2_st_' + s))}</button>`).join('')}</div>
        ${it ? `<details class="mk2-wrote"><summary>${esc(t('mk2_wrote'))}</summary><p>${it.given ? esc(it.given) : esc(t('mk2_nothing'))}</p></details>` : ''}</li>`;
    };
    ov.innerHTML = `<div class="mk-in mk-res"><header class="mk-top"><h2 id="mk-title">${esc(t('mk2_res'))} <small>${esc((subj() || {}).name || '')} · ${esc(ML.fmtMins(r.mins))}</small></h2>${big}</header>
      ${r.ids.length ? `<span class="label">${esc(t('mk2_rate'))}</span>${r.kind !== 'cards' ? `<p class="hint">${esc(t(r.kind === 'paper' ? 'mk2_rate_paper' : 'mk2_rate_mem'))}</p>` : ''}
      <ul class="mk2-res">${r.ids.map(row).join('')}</ul>
      <div class="mk2-remain"><span class="label">${esc(t('mk2_remains'))}</span><p id="mk-remain">${remainsHtml()}</p></div>` : ''}
      ${r.back ? `<p class="hint">${esc(ML.tn('mk2_back', r.back))}</p>` : ''}
      <div class="mk-nav">${clozeMiss && !r.cardsMade ? `<button type="button" data-mk="cards">${esc(t('mk_cards'))}</button>` : ''}${ex ? `<button type="button" data-mk="next" id="mk-tonext" ${weakIds().length ? '' : 'hidden'}>${esc(t('mk2_to_next'))}</button>` : ''}<button type="button" class="primary" data-mk="close">${esc(t('mk_close'))}</button></div></div>`;
  }
  function apply() {
    const r = result; if (!r) return;
    const sc = $('mk-sc'), out = $('mk-out'); if (sc) { r.score = sc.value.trim() ? parseFloat(sc.value.replace(',', '.')) : null; r.out = parseFloat((out && out.value || '20').replace(',', '.')) || 20; }
    if (r.ids.length) X().setStates(cfg.subj, r.states);
    if (r.saved) return; r.saved = true;
    const scored = r.items.filter(q => q.kind !== 'memory'), right = scored.filter(q => q.right).length;
    const label = r.kind === 'cards' ? right + '/' + scored.length : r.kind === 'paper' && r.score != null && isFinite(r.score) ? r.score + '/' + r.out : t('mk2_known_n', { k: r.ids.filter(id => r.states[id] === 'k').length, n: r.ids.length });
    S.mocks = [{ id: uid(), at: r.at, kind: r.kind, subject: cfg.subj, exam: cfg.exam, score: r.kind === 'cards' ? right : r.score, n: r.kind === 'cards' ? scored.length : r.out, mins: r.mins, label, chapters: Object.assign({}, r.states), names: [(subj() || {}).name || ''] }, ...(S.mocks || [])].slice(0, 20);
    save();
  }
  function closeAll() {
    if (phase === 'run' && run) return; // only Hand it in ends a running exam
    if (result) apply();
    cfg = null; run = null; result = null; phase = 'setup'; clearInterval(tickT); ov.hidden = true; ov.innerHTML = ''; document.documentElement.classList.remove('mk-on');
    ML.emit('chapters');
  }
  function mistakesToCards() {
    const D = S.study, name = t('mk_deck'); let deck = D.decks.find(d => d.name === name);
    const miss = result.items.filter(q => q.kind === 'cloze' && !q.right); if (!miss.length) return;
    if (!deck) { deck = { id: uid(), name, created: Date.now(), subject: cfg.subj }; D.decks.push(deck); }
    miss.forEach(q => D.cards.push({ id: uid(), deck: deck.id, front: q.prompt.slice(0, 500), back: q.answer.slice(0, 500), due: today(), ivl: 0, ease: 2.5, reps: 0, lapses: 0, created: Date.now() }));
    result.cardsMade = true; save(); toast(t('mk_cards_ok', { n: miss.length, d: name }), { ms: 6000 });
  }
  ov.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mkch) { const id = b.dataset.mkch; cfg.ids.has(id) ? cfg.ids.delete(id) : cfg.ids.add(id); keepSetup(); renderSetup(); return; }
    if (b.dataset.mkj !== undefined) { judge(b.dataset.mkj === '1'); return; }
    if (b.dataset.mkst) {
      result.states[b.dataset.mkst] = b.dataset.v;
      b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const r = $('mk-remain'); if (r) r.innerHTML = remainsHtml();
      const nx = $('mk-tonext'); if (nx) nx.hidden = !weakIds().length;
      return;
    }
    const a = b.dataset.mk;
    if (a === 'all' || a === 'weak') { keepSetup(); cfg.ids = new Set(chsOf().filter(c => a === 'all' || stOf(c) !== 'k').map(c => c.id)); renderSetup(); }
    else if (a === 'start') start();
    else if (a === 'prev' || a === 'next') {
      if (phase === 'run') { keep(); run.i += a === 'next' ? 1 : -1; renderRun(); }
      else if (phase === 'result' && a === 'next') { apply(); if (X().weakToNext(cfg.exam, weakIds())) b.disabled = true; }
    }
    else if (a === 'cards') { mistakesToCards(); b.disabled = true; }
    else if (a === 'close') closeAll();
  });
  ov.addEventListener('change', e => {
    if (e.target.name === 'mk2-kind') { keepSetup(); const was = cfg.kind; cfg.kind = e.target.value; if (cfg.mins === (was === 'memory' ? Math.max(5, cfg.ids.size * 5) : DEF_MINS[was])) cfg.mins = null; renderSetup(); }
  });
  ov.addEventListener('keydown', e => {
    if (phase === 'check' && (e.key === '1' || e.key === '2')) { e.preventDefault(); judge(e.key === '1'); }
    else if (e.key === 'Escape' && (phase === 'setup' || phase === 'result')) closeAll();
    else if (e.key === 'Enter' && e.target.id === 'mk-a' && e.target.tagName === 'INPUT' && run && run.i < run.items.length - 1) { e.preventDefault(); keep(); run.i++; renderRun(); }
    e.stopPropagation(); // the app's single-key shortcuts stay out of an exam
  });
  ML.on('lang', () => { if (!ov.hidden && phase === 'setup' && cfg) renderSetup(); });
})();
