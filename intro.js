// First launch v2 (3.122, « Le portrait » + New cards): a welcome that replaces the sign-in gate, two questions about how
// you work (each answer echoed in one « Then… » line), your tools on preview tiles, a setup summary with colours, the
// first session. The intro has its own Plum palette whatever the world. After the first session a card offers an
// account; tools left out can come back one by one with a « New » card (one per day, after a session).
// Tools are modules (ML.module): off hides their tabs and home rows (app.css), the data is kept.
(() => {
  'use strict';
  const { S, t, esc, on, save, today, uid } = ML;
  const $ = id => document.getElementById(id);

  ML.addStrings({
    en: {
      in_hi_h: 'Get one real thing done today.', in_hi_p: 'Two questions, then the app sets itself up around how you work. No account needed.',
      in_start: 'Start', in_have: 'I have an account', in_local: 'Everything stays on this device until you choose to save it.',
      in_q: 'Question {i} of {n}', in_then: 'Then', in_next: 'Next', in_back: 'Back', in_close: 'Close',
      in_q1_h: 'Where does your work usually slip?', in_q1_p: 'Pick up to two. No wrong answer.',
      in_a_start: 'Getting started', in_a_start_d: 'I wait until it’s late', in_a_start_e: 'Your sessions start at 25 minutes. Starting is easier when the end is close.',
      in_a_phone: 'My phone', in_a_phone_d: 'One notification and it’s gone', in_a_phone_e: 'If you leave the app during a session, it notices and asks you back.',
      in_a_much: 'Too much at once', in_a_much_d: 'I don’t know what comes first', in_a_much_e: 'Plan sorts your tasks and puts the next one on top.',
      in_a_steam: 'Running out of steam', in_a_steam_d: 'I’m flat by mid-afternoon', in_a_steam_e: 'Each day you pick your energy. On low days, sessions get shorter.',
      in_q2_h: 'What’s coming up in the next weeks?', in_q2_p: 'This picks your tools. You can change everything later.',
      in_c_exams: 'Exams', in_c_project: 'A big project', in_c_classes: 'Weekly classes', in_c_reading: 'Reading', in_c_job: 'A job', in_c_none: 'Nothing special',
      in_exam_l: 'First exam (optional)', in_exam_e: 'Flashcards and Plan come first, and review sessions are spread out until {date}.', in_q2_e: 'The tools that fit are ticked on the next screen.',
      in_exam_name: 'Exam',
      in_tools_h: 'Your tools', in_tools_p: 'Picked from your answers. Tap to add or remove. The timer is always there.',
      in_for_you: 'For you', in_prem: 'Premium', in_drip: 'Open the rest one by one', in_drip_d: 'As you use the app, instead of never.',
      in_pv_today: 'Today', in_pv_timer: 'Timer',
      in_set_h: 'Here’s your setup', in_set_len: '{m} min sessions', in_set_len_start: 'Because getting started is the hard part', in_set_len_d: 'You can change it before every session.',
      in_set_tools_drip: 'The rest opens one by one', in_set_tools_d: 'The rest is in Settings, Modules', in_set_none: 'Just the timer',
      in_set_exam: 'Reviews until {date}', in_set_exam_d: 'A few sessions placed in your calendar, never a pile',
      in_col: 'Your colours', in_col_worlds: 'Worlds', in_col_hint: 'Change them any time in Quick tools, top right.', in_go_first: 'Start my first session',
      in_first_h: 'What’s first?', in_first_ph: 'e.g. Biology, chapter 3', in_sugg: 'Make 10 flashcards|Plan this week|Read 20 pages|Clear my inbox',
      in_lock: 'Lock in', in_not_now: 'Not now, show me the app',
      in_acct_eye: 'Session done · {m} min', in_acct_h: 'First one done.', in_acct_p: 'Keep your setup, tasks and progress on your phone and computer? An account is free.',
      in_acct_new: 'Create account', in_acct_later: 'Not now', in_acct_have: 'I already have an account', in_acct_again: 'Asked again once, in a week. Then only in Settings, Account.',
      in_new: 'New · {i} of {n}', in_new_open: 'Open', in_new_later: 'Later', in_new_no: 'Not for me', in_new_off: '{m} is off. Turn it back on in Settings, Modules.',
      mod_plan: 'Plan', mod_plan_d: 'Your task list, sorted by your energy.', mod_cal: 'Calendar', mod_cal_d: 'Your day and week, events and exams.',
      mod_cards: 'Flashcards', mod_cards_d: 'Questions and answers that come back just before you forget them.',
      mod_lib: 'PDF reader', mod_lib_d: 'Your class PDFs and photos, highlights and recorded lectures.',
      mod_notes: 'Notes', mod_notes_d: 'Pages for your classes, with formulas and links.', mod_sounds: 'Sounds', mod_sounds_d: 'Rain, café, noise and music while you work.',
      in_w_plan: 'In Plan.', in_w_cal: 'In Plan, Schedule.', in_w_cards: 'In Study.', in_w_lib: 'In Study.', in_w_notes: 'In Study.', in_w_sounds: 'The note button at the top.', in_w_well: 'In You.', in_w_game: 'In You.',
      in_t_game: 'Game', in_t_well: 'Wellbeing',
    },
    fr: {
      in_hi_h: 'Avance vraiment sur une chose aujourd’hui.', in_hi_p: 'Deux questions, puis l’app se règle sur ta façon de travailler. Pas besoin de compte.',
      in_start: 'Commencer', in_have: 'J’ai un compte', in_local: 'Tout reste sur cet appareil tant que tu ne choisis pas de le sauvegarder.',
      in_q: 'Question {i} sur {n}', in_then: 'Alors', in_next: 'Suivant', in_back: 'Retour', in_close: 'Fermer',
      in_q1_h: 'Où est-ce que ton travail dérape, d’habitude ?', in_q1_p: 'Choisis-en deux au plus. Pas de mauvaise réponse.',
      in_a_start: 'Me lancer', in_a_start_d: 'J’attends qu’il soit tard', in_a_start_e: 'Tes séances commencent à 25 minutes. On se lance plus facilement quand la fin est proche.',
      in_a_phone: 'Mon téléphone', in_a_phone_d: 'Une notification et c’est fini', in_a_phone_e: 'Si tu quittes l’app pendant une séance, elle le voit et te fait revenir.',
      in_a_much: 'Trop de choses à la fois', in_a_much_d: 'Je ne sais pas par quoi commencer', in_a_much_e: 'Plan trie tes tâches et met la prochaine en haut.',
      in_a_steam: 'Plus d’énergie', in_a_steam_d: 'Je suis à plat en milieu d’après-midi', in_a_steam_e: 'Chaque jour tu choisis ton énergie. Les jours bas, les séances raccourcissent.',
      in_q2_h: 'Qu’est-ce qui t’attend ces prochaines semaines ?', in_q2_p: 'Ça choisit tes outils. Tu pourras tout changer ensuite.',
      in_c_exams: 'Des examens', in_c_project: 'Un gros projet', in_c_classes: 'Des cours chaque semaine', in_c_reading: 'De la lecture', in_c_job: 'Un travail', in_c_none: 'Rien de spécial',
      in_exam_l: 'Premier examen (facultatif)', in_exam_e: 'Cartes et Plan passent en premier, et les séances de révision sont réparties jusqu’au {date}.', in_q2_e: 'Les outils qui vont avec sont cochés à l’écran suivant.',
      in_exam_name: 'Examen',
      in_tools_h: 'Tes outils', in_tools_p: 'Choisis d’après tes réponses. Touche pour ajouter ou enlever. Le minuteur est toujours là.',
      in_for_you: 'Pour toi', in_prem: 'Premium', in_drip: 'Ouvrir le reste peu à peu', in_drip_d: 'Au fil de ton usage, au lieu de jamais.',
      in_pv_today: 'Aujourd’hui', in_pv_timer: 'Minuteur',
      in_set_h: 'Voici ton réglage', in_set_len: 'Séances de {m} min', in_set_len_start: 'Parce que le plus dur, c’est de commencer', in_set_len_d: 'Tu peux la changer avant chaque séance.',
      in_set_tools_drip: 'Le reste s’ouvre peu à peu', in_set_tools_d: 'Le reste est dans Réglages, Modules', in_set_none: 'Le minuteur seul',
      in_set_exam: 'Révisions jusqu’au {date}', in_set_exam_d: 'Quelques séances posées dans ton agenda, jamais une pile',
      in_col: 'Tes couleurs', in_col_worlds: 'Mondes', in_col_hint: 'Change-les quand tu veux dans Outils rapides, en haut à droite.', in_go_first: 'Lancer ma première séance',
      in_first_h: 'On commence par quoi ?', in_first_ph: 'ex. Biologie, chapitre 3', in_sugg: 'Faire 10 cartes|Planifier la semaine|Lire 20 pages|Vider mes mails',
      in_lock: 'Lock in', in_not_now: 'Pas maintenant, montre-moi l’app',
      in_acct_eye: 'Séance finie · {m} min', in_acct_h: 'La première est faite.', in_acct_p: 'Garder ton réglage, tes tâches et ta progression sur ton téléphone et ton ordinateur ? Le compte est gratuit.',
      in_acct_new: 'Créer un compte', in_acct_later: 'Pas maintenant', in_acct_have: 'J’ai déjà un compte', in_acct_again: 'Redemandé une fois, dans une semaine. Ensuite seulement dans Réglages, Compte.',
      in_new: 'Nouveau · {i} sur {n}', in_new_open: 'Ouvrir', in_new_later: 'Plus tard', in_new_no: 'Pas pour moi', in_new_off: '{m} est éteint. Rallume-le dans Réglages, Modules.',
      mod_plan: 'Plan', mod_plan_d: 'Ta liste de tâches, triée selon ton énergie.', mod_cal: 'Agenda', mod_cal_d: 'Ta journée et ta semaine, événements et examens.',
      mod_cards: 'Cartes', mod_cards_d: 'Des questions-réponses qui reviennent juste avant que tu oublies.',
      mod_lib: 'Lecteur PDF', mod_lib_d: 'Tes PDF et photos de cours, surlignages et cours enregistrés.',
      mod_notes: 'Notes', mod_notes_d: 'Des pages pour tes cours, avec formules et liens.', mod_sounds: 'Sons', mod_sounds_d: 'Pluie, café, bruit et musique pendant que tu travailles.',
      in_w_plan: 'Dans Plan.', in_w_cal: 'Dans Plan, Planning.', in_w_cards: 'Dans Étude.', in_w_lib: 'Dans Étude.', in_w_notes: 'Dans Étude.', in_w_sounds: 'Le bouton note, en haut.', in_w_well: 'Dans Toi.', in_w_game: 'Dans Toi.',
      in_t_game: 'Jeu', in_t_well: 'Bien-être',
    },
  });

  /* ---------- Tools as modules ---------- */
  // Default on for everyone who never chose (older users keep everything); the intro writes S.modules explicitly.
  [['plan', 'mod_plan', 31], ['calendar', 'mod_cal', 32], ['cards', 'mod_cards', 33], ['library', 'mod_lib', 34], ['notes', 'mod_notes', 35], ['sounds', 'mod_sounds', 36]]
    .forEach(([k, l, o]) => ML.module(k, { label: l, hint: l + '_d', order: o, def: true }));
  // A tab whose tool is off sends to the next one of its space (the tabs are hidden in CSS, shortcuts may still land there)
  const TAB_MOD = { plan: 'plan', day: 'calendar', cal: 'calendar', study: 'cards', lib: 'library', lectures: 'library', notes: 'notes' };
  let fixing = false;
  on('tab', name => {
    const m = TAB_MOD[name]; if (!m || fixing || ML.modOn(m)) return;
    const alt = ML.SPACE[name] === 'plan' ? (ML.modOn('plan') ? 'plan' : ML.modOn('calendar') ? 'day' : 'today')
      : (['notes', 'study', 'lib'].find(k => ML.modOn(TAB_MOD[k])) || 'subjects');
    fixing = true; try { ML.setTab(alt); } finally { fixing = false; }
  });

  /* ---------- The intro ---------- */
  // Tiles: key, label, preview, Premium-only, where it lives (for New cards), tab to open
  const TOOLS = [
    { k: 'plan', l: 'mod_plan', pv: 'plan', w: 'in_w_plan', tab: 'plan', at: ['[data-mnav="plan"]', '#t-list', '#t-plan'] },
    { k: 'cards', l: 'mod_cards', pv: 'card', prem: true, w: 'in_w_cards', tab: 'study', at: ['[data-mnav="study"]', '#t-study', '#sp-study'] },
    { k: 'sounds', l: 'mod_sounds', pv: 'snd', w: 'in_w_sounds', at: ['#sound-btn', '#quick-btn'] },
    { k: 'calendar', l: 'mod_cal', pv: 'cal', w: 'in_w_cal', tab: 'day', at: ['[data-mnav="plan"]', '#t-calx', '#t-plan'] },
    { k: 'library', l: 'mod_lib', pv: 'lib', prem: true, w: 'in_w_lib', tab: 'lib', at: ['[data-mnav="study"]', '#t-lib', '#sp-study'] },
    { k: 'notes', l: 'mod_notes', pv: 'note', w: 'in_w_notes', tab: 'notes', at: ['[data-mnav="study"]', '#t-notes', '#sp-study'] },
    { k: 'game', l: 'in_t_game', d: 'mod_game_d', pv: 'world', w: 'in_w_game', tab: 'grim', at: ['[data-mnav="you"]', '#t-grim', '#sp-you'] },
    { k: 'wellbeing', l: 'in_t_well', d: 'mod_well_d', pv: 'well', w: 'in_w_well', tab: 'health', at: ['[data-mnav="you"]', '#t-health', '#sp-you'] },
  ];
  const TOOL = Object.fromEntries(TOOLS.map(x => [x.k, x]));
  const Q1 = ['start', 'phone', 'much', 'steam'], Q2 = ['exams', 'project', 'classes', 'reading', 'job', 'none'];
  const BY_ANSWER = { much: ['plan'], steam: ['wellbeing'], phone: ['sounds'], exams: ['cards', 'calendar', 'plan'], classes: ['notes', 'calendar', 'cards'],
    project: ['plan', 'calendar'], reading: ['library', 'notes'], job: ['plan', 'calendar'] };
  const BASE = ['plan', 'sounds'];
  const DRIP = ['cards', 'plan', 'calendar', 'sounds', 'notes', 'library', 'wellbeing']; // the order New cards come in
  const COLS = ['worlds', 'graphite', 'slate', 'paper', 'plum', 'forest'];
  const free = c => c === 'worlds' || !(ML.soberPalLocked && ML.soberPalLocked(c));

  const PV = {
    plan: '<i style="top:10px"></i><i style="top:25px;right:26px"></i><i style="top:40px;right:16px"></i>',
    card: '<span>2 + 2 = ?</span>',
    snd: [30, 70, 45, 90, 55, 75, 35, 60].map(h => `<i style="height:${h}%"></i>`).join(''),
    cal: Array.from({ length: 14 }, (_, i) => `<i${[1, 4, 9].includes(i) ? ' class="d"' : ''}></i>`).join(''),
    lib: '<i></i><i></i>', note: '<i></i><i></i><i style="width:80%"></i><i style="width:60%"></i>', world: '', well: '<span></span>',
  };
  const fmtDate = d => { try { return new Date(d + 'T12:00').toLocaleDateString(S.lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long' }); } catch (e) { return d; } };
  const authOn = () => !!(ML.auth && ML.auth.enabled);
  // Sign in or sign up goes through the existing sign-in screen (sync.js): drop the guest flag, say which tab, reload
  const toAuth = mode => { try { sessionStorage.setItem('mli-auth-mode', mode); localStorage.removeItem('mli-guest'); } catch (e) {} location.reload(); };

  let el = null, st = null;
  const steps = ['hi', 'q1', 'q2', 'tools', 'setup', 'first'];
  function suggested() {
    const s = new Set(BASE); [...st.q1, ...st.q2].forEach(a => (BY_ANSWER[a] || []).forEach(k => s.add(k)));
    return s;
  }
  const forYou = k => [...st.q1, ...st.q2].some(a => (BY_ANSWER[a] || []).includes(k));
  const mins = () => (st.q1.includes('start') || st.q1.includes('steam') ? 25 : 40);
  const echo = (txt, cls) => txt ? `<p class="in-echo${cls ? ' ' + cls : ''}" aria-live="polite"><small>${esc(t('in_then'))}</small>${esc(txt)}</p>` : '<p class="in-echo" aria-live="polite" hidden></p>';
  const bar = i => `<div class="in-bar" aria-hidden="true">${[1, 2].map(n => `<i class="${n <= i ? 'on' : ''}"></i>`).join('')}</div><p class="in-eye">${esc(t('in_q', { i, n: 2 }))}</p>`;
  const swatch = c => {
    if (c === 'worlds') return 'background:linear-gradient(160deg,#2c1c40,#573252 60%,#2a1a30)';
    const [bg, ac] = (ML.SOBER_SW || {})[c] || ['#111', '#888'];
    return `background:${bg};box-shadow:inset -10px -10px 0 -4px ${ac}`;
  };
  const colName = c => c === 'worlds' ? t('in_col_worlds') : t('pal_' + c);
  const tile = x => {
    const onNow = st.tools.has(x.k);
    return `<button type="button" class="in-tile${onNow ? ' on' : ''}" data-in-tool="${x.k}" aria-pressed="${onNow}">
      <span class="in-pv in-pv-${x.pv}" aria-hidden="true">${PV[x.pv]}</span>
      <b>${esc(t(x.l))}<i aria-hidden="true"></i></b>
      ${forYou(x.k) ? `<span class="in-why">${esc(t('in_for_you'))}</span>` : x.prem ? `<span class="in-why in-prem">${esc(t('in_prem'))}</span>` : ''}</button>`;
  };

  function render() {
    const s = steps[st.i];
    const wide = s === 'tools' && matchMedia('(min-width: 900px)').matches;
    let h = '';
    if (s === 'hi') h = `
      <div class="in-logo">${document.querySelector('.logo') ? document.querySelector('.logo').outerHTML : ''}</div>
      <div class="in-grow"></div>
      <div class="in-dial" aria-hidden="true"><svg viewBox="0 0 200 200">${ticks()}<circle cx="100" cy="100" r="76" class="in-track"/><circle cx="100" cy="100" r="76" class="in-arc" stroke-dasharray="320 478" transform="rotate(-90 100 100)"/></svg><b>25:00</b></div>
      <div class="in-grow"></div>
      <h2 id="in-h">${esc(t('in_hi_h'))}</h2><p class="in-sub">${esc(t('in_hi_p'))}</p>
      <div class="in-btns"><button type="button" class="primary in-go" data-in="next">${esc(t('in_start'))}</button>
      ${authOn() ? `<button type="button" class="ghost" data-in="have">${esc(t('in_have'))}</button>` : ''}</div>
      <p class="in-tiny">${esc(t('in_local'))}</p>`;
    else if (s === 'q1') {
      const last = st.q1[st.q1.length - 1];
      h = `${bar(1)}<h2 id="in-h">${esc(t('in_q1_h'))}</h2><p class="in-sub">${esc(t('in_q1_p'))}</p>
      <div class="in-opts" role="group" aria-labelledby="in-h">${Q1.map(a => `<button type="button" class="in-opt${st.q1.includes(a) ? ' on' : ''}" data-in-q1="${a}" aria-pressed="${st.q1.includes(a)}"><b>${esc(t('in_a_' + a))}</b><span>${esc(t('in_a_' + a + '_d'))}</span><i aria-hidden="true"></i></button>`).join('')}</div>
      ${echo(last ? t('in_a_' + last + '_e') : '')}
      <div class="in-grow"></div><div class="in-foot"><button type="button" class="ghost" data-in="back">${esc(t('in_back'))}</button><button type="button" class="primary in-go" data-in="next">${esc(t('in_next'))}</button></div>`;
    } else if (s === 'q2') h = `${bar(2)}<h2 id="in-h">${esc(t('in_q2_h'))}</h2><p class="in-sub">${esc(t('in_q2_p'))}</p>
      <div class="in-chips" role="group" aria-labelledby="in-h">${Q2.map(a => `<button type="button" class="in-chip${st.q2.includes(a) ? ' on' : ''}" data-in-q2="${a}" aria-pressed="${st.q2.includes(a)}">${esc(t('in_c_' + a))}</button>`).join('')}</div>
      ${st.q2.includes('exams') ? `<label class="in-field"><span class="in-lab">${esc(t('in_exam_l'))}</span><input type="date" id="in-exam" min="${today()}" value="${esc(st.exam || '')}"></label>` : ''}
      ${echo(st.q2.includes('exams') && st.exam ? t('in_exam_e', { date: fmtDate(st.exam) }) : st.q2.length && !st.q2.includes('none') ? t('in_q2_e') : '')}
      <div class="in-grow"></div><div class="in-foot"><button type="button" class="ghost" data-in="back">${esc(t('in_back'))}</button><button type="button" class="primary in-go" data-in="next">${esc(t('in_next'))}</button></div>`;
    else if (s === 'tools') h = `<div class="in-cols${wide ? ' wide' : ''}"><div class="in-col">
      <h2 id="in-h">${esc(t('in_tools_h'))}</h2><p class="in-sub">${esc(t('in_tools_p'))}</p>
      <div class="in-tiles">${TOOLS.map(tile).join('')}</div>
      <button type="button" class="in-toggle" data-in="drip" aria-pressed="${st.drip}"><span class="in-sw${st.drip ? ' on' : ''}" aria-hidden="true"></span><span><b>${esc(t('in_drip'))}</b>${esc(t('in_drip_d'))}</span></button>
      <div class="in-grow"></div><div class="in-foot"><button type="button" class="ghost" data-in="back">${esc(t('in_back'))}</button><button type="button" class="primary in-go" data-in="next">${esc(t('in_next'))}</button></div></div>
      ${wide ? `<div class="in-pvapp" aria-hidden="true"><div class="in-pvbar"><span class="in-pvnm">Merlins<em>LockIN</em></span><span class="in-pvtabs"><b>${esc(t('in_pv_timer'))}</b>${TOOLS.filter(x => st.tools.has(x.k)).map(x => `<span>${esc(t(x.l))}</span>`).join('')}</span></div>
        <div class="in-pvbody"><div class="in-dial sm"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="76" class="in-track"/></svg><b>${mins()}:00</b></div>
        <div class="in-pvside"><span class="in-lab">${esc(t('in_pv_today'))}</span>${st.tools.has('plan') ? '<i></i><i></i>' : ''}${st.tools.has('cards') ? '<i class="hl"></i>' : ''}${st.tools.has('sounds') ? `<span class="in-pv in-pv-snd">${PV.snd}</span>` : ''}</div></div></div>` : ''}</div>`;
    else if (s === 'setup') {
      const picked = TOOLS.filter(x => st.tools.has(x.k)).map(x => t(x.l));
      h = `<h2 id="in-h">${esc(t('in_set_h'))}</h2>
      <div class="in-sum">
        <div><b>${esc(t('in_set_len', { m: mins() }))}</b><span>${esc(st.q1.includes('start') ? t('in_set_len_start') : t('in_set_len_d'))}</span></div>
        <div><b>${esc(picked.length ? picked.join(', ') : t('in_set_none'))}</b><span>${esc(st.drip ? t('in_set_tools_drip') : t('in_set_tools_d'))}</span></div>
        ${st.q2.includes('exams') && st.exam ? `<div><b>${esc(t('in_set_exam', { date: fmtDate(st.exam) }))}</b><span>${esc(t('in_set_exam_d'))}</span></div>` : ''}
      </div>
      <p class="in-lab">${esc(t('in_col'))}</p>
      <div class="in-pals" role="radiogroup" aria-label="${esc(t('in_col'))}">${COLS.filter(free).map(c => `<button type="button" role="radio" class="in-pal${st.col === c ? ' on' : ''}" aria-checked="${st.col === c}" data-in-col="${c}"><i style="${swatch(c)}"></i>${esc(colName(c))}</button>`).join('')}</div>
      <p class="in-hint">${document.querySelector('#quick-btn svg') ? `<span class="in-ib">${document.querySelector('#quick-btn svg').outerHTML}</span>` : ''}${esc(t('in_col_hint'))}</p>
      <div class="in-grow"></div><div class="in-foot"><button type="button" class="ghost" data-in="back">${esc(t('in_back'))}</button><button type="button" class="primary in-go" data-in="next">${esc(t('in_go_first'))}</button></div>`;
    } else if (s === 'first') h = `<h2 id="in-h">${esc(t('in_first_h'))}</h2>
      <form id="in-form" class="in-form" autocomplete="off"><label class="in-field"><input type="text" id="in-task" maxlength="120" placeholder="${esc(t('in_first_ph'))}" aria-labelledby="in-h" value="${esc(st.title || '')}"><span class="in-min">${mins()} min</span></label></form>
      <div class="in-chips">${t('in_sugg').split('|').map(x => `<button type="button" class="in-chip" data-in-sugg="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <div class="in-grow"></div>
      <div class="in-dial" aria-hidden="true"><svg viewBox="0 0 200 200">${ticks()}<circle cx="100" cy="100" r="76" class="in-arc"/></svg><b>${mins()}:00</b><small id="in-dial-t">${esc(st.title || '')}</small></div>
      <div class="in-grow"></div>
      <div class="in-btns"><button type="button" class="primary in-go" data-in="go">${esc(t('in_lock'))}</button><button type="button" class="link" data-in="later">${esc(t('in_not_now'))}</button></div>`;
    el.innerHTML = `<div class="in-box in-${s}${wide ? ' in-wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="in-h">${h}</div>`;
    const ex = $('in-exam'); if (ex) ex.onchange = () => { st.exam = ex.value || ''; render(); };
    const tk = $('in-task'); if (tk) tk.oninput = () => { st.title = tk.value.trim(); const d = $('in-dial-t'); if (d) d.textContent = st.title; };
    const f = $('in-form'); if (f) f.onsubmit = e => { e.preventDefault(); finish(true); };
    setTimeout(() => { const b = el && el.querySelector('.in-go'); if (b) b.focus({ preventScroll: true }); }, 30);
  }
  function ticks() {
    let h = '';
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r1 = i % 5 ? 87 : 83, r2 = 91;
      h += `<line x1="${(100 + Math.sin(a) * r1).toFixed(1)}" y1="${(100 - Math.cos(a) * r1).toFixed(1)}" x2="${(100 + Math.sin(a) * r2).toFixed(1)}" y2="${(100 - Math.cos(a) * r2).toFixed(1)}" class="${i % 5 ? 'tk' : 'tk5'}"/>`; }
    return h;
  }
  function go(d) {
    if (steps[st.i] === 'q2') { const ex = $('in-exam'); if (ex) st.exam = ex.value || ''; }
    const n = st.i + d; if (n < 0 || n >= steps.length) return;
    if (steps[n] === 'tools' && !st.touched) st.tools = suggested(); // re-picked until you change a tile yourself
    st.i = n; render();
  }

  function open() {
    if (el) return;
    st = { i: 0, q1: [], q2: [], exam: '', tools: new Set(BASE), drip: true, touched: false, col: 'worlds', title: '' };
    el = document.createElement('div'); el.id = 'intro'; el.className = 'intro ml-plum';
    document.body.appendChild(el);
    document.documentElement.classList.add('intro-on');
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', e => { if (e.key === 'Tab') trap(e); });
    render();
  }
  function trap(e) {
    const f = [...el.querySelectorAll('button, input')].filter(b => b.offsetParent);
    if (!f.length) return;
    const at = f.indexOf(document.activeElement);
    if (e.shiftKey ? at <= 0 : at === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  }
  function close() {
    if (!el) return;
    el.remove(); el = null; document.documentElement.classList.remove('intro-on');
  }
  function onClick(e) {
    const q1 = e.target.closest('[data-in-q1]');
    if (q1) { const a = q1.dataset.inQ1; st.q1 = st.q1.includes(a) ? st.q1.filter(x => x !== a) : [...st.q1, a].slice(-2); return render(); }
    const q2 = e.target.closest('[data-in-q2]');
    if (q2) {
      const a = q2.dataset.inQ2, ex = $('in-exam'); if (ex) st.exam = ex.value || '';
      st.q2 = a === 'none' ? (st.q2.includes('none') ? [] : ['none']) : st.q2.includes(a) ? st.q2.filter(x => x !== a) : [...st.q2.filter(x => x !== 'none'), a];
      return render();
    }
    const tl = e.target.closest('[data-in-tool]');
    if (tl) { const k = tl.dataset.inTool; st.touched = true; st.tools.has(k) ? st.tools.delete(k) : st.tools.add(k); return render(); }
    const c = e.target.closest('[data-in-col]'); if (c) { st.col = c.dataset.inCol; return render(); }
    const sg = e.target.closest('[data-in-sugg]');
    if (sg) { const i = $('in-task'); if (i) { i.value = sg.dataset.inSugg; i.dispatchEvent(new Event('input')); i.focus(); } return; }
    const a = e.target.closest('[data-in]'); if (!a) return;
    ({ next: () => go(1), back: () => go(-1), have: () => toAuth('login'), drip: () => { st.drip = !st.drip; render(); }, go: () => finish(true), later: () => finish(false) })[a.dataset.in]?.();
  }

  function finish(start) {
    const title = (($('in-task') || {}).value || '').trim();
    const m = mins();
    // Tools: every tile written, so later default changes never flip them
    const mods = {}; TOOLS.forEach(x => { mods[x.k] = st.tools.has(x.k); });
    S.modules = Object.assign({}, S.modules, mods);
    S.intro = { q1: st.q1, q2: st.q2, drip: st.drip, queue: st.drip ? DRIP.filter(k => !st.tools.has(k)) : [], n: 0, dripDay: null, acct: null, at: Date.now() };
    if (st.q1.includes('phone')) S.leaveDetect = true;
    if (st.exam && ML.planExam) try { ML.planExam(t('in_exam_name'), st.exam, 10); } catch (e) {}
    S.tasks = (S.tasks || []).filter(x => !x.sample);
    let id = null;
    if (title) { const task = { id: uid(), title, mins: m, pri: 'med', done: false, created: Date.now() }; S.tasks.push(task); id = task.id; }
    S.onboarded = true; S.epIntro = false; S.moodDay = today(); if (S.juice) S.juice.titleDay = today();
    save();
    close();
    // colours: Worlds = the scenery, else a Plain palette (setSober also re-applies the modules and renders)
    if (st.col === 'worlds') { if (ML.sober && ML.sober()) ML.setSober(false); else ML.setMod('plan', mods.plan); }
    else ML.setSober(true, st.col);
    ML.renderAll();
    if (start) setTimeout(() => ML.lockIn(id ? { taskId: id, mins: m } : { mins: m }), 300);
    else { if (ML.setFocusMins) ML.setFocusMins(m); if (ML.tour) ML.tour.offer(); }
  }

  /* ---------- After a session: the account card, then New cards ---------- */
  let card = null;
  const busy = () => card || el || document.querySelector('.overlay:not([hidden]), #energy:not([hidden]), .tour, #auth:not([hidden])') || (ML.running && ML.running());
  // waits (up to a minute) for the end screen and other overlays to close
  function whenFree(fn, tries = 60) { if (!busy()) return fn(); if (tries > 0) setTimeout(() => whenFree(fn, tries - 1), 1000); }
  function showCard(html, cls, target) {
    card = document.createElement('div'); card.className = 'intro-card ml-plum ' + (cls || '');
    card.innerHTML = `${target ? '<div class="in-ring" aria-hidden="true"></div>' : '<div class="in-shade" aria-hidden="true"></div>'}<div class="in-cbox" role="dialog" aria-modal="true" aria-labelledby="inc-h">${html}</div>`;
    document.body.appendChild(card);
    if (target) { const r = target.getBoundingClientRect(), p = 6; Object.assign(card.querySelector('.in-ring').style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + 2 * p + 'px', height: r.height + 2 * p + 'px' }); }
    setTimeout(() => { const b = card && card.querySelector('.primary'); if (b) b.focus({ preventScroll: true }); }, 30);
    card.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeCard(); } });
    return card;
  }
  function closeCard() { if (!card) return; card.remove(); card = null; if (ML.tour) ML.tour.offer(); }
  const sessMins = s => Math.max(1, Math.round(((s && (s.mins || s.min)) || +((S.sessions || []).slice(-1)[0] || {}).mins || 25)));

  function accountCard(s) {
    S.intro.acct = S.intro.acct ? 'again' : Date.now(); save();
    const c = showCard(`<p class="in-eye">${esc(t('in_acct_eye', { m: sessMins(s) }))}</p><h2 id="inc-h">${esc(t('in_acct_h'))}</h2><p class="in-sub">${esc(t('in_acct_p'))}</p>
      <div class="in-btns"><button type="button" class="primary" data-c="new">${esc(t('in_acct_new'))}</button><button type="button" class="ghost" data-c="later">${esc(t('in_acct_later'))}</button>
      <button type="button" class="link" data-c="have">${esc(t('in_acct_have'))}</button></div>${S.intro.acct === 'again' ? '' : `<p class="in-tiny">${esc(t('in_acct_again'))}</p>`}`, 'in-acct');
    c.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; const k = b.dataset.c; if (k === 'new') toAuth('signup'); else if (k === 'have') toAuth('login'); else closeCard(); });
  }
  const visible = x => { if (!x) return false; const r = x.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(x).visibility !== 'hidden'; };
  function newCard(k) {
    const x = TOOL[k]; if (!x) return;
    const total = (S.intro.queue.length + (S.intro.shown || 0) + 1);
    S.intro.shown = (S.intro.shown || 0) + 1;
    ML.setMod(k, true);
    let target = null; for (const sel of x.at) { const f = [...document.querySelectorAll(sel)].find(visible); if (f) { target = f; break; } }
    const c = showCard(`<p class="in-eye">${esc(t('in_new', { i: S.intro.shown, n: total }))}</p><h2 id="inc-h">${esc(t(x.l))}</h2>
      <span class="in-pv in-pv-${x.pv} in-pv-big" aria-hidden="true">${PV[x.pv]}</span>
      <p class="in-sub">${esc(t(x.d || x.l + '_d'))} ${esc(t(x.w))}</p>
      <div class="in-cbtn"><button type="button" class="link" data-c="no">${esc(t('in_new_no'))}</button><button type="button" class="ghost" data-c="later">${esc(t('in_new_later'))}</button><button type="button" class="primary" data-c="open">${esc(t('in_new_open'))}</button></div>`, 'in-new', target);
    c.addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      if (b.dataset.c === 'no') { ML.setMod(k, false); ML.toast(t('in_new_off', { m: t(x.l) })); }
      closeCard();
      if (b.dataset.c === 'open') { if (x.tab) { if (ML.closeTimer && document.documentElement.classList.contains('mnav-on')) ML.closeTimer(); ML.setTab(x.tab); } else { const sb = $('sound-btn'); if (sb) sb.click(); } }
    });
  }
  on('session', s => {
    if (!S.intro || (s && s.mode && s.mode !== 'focus')) return;
    S.intro.n = (S.intro.n || 0) + 1; save();
    const wantAcct = authOn() && !(ML.auth && ML.auth.user) && (!S.intro.acct || (typeof S.intro.acct === 'number' && Date.now() - S.intro.acct > 7 * 864e5));
    if (wantAcct && (S.intro.n === 1 || typeof S.intro.acct === 'number')) return setTimeout(() => whenFree(() => accountCard(s)), 1500);
    if (S.intro.n >= 2 && S.intro.queue && S.intro.queue.length && S.intro.dripDay !== today()) {
      setTimeout(() => whenFree(() => { const k = S.intro.queue.shift(); S.intro.dripDay = today(); save(); if (ML.modOn(k)) return; newCard(k); }), 1500);
    }
  });

  ML.intro = { open, busy: () => !!(card || el) };
})();
