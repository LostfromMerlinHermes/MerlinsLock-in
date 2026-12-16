// Shared hour grid (3.78) for the Journée (planner.js, host 'day') and the Agenda week (calendar.js, host 'week'):
// one look, one way to select, drag, resize and edit blocks and events, one form, the View menu (density, hours,
// grid or lines), the tray of tasks to place, the full-width mode and the keyboard. Hosts only say which days to show.
(() => {
  'use strict';
  const { S, t, tn, esc, save, on, emit, toast, uid, today, parseDay, addDays, hm, toMins, fmtMins, clamp } = ML;

  ML.addStrings({
    fr: {
      dg_add: 'Ajouter', dg_block: 'Bloc', dg_event: 'Événement', dg_title_ph: 'Tâche ou titre', dg_start: 'Début', dg_end: 'Fin', dg_date: 'Date',
      dg_more: 'Plus d’options', dg_autosave: 'Enregistré à chaque changement.', dg_series: 'Événement répété : ces réglages changent toute la série.',
      dg_edit: 'Modifier', dg_dup: 'Dupliquer', dg_tomorrow: 'Déplacer à demain', dg_undone: 'Pas fait', dg_done: 'Fait', dg_del: 'Supprimer', dg_del_series: 'Supprimer la série',
      dg_view: 'Affichage', dg_v_day: 'Jour', dg_v_week: 'Semaine', dg_density: 'Densité', dg_d_compact: 'Compacte', dg_d_normal: 'Normale', dg_d_large: 'Grande',
      dg_hours: 'Heures', dg_h_24: '24 h', dg_h_mine: 'Mes heures', dg_h_auto: 'Auto', dg_layout: 'Disposition', dg_l_grid: 'Grille', dg_l_lines: 'Lignes',
      dg_wide: 'Pleine largeur', dg_wide_off: 'Largeur normale', dg_free: 'Libre {d}', dg_overlaps: 'Chevauche {t}', dg_until: 'jusqu’à {t}', dg_lmoved: 'Placé à {t}',
      dg_fold_none: '{a}–{b}, rien de prévu', dg_fold_n_one: '{a}–{b}, 1 élément', dg_fold_n: '{a}–{b}, {n} éléments',
      dg_pushed_one: '1 bloc décalé', dg_pushed: '{n} blocs décalés', dg_undo: 'Annuler', dg_removed: 'Retiré', dg_once_removed: 'Retiré cette fois',
      dg_to_place: 'À placer', dg_to_place_n_one: '1 tâche, {m}', dg_to_place_n: '{n} tâches, {m}', dg_tray_hint: 'Glisse une tâche sur la grille, ou touche-la pour la mettre au prochain créneau libre.',
      dg_tray_empty: 'Toutes tes tâches ouvertes sont placées.', dg_autoweek: 'Auto-planifier la semaine', dg_week_free: 'libre {d}', dg_feed: 'Événement d’un agenda importé : il se met à jour tout seul, on ne peut pas le déplacer.',
      dg_side_off: 'Masquer le panneau', dg_side_on: 'Afficher le panneau', dg_check: 'Case à cocher', dg_check_hint: 'Pour ce qui se fait ou pas (exos oui, repos non).',
      dg_lock: 'Lock in', dg_pause: 'Pause', dg_close: 'Fermer', dg_saved: 'Ajouté', dg_all_day: 'Toute la journée', dg_due: 'À rendre',
      dg_set_push: 'Faire de la place : poser un bloc sur un créneau pris décale les blocs suivants', dg_set_hours: 'Heures', dg_set_blocks: 'Blocs', dg_hr_mine: 'Mes heures (affichées)', dg_hr_auto: 'Planification auto', dg_hr_hint: 'Tu peux toujours poser un bloc à n’importe quelle heure.', dg_sw_auto: 'Lancer les blocs à l’heure', dg_sw_auto_h: 'Le minuteur démarre seul au début d’un bloc.', dg_sw_push: 'Faire de la place', dg_sw_push_h: 'Poser un bloc sur un créneau pris décale les suivants.', dg_set_from: 'Mes heures : de', dg_set_to: 'Mes heures : à',
      dg_rep: 'Répéter', dg_rep_no: 'Non', dg_rep_daily: 'Chaque jour', dg_rep_days: 'Certains jours', dg_rep_until: 'Jusqu’au', dg_rep_once: 'Changé ce jour seulement', dg_rep_all: 'Tous les suivants', dg_rep_all_done: 'Les suivants sont changés', dg_del_next: 'Supprimer les suivants', dg_rep_stopped: 'Les suivants sont retirés',
      dg_of: 'sur', dg_score: 'Minuteur fait, sur le temps prévu en blocs à cocher',
      dg_miss_n_one: '1 bloc pas fait', dg_miss_n: '{n} blocs pas faits', dg_miss_y: 'hier', dg_miss_t: 'aujourd’hui', dg_place: 'Placer', dg_place_today: 'Tout placer aujourd’hui', dg_place_tmr: 'Tout placer demain', dg_ignore: 'Ignorer', dg_unplan: 'À la liste', dg_unplanned_one: '1 bloc remis dans la liste', dg_unplanned: '{n} blocs remis dans la liste', dg_ignore_all: 'Tout ignorer',
      dg_show: 'Afficher', dg_show_strip: 'Semaine', dg_show_miss: 'Blocs pas faits', dg_show_tray: 'À placer', dg_hide: 'Masquer', dg_hidden: 'Masqué. Pour le remettre : Affichage.', dg_no_proj: 'Sans projet',
      dg_placed_one: '1 bloc replacé', dg_placed: '{n} blocs replacés', dg_next_slot: 'Prochain créneau libre', dg_tmr_slot: 'Demain', dg_resched: 'Replacer', dg_no_free: 'Pas de créneau libre.',
      dg_tpls: 'Modèles de journée', dg_tpl_save: 'Enregistrer ce jour', dg_tpl_name: 'Nom du modèle', dg_tpl_saved: 'Modèle enregistré', dg_tpl_none: 'Enregistre une journée pour la reposer sur un autre jour.', dg_tpl_n_one: '1 bloc', dg_tpl_n: '{n} blocs',
      dg_tpl_added_one: '1 bloc ajouté', dg_tpl_added: '{n} blocs ajoutés', dg_tpl_empty: 'Aucun bloc ce jour-là.', dg_tpl_del: 'Supprimer le modèle', dg_tpl_deleted: 'Modèle supprimé',
      dg_due_plan: '{p} prévues sur {e}', dg_due_left: '{d} à placer', dg_spread: 'Répartir d’ici {d}', dg_spread_n_one: '1 bloc posé', dg_spread_n: '{n} blocs posés', dg_spread_short: '{d} n’ont pas trouvé de place',
      key_dg_new: 'Nouvel élément (Calendrier)', key_dg_today: 'Aujourd’hui (Calendrier)', key_dg_move: 'Déplacer de 15 min ; avec Maj, changer la durée', key_dg_day: 'Jour ou semaine précédent, suivant', key_dg_del: 'Retirer l’élément sélectionné',
    },
    en: {
      dg_add: 'Add', dg_block: 'Block', dg_event: 'Event', dg_title_ph: 'Task or title', dg_start: 'Start', dg_end: 'End', dg_date: 'Date',
      dg_more: 'More options', dg_autosave: 'Saved as you change it.', dg_series: 'Repeating event: these settings change the whole series.',
      dg_edit: 'Edit', dg_dup: 'Duplicate', dg_tomorrow: 'Move to tomorrow', dg_undone: 'Not done', dg_done: 'Done', dg_del: 'Delete', dg_del_series: 'Delete the series',
      dg_view: 'View', dg_v_day: 'Day', dg_v_week: 'Week', dg_density: 'Density', dg_d_compact: 'Compact', dg_d_normal: 'Normal', dg_d_large: 'Large',
      dg_hours: 'Hours', dg_h_24: '24 h', dg_h_mine: 'My hours', dg_h_auto: 'Auto', dg_layout: 'Layout', dg_l_grid: 'Grid', dg_l_lines: 'Lines',
      dg_wide: 'Full width', dg_wide_off: 'Normal width', dg_free: 'Free {d}', dg_overlaps: 'Overlaps {t}', dg_until: 'until {t}', dg_lmoved: 'Moved to {t}',
      dg_fold_none: '{a}–{b}, nothing planned', dg_fold_n_one: '{a}–{b}, 1 item', dg_fold_n: '{a}–{b}, {n} items',
      dg_pushed_one: '1 block moved', dg_pushed: '{n} blocks moved', dg_undo: 'Undo', dg_removed: 'Removed', dg_once_removed: 'Removed this time',
      dg_to_place: 'To place', dg_to_place_n_one: '1 task, {m}', dg_to_place_n: '{n} tasks, {m}', dg_tray_hint: 'Drag a task onto the grid, or tap it to put it in the next free slot.',
      dg_tray_empty: 'All your open tasks are placed.', dg_autoweek: 'Auto-plan the week', dg_week_free: 'free {d}', dg_feed: 'Event from an imported calendar: it updates on its own and can’t be moved.',
      dg_side_off: 'Hide the panel', dg_side_on: 'Show the panel', dg_check: 'Tick box', dg_check_hint: 'For things you do or don’t (exercises yes, rest no).',
      dg_lock: 'Lock in', dg_pause: 'Pause', dg_close: 'Close', dg_saved: 'Added', dg_all_day: 'All day', dg_due: 'Due',
      dg_set_push: 'Make room: dropping a block on a busy slot moves the next blocks later', dg_set_hours: 'Hours', dg_set_blocks: 'Blocks', dg_hr_mine: 'My hours (shown)', dg_hr_auto: 'Auto-plan', dg_hr_hint: 'You can always place a block at any hour.', dg_sw_auto: 'Start blocks on time', dg_sw_auto_h: 'The timer starts by itself when a block begins.', dg_sw_push: 'Make room', dg_sw_push_h: 'Dropping a block on a busy slot moves the next ones later.', dg_set_from: 'My hours: from', dg_set_to: 'My hours: to',
      dg_rep: 'Repeat', dg_rep_no: 'No', dg_rep_daily: 'Every day', dg_rep_days: 'Some days', dg_rep_until: 'Until', dg_rep_once: 'Changed this day only', dg_rep_all: 'All next ones', dg_rep_all_done: 'The next ones are changed', dg_del_next: 'Delete the next ones', dg_rep_stopped: 'The next ones are removed',
      dg_of: 'of', dg_score: 'Timer done, out of the time planned in blocks to tick',
      dg_miss_n_one: '1 block not done', dg_miss_n: '{n} blocks not done', dg_miss_y: 'yesterday', dg_miss_t: 'today', dg_place: 'Place', dg_place_today: 'Place all today', dg_place_tmr: 'Place all tomorrow', dg_ignore: 'Ignore', dg_unplan: 'Back to list', dg_unplanned_one: '1 block back in the list', dg_unplanned: '{n} blocks back in the list', dg_ignore_all: 'Ignore all',
      dg_show: 'Show', dg_show_strip: 'Week', dg_show_miss: 'Blocks not done', dg_show_tray: 'To place', dg_hide: 'Hide', dg_hidden: 'Hidden. To bring it back: View.', dg_no_proj: 'No project',
      dg_placed_one: '1 block moved', dg_placed: '{n} blocks moved', dg_next_slot: 'Next free slot', dg_tmr_slot: 'Tomorrow', dg_resched: 'Move', dg_no_free: 'No free slot.',
      dg_tpls: 'Day templates', dg_tpl_save: 'Save this day', dg_tpl_name: 'Template name', dg_tpl_saved: 'Template saved', dg_tpl_none: 'Save a day to put it on another day later.', dg_tpl_n_one: '1 block', dg_tpl_n: '{n} blocks',
      dg_tpl_added_one: '1 block added', dg_tpl_added: '{n} blocks added', dg_tpl_empty: 'No blocks on this day.', dg_tpl_del: 'Delete the template', dg_tpl_deleted: 'Template deleted',
      dg_due_plan: '{p} planned of {e}', dg_due_left: '{d} to place', dg_spread: 'Spread until {d}', dg_spread_n_one: '1 block placed', dg_spread_n: '{n} blocks placed', dg_spread_short: '{d} found no room',
      key_dg_new: 'New item (Calendar)', key_dg_today: 'Today (Calendar)', key_dg_move: 'Move by 15 min; with Shift, change the length', key_dg_day: 'Previous or next day, week', key_dg_del: 'Remove the selected item',
    },
  });

  const SNAP = 15, DAY = 1440, GUT = 46;
  // Plan v3 (3.121, proposals/plan-v3 « le fil »): the day as a thread, tasks without a time above it, what comes next beside it
  ML.addStrings({
    fr: { fl_untimed: 'Sans heure', fl_drag: 'Touche une tâche pour lui donner une heure, ou glisse-la sur le fil', fl_others: 'Autres tâches · {n}', fl_fewer: 'Moins',
      fl_next: 'Ensuite', fl_week: 'Cette semaine', fl_later: 'Plus tard · {n}', fl_alltasks: 'Toutes les tâches', fl_lists: 'Listes', fl_more: 'Plus',
      fl_free: 'Libre · {d}', fl_free_to: 'Libre jusqu’à {t}', fl_put: '+ Poser', fl_now: 'Maintenant · {t}', fl_late: 'en retard', fl_ev: 'Événement',
      fl_empty_next: 'Rien de prévu.', fl_edplace: 'Fenêtre d’édition', fl_e_pop: 'À côté du bloc', fl_e_side: 'Panneau latéral', fl_planned: '{p} prévues',
      fl_due: 'échéance {d}', fl_part: '{p} sur {e} placées', nav_sched: 'Planning',
      fl_warn_one: '1 tâche sans heure', fl_warn: '{n} tâches sans heure', fl_fold: 'Replier', fl_unfold: 'Déplier', fl_ignore: 'Ignorer', fl_place_at: 'Placer à…',
      fl_ignored: 'Masquée pour aujourd’hui', fl_moved_tmr: 'Déplacée à demain', fl_hid_more: '+{n}' },
    en: { fl_untimed: 'No time', fl_drag: 'Tap a task to give it a time, or drag it onto the thread', fl_others: 'Other tasks · {n}', fl_fewer: 'Fewer',
      fl_next: 'Next', fl_week: 'This week', fl_later: 'Later · {n}', fl_alltasks: 'All tasks', fl_lists: 'Lists', fl_more: 'More',
      fl_free: 'Free · {d}', fl_free_to: 'Free until {t}', fl_put: '+ Add', fl_now: 'Now · {t}', fl_late: 'late', fl_ev: 'Event',
      fl_empty_next: 'Nothing planned.', fl_edplace: 'Edit window', fl_e_pop: 'Next to the block', fl_e_side: 'Side panel', fl_planned: '{p} planned',
      fl_due: 'due {d}', fl_part: '{p} of {e} placed', nav_sched: 'Schedule',
      fl_warn_one: '1 task without a time', fl_warn: '{n} tasks without a time', fl_fold: 'Collapse', fl_unfold: 'Expand', fl_ignore: 'Ignore', fl_place_at: 'Place at…',
      fl_ignored: 'Hidden for today', fl_moved_tmr: 'Moved to tomorrow', fl_hid_more: '+{n}' },
  });
  // Blocks that are not a task to tick by default (a break, rest, a meal); the form can switch it either way
  const NOCHECK = /(^|[\s'’(-])(pause|repos|sieste|break|rest|nap|déjeuner|dîner|repas|lunch|dinner)($|[\s,.)-])/i;
  const HPX = { day: { compact: 28, normal: 52, large: 84 }, week: { compact: 22, normal: 40, large: 52 } }; // 3.121: one size, tall enough for two lines of title in an hour
  const I = {
    view: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    wide: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
    narrow: '<path d="M3 12h7M21 12h-7M7 8l4 4-4 4M17 8l-4 4 4 4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', play: '<path d="M8 5l11 7-11 7z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>',
    rep: '<path d="M4 12a7 7 0 0 1 12-5l2 2M20 12a7 7 0 0 1-12 5l-2-2M18 4v5h-5M6 20v-5h5"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/>',
    side: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M14.5 5v14"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
    up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', l: '<path d="M15 6l-6 6 6 6"/>', r: '<path d="M9 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  };
  const ico = (k, cls = '') => `<svg class="dg-i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  ML.dgIcon = ico;

  /* ---------- State ---------- */
  ML.defaults(() => ({ blockRules: [], dayTpls: [] }));
  const C = () => S.cal || (S.cal = {});
  // Parts that can be hidden (week strip, missed card, To place). To place uses the old panel switch (sideOff).
  const hid = w => w === 'tray' ? !!C().sideOff : !!(C().hide && C().hide[w]);
  function setHid(w, on) { if (w === 'tray') { C().sideOff = on; if (on) ed = null; } else { const h = C().hide || (C().hide = {}); if (on) h[w] = true; else delete h[w]; } save(); }
  const hideBtn = w => `<button type="button" class="ghost icon-only dg-ib dg-hide" data-hide="${w}" aria-label="${esc(t('dg_hide'))}" title="${esc(t('dg_hide'))}">${ico('x')}</button>`;
  const myHours = () => [C().hFrom != null ? C().hFrom : 7, C().hTo != null ? C().hTo : 23];
  // 3.121: no more Density or Layout. The day is always the thread (the old Lines), the week one size; Hours stay
  function disp(view) {
    const all = C().disp || (C().disp = {}), v = all[view] || {};
    return { d: 'normal', h: v.h === '24' ? '24' : 'mine', l: view === 'day' ? 'lines' : 'grid' };
  }
  // Where the form opens: next to the block (in the thread, a bubble in the week) or in a side panel (computer only)
  const edSide = () => C().edPlace === 'side' && desktop();
  function setDisp(view, key, val) { const all = C().disp || (C().disp = {}); (all[view] || (all[view] = {}))[key] = val; save(); }
  let sel = null;   // { kind: 'blk'|'ev', id, k }
  let ed = null;    // { mode: 'new'|'edit', kind, id, k, s, e, title, allday }
  let menu = null;  // the open small menu element (view, item, +n)
  let edVer = 0;    // bumped when the form must be drawn again (a new item, Done, the kind)
  const setEd = v => { ed = v; edVer++; };
  const hosts = {};
  const scrollMem = {};
  const nowMins = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const loc = () => ML.locale();
  const isPhone = () => document.documentElement.classList.contains('mnav-on');
  const desktop = () => innerWidth >= 900 && !isPhone();

  /* ---------- Data ---------- */
  const getB = id => (S.blocks || []).find(b => b.id === id);
  const getE = id => S.events.find(e => e.id === id);
  const blockTask = b => b.taskId && S.tasks.find(x => x.id === b.taskId);
  const blockName = b => { const x = blockTask(b); return x ? ML.titleOf(x) : (b.title || '…'); };
  // a block made by a repeating task's rule is done on its own day only (the task is done today, not every day)
  const blockDone = b => !b.undone && !!(b.done || (!b.rule && (blockTask(b) || {}).done));
  ML.blockDone = blockDone;
  const isRep = ev => !!(ev.repeat && ev.repeat !== 'none');
  /* Repeating blocks (3.79): a rule in S.blockRules makes one real block per matching day, with the id
     "<rule id>@<day>" so two devices make the same block (sync merges lists by id). A moved block keeps its id,
     so the day it came from is not filled again; a deleted one adds its day to the rule's skip list. */
  const RULES = () => S.blockRules || (S.blockRules = []);
  const ruleOf = b => b && b.rule ? RULES().find(r => r.id === b.rule) || null : null;
  const ruleDay = b => b.id.includes('@') ? b.id.split('@').pop() : b.date;
  const ruleOn = (r, k) => k >= r.from && (!r.until || k <= r.until) && r.days.includes(parseDay(k).getDay()) && !(r.skip || []).includes(k);
  function ensureRules(k) {
    if (!S.blockRules || !S.blockRules.length || k < addDays(today(), -60)) return;
    let n = 0;
    S.blockRules.forEach(r => {
      if (!ruleOn(r, k)) return;
      const id = r.id + '@' + k;
      if (S.blocks.some(b => b.id === id)) return;
      // 3.121: a repeating task with a time is a rule that carries its task (taskId), so its blocks tick the task
      const b = { id, date: k, start: r.start, mins: r.mins, taskId: r.taskId || null, title: r.taskId ? null : r.title, color: r.color || null, done: false, rule: r.id };
      if (r.check === false) b.check = false;
      S.blocks.push(b); n++;
    });
    if (n) save();
  }
  // Blocks to tick whose time is over and that were not done (2A, 2B)
  const isMissed = b => b.check !== false && !blockDone(b) && !b.skipped && (b.date < today() || (b.date === today() && b.start + b.mins <= nowMins()));
  // Deadlines (5): the task's estimate against the blocks planned for it up to its due day
  function dueInfo(task) {
    if (!task || !task.due || task.done) return null;
    const est = task.mins || 30;
    const list = (S.blocks || []).filter(b => b.taskId === task.id && b.date <= task.due).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
    const planned = list.reduce((a, b) => a + b.mins, 0);
    return { est, planned, left: Math.max(0, est - planned), list };
  }
  function itemsOn(k) {
    ensureRules(k);
    const out = [];
    ML.eventsOn(k).forEach(o => { if (o.start != null) out.push({ kind: 'ev', id: o.ev.id, k, s: o.start, e: Math.min(o.end, DAY), ev: o.ev, title: o.ev.title, c: ML.evColor(o.ev), rep: isRep(o.ev), feed: !!o.ev.src, rem: !!o.ev.remind }); });
    (S.blocks || []).forEach(b => {
      if (b.date !== k) return;
      let flag = null;
      const di = b.taskId && dueInfo(blockTask(b));
      if (di && b.date <= blockTask(b).due && (di.list.length > 1 || di.left > 0)) {
        let cum = 0; for (const x of di.list) { cum += x.mins; if (x === b) break; }
        flag = fmtMins(cum) + ' / ' + fmtMins(di.est);
      }
      out.push({ kind: 'blk', id: b.id, k, s: b.start, e: Math.min(b.start + b.mins, DAY), b, dim: offProj(b), title: blockName(b), c: b.color ? `var(--ev-${b.color})` : 'var(--accent)', done: blockDone(b) && b.check !== false, nock: b.check === false, active: S.activeBlock === b.id && ML.running(), miss: isMissed(b), rep: !!b.rule, flag });
    });
    return out;
  }
  const allDayOn = k => ML.eventsOn(k).filter(o => o.start == null).map(o => o.ev);
  const dueOn = k => S.tasks.filter(x => x.due === k && !x.done);
  // Busy intervals on a day (timed events + blocks), sorted
  function busy(k, exceptId) {
    ensureRules(k);
    const out = [];
    ML.eventsOn(k).forEach(o => { if (o.start != null) out.push([o.start, Math.min(o.end, DAY)]); });
    (S.blocks || []).filter(b => b.date === k && b.id !== exceptId).forEach(b => out.push([b.start, b.start + b.mins]));
    return out.sort((a, b) => a[0] - b[0]);
  }
  function nextFree(k, from, mins, end, exceptId) {
    let s = Math.ceil(from / SNAP) * SNAP;
    end = end != null ? end : (S.planner.endH || 24) * 60;
    for (const [a, b] of busy(k, exceptId)) { if (s + mins <= a) break; if (b > s) s = Math.ceil(b / SNAP) * SNAP; }
    return s + mins <= end ? s : null;
  }
  function freeMins(k) {
    const td = today(); if (k < td) return null;
    const [h0, h1] = myHours(), end = h1 * 60;
    let s = Math.max(h0 * 60, k === td ? nowMins() : 0), free = 0;
    for (const [a, b] of busy(k)) { if (a > s) free += Math.max(0, Math.min(a, end) - s); s = Math.max(s, b); if (s >= end) break; }
    return free + Math.max(0, end - s);
  }
  function addBlock(k, start, mins, taskId, title) {
    const b = { id: uid(), date: k, start: clamp(start, 0, DAY - SNAP), mins: clamp(mins, SNAP, DAY), taskId: taskId || null, title: title || null, done: false };
    S.blocks.push(b);
    return b;
  }
  // Make room (E4): blocks of that day starting at or after the moved one slide later; events and done blocks stay put,
  // a block that would land on one jumps after it, and nothing goes past midnight
  function ripple(k, moved, force) {
    if (C().push === false && !force) return 0;
    const fixed = busyFixed(k, moved);
    const movable = S.blocks.filter(b => b.date === k && b !== moved && !blockDone(b) && b.start >= moved.start).sort((a, b) => a.start - b.start);
    let cur = moved.start + moved.mins, n = 0;
    for (const b of movable) {
      if (b.start >= cur) break; // the chain stops at the first block that has room: older overlaps further on are left alone
      let s = cur;
      for (const [a, z] of fixed) if (s < z && s + b.mins > a) s = z;
      if (s + b.mins > DAY) break;
      b.start = s; n++; cur = s + b.mins;
    }
    return n;
  }
  function busyFixed(k, moved) {
    const out = [];
    ML.eventsOn(k).forEach(o => { if (o.start != null) out.push([o.start, Math.min(o.end, DAY)]); });
    S.blocks.forEach(b => { if (b.date === k && b !== moved && blockDone(b)) out.push([b.start, b.start + b.mins]); });
    return out.sort((a, b) => a[0] - b[0]);
  }
  const snapshot = () => JSON.stringify({ b: S.blocks, e: S.events });
  function restore(snap) {
    const o = JSON.parse(snap);
    S.blocks = o.b; S.events = o.e; sel = null; ed = null;
    save(); changed();
  }
  function changed(msg, snap) {
    save(); emit('blocks'); emit('events');
    if (ML.scheduleReminders) ML.scheduleReminders();
    renderActive();
    if (msg) toast(msg, snap ? { action: { label: t('dg_undo'), fn: () => restore(snap) } } : {});
  }
  // A repeating event moved on one day becomes a one-off copy that day, and the series skips it
  function applyEvent(ev, k, ch) {
    if (!ev || ev.src) return null;
    if (isRep(ev)) {
      (ev.skip || (ev.skip = [])).push(k);
      const copy = Object.assign({}, ev, { id: uid(), repeat: 'none', date: ch.date, start: hm(ch.start), mins: ch.mins, of: ev.id });
      delete copy.uid; delete copy.until; delete copy.skip; delete copy.src;
      S.events.push(copy);
      return copy;
    }
    ev.date = ch.date; ev.start = hm(ch.start); ev.mins = ch.mins;
    return ev;
  }
  function moveItem(kind, id, k, ch) {
    const snap = snapshot();
    if (kind === 'blk') {
      const b = getB(id); if (!b) return;
      b.date = ch.date; b.start = clamp(ch.start, 0, DAY - SNAP); b.mins = clamp(ch.mins, SNAP, DAY - b.start);
      const n = ripple(b.date, b);
      sel = { kind, id, k: b.date };
      if (ed && ed.mode === 'edit' && ed.id === id) { ed.k = b.date; edVer++; } // the open form shows the new time
      changed(n ? tn('dg_pushed', n) : null, snap);
      askRule(b);
    } else {
      const ev = getE(id); if (!ev) return;
      if (ev.src) { toast(t('dg_feed')); renderActive(); return; }
      const out = applyEvent(ev, k, ch);
      if (out) sel = { kind, id: out.id, k: ch.date };
      if (out && ed && ed.mode === 'edit' && ed.id === id) { ed.id = out.id; ed.k = ch.date; edVer++; }
      changed();
    }
  }
  function removeItem(kind, id, k, series) {
    const snap = snapshot();
    if (kind === 'blk') {
      const b = getB(id), r = ruleOf(b);
      if (r) { r.skip = (r.skip || []).filter(x => x >= addDays(today(), -60)); if (!r.skip.includes(ruleDay(b))) r.skip.push(ruleDay(b)); }
      S.blocks = S.blocks.filter(x => x.id !== id); changed(t('dg_removed'), snap);
    }
    else {
      const ev = getE(id); if (!ev) return;
      if (isRep(ev) && !series) { (ev.skip || (ev.skip = [])).push(k); changed(t('dg_once_removed'), snap); }
      else { S.events = S.events.filter(e => e.id !== id); changed(t('ev_deleted'), snap); }
    }
    if (sel && sel.id === id) sel = null;
    if (ed && ed.id === id) ed = null;
    renderActive();
  }
  function toggleDone(id) {
    const b = getB(id); if (!b) return;
    if (blockDone(b)) { b.done = false; b.undone = true; }
    else { b.done = true; delete b.undone; const task = blockTask(b); if (task && !task.done && (!b.rule || b.date <= today())) ML.completeTask(task); emit('block:done', b); }
    save(); ML.renderAll();
  }
  function duplicate(kind, id, k) {
    const snap = snapshot();
    if (kind === 'blk') {
      const b = getB(id); if (!b) return;
      const c = addBlock(b.date, Math.min(b.start + b.mins, DAY - b.mins), b.mins, b.taskId, b.title); c.color = b.color;
      const n = ripple(c.date, c); sel = { kind, id: c.id, k: c.date };
      changed(n ? tn('dg_pushed', n) : null, snap);
    } else {
      const ev = getE(id); if (!ev) return;
      const s = ev.start ? toMins(ev.start) : null;
      const c = Object.assign({}, ev, { id: uid(), repeat: 'none', date: k, start: s == null ? '' : hm(Math.min(s + ev.mins, DAY - ev.mins)) });
      delete c.uid; delete c.until; delete c.skip; delete c.src; delete c.of;
      S.events.push(c); sel = { kind, id: c.id, k };
      changed();
    }
  }
  function toTomorrow(kind, id, k) {
    if (kind === 'blk') { const b = getB(id); if (b) moveItem(kind, id, k, { date: addDays(b.date, 1), start: b.start, mins: b.mins }); }
    else { const ev = getE(id); if (ev && ev.start) moveItem(kind, id, k, { date: addDays(k, 1), start: toMins(ev.start), mins: ev.mins }); }
  }
  function startBlock(b) {
    if (ML.lockIn({ taskId: b.taskId, title: b.taskId ? null : blockName(b), mins: b.mins })) { S.activeBlock = b.id; save(); }
  }
  // Place a task: at a given time, else the next free slot (from now on today, else from the start of the working day)
  function placeTask(k, taskId, at) {
    const task = S.tasks.find(x => x.id === taskId); if (!task) return null;
    const di = dueInfo(task), mins = di && di.left >= SNAP ? di.left : task.mins || 30, td = today();
    const from = at != null ? at : Math.max(S.planner.startH * 60, k === td ? nowMins() : 0);
    const s = at != null ? clamp(at, 0, DAY - SNAP) : nextFree(k, from, mins);
    if (s == null) return null;
    const snap = snapshot();
    const b = addBlock(k, s, mins, taskId);
    const n = at != null ? ripple(k, b) : 0;
    sel = { kind: 'blk', id: b.id, k };
    changed(n ? tn('dg_pushed', n) : null, snap);
    return b;
  }
  /* ---------- Repeating blocks ---------- */
  const laterOf = (r, k) => S.blocks.filter(x => x.rule === r.id && x.date > k && !blockDone(x));
  // The form's Repeat fields on a block: start, change or stop its rule
  function setRule(b, d) {
    let r = ruleOf(b);
    const task = blockTask(b);
    if (d.rep === 'no') {
      if (!r) return;
      r.until = b.date < r.from ? r.from : b.date;
      const gone = new Set(laterOf(r, b.date).map(x => x.id));
      S.blocks = S.blocks.filter(x => !gone.has(x.id));
      delete b.rule;
      if (task && task.repeat) { syncing = true; ML.setTaskRepeat(task, []); syncing = false; }
      return;
    }
    const days = d.rep === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : (d.days && d.days.length ? d.days : [parseDay(b.date).getDay()]);
    if (!r) {
      r = { id: uid(), title: task ? null : blockName(b), taskId: task ? task.id : null, start: b.start, mins: b.mins, days, from: b.date, until: d.until || null, color: b.color || null, skip: [b.date] };
      if (b.check === false) r.check = false;
      RULES().push(r); b.rule = r.id;
      if (task) { syncing = true; ML.setTaskRepeat(task, days); syncing = false; }
      return;
    }
    r.days = days; r.until = d.until || null;
    if (task) { syncing = true; ML.setTaskRepeat(task, days); syncing = false; }
    const gone = new Set(laterOf(r, b.date).filter(x => x.id === r.id + '@' + x.date && !ruleOn(r, x.date)).map(x => x.id));
    S.blocks = S.blocks.filter(x => !gone.has(x.id));
  }
  // "All next ones": the rule takes this block's time, title, colour and tick box, and so do its later blocks not done
  function applyToRule(id) {
    const b = getB(id), r = ruleOf(b); if (!r) return;
    const snap = snapshot();
    Object.assign(r, { start: b.start, mins: b.mins, title: r.taskId ? null : blockName(b), color: b.color || null });
    if (b.check === false) r.check = false; else delete r.check;
    laterOf(r, b.date).forEach(x => { Object.assign(x, { start: r.start, mins: r.mins, title: r.title, taskId: r.taskId || null, color: r.color }); if (r.check === false) x.check = false; else delete x.check; });
    changed(t('dg_rep_all_done'), snap);
  }
  const askRule = b => { if (ruleOf(b)) toast(t('dg_rep_once'), { key: 'dgrep', action: { label: t('dg_rep_all'), fn: () => applyToRule(b.id) } }); };
  // "Delete the next ones": the series ends the day before, its later blocks not done go
  function delNext(id) {
    const b = getB(id), r = ruleOf(b); if (!r) return;
    const snap = snapshot();
    r.until = addDays(b.date, -1);
    const gone = new Set(laterOf(r, b.date).map(x => x.id).concat(b.id));
    S.blocks = S.blocks.filter(x => !gone.has(x.id));
    sel = null; ed = null;
    changed(t('dg_rep_stopped'), snap);
  }

  /* ---------- Repeating tasks with a time (3.121): a repeating task given a time is a repeating block ---------- */
  let syncing = false; // the form's Repeat on a task block sets the task's repeat: don't come back here from task:repeat
  const taskRule = task => RULES().find(r => r.taskId === task.id && (!r.until || r.until >= today())) || null;
  function endRule(r) {
    const td = today();
    r.until = addDays(td, -1);
    S.blocks = S.blocks.filter(x => !(x.rule === r.id && x.date >= td && !blockDone(x)));
  }
  const ensureWeek = () => { for (let i = 0; i < 8; i++) ensureRules(addDays(today(), i)); };
  // Give a repeating task a time from day k on (at == null takes it off). Returns an undo.
  function setTaskRule(task, k, at) {
    const before = JSON.stringify({ r: S.blockRules || [], b: S.blocks });
    const undo = () => { const o = JSON.parse(before); S.blockRules = o.r; S.blocks = o.b; };
    const td = today(), days = ML.repeatDays(task), mins = task.mins || 30;
    let r = taskRule(task);
    // its one-off blocks from today on give way to the rule
    S.blocks = S.blocks.filter(x => !(x.taskId === task.id && !x.rule && x.date >= td && !blockDone(x)));
    if (at == null || !days.length) { if (r) endRule(r); return undo; }
    if (r) {
      Object.assign(r, { start: at, mins, days });
      S.blocks.forEach(x => { if (x.rule === r.id && x.date >= td && !blockDone(x)) { x.start = at; x.mins = mins; } });
    } else {
      r = { id: uid(), taskId: task.id, title: null, start: at, mins, days, from: k < td ? td : k, until: null, color: null, skip: [] };
      RULES().push(r);
    }
    ensureWeek();
    return undo;
  }
  // The task's days changed in its form: its rule follows
  on('task:repeat', task => {
    if (syncing) return;
    const r = taskRule(task); if (!r) return;
    const days = ML.repeatDays(task);
    if (!days.length) { endRule(r); return; }
    r.days = days;
    const td = today();
    S.blocks = S.blocks.filter(x => !(x.rule === r.id && x.date >= td && !blockDone(x) && !days.includes(parseDay(x.date).getDay())));
    ensureWeek();
  });
  // Ticked in the list: today's block of its rule is done too
  on('task:done', task => { if (!task.repeat) return; const td = today(); (S.blocks || []).forEach(b => { if (b.taskId === task.id && b.rule && b.date === td) { b.done = true; delete b.undone; } }); });
  on('task:deleted', id => { RULES().filter(r => r.taskId === id).forEach(endRule); S.blockRules = RULES().filter(r => r.taskId !== id); });
  on('started', ensureWeek); on('newday', ensureWeek);

  /* ---------- Blocks not done (2A card, 2B menu) ---------- */
  // Move a block to the first free slot of day `to` (from now on today); the next day if `to` is full
  function slotFor(b, k) {
    const from = Math.max(S.planner.startH * 60, k === today() ? Math.ceil(nowMins() / SNAP) * SNAP : 0);
    return nextFree(k, from, b.mins, Math.max(myHours()[1], S.planner.endH || 24) * 60, b.id);
  }
  function replace(b, to) {
    for (let i = 0; i < 2; i++) {
      const k = addDays(to, i), s = slotFor(b, k);
      if (s != null) { b.date = k; b.start = s; delete b.undone; delete b.skipped; return true; }
    }
    return false;
  }
  function placeMissed(ids, to) {
    const snap = snapshot();
    let n = 0;
    ids.forEach(id => { const b = getB(id); if (b && replace(b, to)) n++; });
    if (!n) { toast(t('dg_no_free')); return; }
    if (ids.length === 1) sel = { kind: 'blk', id: ids[0], k: getB(ids[0]).date };
    changed(tn('dg_placed', n), snap);
  }
  // Back to list: the block goes, its task stays open in To place (a block with only a title becomes a task)
  function unplan(ids) {
    const snap = snapshot(), rules = JSON.stringify(S.blockRules || []), made = [];
    ids.forEach(id => {
      const b = getB(id); if (!b) return;
      const task = b.taskId && S.tasks.find(x => x.id === b.taskId);
      if (task) { if (task.done && !task.repeat) task.done = false; }
      else if (!S.tasks.some(x => !x.done && ML.titleOf(x) === blockName(b))) { const nt = { id: uid(), title: blockName(b), mins: b.mins, pri: 'med', done: false, created: Date.now() }; S.tasks.push(nt); made.push(nt.id); }
      const r = ruleOf(b);
      if (r) { r.skip = (r.skip || []).filter(x => x >= addDays(today(), -60)); if (!r.skip.includes(ruleDay(b))) r.skip.push(ruleDay(b)); }
      S.blocks = S.blocks.filter(x => x.id !== id);
      if (sel && sel.id === id) sel = null;
    });
    save(); emit('blocks'); emit('render'); renderActive();
    toast(tn('dg_unplanned', ids.length), { action: { label: t('dg_undo'), fn: () => { S.tasks = S.tasks.filter(x => !made.includes(x.id)); S.blockRules = JSON.parse(rules); restore(snap); emit('render'); } } });
  }
  function missedNow() {
    const td = today(), y = addDays(td, -1), late = nowMins() >= 20 * 60;
    ensureRules(y);
    const list = (S.blocks || []).filter(b => (b.date === y || (late && b.date === td)) && isMissed(b));
    return { list: list.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start), to: late ? addDays(td, 1) : td };
  }

  /* ---------- Deadlines: spread what is left in blocks of up to 1 h on the days before the due day ---------- */
  function spread(taskId) {
    const task = S.tasks.find(x => x.id === taskId), di = dueInfo(task); if (!di || !di.left) return;
    const td = today(), [, h1] = myHours();
    const days = [];
    for (let k = td; k < task.due || (k === task.due && !days.length); k = addDays(k, 1)) days.push(k);
    const snap = snapshot();
    let left = di.left, n = 0, live = days.slice();
    while (left >= SNAP && live.length) {
      for (const k of live.slice()) {
        if (left < SNAP) break;
        const c = left > 75 ? 60 : left;
        const from = Math.max(S.planner.startH * 60, k === td ? Math.ceil(nowMins() / SNAP) * SNAP : 0);
        const s = nextFree(k, from, c, Math.max(h1, S.planner.endH || 24) * 60);
        if (s == null) { live = live.filter(x => x !== k); continue; }
        addBlock(k, s, c, task.id); left -= c; n++;
      }
    }
    if (!n) { toast(t('dg_no_free')); return; }
    changed(tn('dg_spread_n', n) + (left >= SNAP ? ', ' + t('dg_spread_short', { d: fmtMins(left) }) : ''), snap);
  }

  /* ---------- Day templates (4A) ---------- */
  const TPLS = () => S.dayTpls || (S.dayTpls = []);
  function saveTpl(k, name) {
    const list = (S.blocks || []).filter(b => b.date === k).sort((a, b) => a.start - b.start);
    if (!list.length) { toast(t('dg_tpl_empty')); return false; }
    TPLS().push({ id: uid(), name: name || parseDay(k).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'short' }), blocks: list.map(b => { const o = { start: b.start, mins: b.mins, title: blockName(b), color: b.color || null }; if (b.check === false) o.check = false; return o; }) });
    save(); toast(t('dg_tpl_saved'));
    return true;
  }
  function applyTpl(id, k) {
    const tp = TPLS().find(x => x.id === id); if (!tp) return;
    const snap = snapshot();
    let n = 0;
    tp.blocks.forEach(o => {
      const s = nextFree(k, o.start, o.mins, DAY); if (s == null) return;
      const task = ML.orderedOpen().find(x => ML.titleOf(x) === o.title);
      const b = addBlock(k, s, o.mins, task ? task.id : null, task ? null : o.title); b.color = o.color;
      if (o.check === false) b.check = false;
      n++;
    });
    if (!n) { toast(t('dg_no_free')); return; }
    changed(tn('dg_tpl_added', n), snap);
  }

  ML.dg = { nextFree, busy, addBlock, ripple, placeTask, blockName, freeMins, itemsOn, toggleDone, myHours, setTaskRule, taskRule, ensureWeek };

  /* ---------- Layout: at most `cap` side by side; events stay visible first, then blocks not done ---------- */
  function layout(list, cap) {
    const order = (a, b) => a.s - b.s || (b.e - b.s) - (a.e - a.s);
    list.sort(order);
    const more = [];
    const rank = i => i.kind === 'ev' ? 0 : i.done ? 2 : 1;
    const peak = set => set.reduce((m, a) => Math.max(m, set.filter(b => b.s <= a.s && a.s < b.e).length), 0);
    let cl = [], end = -1;
    const flush = () => {
      if (!cl.length) return;
      let vis = cl, hid = [];
      if (cl.length > cap && peak(cl) > cap) {
        vis = []; cl.slice().sort((a, b) => rank(a) - rank(b) || a.s - b.s).forEach(i => (peak(vis.concat(i)) <= cap ? vis : hid).push(i));
        vis.sort(order);
      }
      const cols = [];
      vis.forEach(it => { let c = cols.findIndex(e => e <= it.s); if (c < 0) { c = cols.length; cols.push(0); } cols[c] = it.e; it.col = c; });
      const n = cols.length || 1;
      vis.forEach(i => {
        const right = Math.min(n, ...vis.filter(j => j !== i && j.col > i.col && j.s < i.e && i.s < j.e).map(j => j.col));
        i.L = i.col / n; i.W = (right - i.col) / n;
        i.R = right === n && hid.some(j => j.s < i.e && i.s < j.e) ? 30 : 0;
      });
      hid.forEach(i => { i.hidden = true; });
      if (hid.length) more.push({ s: Math.min(...hid.map(i => i.s)), items: hid });
      cl = [];
    };
    list.forEach(it => { if (it.s >= end) { flush(); end = it.e; } else end = Math.max(end, it.e); cl.push(it); });
    flush();
    return more;
  }

  function range(view, days) {
    const dp = disp(view);
    if (dp.h === '24') return [0, 24];
    let [a, b] = myHours();
    if (dp.h === 'auto') {
      const its = days.flatMap(itemsOn);
      if (its.length) { a = Math.floor(Math.min(...its.map(i => i.s)) / 60); b = Math.ceil(Math.max(...its.map(i => i.e)) / 60); }
      if (days.includes(today())) { const h = nowMins() / 60; a = Math.min(a, Math.floor(h)); b = Math.max(b, Math.ceil(h + .01)); }
      if (b - a < 6) { b = Math.min(24, a + 6); a = Math.max(0, b - 6); }
    }
    a = clamp(a, 0, 23); b = clamp(b, a + 1, 24);
    return [a, b];
  }

  /* ---------- Rendering ---------- */
  const isSel = it => sel && sel.kind === it.kind && sel.id === it.id && sel.k === it.k;
  let moreLists = [];
  // The Plan's project filter also applies here (3.82): the blocks of other projects fade, the tray lists only this project
  const projNow = () => (S.plan && S.plan.proj) || '';
  const offProj = b => { const p = projNow(); if (!p) return false; const x = b.taskId && S.tasks.find(y => y.id === b.taskId); return !x || x.project !== p; };
  // 3.111.1: the title gets 2 lines or more whenever the block is high enough; the time goes small, above it
  // (tall blocks) or beside it (low ones, if the column is wide). Sizes follow the text size setting (--t-1).
  let FS = 12;
  const textPx = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--t-1')) || 12;
  function itemHtml(it, top, h, colPx, pad = 0) {
    const px = colPx * it.W - it.R - 3 - pad;
    const LH = Math.round(FS * 1.25), TLH = Math.round((FS - 2) * 1.2) + 1, avail = h - 8;
    const flagOn = !!it.flag && avail >= TLH + 2 * LH + LH + 2;
    let mode, lines;
    if (avail >= TLH + 2 * LH) { mode = 'tall'; lines = Math.max(2, Math.floor((avail - TLH - (flagOn ? LH + 2 : 0)) / LH)); }
    else if (avail >= 2 * LH) { mode = 'mid'; lines = 2; }
    else { mode = 'short'; const clh = Math.round((FS - 1) * 1.12); lines = h - 2 >= 2 * clh ? 2 : 1; }
    const short = mode === 'short';
    const time = hm(it.s) + '–' + hm(it.e === DAY ? DAY - 0.001 : it.e).replace('23:60', '24:00');
    const marksOn = !short && px > 120 && (it.rep || it.rem);
    const cls = ['dg-it', it.kind, mode, short && lines === 2 && 'two', it.done && 'done', it.active && 'active', isSel(it) && 'sel', it.feed && 'feed', marksOn && 'has-mk', it.nock && 'nock', it.miss && 'miss', it.dim && 'dim'].filter(Boolean).join(' ');
    const tspan = mode === 'tall' ? `<span>${time}</span>` : px >= (mode === 'mid' ? 200 : lines === 2 ? 220 : 320) ? `<span>${hm(it.s)}</span>` : '';
    const marks = marksOn ? (it.rep ? ico('rep', 'dg-mk') : '') + (it.rem ? ico('bell', 'dg-mk') : '') : '';
    const flag = flagOn ? `<em class="dg-flag">${esc(it.flag)}</em>` : '';
    return `<div class="${cls}" role="button" tabindex="0" data-kind="${it.kind}" data-id="${it.id}" data-k="${it.k}" title="${esc(it.title)}, ${time}${it.flag ? ', ' + esc(it.flag) : ''}" style="top:${top}px;height:${h}px;left:calc(${(it.L * 100).toFixed(3)}% + 1px);width:calc(${(it.W * 100).toFixed(3)}% - ${it.R + 3 + pad}px);--c:${it.c};--lines:${lines}">`
      + (it.kind === 'blk' && !it.nock ? `<button type="button" class="dg-ck" data-ck="${it.id}" aria-pressed="${it.done}" aria-label="${esc(t(it.done ? 'dg_undone' : 'dg_done'))}"></button>` : '')
      + (mode === 'tall' ? `${tspan}<b>${esc(it.title)}</b>` : `<b>${esc(it.title)}</b>${tspan}`) + `${flag}${marks ? `<em class="dg-mks">${marks}</em>` : ''}</div>`;
  }
  // Timer sessions of a day as [start, end] minutes (1A)
  function sessOn(k) {
    return S.sessions.map(s => {
      const a = s.start || (s.at - s.mins * 60000); if (ML.dayKey(new Date(a)) !== k) return null;
      const d0 = new Date(a), sm = d0.getHours() * 60 + d0.getMinutes();
      return [sm, Math.min(DAY, sm + s.mins), s.title || ''];
    }).filter(Boolean);
  }
  // Timer done against the time planned in blocks to tick, on these days (shown for days up to today)
  function scoreHtml(days) {
    const td = today(); if (days[0] > td) return '';
    const set = new Set(days);
    const planned = (S.blocks || []).filter(b => set.has(b.date) && b.check !== false).reduce((a, b) => a + b.mins, 0);
    const done = S.sessions.filter(s => set.has(ML.dayKey(new Date(s.start || s.at)))).reduce((a, s) => a + s.mins, 0);
    if (!planned && !done) return '';
    return `<span class="dg-score" title="${esc(t('dg_score'))}"><b>${esc(fmtMins(done))}</b>${planned ? ` <span>${esc(t('dg_of'))} ${esc(fmtMins(planned))}</span>` : ''}</span>`;
  }
  // 2A: yesterday's blocks not done (and today's after 20:00), on today's Journée
  function missedHtml(host) {
    if (host.view !== 'day' || host.focus() !== today() || hid('miss')) return '';
    const { list, to } = missedNow(); if (!list.length) return '';
    const td = today();
    return `<div class="dg-miss">
      <div class="dg-mhead"><h3>${esc(tn('dg_miss_n', list.length))}</h3>${hideBtn('miss')}</div>
      ${list.map(b => `<div class="dg-mrow"><span><b>${esc(blockName(b))}</b><small>${esc(t(b.date === td ? 'dg_miss_t' : 'dg_miss_y'))}, ${esc(fmtMins(b.mins))}</small></span><div class="dg-mbtns"><button type="button" class="small" data-miss="one:${b.id}">${esc(t('dg_place'))}</button><button type="button" class="small ghost" data-miss="back:${b.id}">${esc(t('dg_unplan'))}</button><button type="button" class="small ghost" data-miss="skip:${b.id}">${esc(t('dg_ignore'))}</button></div></div>`).join('')}
      ${list.length > 1 ? `<div class="dg-macts"><button type="button" class="small primary" data-miss="all">${esc(t(to === td ? 'dg_place_today' : 'dg_place_tmr'))}</button><span class="grow"></span><button type="button" class="small ghost" data-miss="ignore">${esc(t('dg_ignore_all'))}</button></div>` : ''}
    </div>`;
  }
  function gridHtml(host, days, mainW) {
    const view = host.view, dp = disp(view), hpx = HPX[view][dp.d], [h0, h1] = range(view, days), from = h0 * 60, to = h1 * 60;
    const td = today(), nm = nowMins(), H = (to - from) / 60 * hpx, y = m => (clamp(m, from, to) - from) / 60 * hpx;
    FS = textPx();
    const colPx = Math.max(40, (mainW - GUT) / days.length);
    const cap = view === 'day' ? (colPx >= 560 ? 3 : 2) : (colPx >= 170 ? 2 : 1);
    const tick = hpx >= 40 ? 15 : hpx >= 26 ? 30 : 60;
    let gut = '', lines = '';
    for (let m = from; m <= to; m += tick) {
      if (m % 60 === 0) { lines += `<div class="dg-hr" style="top:${y(m)}px"></div>`; if (m < to || h1 === 24) gut += `<span class="dg-hl" style="top:${y(m)}px">${hm(m === DAY ? 0 : m)}</span>`; }
      else gut += `<i class="dg-tk${m % 30 ? '' : ' half'}" style="top:${y(m)}px"></i>`;
    }
    if (days.includes(td) && nm >= from && nm <= to && view === 'day') gut += `<span class="dg-nowtag" style="top:${y(nm)}px">${hm(nm)}</span>`;
    moreLists = [];
    const outside = { top: 0, bot: 0 };
    const cols = days.map(k => {
      const list = itemsOn(k);
      list.forEach(i => { if (i.e <= from) outside.top++; else if (i.s >= to) outside.bot++; });
      const vis = list.filter(i => i.e > from && i.s < to);
      const more = layout(vis, cap);
      let html = '';
      if (k < td) html += `<div class="dg-past" style="height:${H}px"></div>`;
      else if (k === td && nm > from) html += `<div class="dg-past" style="height:${y(nm)}px"></div>`;
      if (view === 'day' && k >= td) { // free gaps of 30 min or more, from now on
        let s = Math.max(from, k === td ? nm : from); const gaps = [];
        vis.slice().sort((a, b) => a.s - b.s).forEach(i => { if (i.s - s >= 30) gaps.push([s, i.s]); s = Math.max(s, i.e); });
        if (to - s >= 30) gaps.push([s, to]);
        gaps.forEach(([a, b]) => { if (y(b) - y(a) >= 22) html += `<div class="dg-gap" style="top:${y(a)}px;height:${y(b) - y(a)}px">${esc(t('dg_free', { d: fmtMins(b - a) }))}</div>`; });
      }
      // 1A: the timer really run, as a thin band on the right of the column
      const ss = k <= td ? sessOn(k).filter(([a, b]) => b > from && a < to) : [];
      ss.forEach(([a, b, ti]) => { html += `<i class="dg-act" style="top:${y(a)}px;height:${Math.max(3, y(b) - y(a))}px" title="${esc(ti ? ti + ', ' : '')}${hm(a)}–${hm(b)}"></i>`; });
      const pad = ss.length ? 6 : 0;
      vis.forEach(i => {
        if (i.hidden) return;
        const top = y(i.s), h = Math.max(16, y(i.e) - top - 2);
        html += itemHtml(i, top, h, colPx, pad);
        if (isSel(i)) {
          const mid = `calc(${((i.L + i.W / 2) * 100).toFixed(3)}% - ${i.R / 2}px)`;
          if (!i.feed) html += `<i class="dg-hd" data-hd="top" style="top:${top - 4}px;left:${mid}"></i><i class="dg-hd" data-hd="bot" style="top:${top + h - 3}px;left:${mid}"></i>`;
        }
      });
      more.forEach(m => { moreLists.push(m.items); html += `<button type="button" class="dg-more" data-more="${moreLists.length - 1}" style="top:${y(m.s)}px">+${m.items.length}</button>`; });
      if (k === td && nm >= from && nm <= to) html += `<div class="dg-now" style="top:${y(nm)}px"></div>`;
      return `<div class="dg-col${k === td ? ' today' : ''}" data-k="${k}">${html}</div>`;
    }).join('');
    const fold = (pos, a, b, n) => `<button type="button" class="dg-fold ${pos}" data-fold="${pos}">${esc(n ? tn('dg_fold_n', n, { a: hm(a * 60), b: hm(b * 60 === DAY ? 0 : b * 60).replace(/^00:00$/, '24:00') }) : t('dg_fold_none', { a: hm(a * 60), b: b === 24 ? '24:00' : hm(b * 60) }))}</button>`;
    const bar = toolbarHtml(host, days, from, hpx, colPx);
    return `${h0 > 0 ? fold('top', 0, h0, outside.top) : ''}
      <div class="dg-scroll" data-hpx="${hpx}" data-from="${from}" data-to="${to}" data-key="${host.view}@${days[0]}">
        <div class="dg-body" style="--n:${days.length};height:${H}px">${lines}<div class="dg-gut">${gut}</div>${cols}${bar}</div>
      </div>
      ${h1 < 24 ? fold('bot', h1, 24, outside.bot) : ''}`;
  }
  // The small bar over a selected item (when the form isn't beside the grid)
  function toolbarHtml(host, days, from, hpx, colPx) {
    if (!sel || host.sideNow || ed) return '';
    const ci = days.indexOf(sel.k); if (ci < 0) return '';
    const it = itemsOn(sel.k).find(i => i.kind === sel.kind && i.id === sel.id); if (!it) return '';
    const top = (it.s - from) / 60 * hpx, h = (it.e - it.s) / 60 * hpx;
    // The full title rides on top of the bar, so a tap on a phone shows what the block's clamp cut (3.111.1)
    const above = top - 76 >= 0, ty = above ? top - 8 : top + h + 8;
    const left = clamp(GUT + ci * colPx, GUT, Math.max(GUT, GUT + days.length * colPx - 260));
    const blk = it.kind === 'blk', canTick = blk && !it.nock;
    const time = hm(it.s) + '–' + hm(it.e === DAY ? DAY - 0.001 : it.e).replace('23:60', '24:00');
    return `<div class="dg-bar${above ? ' up' : ''}" style="top:${ty}px;left:${left}px" role="toolbar">
      <p class="dg-bar-t"><b>${esc(it.title)}</b> <span>${time}</span></p>
      ${blk ? (it.miss ? `<button type="button" class="small" data-act="menu">${esc(t('dg_resched'))}</button>` : `<button type="button" class="small" data-act="go">${ico('play')}${esc(t('dg_lock'))}</button>`) : ''}${canTick ? `<button type="button" class="small" data-act="done">${esc(t(it.done ? 'dg_undone' : 'dg_done'))}</button>` : ''}
      <button type="button" class="small" data-act="edit">${ico('edit')}${esc(t('dg_edit'))}</button>
      ${it.feed ? '' : `<button type="button" class="small ghost danger icon-only" data-act="del" aria-label="${esc(t('dg_del'))}" title="${esc(t('dg_del'))}">${ico('trash')}</button>`}
    </div>`;
  }
  /* ---------- The thread (3.121, Plan v3 « le fil »): the day top to bottom, the form opens in the block itself ---------- */
  const inlineEd = host => host && host.view === 'day' && !(host.wideNow && edSide());
  const projTag = n => n ? `<span class="fl-proj" style="--pc:${ML.projColor ? ML.projColor(n) : 'var(--mist)'}"><i></i>${esc(n)}</span>` : '';
  const edRow = (at, k) => `<div class="dg-lr fl-edrow"><time>${hm(at)}</time><div class="fl-edbox">${editorHtml(true)}</div></div>`;
  function threadHtml(host, k) {
    const td = today(), nm = nowMins(), [h0, h1] = myHours(), isTd = k === td, past = k < td;
    const its = itemsOn(k).sort((a, b) => a.s - b.s || a.e - b.e);
    const inl = inlineEd(host) && ed && (ed.mode === 'edit' ? its.some(i => i.id === ed.id) : ed.k === k && !ed.allday);
    const edNew = inl && ed.mode === 'new' ? ed : null;
    const gapFrom = past ? DAY : isTd ? nm : 0; // free gaps: from now on today, none on a past day
    let rows = '', cur = Math.min(h0 * 60, its.length ? its[0].s : DAY), nowDone = !isTd, newDone = !edNew;
    const gap = (a, b, last) => {
      a = Math.max(a, gapFrom); if (b - a < 30) return '';
      if (edNew && !newDone && edNew.s >= a && edNew.s < b) return ''; // the new item's form sits there
      const lab = last ? t('fl_free_to', { t: hm(b === DAY ? 0 : b).replace(/^0:00$/, '24:00') }) : t('fl_free', { d: fmtMins(b - a) });
      return `<div class="dg-lr fl-gap"><time>${hm(a)}</time><button type="button" class="dg-lfree" data-free="${k}|${a}|${b}"><span>${esc(lab)}</span><b>${esc(t('fl_put'))}</b></button></div>`;
    };
    const nowRow = () => `<div class="dg-lr now"><time>${hm(nm)}</time><span class="fl-nowt">${esc(t('fl_now', { t: hm(nm) }))}</span></div>`;
    const putNew = upTo => { if (!newDone && edNew.s <= upTo) { rows += edRow(edNew.s, k); newDone = true; } };
    its.forEach((i, ix) => {
      if (!nowDone && nm < i.s) { rows += gap(cur, nm); putNew(nm); rows += nowRow(); nowDone = true; cur = Math.max(cur, nm); }
      rows += gap(cur, i.s);
      if (edNew) putNew(i.s);
      if (inl && ed.mode === 'edit' && ed.id === i.id) rows += edRow(i.s, k);
      else rows += itemRow(i, k, its.slice(0, ix).find(j => j.e > i.s), isTd, nm);
      cur = Math.max(cur, i.e);
    });
    if (!nowDone && nm >= cur) { rows += gap(cur, nm); putNew(nm); rows += nowRow(); cur = Math.max(cur, nm); }
    rows += gap(cur, h1 * 60, true);
    if (edNew && !newDone) rows += edRow(edNew.s, k);
    if (!rows) rows = `<p class="hint dg-empty">${esc(t('day_empty'))}</p>`;
    return `<div class="dg-lines fl-thread ${past ? 'past' : ''}">${rows}</div>`;
  }
  function itemRow(i, k, clash, isTd, nm) {
    const b = i.b, task = b && blockTask(b), miss = i.kind === 'blk' && b && isMissed(b);
    const pastRow = k < today() || (isTd && i.e <= nm), curRow = isTd && i.s <= nm && nm < i.e;
    const time = hm(i.s) + ' – ' + hm(i.e === DAY ? 0 : i.e).replace(/^0:00$/, '24:00');
    const rep = task && task.repeat && ML.repStrip ? ML.repStrip(task) : (i.rep || (b && b.rule)) ? `<span class="fl-rep">${ico('rep')}</span>` : '';
    const sub = [`<span>${esc(i.kind === 'ev' ? t('fl_ev') + ' · ' + time : time)}</span>`, task && task.project ? projTag(task.project) : '', rep,
      i.flag ? `<em class="dg-flag">${esc(i.flag)}</em>` : '', clash ? `<small class="dg-ov">${esc(t('dg_overlaps', { t: clash.title }))}</small>` : ''].filter(Boolean).join('');
    const go = i.kind === 'blk' && !i.done && !miss && k >= today() ? `<button type="button" class="ghost icon-only fl-go" data-flgo="${i.id}" aria-label="${esc(t('dg_lock'))}" title="${esc(t('dg_lock'))}">${ico('play')}</button>` : '';
    const rp = miss ? `<button type="button" class="small fl-rp" data-flrp="${i.id}">${esc(t('dg_resched'))}</button>` : '';
    return `<div class="dg-lr ${pastRow ? 'past' : ''} ${curRow ? 'cur' : ''}"><time>${hm(i.s)}</time><div class="dg-it fl-it ${i.kind} ${i.done ? 'done' : ''} ${i.nock ? 'nock' : ''} ${miss ? 'miss' : ''} ${isSel(i) ? 'sel' : ''} ${i.dim ? 'dim' : ''} ${i.feed ? 'feed' : ''}" role="button" tabindex="0" data-kind="${i.kind}" data-id="${i.id}" data-k="${k}" data-open="1" style="--c:${i.c}">`
      + (i.kind === 'blk' && !i.nock ? `<button type="button" class="dg-ck" data-ck="${i.id}" aria-pressed="${i.done}" aria-label="${esc(t(i.done ? 'dg_undone' : 'dg_done'))}"></button>` : '')
      + `<b>${esc(i.title)}</b>${go}<span class="fl-sub">${sub}</span>${rp}</div></div>`;
  }
  // Tasks without a time for this day: due that day (or late, or pinned, today), not yet on the thread
  const ignored = (k, id) => { const h = C().shelfHide; return !!(h && h.k === k && h.ids.includes(id)); };
  function shelfTasks(k) {
    const td = today(), placed = new Set((S.blocks || []).filter(b => b.date === k && b.taskId).map(b => b.taskId)), pj = projNow();
    return ML.orderedOpen().filter(x => {
      if (x.sample || placed.has(x.id) || (pj && x.project !== pj) || ignored(k, x.id)) return false;
      const due = x.due || (x.repeat && ML.repeatsOn(x, k) ? k : null);
      return k === td ? (due && due <= td) || !!x.pin : due === k;
    });
  }
  function cardHtml(x, k) {
    const late = x.due && x.due < k && !x.repeat, di = x.due >= today() && dueInfo(x);
    const meta = [x.project ? projTag(x.project) : '', `<span>${esc(fmtMins(di && di.left >= SNAP ? di.left : x.mins || 30))}</span>`,
      x.repeat && ML.repStrip ? ML.repStrip(x) : '', late ? `<em class="fl-late">${esc(t('fl_late'))}</em>` : ''].filter(Boolean).join('');
    return `<button type="button" class="fl-card p-${x.pri || 'med'}" draggable="true" data-tray="${x.id}" data-flcard="${x.id}"><b>${esc(ML.titleOf(x))}</b><span class="fl-meta">${meta}</span></button>`;
  }
  function shelfHtml(host, k) {
    if (k < today()) return '';
    const list = shelfTasks(k), shown = new Set(list.map(x => x.id));
    const others = trayTasks(host, [k]).filter(x => !shown.has(x.id) && !x.sample && !x.due);
    if (!list.length && !others.length) return '';
    const all = !!C().shelfAll, cards = list.concat(all ? others : []), off = !!C().shelfOff;
    const warn = list.length ? tn('fl_warn', list.length) : '';
    return `<section class="fl-shelf ${off ? 'off' : ''}" aria-label="${esc(t('fl_untimed'))}">
      <div class="fl-lbl"><button type="button" class="fl-fold" data-flfold aria-expanded="${!off}" aria-label="${esc(t(off ? 'fl_unfold' : 'fl_fold'))}" title="${esc(t(off ? 'fl_unfold' : 'fl_fold'))}"><i></i><b>${esc(t('fl_untimed'))}</b></button>${off ? `<span class="fl-warn">${esc(warn)}</span>` : `<span class="fl-n">${list.length || ''}</span>`}<span class="grow"></span>${off ? '' : `<button type="button" class="fl-hidn" data-flexp hidden></button><small class="fl-hint">${esc(t('fl_drag'))}</small>`}</div>
      ${off ? '' : `<div class="fl-cards">${cards.map(x => cardHtml(x, k)).join('')}${others.length ? `<button type="button" class="fl-card fl-cmore" data-flall aria-expanded="${all}"><span>${esc(all ? t('fl_fewer') : t('fl_others', { n: others.length }))}</span></button>` : ''}</div>`}
    </section>`;
  }
  // Ensuite: the next day, the rest of the week, then « Later · n » into All tasks
  function nextHtml(host) {
    const k0 = host.focus(), d1 = addDays(k0, 1), wkEnd = addDays(k0, 7), pj = projNow(), fit = x => !x.sample && (!pj || x.project === pj);
    const open = ML.orderedOpen().filter(fit);
    const its = itemsOn(d1).filter(i => !i.dim).sort((a, b) => a.s - b.s);
    const placed = new Set((S.blocks || []).filter(b => b.date === d1 && b.taskId).map(b => b.taskId));
    const dueT = open.filter(x => x.due === d1 && !placed.has(x.id));
    const wk = open.filter(x => x.due > d1 && x.due <= wkEnd).sort((a, b) => a.due.localeCompare(b.due));
    const later = open.filter(x => !x.due || x.due > wkEnd).length;
    const dl = k => { const s = parseDay(k).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric' }); return k === addDays(today(), 1) ? `${t('tomorrow')} · ${s}` : s; };
    const itRow = i => `<button type="button" class="fl-nr" data-dgday="${d1}"><time>${hm(i.s)}</time><span>${esc(i.title)}</span></button>`;
    const tkRow = (x, extra) => `<button type="button" class="fl-nr" data-fltask="${x.id}"><i class="fl-box"></i><span>${esc(ML.titleOf(x))}${extra ? `<small>${extra}</small>` : ''}</span></button>`;
    const wkSub = x => { const di = dueInfo(x), parts = [esc(t('fl_due', { d: parseDay(x.due).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric' }) }))]; if (di && di.planned) parts.push(esc(t('fl_part', { p: fmtMins(di.planned), e: fmtMins(di.est) }))); if (x.project) parts.push(esc(x.project)); return parts.join(' · '); };
    const day1 = its.map(itRow).join('') + dueT.map(x => tkRow(x, x.repeat ? ML.repeatLabel(x) : x.project ? esc(x.project) : '')).join('');
    return `<div class="fl-next-in">
      <div class="fl-lbl"><b>${esc(t('fl_next'))}</b></div>
      <button type="button" class="fl-day" data-dgday="${d1}">${esc(dl(d1))}</button>
      ${day1 || `<p class="hint">${esc(t('fl_empty_next'))}</p>`}
      ${wk.length ? `<div class="fl-day">${esc(t('fl_week'))}</div>${wk.slice(0, 6).map(x => tkRow(x, wkSub(x))).join('')}` : ''}
      ${later ? `<button type="button" class="fl-later" data-dg2="list">${esc(t('fl_later', { n: later }))}</button>` : ''}
    </div>`;
  }
  // Week in a narrow column: the seven days as a list
  function weekListHtml(host, days) {
    const td = today();
    return `<div class="dg-wl">${days.map(k => {
      const d = parseDay(k), its = itemsOn(k).sort((a, b) => a.s - b.s), ad = allDayOn(k), du = dueOn(k);
      const rows = ad.map(ev => `<button type="button" class="dg-wr" data-kind="ev" data-id="${ev.id}" data-k="${k}" data-open="1" style="--c:${ML.evColor(ev)}"><time>${esc(t('dg_all_day'))}</time><span>${esc(ev.title)}</span></button>`).join('')
        + its.map(i => `<button type="button" class="dg-wr ${i.kind} ${i.done ? 'done' : ''}" data-kind="${i.kind}" data-id="${i.id}" data-k="${k}" data-open="1" style="--c:${i.c}"><time>${hm(i.s)}</time><span>${esc(i.title)}</span></button>`).join('')
        + du.map(x => `<div class="dg-wr due"><time>${esc(t('dg_due'))}</time><span>${esc(ML.titleOf(x))}</span></div>`).join('');
      return `<div class="dg-wd ${k === td ? 'today' : ''} ${k < td ? 'past' : ''}" data-k="${k}">
        <button type="button" class="dg-wdh" data-dgday="${k}"><small>${esc(d.toLocaleDateString(loc(), { weekday: 'short' }))}</small><b>${d.getDate()}</b></button>
        <div class="dg-wb">${rows || `<span class="hint">${esc(t('day_empty'))}</span>`}</div></div>`;
    }).join('')}</div>`;
  }
  function allDayHtml(host, days) {
    const day = host.view === 'day'; // 3.121: in the Day, tasks due that day are in « No time », not here
    const any = days.some(k => allDayOn(k).length || (!day && dueOn(k).length));
    if (!any) return '';
    const cell = k => allDayOn(k).map(ev => `<button type="button" class="dg-ad" data-kind="ev" data-id="${ev.id}" data-k="${k}" data-open="1" style="--c:${ML.evColor(ev)}">${esc(ev.title)}</button>`).join('')
      + (day ? '' : dueOn(k).map(x => `<span class="dg-ad due" title="${esc(t('dg_due'))}">${esc(ML.titleOf(x))}</span>`).join(''));
    if (host.view === 'day') return `<div class="dg-adrow">${cell(days[0])}</div>`;
    return `<div class="dg-adrow wk" style="--n:${days.length}"><span></span>${days.map(k => `<div>${cell(k)}</div>`).join('')}</div>`;
  }
  function weekHeadHtml(days) {
    const td = today();
    return `<div class="dg-wkh" style="--n:${days.length}"><span></span>${days.map(k => {
      const d = parseDay(k), f = freeMins(k);
      return `<button type="button" class="dg-wkd ${k === td ? 'today' : ''}" data-dgday="${k}"><small>${esc(d.toLocaleDateString(loc(), { weekday: 'short' }))}</small><b>${d.getDate()}</b>${f != null ? `<em>${esc(t('dg_week_free', { d: fmtMins(f) }))}</em>` : ''}</button>`;
    }).join('')}</div>`;
  }
  const trayOpen = () => C().trayOpen === true || (C().trayOpen == null && !isPhone()); // closed by default on a phone
  function trayTasks(host, days) {
    const set = new Set(days);
    const placed = new Set((S.blocks || []).filter(b => set.has(b.date) && b.taskId).map(b => b.taskId));
    const td = today();
    // A task with a due day stays while its planned time is short of its estimate, and those come first by due day
    const keep = x => { const di = x.due >= td && dueInfo(x); return di ? di.left >= SNAP : !placed.has(x.id); };
    const pj = projNow(), list = ML.orderedOpen().filter(x => keep(x) && (!pj || x.project === pj));
    const dd = x => (x.due && x.due >= td ? x.due : '9999');
    return list.map((x, i) => [x, i]).sort((a, b) => dd(a[0]).localeCompare(dd(b[0])) || a[1] - b[1]).map(p => p[0]);
  }
  const trayMins = x => { const di = x.due >= today() && dueInfo(x); return di && di.left >= SNAP ? di.left : x.mins || 30; };
  function trayChip(x) {
    const di = x.due >= today() && dueInfo(x);
    const chip = `<button type="button" class="dg-task p-${x.pri || 'med'}" draggable="true" data-tray="${x.id}"><span>${esc(ML.titleOf(x))}</span><small${di ? ' class="due"' : ''}>${esc(di ? parseDay(x.due).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric' }) : fmtMins(x.mins || 30))}</small></button>`;
    if (!di || !(di.planned > 0 || di.est > 60)) return chip;
    const dayName = x.due === today() ? t('today').toLowerCase() : parseDay(x.due).toLocaleDateString(loc(), { weekday: 'long' });
    return `<div class="dg-dtask">${chip}
      <div class="dg-gauge"><i style="--w:${Math.round(clamp(di.planned / di.est, 0, 1) * 100)}%"></i></div>
      <div class="dg-gsub"><span>${esc(t('dg_due_plan', { p: fmtMins(di.planned), e: fmtMins(di.est) }))}</span><span>${esc(t('dg_due_left', { d: fmtMins(di.left) }))}</span></div>
      <button type="button" class="small" data-spread="${x.id}">${esc(t('dg_spread', { d: dayName }))}</button>
    </div>`;
  }
  // To place: project names only; one opens like a tab to show its tasks
  function trayGroups(list) {
    const g = new Map();
    list.forEach(x => { const k = x.project || ''; if (!g.has(k)) g.set(k, []); g.get(k).push(x); });
    const keys = [...g.keys()];
    let open = C().trayProj; if (open == null || !g.has(open)) open = keys.length === 1 ? keys[0] : null;
    const tabs = keys.map(k => {
      const xs = g.get(k);
      return `<button type="button" class="dg-ptab" data-tproj="${esc(k)}" aria-expanded="${k === open}" style="--pc:${k && ML.projColor ? ML.projColor(k) : 'var(--mist)'}"><i></i><span>${esc(k || t('dg_no_proj'))}</span><small>${xs.length}</small></button>`;
    }).join('');
    return `<div class="dg-ptabs">${tabs}</div>${open != null ? `<div class="dg-tasks">${g.get(open).map(trayChip).join('')}</div>` : ''}`;
  }
  function trayHtml(host, days) {
    const list = trayTasks(host, days), mins = list.reduce((a, x) => a + trayMins(x), 0);
    if (!list.length) return '';
    const chips = trayGroups(list);
    const auto = `<button type="button" class="small" data-dg="auto">${esc(host.autoLabel())}</button>`;
    const open = trayOpen();
    return `<div class="dg-drawer ${open ? 'open' : ''}">
      <button type="button" class="dg-drawer-bar" data-dg="tray" aria-expanded="${open}"><b>${esc(t('dg_to_place'))}</b><span>${esc(tn('dg_to_place_n', list.length, { m: fmtMins(mins) }))}</span>${ico(open ? 'down' : 'up')}</button>
      ${open ? `<div class="dg-dbody">${chips}</div><div class="dg-drawer-foot">${auto}<span class="hint">${esc(t('dg_tray_hint'))}</span></div>` : ''}
    </div>`;
  }
  // 3.121: one header for Day and Week: the views, the date, the project chip, the menu ⋯ and Add.
  // 3.136 (proposals/plan-heures A): Day | Week | Month, ‹ Today ›, then the date to tap (calendar.js ML.planHead).
  // One row when there is room, else two: the views and the arrows, then the date and the actions (.pv-br breaks).
  function headHtml(host, wide) {
    const pj = projNow(), hasProj = ML.planProjects && ML.planProjects().length, H = ML.planHead;
    const pchip = hasProj ? `<button type="button" class="chip dg-pchip ${pj ? 'on' : ''}" data-dg="proj" aria-haspopup="true" aria-expanded="false" aria-label="${esc(pj || t('pl_allproj'))}" title="${esc(pj || t('pl_allproj'))}" style="--pc:${pj && ML.projColor ? ML.projColor(pj) : 'var(--mist)'}">${pj ? '<i></i>' : ico('filter', 'dg-pf')}<span>${esc(pj || t('pl_allproj'))}</span>${ico('down')}</button>` : '';
    const nav = H ? `${H.views()}${H.step('dg', !host.showToday())}<span class="pv-br" aria-hidden="true"></span>${H.date(host.title(wide || host.headW >= 460), host.tag ? host.tag() : '')}`
      : `<button type="button" class="ghost icon-only dg-ib" data-dg="prev" aria-label="‹">${ico('l')}</button><h3 class="dg-title">${esc(host.title(wide))}</h3><button type="button" class="ghost icon-only dg-ib" data-dg="next" aria-label="›">${ico('r')}</button>`;
    return `<div class="dg-top pv-top">
      ${host.extraHead ? host.extraHead() : ''}
      ${nav}
      <span class="grow"></span>
      ${wide ? scoreHtml(host.days()) : ''}
      ${pchip}
      <button type="button" class="ghost icon-only dg-ib" data-dg="view" aria-haspopup="true" aria-label="${esc(t('fl_more'))}" title="${esc(t('fl_more'))}">${ico('more')}</button>
      <button type="button" class="primary small dg-add" data-dg="new" aria-label="${esc(t('dg_add'))}">${ico('plus')}<span>${esc(t('dg_add'))}</span></button>
    </div>`;
  }
  function mainHtml(host, days, mainW) {
    const view = host.view;
    if (view === 'day') return `${shelfHtml(host, days[0])}<div class="dg-grid-wrap" data-view="day">${allDayHtml(host, days)}${threadHtml(host, days[0])}</div>`;
    const body = mainW < 560 ? weekListHtml(host, days) : weekHeadHtml(days) + allDayHtml(host, days) + gridHtml(host, days, mainW);
    return `<div class="dg-grid-wrap" data-view="${view}">${body}</div>${trayHtml(host, days)}`;
  }

  /* ---------- The form (one for blocks and events) ---------- */
  function edData() {
    if (!ed) return null;
    if (ed.mode === 'new') return { kind: ed.kind, title: ed.title || '', s: ed.s, e: ed.e, date: ed.k, allday: !!ed.allday, check: ed.check != null ? ed.check : !NOCHECK.test(ed.title || ''), color: ed.color || null, cat: ed.cat || 'class', repeat: ed.repeat || 'none', remind: ed.remind != null ? ed.remind : 15, notes: ed.notes || '', rep: ed.rep || 'no', days: ed.days || [parseDay(ed.k).getDay()], until: ed.until || '' };
    if (ed.kind === 'blk') {
      const b = getB(ed.id); if (!b) return null;
      const r = ruleOf(b);
      return { kind: 'blk', b, title: blockName(b), s: b.start, e: b.start + b.mins, date: b.date, color: b.color || null, done: blockDone(b), check: b.check !== false, rule: r, rep: r ? (r.days.length === 7 ? 'daily' : 'days') : 'no', days: r ? r.days : [parseDay(b.date).getDay()], until: r && r.until || '' };
    }
    const ev = getE(ed.id); if (!ev) return null;
    const s = ev.start ? toMins(ev.start) : null;
    return { kind: 'ev', ev, title: ev.title, s: s != null ? s : 9 * 60, e: (s != null ? s : 9 * 60) + (ev.mins || 60), date: ev.date, allday: !ev.start, color: ev.color || null, cat: ev.cat, repeat: ev.repeat || 'none', remind: ev.remind || 0, notes: ev.notes || '', rep: isRep(ev), feed: !!ev.src };
  }
  // compact (3.116, the bubble beside the block): title, times, lengths and colour on top; date, tick box and repeat in More options
  function editorHtml(compact) {
    const d = edData(); if (!d) { ed = null; return ''; }
    const isNew = ed.mode === 'new', blk = d.kind === 'blk';
    const opt = (vals, cur, pre) => vals.map(v => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(t(pre + v))}</option>`).join('');
    const now = blk && !isNew && d.date === today() && nowMins() >= d.s - 10 && nowMins() < d.e && !d.done;
    const durs = [25, 40, 45, 60, 90, 120];
    const autoSlot = blk ? 0 : ({ class: 2, study: 8, work: 1, perso: 3, meal: 7, sport: 4, social: 5, deadline: 6 }[d.cat] || 3);
    const sw = `<fieldset class="ev-colors dg-colors"><legend class="sr">${esc(t('ev_color'))}</legend>
      <label class="sw auto" title="${esc(t('ev_color_auto'))}"><input type="radio" name="color" value="" ${d.color ? '' : 'checked'}><i style="--c:${blk ? 'var(--accent)' : `var(--ev-${autoSlot})`}"></i><span>${esc(t('ev_color_auto'))}</span></label>
      ${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<label class="sw"><input type="radio" name="color" value="${n}" ${d.color === n ? 'checked' : ''} aria-label="${esc(t('ev_color'))} ${n}"><i style="--c:var(--ev-${n})"></i></label>`).join('')}
    </fieldset>`;
    // 3.121: Repeat is the seven days, always in view, with the line that says when it comes back
    const repDays = d.rep === 'no' ? [] : d.days;
    const rep7 = blk ? `<fieldset class="dg-rep7"><legend class="label">${esc(t('dg_rep'))}</legend>
      <div class="dg-days">${[1, 2, 3, 4, 5, 6, 0].map(n => `<label><input type="checkbox" name="rday" value="${n}" ${repDays.includes(n) ? 'checked' : ''}><span>${esc(new Date(2024, 0, n || 7).toLocaleDateString(loc(), { weekday: 'narrow' }))}</span></label>`).join('')}</div>
      <small class="hint dg-rsent">${esc(ML.repeatSentence ? ML.repeatSentence(repDays) : '')}</small></fieldset>` : '';
    const tasks = blk ? `<datalist id="dg-tasklist">${ML.orderedOpen().map(x => `<option value="${esc(ML.titleOf(x))}"></option>`).join('')}</datalist>` : '';
    return `<form class="dg-ed" id="dg-ed" autocomplete="off" data-kind="${d.kind}">
      <div class="dg-ed-top">
        ${isNew ? `<div class="seg-toggle dg-kind" role="group"><button type="button" data-edkind="blk" aria-pressed="${blk}">${esc(t('dg_block'))}</button><button type="button" data-edkind="ev" aria-pressed="${!blk}">${esc(t('dg_event'))}</button></div>`
        : `<span class="label">${esc(t(blk ? 'dg_block' : 'dg_event'))}</span>`}
        <span class="grow"></span>
        <button type="button" class="ghost icon-only dg-ib" data-edclose aria-label="${esc(t('dg_close'))}" title="${esc(t('dg_close'))}">${ico('x')}</button>
      </div>
      <input type="text" name="title" class="dg-ed-title" value="${esc(d.title)}" maxlength="100" required ${blk ? 'list="dg-tasklist"' : ''} placeholder="${esc(t(blk ? 'dg_title_ph' : 'ev_title_ph'))}" ${d.feed ? 'readonly' : ''}>${tasks}
      ${blk ? '' : `<label class="opt dg-allday"><input type="checkbox" name="allday" ${d.allday ? 'checked' : ''}> ${esc(t('ev_allday'))}</label>`}
      <div class="dg-ed-time" ${d.allday ? 'hidden' : ''}>
        <label class="dg-tb"><span class="sr">${esc(t('dg_start'))}</span><button type="button" data-step="s:-15" aria-label="−15 min">−</button><input type="text" class="tf-in" data-tfk="s" data-ok="${d.s}" name="start" value="${hm(d.s)}" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="8" aria-label="${esc(t('dg_start'))}"><button type="button" data-step="s:15" aria-label="+15 min">+</button></label>
        <span class="dg-arrow">→</span>
        <label class="dg-tb"><span class="sr">${esc(t('dg_end'))}</span><button type="button" data-step="e:-15" aria-label="−15 min">−</button><input type="text" class="tf-in" data-tfk="e" data-ok="${d.e}" name="end" value="${hm(d.e)}" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="8" aria-label="${esc(t('dg_end'))}"><button type="button" data-step="e:15" aria-label="+15 min">+</button></label>
      </div><p class="tf-msg" aria-live="polite"></p>
      <div class="dg-durs" ${d.allday ? 'hidden' : ''}>${durs.map(m => `<button type="button" data-dur="${m}" aria-pressed="${d.e - d.s === m}">${fmtMins(m)}</button>`).join('')}</div>
      ${compact ? sw : ''}
      ${rep7}
      ${compact ? `<details class="dg-ed-more" ${C().edMore ? 'open' : ''}><summary>${esc(t('dg_more'))}</summary>` : ''}
      <label class="dg-ed-date"><span>${esc(t('dg_date'))}</span><input type="date" name="date" value="${esc(d.date)}" required></label>
      ${compact ? '' : sw}
      ${blk ? `<label class="opt dg-check"><input type="checkbox" name="check" ${d.check ? 'checked' : ''}> <span>${esc(t('dg_check'))}</span><small class="hint">${esc(t('dg_check_hint'))}</small></label>
        ${d.rep !== 'no' ? `<label class="dg-ed-date"><span>${esc(t('dg_rep_until'))}</span><input type="date" name="until" value="${esc(d.until)}" min="${esc(d.date)}"></label>` : ''}` : ''}
      ${compact ? '' : `<details class="dg-ed-more" ${C().edMore ? 'open' : ''}><summary>${esc(t('dg_more'))}</summary>`}
        ${blk ? '' : `<div class="t-edit-row">
          <label><span>${esc(t('ev_cat'))}</span><select name="cat">${opt(Object.keys(ML.CATS), d.cat, 'cat_')}</select></label>
          <label><span>${esc(t('repeat'))}</span><select name="repeat">${opt(['none', 'daily', 'weekdays', 'weekly', 'monthly'], d.repeat, 'rep_')}</select></label>
          <label><span>${esc(t('ev_remind'))}</span><select name="remind">${opt([0, 5, 15, 30, 60, 1440], d.remind, 'rem_')}</select></label>
        </div>`}
        ${blk ? '' : `<textarea name="notes" rows="2" placeholder="${esc(t('ev_notes_ph'))}">${esc(d.notes)}</textarea>`}
      </details>
      ${d.rep === true ? `<p class="hint">${esc(t('dg_series'))}</p>` : ''}${d.feed ? `<p class="hint">${esc(t('dg_feed'))}</p>` : ''}
      <div class="dg-ed-acts">
        ${isNew ? `<span class="grow"></span><button type="button" class="small ghost" data-edclose>${esc(t('cancel'))}</button><button type="submit" class="small primary">${esc(t('dg_add'))}</button>`
        : `${blk ? `<button type="button" class="small ${now ? 'primary' : ''}" data-act="go">${ico('play')}${esc(t('dg_lock'))}</button>${d.check ? `<button type="button" class="small" data-act="done">${esc(t(d.done ? 'dg_undone' : 'dg_done'))}</button>` : ''}` : ''}
          <span class="grow"></span>${d.rule ? `<button type="button" class="small ghost danger" data-act="delnext">${esc(t('dg_del_next'))}</button><button type="button" class="small ghost danger" data-act="del">${esc(t('dg_del'))}</button>` : `<button type="button" class="small ghost danger" data-act="${d.rep === true ? 'delseries' : 'del'}">${esc(t(d.rep === true ? 'dg_del_series' : 'dg_del'))}</button>`}`}
      </div>
      ${isNew ? '' : `<p class="hint dg-saved">${esc(t('dg_autosave'))}</p>`}
    </form>`;
  }
  // Where the form lives: beside the grid when there is room, else a sheet at the top of the screen
  let sheet = null;
  function sheetEl() {
    if (!sheet) {
      sheet = document.createElement('div'); sheet.className = 'dg-sheet'; sheet.hidden = true;
      sheet.innerHTML = '<div class="dg-sheet-bg" data-edclose></div><div class="dg-sheet-card"></div>';
      document.body.appendChild(sheet);
    }
    return sheet;
  }
  function renderSheet() {
    const host = activeHost(), inSide = host && (host.sideNow || host.view === 'day'); // the Day keeps its form in the thread or its panel
    const s = sheetEl();
    if (!ed || inSide) { if (!s.hidden) { s.hidden = true; s.dataset.sig = ''; s.querySelector('.dg-sheet-card').innerHTML = ''; } return; }
    const pop = !isPhone(); // 3.116: on a computer the form is a bubble beside the block, the grid stays usable
    const sig = ed.mode + '|' + ed.kind + '|' + (ed.id || 'new') + '|' + edVer + '|' + pop;
    if (!s.hidden && s.dataset.sig === sig) { placePop(); return; } // a save while typing must not redraw the form
    const html = editorHtml(pop);
    if (!ed) { s.hidden = true; return; }
    s.classList.toggle('pop', pop);
    s.querySelector('.dg-sheet-card').innerHTML = html;
    if (s.hidden) sheetAt = Date.now();
    s.hidden = false; s.dataset.sig = sig;
    placePop();
  }
  let sheetAt = 0;
  // What the bubble sits beside: the item on screen, else the new item's slot in its column, else where it was asked for
  function popAnchor() {
    const host = activeHost(), root = host && host.el(); if (!ed) return null;
    if (root && ed.mode === 'edit') {
      const el = [...root.querySelectorAll('.dg-it[data-id], [data-open][data-id]')].find(x => x.dataset.id === ed.id);
      if (el) return el.getBoundingClientRect();
    }
    const sc = root && root.querySelector('.dg-scroll'), col = sc && [...sc.querySelectorAll('.dg-col')].find(c => c.dataset.k === ed.k);
    if (col && ed.mode === 'new' && !ed.allday) {
      const r = col.getBoundingClientRect(), top = sc.querySelector('.dg-body').getBoundingClientRect().top, hpx = +sc.dataset.hpx, from = +sc.dataset.from;
      return { left: r.left, right: r.right, top: top + (ed.s - from) / 60 * hpx, bottom: top + ((ed.e || ed.s + 60) - from) / 60 * hpx };
    }
    return ed.at || null;
  }
  function placePop() {
    const s = sheet; if (!s || s.hidden || !s.classList.contains('pop')) return;
    const card = s.querySelector('.dg-sheet-card'), r = popAnchor();
    const W = document.documentElement.clientWidth, H = innerHeight, m = 8, cw = card.offsetWidth, ch = card.offsetHeight;
    let x, y;
    if (!r) { x = (W - cw) / 2; y = 70; }
    else if (r.right + m + cw <= W - m) { x = r.right + m; y = r.top; }
    else if (r.left - m - cw >= m) { x = r.left - m - cw; y = r.top; }
    else { x = r.left; y = r.bottom + m + ch <= H - m ? r.bottom + m : r.top - m - ch; }
    card.style.left = Math.round(clamp(x, m, Math.max(m, W - m - cw))) + 'px';
    card.style.top = Math.round(clamp(y, m, Math.max(m, H - m - ch))) + 'px';
  }
  addEventListener('scroll', () => placePop(), { capture: true, passive: true });
  addEventListener('resize', () => placePop());
  // A press outside the bubble closes it (the grid and the Lines list handle their own presses); a new item with a title stays
  // 3.121: the same for the form open in the thread (a press elsewhere than the form, an item, a menu or a gap)
  document.addEventListener('pointerdown', e => {
    const host = activeHost(), tg = e.target; if (!ed || !tg.closest || !inlineEd(host) || !document.querySelector('.fl-edbox')) return;
    if (tg.closest('.fl-edbox, .dg-lines .dg-it, [data-free], [data-flcard], .pl-pop, .dg-pop, .toast, #toasts') || (menu && menu.contains(tg))) return;
    if (ed.mode === 'new') { const f = document.querySelector('#dg-ed [name=title]'); if (f && f.value.trim()) return; }
    closeEditor();
  }, true);
  document.addEventListener('pointerdown', e => {
    const s = sheet; if (!s || s.hidden || !s.classList.contains('pop') || !ed) return;
    const tg = e.target; if (!tg.closest) return;
    if (tg.closest('.dg-sheet-card, .dg-scroll, .dg-lines, [data-open]') || (menu && menu.contains(tg))) return;
    if (ed.mode === 'new') { const f = document.querySelector('#dg-ed [name=title]'); if (f && f.value.trim()) return; }
    closeEditor();
  }, true);
  function focusTitle() {
    const f = document.querySelector('#dg-ed [name=title]');
    if (f && !f.value) f.focus({ preventScroll: true });
  }

  /* ---------- Hosts ---------- */
  function activeHost() {
    for (const k in hosts) { const h = hosts[k]; if (h.visible() && h.el()) return h; }
    return null;
  }
  function render(name, opts = {}) {
    const host = hosts[name], el = host && host.el(); if (!el) return;
    const days = host.days();
    const w = el.clientWidth || el.parentElement && el.parentElement.clientWidth || Math.min(innerWidth, 420);
    // 3.121: the Day is the thread with « Next » beside it (or the form, in side panel mode); the Week shows the
    // panel only for the form, in side panel mode
    const sideW = 300, day = host.view === 'day';
    host.wideNow = !isPhone() && w >= (day ? 640 : 300 + 14 + 600);
    host.headW = w; // 3.136: the header writes the date in full from 460 px
    host.sideNow = !day && host.wideNow && edSide() && !!ed;
    const daySide = day && host.wideNow && edSide() && !!ed;
    const mainW = host.sideNow ? w - sideW - 14 : w;
    const y0 = (document.scrollingElement || document.documentElement).scrollTop;
    const prev = el.querySelector('.dg-scroll');
    if (prev) scrollMem[name] = { key: prev.dataset.key, top: prev.scrollTop };
    if (opts.mainOnly && !day && el.querySelector('.dg-main')) {
      el.querySelector('.dg-headwrap').innerHTML = headHtml(host, host.wideNow);
      el.querySelector('.dg-main').innerHTML = mainHtml(host, days, mainW);
    } else {
      el.innerHTML = `<div class="dg-host ${day ? 'fl' : ''}" data-host="${name}">
        <div class="dg-headwrap">${headHtml(host, host.wideNow)}</div>
        <div class="dg-wrap ${host.sideNow ? 'wide' : ''} ${day && host.wideNow ? 'fl-cols' : ''}">
          <div class="dg-main">${mainHtml(host, days, mainW)}</div>
          ${host.sideNow ? `<aside class="dg-side">${editorHtml()}</aside>` : ''}
          ${day ? `<aside class="fl-next ${daySide ? 'dg-side' : ''}">${daySide ? editorHtml() : nextHtml(host)}</aside>` : ''}
        </div>
        ${host.after ? host.after() : ''}
      </div>`;
    }
    placeScroll(name, el, days);
    fitShelf(el);
    renderSheet();
    holdPage(y0);
  }
  // « No time »: only whole cards on one row; the others wait behind a « +n » button (nothing is ever cut)
  function fitShelf(el) {
    const box = el.querySelector('.fl-cards'), btn = el.querySelector('[data-flexp]'); if (!box || !btn) return;
    const open = !!C().shelfExp; box.classList.toggle('open', open);
    const cs = [...box.children]; if (!cs.length) return;
    box.classList.remove('open');
    const top = cs[0].offsetTop, extra = cs.filter(c => c.offsetTop > top + 4), n = extra.length;
    extra.forEach(c => c.classList.add('fl-x'));
    box.classList.toggle('open', open && n > 0);
    btn.hidden = !n; btn.textContent = open ? t('fl_fewer') : t('fl_hid_more', { n });
    btn.setAttribute('aria-expanded', String(open));
  }
  // Phone: a redraw (place, move, add, the sheet and its keyboard) must not throw the page back to the top
  function holdPage(y) {
    if (!isPhone() || y < 120) return;
    const page = document.scrollingElement || document.documentElement, until = Date.now() + 800, me = ++holdId;
    const fix = () => { if (me !== holdId) return; if (page.scrollTop < y - 150) page.scrollTop = y; if (Date.now() < until) requestAnimationFrame(fix); };
    fix();
  }
  let holdId = 0;
  ['touchmove', 'wheel'].forEach(ev => addEventListener(ev, () => { holdId++; }, { passive: true })); // the user scrolls: let go
  function placeScroll(name, el, days) {
    const sc = el.querySelector('.dg-scroll'); if (!sc) return;
    const page = document.scrollingElement || document.documentElement;
    const hpx = +sc.dataset.hpx, from = +sc.dataset.from, td = today();
    const anchorOf = () => {
      const starts = days.flatMap(itemsOn).map(i => i.s).filter(s => s >= from).sort((a, b) => a - b);
      return days.includes(td) ? Math.max(from, nowMins() - 60) : starts.length ? starts[0] - 30 : from;
    };
    // Phone: no scroll box inside the scrolling page; the grid takes its height and the page scrolls (once, to now)
    if (isPhone()) {
      sc.style.maxHeight = 'none';
      const mem = scrollMem[name];
      if (mem && mem.key === sc.dataset.key) return;
      if (!sc.clientHeight) return;
      scrollMem[name] = { key: sc.dataset.key, top: 0 };
      const y = sc.getBoundingClientRect().top + page.scrollTop + (anchorOf() - from) / 60 * hpx;
      if (y > page.scrollTop + innerHeight * .7) page.scrollTo({ top: y - innerHeight * .35 });
      return;
    }
    // Computer: the grid fills the window under its header, so the page itself doesn't need to scroll
    const top = sc.getBoundingClientRect().top + page.scrollTop;
    const reserve = 16 + (el.querySelector('.dg-drawer') ? el.querySelector('.dg-drawer').offsetHeight + 8 : 0) + (el.querySelector('.dg-fold.bot') ? 34 : 0);
    sc.style.maxHeight = Math.max(320, innerHeight - Math.min(top, 240) - reserve) + 'px';
    const mem = scrollMem[name];
    if (mem && mem.key === sc.dataset.key) { sc.scrollTop = mem.top; return; }
    if (!sc.clientHeight) return;
    sc.scrollTop = Math.max(0, (anchorOf() - from) / 60 * hpx);
    scrollMem[name] = { key: sc.dataset.key, top: sc.scrollTop };
  }
  function renderActive(opts) { const h = activeHost(); if (h) render(h.name, opts); else renderSheet(); }
  ML.dgHost = (name, cfg) => { hosts[name] = Object.assign({ name }, cfg); };
  ML.dgRender = name => render(name);
  ML.dgOpen = (kind, id, k) => { closeMenu(); sel = { kind, id, k }; setEd({ mode: 'edit', kind, id, k }); renderActive(); };
  ML.dgNew = (o = {}) => openNew(o);
  function openNew(o) {
    closeMenu();
    const host = activeHost(), td = today();
    const k = o.k || (host ? host.focus() : (S.cal.sel || td));
    let s = o.s;
    if (s == null) { const nm = nowMins(); s = k === td ? Math.min(DAY - 60, Math.ceil((nm + 1) / 30) * 30) : 9 * 60; }
    const kind = o.kind || C().kind || (host && host.defaultKind) || 'blk';
    sel = null;
    setEd({ mode: 'new', kind, k, s, e: o.e != null ? Math.max(o.e, s + SNAP) : Math.min(DAY, s + 60), title: '', at: o.at || null });
    renderActive();
    setTimeout(focusTitle, 30);
  }
  function closeEditor() { ed = null; renderActive(); }

  /* ---------- Form input ---------- */
  let edTimer = null;
  function readForm(f) {
    const v = n => f.elements[n] ? f.elements[n].value : null;
    const s = v('start') ? toMins(v('start')) : null, e0 = v('end') ? toMins(v('end')) : null;
    return { title: String(v('title') || '').trim(), s, e: e0, date: v('date'), allday: f.elements.allday ? f.elements.allday.checked : false,
      cat: v('cat'), repeat: v('repeat'), remind: v('remind') != null ? +v('remind') : null, notes: v('notes') != null ? String(v('notes')).trim() : null,
      color: f.querySelector('[name=color]:checked') ? +f.querySelector('[name=color]:checked').value || null : null,
      check: f.elements.check ? f.elements.check.checked : null,
      rep: f.querySelector('.dg-rep7') ? repOf([...f.querySelectorAll('[name=rday]:checked')].length) : null,
      days: [...f.querySelectorAll('[name=rday]:checked')].map(x => +x.value), until: v('until') };
  }
  const repOf = n => !n ? 'no' : n === 7 ? 'daily' : 'days';
  function applyForm(f, field) {
    const d = readForm(f);
    let s = d.s, e = d.e;
    if (s != null && e != null && e <= s) e = e === 0 ? DAY : Math.min(DAY, s + SNAP); // an end at midnight means the end of the day
    if (ed.mode === 'new') {
      if (field === 'check') ed.check = d.check;
      else if (ed.check == null && f.elements.check) f.elements.check.checked = !NOCHECK.test(d.title); // follows the title until touched
      Object.assign(ed, { title: d.title, k: d.date || ed.k, allday: d.allday, color: d.color, cat: d.cat || ed.cat, repeat: d.repeat || ed.repeat, remind: d.remind != null ? d.remind : ed.remind, notes: d.notes != null ? d.notes : ed.notes });
      if (s != null) ed.s = s; if (e != null) ed.e = e;
      if (d.rep) { ed.rep = d.rep; if (f.querySelector('[name=rday]')) ed.days = d.days; ed.until = d.until || ''; }
      syncTimeUi(f, ed.s, ed.e);
      if (field === 'rday') { const rs = f.querySelector('.dg-rsent'); if (rs && ML.repeatSentence) rs.textContent = ML.repeatSentence(d.days); }
      return;
    }
    if (ed.kind === 'blk' && (field === 'rep' || field === 'rday' || field === 'until')) {
      const b = getB(ed.id); if (!b) return;
      setRule(b, d); edVer++; save(); emit('blocks'); renderActive();
      return;
    }
    if (ed.kind === 'blk') {
      const b = getB(ed.id); if (!b) return;
      if (b.rule && (field === 'title' || field === 'start' || field === 'end' || field === 'color' || field === 'check')) askRule(b);
      if (field === 'title') {
        const match = d.title && ML.orderedOpen().find(x => ML.titleOf(x) === d.title);
        if (match) { b.taskId = match.id; b.title = null; } else if (d.title) { b.taskId = null; b.title = d.title; }
      }
      if (s != null && e != null) { b.start = clamp(s, 0, DAY - SNAP); b.mins = clamp(e - b.start, SNAP, DAY - b.start); }
      if (d.date) { b.date = d.date; sel = { kind: 'blk', id: b.id, k: b.date }; ed.k = b.date; }
      b.color = d.color;
      if (d.check != null && (d.check !== (b.check !== false))) { if (d.check) delete b.check; else b.check = false; if (field === 'check') edVer++; }
      syncTimeUi(f, b.start, b.start + b.mins);
    } else {
      const ev = getE(ed.id); if (!ev || ev.src) return;
      if (d.title) ev.title = d.title;
      ev.start = d.allday || s == null ? '' : hm(s);
      if (s != null && e != null) ev.mins = clamp(e - s, SNAP, DAY);
      if (d.date) ev.date = d.date;
      if (d.cat) ev.cat = d.cat; if (d.repeat) ev.repeat = d.repeat; if (d.remind != null) ev.remind = d.remind; if (d.notes != null) ev.notes = d.notes;
      ev.color = d.color;
      if (!isRep(ev)) { sel = { kind: 'ev', id: ev.id, k: ev.date }; ed.k = ev.date; }
      syncTimeUi(f, s, s + ev.mins);
      f.querySelector('.dg-ed-time').hidden = d.allday; f.querySelector('.dg-durs').hidden = d.allday;
      const a = f.querySelector('.ev-colors .auto i'); if (a && d.cat) a.style.setProperty('--c', ML.evColor({ cat: d.cat }));
    }
    save();
    clearTimeout(edTimer);
    edTimer = setTimeout(() => {
      emit('blocks'); emit('events'); if (ML.scheduleReminders) ML.scheduleReminders();
      const h = activeHost(); if (!h) return;
      // 3.121: the form inside the thread is the block itself; typing its title redraws nothing, other changes keep the focus
      if (h.view === 'day') { if (field !== 'title' && field !== 'notes') ML.keepInputs(h.el(), () => render(h.name)); return; }
      render(h.name, { mainOnly: field !== 'check' });
    }, field === 'title' || field === 'notes' ? 350 : 0);
  }
  function syncTimeUi(f, s, e) {
    if (s == null) return;
    const st = f.elements.start, en = f.elements.end;
    // 3.136: typed fields (place.js tf-in) keep their last good value in data-ok; a focused one is only rewritten when it says another time
    const put = (el, m) => { if (!el) return; el.dataset.ok = m; if (document.activeElement !== el || toMins(el.value) !== m) el.value = hm(m); };
    put(st, s); put(en, e);
    f.querySelectorAll('[data-dur]').forEach(b => b.setAttribute('aria-pressed', String(e - s === +b.dataset.dur)));
  }
  document.addEventListener('input', e => {
    const f = e.target.closest && e.target.closest('#dg-ed'); if (!f || !ed) return;
    if (e.target.type === 'time' || e.target.type === 'date' || e.target.classList.contains('tf-in')) return; // committed on change
    applyForm(f, e.target.name);
  });
  document.addEventListener('change', e => {
    const f = e.target.closest && e.target.closest('#dg-ed'); if (!f || !ed) return;
    applyForm(f, e.target.name);
  });
  document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('dg-ed-more')) { C().edMore = e.target.open; save(); placePop(); } }, true);
  document.addEventListener('submit', e => {
    const f = e.target.closest && e.target.closest('#dg-ed'); if (!f) return;
    e.preventDefault();
    if (!ed || ed.mode !== 'new') { closeEditor(); return; }
    applyForm(f);
    const d = readForm(f);
    if (!d.title) { f.elements.title.focus(); return; }
    const k = ed.k || today(), s = ed.s, e2 = ed.e;
    const snap = snapshot();
    C().kind = ed.kind;
    if (ed.kind === 'blk') {
      const repOn = ed.rep && ed.rep !== 'no';
      const match = ML.orderedOpen().find(x => ML.titleOf(x) === d.title);
      const b = addBlock(k, s, e2 - s, match ? match.id : null, match ? null : d.title); b.color = d.color;
      if (d.check === false) b.check = false;
      if (repOn) { // a repeating block: its rule, and this first block takes the rule's id for the day
        const days = ed.rep === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : (ed.days && ed.days.length ? ed.days : [parseDay(k).getDay()]);
        // 3.121: the block of an open task makes that task repeat on the same days
        if (match) { syncing = true; ML.setTaskRepeat(match, days); syncing = false; }
        const r = { id: uid(), title: match ? null : d.title, taskId: match ? match.id : null, start: b.start, mins: b.mins, days, from: k, until: ed.until || null, color: b.color || null, skip: [] };
        if (b.check === false) r.check = false;
        RULES().push(r);
        b.rule = r.id;
        if (days.includes(parseDay(k).getDay())) b.id = r.id + '@' + k; else r.skip.push(k);
      }
      const n = ripple(k, b);
      sel = { kind: 'blk', id: b.id, k }; ed = null;
      changed(n ? tn('dg_pushed', n) : t('dg_saved'), n ? snap : null);
    } else {
      const ev = { id: uid(), title: d.title, date: k, start: d.allday ? '' : hm(s), mins: clamp(e2 - s, SNAP, DAY), cat: d.cat || 'class', repeat: d.repeat || 'none', remind: d.remind != null ? d.remind : 15, notes: d.notes || '', color: d.color };
      S.events.push(ev);
      sel = ev.start ? { kind: 'ev', id: ev.id, k } : null; ed = null;
      changed(t('ev_saved'));
    }
  });

  /* ---------- Small menus (View, item, +n) ---------- */
  function closeMenu() { if (menu) { menu.remove(); menu = null; } }
  function openMenu(html, x, y, anchor) {
    closeMenu();
    menu = document.createElement('div'); menu.className = 'pl-pop dg-pop'; menu.innerHTML = html;
    document.body.appendChild(menu);
    menuAt = { x, y, a: anchor ? anchor.getBoundingClientRect() : null };
    placeMenu();
    const first = menu.querySelector('button'); if (first && matchMedia('(pointer: fine)').matches) first.focus({ preventScroll: true });
  }
  let menuAt = null;
  // Placed again when its content changes (the View menu grows when a row opens)
  function placeMenu() {
    if (!menu || !menuAt) return;
    const { x, y, a } = menuAt, r = menu.getBoundingClientRect();
    let left = x, top = y;
    if (a) { left = a.right - r.width; top = a.bottom + 6; if (top + r.height > innerHeight - 8) top = a.top - r.height - 6; }
    menu.style.left = clamp(left, 8, innerWidth - r.width - 8) + 'px';
    menu.style.top = clamp(top, 8, innerHeight - r.height - 8) + 'px';
  }
  function setMenu(html) { if (!menu) return; menu.innerHTML = html; placeMenu(); }
  // 3.114 (V1 of proposals/today-plan): one row per setting, its value on the right; a tap opens its choices under it,
  // one row at a time. The parts to show are switches; the day templates open in their own row.
  let vOpen = null;
  // 3.121 (Plan v3): the ⋯ menu. Three settings (Hours, the edit window, day templates) and the ways out
  // (Auto-plan, All tasks, Lists). Density, Layout and the Show switches are gone.
  function viewMenuHtml(view) {
    const dp = disp(view), [hf, ht] = myHours(), ep = C().edPlace === 'side' ? 'side' : 'pop';
    const CAR = d => `<svg class="dg-vcar" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    const row = (key, label, value, body) => `<button type="button" class="dg-vrow" data-vopen="${key}" aria-expanded="${vOpen === key}"><span>${esc(label)}</span><small>${esc(value)}</small>${CAR(vOpen === key ? 'M6 9l6 6 6-6' : 'M9 6l6 6-6 6')}</button>${vOpen === key ? body : ''}`;
    const seg = (key, vals, cur, lab) => `<div class="seg-toggle dg-vseg" role="group">${vals.map(v => `<button type="button" data-dv="${key}:${v}" aria-pressed="${cur === v}">${esc(lab(v))}</button>`).join('')}</div>`;
    const hLab = v => v === '24' ? t('dg_h_24') : `${t('dg_h_mine')} · ${hf}–${ht % 24 || 24}`;
    const eLab = v => t(v === 'side' ? 'fl_e_side' : 'fl_e_pop');
    const it = (k, label, icon) => `<button type="button" class="pp-it" data-dg2="${k}">${icon ? ico(icon) : ''}<span>${esc(label)}</span></button>`;
    return `<div class="dg-vmenu">
      ${row('h', t('dg_hours'), hLab(dp.h), seg('h', ['mine', '24'], dp.h, hLab))}
      ${desktop() ? row('e', t('fl_edplace'), eLab(ep), seg('e', ['pop', 'side'], ep, eLab)) : ''}
      ${view === 'day' ? row('tpl', t('dg_tpls'), String(TPLS().length || ''), tplMenuHtml()) : ''}
      <hr class="pp-sep">
      ${it('auto', hosts[view === 'day' ? 'day' : 'week'] && hosts[view === 'day' ? 'day' : 'week'].autoLabel ? hosts[view === 'day' ? 'day' : 'week'].autoLabel() : t('auto_plan'))}
      ${it('list', t('fl_alltasks'))}
      ${ML.setListsMode ? it('lists', t('fl_lists')) : ''}
    </div>`;
  }
  function tplMenuHtml() {
    const list = TPLS();
    return `<div class="dg-tpls">
      ${list.length ? list.map(tp => `<div class="dg-tpl"><button type="button" class="pp-it" data-tpl="apply:${tp.id}"><span>${esc(tp.name)}</span><small>${esc(tn('dg_tpl_n', tp.blocks.length))}</small></button><button type="button" class="ghost icon-only dg-ib" data-tpl="del:${tp.id}" aria-label="${esc(t('dg_tpl_del'))}" title="${esc(t('dg_tpl_del'))}">${ico('x')}</button></div>`).join('') : `<p class="hint">${esc(t('dg_tpl_none'))}</p>`}
      <div class="dg-tplnew"><input type="text" id="dg-tplname" maxlength="40" placeholder="${esc(t('dg_tpl_name'))}" aria-label="${esc(t('dg_tpl_name'))}"><button type="button" class="small" data-tpl="save">${esc(t('dg_tpl_save'))}</button></div>
    </div>`;
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'dg-tplname') { e.preventDefault(); const b = menu && menu.querySelector('[data-tpl="save"]'); if (b) b.click(); }
  });
  function itemMenuHtml(it) {
    const blk = it.kind === 'blk', b = blk && getB(it.id);
    const btn = (a, label, cls = '') => `<button type="button" class="pp-it ${cls}" data-act="${a}">${esc(label)}</button>`;
    const slot = (a, label, k) => { const s = b && slotFor(b, k); return `<button type="button" class="pp-it" data-act="${a}">${esc(label)}${s != null ? ` <small>${hm(s)}</small>` : ''}</button>`; };
    const missed = blk && b && isMissed(b)
      ? `<span class="pp-lab">${esc(t('dg_undone'))}</span>${slot('slot', t('dg_next_slot'), today())}${slot('tmrslot', t('dg_tmr_slot'), addDays(today(), 1))}<hr>` : '';
    return `<div class="pp-list">${missed}${blk && !missed ? btn('go', t('dg_lock')) : ''}${blk && b && b.check !== false ? btn('done', t(blockDone(b) ? 'dg_undone' : 'dg_done')) : ''}${btn('edit', t('dg_edit'))}${btn('dup', t('dg_dup'))}${it.feed ? '' : btn('tomorrow', t('dg_tomorrow')) + btn('del', t('dg_del'), 'danger')}${b && b.rule ? btn('delnext', t('dg_del_next'), 'danger') : ''}</div>`;
  }

  /* ---------- Clicks ---------- */
  function hostFrom(el) { const h = el.closest && el.closest('.dg-host'); return h ? hosts[h.dataset.host] : null; }
  function selItem() { return sel && itemsOn(sel.k).find(i => i.kind === sel.kind && i.id === sel.id); }
  function act(a) {
    const it = selItem() || (ed && ed.mode === 'edit' ? itemsOn(ed.k).find(i => i.id === ed.id) || { kind: ed.kind, id: ed.id, k: ed.k } : null);
    if (!it) return;
    closeMenu();
    if (a === 'go') { const b = getB(it.id); if (b) { ed = null; sel = null; startBlock(b); renderActive(); } }
    else if (a === 'done') { toggleDone(it.id); edVer++; renderActive(); }
    else if (a === 'edit') { setEd({ mode: 'edit', kind: it.kind, id: it.id, k: it.k }); sel = { kind: it.kind, id: it.id, k: it.k }; renderActive(); }
    else if (a === 'dup') duplicate(it.kind, it.id, it.k);
    else if (a === 'tomorrow') toTomorrow(it.kind, it.id, it.k);
    else if (a === 'del') removeItem(it.kind, it.id, it.k, false);
    else if (a === 'delseries') removeItem(it.kind, it.id, it.k, true);
    else if (a === 'delnext') delNext(it.id);
    else if (a === 'slot' || a === 'tmrslot') { ed = null; placeMissed([it.id], a === 'slot' ? today() : addDays(today(), 1)); }
  }
  document.addEventListener('click', e => {
    const tg = e.target;
    if (menu && !menu.contains(tg) && !tg.closest('[data-dg="view"]')) closeMenu();
    if (!tg.closest) return;
    if (Date.now() - ldragEnd < 400 && tg.closest('.dg-lines')) return; // the click that ends a Lines drag
    const inMenu = menu && menu.contains(tg);
    const dv = tg.closest('[data-dv]');
    if (dv && inMenu) {
      const host = activeHost(); if (!host) return;
      const [key, val] = dv.dataset.dv.split(':');
      if (key === 'e') { C().edPlace = val === 'side' ? 'side' : 'pop'; ed = null; save(); } else setDisp(host.view, key, val);
      delete scrollMem[host.name];
      render(host.name); setMenu(viewMenuHtml(host.view)); return;
    }
    const vo = tg.closest('[data-vopen]');
    if (vo && inMenu) { const host = activeHost(); if (!host) return; vOpen = vOpen === vo.dataset.vopen ? null : vo.dataset.vopen; setMenu(viewMenuHtml(host.view)); const f = menu.querySelector(`[data-vopen=""]`); if (f) f.focus({ preventScroll: true }); return; }
    const sp2 = tg.closest('[data-showp]');
    if (sp2 && inMenu) { const host = activeHost(); if (!host) return; setHid(sp2.dataset.showp, !hid(sp2.dataset.showp)); render(host.name); setMenu(viewMenuHtml(host.view)); return; }
    const hb = tg.closest('[data-hide]');
    if (hb) { const host = hostFrom(hb) || activeHost(), w = hb.dataset.hide; setHid(w, true); if (host) render(host.name); toast(t('dg_hidden'), { action: { label: t('dg_undo'), fn: () => { setHid(w, false); renderActive(); } } }); return; }
    const tpj = tg.closest('[data-tproj]');
    if (tpj) { C().trayProj = tpj.getAttribute('aria-expanded') === 'true' ? '\u0001' : tpj.dataset.tproj; save(); renderActive(); return; }
    const pick = tg.closest('[data-pick]');
    if (pick && inMenu) { const [kind, id, k] = pick.dataset.pick.split('|'); closeMenu(); ML.dgOpen(kind, id, k); return; }
    const a = tg.closest('[data-act]');
    if (a && a.dataset.act === 'menu') { const it = selItem(); if (it) openMenu(itemMenuHtml(it), 0, 0, a); return; }
    if (a && (inMenu || tg.closest('.dg-bar, #dg-ed'))) { e.preventDefault(); act(a.dataset.act); return; }
    const mi = tg.closest('[data-miss]');
    if (mi) {
      const { list, to } = missedNow(), [w, id] = mi.dataset.miss.split(':');
      if (w === 'one') placeMissed([id], to);
      else if (w === 'all') placeMissed(list.map(b => b.id), to);
      else if (w === 'ignore' || w === 'skip') { const snap = snapshot(); list.filter(b => w === 'ignore' || b.id === id).forEach(b => { b.skipped = true; }); changed(t('dg_removed'), snap); }
      else if (w === 'back') unplan([id]);
      else if (w === 'backall') unplan(list.map(b => b.id));
      return;
    }
    const sp = tg.closest('[data-spread]');
    if (sp) { spread(sp.dataset.spread); return; }
    const tp = tg.closest('[data-tpl]');
    if (tp && inMenu) {
      const host = activeHost(); if (!host) return;
      const [w, id] = tp.dataset.tpl.split(':');
      if (w === 'apply') { closeMenu(); applyTpl(id, host.focus()); }
      else if (w === 'save') { const inp = menu.querySelector('#dg-tplname'); if (saveTpl(host.focus(), inp ? inp.value.trim() : '')) setMenu(viewMenuHtml(host.view)); }
      else if (w === 'del') {
        const i = TPLS().findIndex(x => x.id === id), gone = TPLS()[i]; if (i < 0) return;
        TPLS().splice(i, 1); save(); setMenu(viewMenuHtml(host.view));
        toast(t('dg_tpl_deleted'), { action: { label: t('dg_undo'), fn: () => { TPLS().splice(i, 0, gone); save(); } } });
      }
      return;
    }
    if (tg.closest('[data-edclose]')) { if (tg.closest('.dg-sheet-bg') && Date.now() - sheetAt < 450) return; closeEditor(); return; }
    const kindBtn = tg.closest('[data-edkind]');
    if (kindBtn && ed && ed.mode === 'new') { const f = tg.closest('#dg-ed'); if (f) applyForm(f); ed.kind = kindBtn.dataset.edkind; edVer++; C().kind = ed.kind; renderActive(); setTimeout(focusTitle, 10); return; }
    const step = tg.closest('[data-step]');
    if (step) {
      const f = tg.closest('#dg-ed'), d = readForm(f), [w, n] = step.dataset.step.split(':');
      let s = d.s, en = d.e != null && d.e <= s ? DAY : d.e;
      if (w === 's') { const dur = en - s; s = clamp(s + +n, 0, DAY - Math.max(SNAP, dur)); en = s + dur; } else en = clamp(en + +n, s + SNAP, DAY);
      f.elements.start.value = hm(s); f.elements.end.value = hm(en);
      applyForm(f, 'start'); if (ed && ed.mode === 'new') { ed.s = s; ed.e = en; } return;
    }
    const dur = tg.closest('[data-dur]');
    if (dur) {
      const f = tg.closest('#dg-ed'), d = readForm(f), en = Math.min(DAY, d.s + +dur.dataset.dur);
      f.elements.end.value = hm(en);
      if (ed && ed.mode === 'new') { ed.e = en; syncTimeUi(f, d.s, en); } else applyForm(f, 'end');
      return;
    }
    // 3.121: the ⋯ menu's ways out, and « Later · n » under Next
    const d2 = tg.closest('[data-dg2]');
    if (d2) {
      const w = d2.dataset.dg2, h = activeHost(); closeMenu();
      if (w === 'auto' && h) h.autoPlan();
      if (w === 'list' || w === 'lists') { if (ML.setListsMode) ML.setListsMode(w === 'lists' ? 'lists' : 'tasks'); if (w === 'list' && S.plan) { S.plan.pview = 'all'; save(); } ML.setTab('plan'); if (ML.renderTasks) ML.renderTasks(); }
      return;
    }
    const fg = tg.closest('[data-flgo]');
    if (fg) { const b = getB(fg.dataset.flgo); if (b) { ed = null; sel = null; startBlock(b); renderActive(); } return; }
    const frp = tg.closest('[data-flrp]');
    if (frp) { const b = getB(frp.dataset.flrp); if (b) { sel = { kind: 'blk', id: b.id, k: b.date }; const it = selItem(); if (it) openMenu(itemMenuHtml(it), 0, 0, frp); } return; }
    const fc = tg.closest('[data-flcard]');
    if (fc) {
      const id = fc.dataset.flcard, bt = (a, l) => `<button type="button" class="pp-it" data-fcm="${a}:${id}">${esc(t(l))}</button>`;
      // 3.136: « Place at » is the time field itself (filled with the first free slot), « Other day… » opens the sheet
      const h = activeHost(), k = h ? h.focus() : today(), x = S.tasks.find(q => q.id === id), di = x && dueInfo(x);
      const mins = di && di.left >= SNAP ? di.left : (x && x.mins) || 30, s0 = ML.freeSlots ? ML.freeSlots(k, mins, 1)[0] : null;
      const s = s0 != null ? s0 : Math.max(S.planner.startH * 60, k === today() ? Math.ceil((nowMins() + 5) / 5) * 5 : 0);
      const tf = ML.tfHtml ? `<div class="pp-tfw"><b class="pp-h">${esc(t('pc_at'))}</b>${ML.tfHtml({ s, e: Math.min(DAY, s + mins), go: t('pc_place'), w: 'card:' + id + ':' + k })}</div>${bt('place', 'pc_other_day')}` : bt('place', 'fl_place_at');
      openMenu(`<div class="pp-list">${tf}${bt('tmr', 'dg_tomorrow')}${bt('ignore', 'fl_ignore')}</div>`, 0, 0, fc);
      if (menu && ML.tfFocus) ML.tfFocus(menu);
      return;
    }
    // The Place button of a time field in a menu: a No time card (card:task:day) or a block just dropped (drop:block:day)
    const tgo = tg.closest('[data-tfgo]');
    if (tgo && inMenu) {
      const r = tgo.closest('[data-tf]'), [w, id, k] = (r.dataset.tfw || '').split(':'), v = ML.tfRead(r);
      if (v.s == null || v.e == null) return;
      const b = w === 'drop' ? getB(id) : null, until = ML.tfClash(k, v.s, v.e, b ? b.id : undefined);
      if (until != null) { ML.tfMsg(r, t('pc_busy', { h: hm(until) })); placeMenu(); return; }
      closeMenu();
      if (w === 'card') { const x = S.tasks.find(q => q.id === id); if (x) ML.placeTaskAt(x, k, v.s, v.e - v.s); }
      else if (b && (b.start !== v.s || b.mins !== v.e - v.s)) moveItem('blk', b.id, b.date, { date: b.date, start: v.s, mins: v.e - v.s });
      return;
    }
    const fm = tg.closest('[data-fcm]');
    if (fm && inMenu) {
      const [w, id] = fm.dataset.fcm.split(':'), h = activeHost(), k = h ? h.focus() : today(), x = S.tasks.find(q => q.id === id);
      closeMenu();
      if (w === 'place') { if (ML.placeSheet) ML.placeSheet(id, k); else if (!placeTask(k, id)) toast(t('no_slot')); }
      else if (w === 'ignore') { const hd = C().shelfHide; if (hd && hd.k === k) hd.ids.push(id); else C().shelfHide = { k, ids: [id] }; save(); renderActive(); toast(t('fl_ignored'), { action: { label: t('dg_undo'), fn: () => { C().shelfHide.ids = C().shelfHide.ids.filter(q => q !== id); save(); renderActive(); } } }); }
      else if (w === 'tmr' && x) { const was = { due: x.due, pin: x.pin }; x.due = addDays(k, 1); x.pin = false; save(); renderActive(); toast(t('fl_moved_tmr'), { action: { label: t('dg_undo'), fn: () => { x.due = was.due; x.pin = was.pin; save(); renderActive(); } } }); }
      return;
    }
    if (tg.closest('[data-flexp]')) { C().shelfExp = !C().shelfExp; save(); renderActive(); return; }
    if (tg.closest('[data-flfold]')) { C().shelfOff = !C().shelfOff; save(); renderActive(); return; }
    if (tg.closest('[data-flall]')) { C().shelfAll = !C().shelfAll; save(); renderActive(); return; }
    const ft = tg.closest('[data-fltask]');
    if (ft) { if (ML.editTask) { ML.setTab('plan'); ML.editTask(ft.dataset.fltask); } return; }
    const host = hostFrom(tg);
    const ck = tg.closest('[data-ck]');
    if (ck) { e.stopPropagation(); toggleDone(ck.dataset.ck); renderActive(); return; }
    const free = tg.closest('[data-free]');
    if (free) { const [k, a2, b2] = free.dataset.free.split('|'); openNew({ k, s: +a2, e: Math.min(+b2, +a2 + 60), kind: 'blk', at: free.getBoundingClientRect() }); return; }
    const op = tg.closest('[data-open]');
    if (op && !tg.closest('.dg-scroll')) { ML.dgOpen(op.dataset.kind, op.dataset.id, op.dataset.k); return; }
    const more = tg.closest('[data-more]');
    if (more) {
      const list = moreLists[+more.dataset.more] || [];
      openMenu(`<div class="pp-list">${list.map(i => `<button type="button" class="pp-it" data-pick="${i.kind}|${i.id}|${i.k}"><i class="dg-dot" style="--c:${i.c}"></i>${esc(i.title)} <small>${hm(i.s)}–${hm(i.e)}</small></button>`).join('')}</div>`, 0, 0, more);
      return;
    }
    const tray = tg.closest('[data-tray]');
    if (tray && host) {
      const days = host.days(), td = today();
      const k = host.view === 'day' ? days[0] : days.find(d => d >= td && d >= (S.cal.sel || td)) || days.find(d => d >= td) || days[0];
      if (!placeTask(k, tray.dataset.tray)) toast(t('no_slot'));
      return;
    }
    const dday = tg.closest('[data-dgday]');
    if (dday && host) { host.goDay(dday.dataset.dgday); return; }
    const fold = tg.closest('[data-fold]');
    if (fold && host) { setDisp(host.view, 'h', '24'); render(host.name); return; }
    const b = tg.closest('[data-dg]');
    if (!b || !host) return;
    const k = b.dataset.dg;
    if (k === 'prev' || k === 'next') { sel = null; host.nav(k === 'next' ? 1 : -1); save(); render(host.name); }
    else if (k === 'today') { sel = null; host.goToday(); save(); render(host.name); }
    else if (k === 'new') openNew({ at: b.getBoundingClientRect() });
    else if (k === 'view') { if (menu) { closeMenu(); return; } vOpen = null; openMenu(viewMenuHtml(host.view), 0, 0, b); }
    else if (k === 'proj' && ML.planProjPick) ML.planProjPick(b, () => renderActive());
    else if (k === 'tray') { C().trayOpen = !trayOpen(); save(); render(host.name); }
    else if (k === 'auto') host.autoPlan();
    else if (k === 'timer') { ML.toggleTimer(); render(host.name); }
  });
  document.addEventListener('contextmenu', e => {
    const it = e.target.closest && e.target.closest('.dg-scroll .dg-it'); if (!it) return;
    e.preventDefault();
    sel = { kind: it.dataset.kind, id: it.dataset.id, k: it.dataset.k }; if (ed && ed.id !== sel.id) ed = null;
    renderActive();
    const found = selItem(); if (found) openMenu(itemMenuHtml(found), e.clientX, e.clientY);
  });

  /* ---------- Pointer: tap to select, drag to move (other days too in the week), handles to resize, drag on empty space to draw ---------- */
  let drag = null;
  // 3.122+: 15 min, 5 with Alt; the time follows the pointer in a small tag
  let tipEl = null;
  const snapM = (m, fine) => { const q = fine ? 5 : SNAP; return Math.round(m / q) * q; };
  function tip(txt, x, y) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'dg-tip'; tipEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(tipEl); }
    tipEl.textContent = txt; tipEl.style.left = clamp(x + 16, 4, innerWidth - 110) + 'px'; tipEl.style.top = clamp(y - 44, 4, innerHeight - 40) + 'px';
  }
  function untip() { if (tipEl) { tipEl.remove(); tipEl = null; } }
  function yMins(sc, clientY) { const body = sc.querySelector('.dg-body'); return (clientY - body.getBoundingClientRect().top) / +sc.dataset.hpx * 60 + +sc.dataset.from; }
  function colAt(sc, x) { const cols = [...sc.querySelectorAll('.dg-col')]; return cols.find(c => { const r = c.getBoundingClientRect(); return x >= r.left && x < r.right; }) || null; }
  document.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const sc = e.target.closest && e.target.closest('.dg-scroll'); if (!sc) return;
    if (e.target.closest('.dg-ck, .dg-bar, .dg-more')) return;
    const mouse = e.pointerType === 'mouse', hd = e.target.closest('.dg-hd'), el = e.target.closest('.dg-it'), col = e.target.closest('.dg-col');
    if (hd && sel) {
      const it = selItem(); const iel = sc.querySelector(`.dg-it.sel`); if (!it || !iel) return;
      drag = { type: hd.dataset.hd, it, el: iel, sc, y0: e.clientY, x0: e.clientX, s: it.s, e: it.e, k: it.k, moved: true };
      hd.setPointerCapture(e.pointerId); e.preventDefault(); return;
    }
    if (el) {
      const it = itemsOn(el.dataset.k).find(i => i.kind === el.dataset.kind && i.id === el.dataset.id); if (!it) return;
      drag = { type: 'press', it, el, sc, y0: e.clientY, x0: e.clientX, s: it.s, e: it.e, k: it.k, mouse, pid: e.pointerId, canMove: !it.feed && (mouse || isSel(it)) };
      if (drag.canMove && !mouse) e.preventDefault();
      return;
    }
    if (col) drag = { type: 'empty', col, sc, y0: e.clientY, x0: e.clientX, k: col.dataset.k, mouse, pid: e.pointerId };
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    const dy = e.clientY - drag.y0, dx = e.clientX - drag.x0, far = Math.hypot(dx, dy);
    if (drag.type === 'press') {
      if (!drag.canMove) { if (far > 8) drag = null; return; }
      if (far < 5) return;
      drag.type = 'move'; drag.el.classList.add('dragging');
      try { drag.el.setPointerCapture(drag.pid); } catch (err) {}
    }
    if (drag.type === 'empty') {
      if (!drag.mouse) { if (far > 8) drag = null; return; }
      if (Math.abs(dy) < 6) return;
      drag.type = 'draw';
      drag.ghost = document.createElement('div'); drag.ghost.className = 'dg-ghost'; drag.col.appendChild(drag.ghost);
      try { drag.col.setPointerCapture(drag.pid); } catch (err) {}
    }
    const sc = drag.sc, hpx = +sc.dataset.hpx, from = +sc.dataset.from, to = +sc.dataset.to;
    const fine = e.altKey, dm = snapM(dy / hpx * 60, fine), py = m => (clamp(m, from, to) - from) / 60 * hpx;
    const dur = drag.e - drag.s;
    if (drag.type === 'move') {
      drag.ns = clamp(drag.s + dm, 0, DAY - dur); drag.ne = drag.ns + dur;
      const c = colAt(sc, e.clientX);
      if (c && c.dataset.k !== (drag.nk || drag.k)) { drag.nk = c.dataset.k; c.appendChild(drag.el); drag.el.style.left = '1px'; drag.el.style.width = 'calc(100% - 4px)'; }
      drag.el.style.top = py(drag.ns) + 'px';
    } else if (drag.type === 'top') { drag.ns = clamp(drag.s + dm, 0, drag.e - SNAP); drag.ne = drag.e; drag.el.style.top = py(drag.ns) + 'px'; drag.el.style.height = Math.max(16, py(drag.ne) - py(drag.ns) - 2) + 'px'; }
    else if (drag.type === 'bot') { drag.ns = drag.s; drag.ne = clamp(drag.e + dm, drag.s + SNAP, DAY); drag.el.style.height = Math.max(16, py(drag.ne) - py(drag.ns) - 2) + 'px'; }
    else if (drag.type === 'draw') {
      const a = snapM(yMins(sc, drag.y0), fine), b = snapM(yMins(sc, e.clientY), fine);
      drag.ns = clamp(Math.min(a, b), 0, DAY - SNAP); drag.ne = clamp(Math.max(a, b, drag.ns + SNAP), SNAP, DAY);
      drag.ghost.style.top = py(drag.ns) + 'px'; drag.ghost.style.height = (py(drag.ne) - py(drag.ns)) + 'px';
      drag.ghost.textContent = hm(drag.ns) + '–' + hm(drag.ne === DAY ? 0 : drag.ne);
      tip(drag.ghost.textContent, e.clientX, e.clientY);
      e.preventDefault(); return;
    }
    if (drag.ns != null) tip(hm(drag.ns) + '–' + hm(drag.ne === DAY ? 0 : drag.ne), e.clientX, e.clientY);
    if (drag.ns != null) { const sp = drag.el.querySelector('span'); if (sp) sp.textContent = hm(drag.ns) + '–' + hm(drag.ne === DAY ? 0 : drag.ne); }
    e.preventDefault();
  }, { passive: false });
  document.addEventListener('pointerup', e => {
    const d = drag; drag = null; untip(); if (!d) return;
    if (d.type === 'press') {
      const it = d.it, wasSel = isSel(it), host = hostFrom(d.sc);
      sel = { kind: it.kind, id: it.id, k: it.k };
      if (host && host.sideNow && !C().sideOff) setEd({ mode: 'edit', kind: it.kind, id: it.id, k: it.k });
      else if (wasSel || (ed && ed.mode === 'edit') || (d.mouse && !isPhone())) setEd({ mode: 'edit', kind: it.kind, id: it.id, k: it.k }); // a second tap opens the form (a click at once on a computer, 3.116)
      else ed = null;
      closeMenu(); renderActive(); return;
    }
    if (d.type === 'empty') {
      if (sel || ed || menu) { sel = null; ed = null; closeMenu(); renderActive(); return; }
      const s = clamp(Math.floor(yMins(d.sc, e.clientY) / 30) * 30, 0, DAY - 30);
      openNew({ k: d.k, s }); return;
    }
    if (d.type === 'draw') { d.ghost.remove(); if (d.ns != null) openNew({ k: d.k, s: d.ns, e: d.ne }); return; }
    if (d.ns == null) { renderActive(); return; }
    const nk = d.nk || d.k;
    if (nk === d.k && d.ns === d.s && d.ne === d.e) { renderActive(); return; }
    moveItem(d.it.kind, d.it.id, d.k, { date: nk, start: d.ns, mins: d.ne - d.ns });
  });
  document.addEventListener('pointercancel', () => { untip(); if (drag) { if (drag.ghost) drag.ghost.remove(); drag = null; renderActive(); } });

  /* ---------- Lines (3.116, 2A): drag a block up or down the list; the mouse drags at once, a finger after a short hold ---------- */
  let ldrag = null, ldragEnd = 0;
  // Where a dropped block goes: a free gap = its start; before an item = that item's place (moving up: the others slide
  // later; moving down: it sits just before it, pulling up the chain it leaves if needed); after the last = its end
  function lineDrop(id, k, tg) {
    const a = getB(id); if (!a || a.date !== k) { renderActive(); return; }
    const dur = a.mins, its = itemsOn(k).filter(i => i.id !== id).sort((x, y) => x.s - y.s || x.e - y.e);
    const isFree = (p, q) => p >= 0 && !busy(k, id).some(([u, v]) => u < q && v > p);
    const snap = snapshot();
    let s;
    if (tg.gap != null) s = tg.gap;
    else {
      const x = tg.before && its.find(i => i.id === tg.before), last = its[its.length - 1];
      const T = x ? x.s : last ? last.e : a.start;
      if (T <= a.start) s = x && x.kind === 'ev' ? T - dur : T; // events never move: sit just before one
      else if (isFree(T - dur, T)) s = T - dur;
      else {
        const chain = []; let cur = a.start + dur, ok = true;
        for (const i of its) {
          if (i.s < a.start + dur || i.s >= T) continue;
          if (i.kind !== 'blk' || i.done || i.s !== cur) { ok = false; break; }
          chain.push(i.b); cur = i.e;
        }
        if (ok && chain.length && cur === T) { chain.forEach(b => { b.start -= dur; }); s = T - dur; } else s = T;
      }
    }
    s = clamp(s, 0, DAY - dur);
    if (s === a.start) { renderActive(); return; }
    a.start = s;
    const n = ripple(k, a, true);
    sel = { kind: 'blk', id, k };
    if (ed && ed.mode === 'edit' && ed.id === id) edVer++;
    changed(n ? tn('dg_pushed', n) : t('dg_lmoved', { t: hm(s) }), snap);
    askRule(a);
  }
  function lStart() {
    ldrag.on = true; ldrag.row.classList.add('dragging'); ldrag.box.classList.add('dg-ldrag');
    try { ldrag.row.setPointerCapture(ldrag.pid); } catch (err) {}
    if (!ldrag.mouse && navigator.vibrate) try { navigator.vibrate(8); } catch (err) {}
  }
  function lMark(y) {
    const box = ldrag.box, rows = [...box.children].filter(r => r !== ldrag.row && !r.classList.contains('now'));
    rows.forEach(r => r.classList.remove('drop-before', 'drop-after', 'drop-gap'));
    let tg = null;
    for (const r of rows) {
      const rc = r.getBoundingClientRect(), fr = r.querySelector('[data-free]'), it = r.querySelector('.dg-it[data-id]');
      if (fr && y >= rc.top && y <= rc.bottom) { tg = { gap: +fr.dataset.free.split('|')[1], el: r, cls: 'drop-gap' }; break; }
      if (it && y < rc.top + rc.height / 2) { tg = { before: it.dataset.id, el: r, cls: 'drop-before' }; break; }
    }
    if (!tg) { const lastIt = rows.filter(r => r.querySelector('.dg-it[data-id]')).pop(); if (lastIt) tg = { after: true, el: lastIt, cls: 'drop-after' }; }
    if (tg) tg.el.classList.add(tg.cls);
    ldrag.tg = tg;
  }
  document.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.target.closest) return;
    const it = e.target.closest('.dg-lines .dg-it.blk[data-id]'); if (!it || e.target.closest('.dg-ck')) return;
    if (!getB(it.dataset.id)) return;
    const row = it.closest('.dg-lr');
    ldrag = { id: it.dataset.id, k: it.dataset.k, row, box: row.parentElement, y0: e.clientY, x0: e.clientX, pid: e.pointerId, mouse: e.pointerType === 'mouse', on: false };
    if (!ldrag.mouse) { const me = ldrag; me.timer = setTimeout(() => { if (ldrag === me && !me.on) lStart(); }, 350); }
  });
  document.addEventListener('pointermove', e => {
    if (!ldrag) return;
    const dy = e.clientY - ldrag.y0, far = Math.hypot(e.clientX - ldrag.x0, dy);
    if (!ldrag.on) {
      if (ldrag.mouse && far > 5) lStart();
      else { if (far > 8) { clearTimeout(ldrag.timer); ldrag = null; } return; }
    }
    ldrag.row.style.transform = `translateY(${dy}px)`;
    lMark(e.clientY);
    const tgt = ldrag.tg;
    if (tgt && tgt.gap != null) tip(hm(tgt.gap), e.clientX, e.clientY); else if (tgt && tgt.before) { const o = itemsOn(ldrag.k).find(i => i.id === tgt.before); if (o) tip(hm(o.s), e.clientX, e.clientY); } else untip();
    e.preventDefault();
  }, { passive: false });
  // A finger that held a block: the page must not scroll under it
  document.addEventListener('touchmove', e => { if (ldrag && ldrag.on) e.preventDefault(); }, { passive: false });
  // 3.121: a right-click on a thread item opens its menu (a finger's long press stays the drag)
  let lastPtr = 'mouse';
  document.addEventListener('pointerdown', e => { lastPtr = e.pointerType || 'mouse'; }, true);
  document.addEventListener('contextmenu', e => {
    const el = e.target.closest && e.target.closest('.dg-lines .dg-it[data-id]'); if (!el) return;
    e.preventDefault();
    if (lastPtr !== 'mouse' || (ldrag && ldrag.on)) return;
    sel = { kind: el.dataset.kind, id: el.dataset.id, k: el.dataset.k }; if (ed && ed.id !== sel.id) ed = null;
    const found = selItem(); if (found) openMenu(itemMenuHtml(found), e.clientX, e.clientY);
  });
  // Tasks dragged from « No time » onto the thread: on a free gap = its start, on an item = the first free time after it
  document.addEventListener('dragover', e => { const r = e.target.closest && e.target.closest('.fl-thread .dg-lr'); if (r) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; document.querySelectorAll('.fl-thread .drop-gap, .fl-thread .drop-after').forEach(x => x.classList.remove('drop-gap', 'drop-after')); r.classList.add(r.querySelector('[data-free]') ? 'drop-gap' : 'drop-after'); } });
  document.addEventListener('dragleave', e => { const r = e.target.closest && e.target.closest('.fl-thread .dg-lr'); if (r && !r.contains(e.relatedTarget)) r.classList.remove('drop-gap', 'drop-after'); });
  document.addEventListener('drop', e => {
    const r = e.target.closest && e.target.closest('.fl-thread .dg-lr'); if (!r) return;
    const raw = e.dataTransfer.getData('text/plain') || ''; if (!raw.startsWith('mli-task:')) return;
    e.preventDefault();
    const id = raw.slice(9), fr = r.querySelector('[data-free]'), it = r.querySelector('.dg-it[data-id]'), host = activeHost(), k = host ? host.focus() : today();
    const task = S.tasks.find(x => x.id === id), mins = task ? task.mins || 30 : 30;
    let at = null;
    if (fr) at = +fr.dataset.free.split('|')[1];
    else if (it) { const i = itemsOn(k).find(x => x.id === it.dataset.id); if (i) at = nextFree(k, i.e, mins, DAY); }
    if (at == null) { if (!placeTask(k, id)) toast(t('no_slot')); return; }
    if (task && task.repeat && ML.placeTaskAt) { ML.placeTaskAt(task, k, at); return; }
    dropTime(placeTask(k, id, at));
  });
  // 3.136: after a drop, the same time field opens under the block to set it exactly; a press outside keeps the drop time
  function dropTime(b) {
    if (!b || !ML.tfHtml) return;
    setTimeout(() => {
      const el = document.querySelector(`.dg-it[data-id="${b.id}"]`); if (!el || !getB(b.id)) return;
      el.scrollIntoView({ block: 'nearest' });
      openMenu(`<div class="pp-list dg-droptf">${ML.tfHtml({ s: b.start, e: b.start + b.mins, go: t('pc_place'), w: `drop:${b.id}:${b.date}` })}<p class="hint">${esc(t('pc_keep', { h: hm(b.start) }))}</p></div>`, 0, 0, el);
      if (menu) ML.tfFocus(menu);
    }, 60);
  }
  function lEnd(drop) {
    const d = ldrag; ldrag = null; untip(); if (!d) return;
    clearTimeout(d.timer);
    if (!d.on) return;
    ldragEnd = Date.now();
    d.box.classList.remove('dg-ldrag');
    if (drop && d.tg) lineDrop(d.id, d.k, d.tg); else renderActive();
  }
  document.addEventListener('pointerup', () => lEnd(true));
  document.addEventListener('pointercancel', () => lEnd(false));
  // Keyboard on an item: Enter opens it
  document.addEventListener('keydown', e => {
    const it = e.target.closest && e.target.closest('.dg-it[data-id]');
    if (it && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('.dg-ck')) { e.preventDefault(); ML.dgOpen(it.dataset.kind, it.dataset.id, it.dataset.k); }
  });
  // Tray tasks dragged onto the grid (mouse)
  document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-tray]'); if (c) { e.dataTransfer.setData('text/plain', 'mli-task:' + c.dataset.tray); e.dataTransfer.effectAllowed = 'copy'; } });
  document.addEventListener('dragover', e => { const c = e.target.closest && e.target.closest('.dg-col'); if (c) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
  document.addEventListener('drop', e => {
    const c = e.target.closest && e.target.closest('.dg-col'); if (!c) return;
    const raw = e.dataTransfer.getData('text/plain') || ''; if (!raw.startsWith('mli-task:')) return;
    e.preventDefault();
    const sc = c.closest('.dg-scroll');
    dropTime(placeTask(c.dataset.k, raw.slice(9), clamp(snapM(yMins(sc, e.clientY)), 0, DAY - SNAP)));
  });

  /* ---------- Keys (Journée and Agenda week) ---------- */
  document.addEventListener('keydown', e => {
    const host = activeHost(); if (!host) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest('.pv-pick')) return; // the month to jump has its own keys (calendar.js)
    if (e.key === 'Escape') {
      if (menu) { closeMenu(); e.stopPropagation(); e.preventDefault(); return; }
      if (ed) { if (ML.isTyping(e) && e.target.blur) e.target.blur(); closeEditor(); e.stopPropagation(); e.preventDefault(); return; }
      if (sel) { sel = null; renderActive(); e.stopPropagation(); e.preventDefault(); }
      return;
    }
    if (ML.isTyping(e)) return;
    const st = document.getElementById('settings'); if (st && !st.hidden) return;
    const k = e.key.toLowerCase();
    if (k === 'n') { e.preventDefault(); e.stopImmediatePropagation(); openNew({}); return; }
    if (k === 't') { e.preventDefault(); sel = null; host.goToday(); save(); render(host.name); return; }
    const it = selItem();
    if (it && !ed) {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault(); if (it.feed) return;
        const d = e.key === 'ArrowUp' ? -SNAP : SNAP;
        if (e.shiftKey) moveItem(it.kind, it.id, it.k, { date: it.k, start: it.s, mins: clamp(it.e - it.s + d, SNAP, DAY - it.s) });
        else moveItem(it.kind, it.id, it.k, { date: it.k, start: clamp(it.s + d, 0, DAY - (it.e - it.s)), mins: it.e - it.s });
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (!it.feed) moveItem(it.kind, it.id, it.k, { date: addDays(it.k, e.key === 'ArrowLeft' ? -1 : 1), start: it.s, mins: it.e - it.s }); return; }
      if (e.key === 'Enter') { e.preventDefault(); ML.dgOpen(it.kind, it.id, it.k); return; }
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); if (!it.feed) removeItem(it.kind, it.id, it.k, false); return; }
    }
    if (!it && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !(e.target.closest && e.target.closest('input, select, textarea, [role=tab]'))) {
      e.preventDefault(); host.nav(e.key === 'ArrowLeft' ? -1 : 1); save(); render(host.name);
    }
  }, true);

  /* ---------- Full width (P4): the timer column folds into the grid's header ---------- */
  function applyWide() {
    const on = false; // 3.121: the calendar's full width is gone (C().wide is left in old saves, unused)
    document.documentElement.classList.toggle('dg-wide', on);
  }
  on('tab', () => { sel = null; ed = null; closeMenu(); applyWide(); renderSheet(); });
  on('started', () => {
    applyWide();
    if (ML.planKeys && !ML.planKeys.some(r => r[1] === 'key_dg_new')) ML.planKeys.push(['N', 'key_dg_new'], ['T', 'key_dg_today'], ['↑ ↓, Maj / Shift', 'key_dg_move'], ['← →', 'key_dg_day'], ['Suppr / Delete', 'key_dg_del']);
  });
  let rsz = null;
  addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { applyWide(); const h = activeHost(); if (h) render(h.name); }, 150); });
  on('tick', () => { document.querySelectorAll('.dg-clock').forEach(c => { const v = MiniView.fmtClock(ML.remainingNow()); if (c.textContent !== v) c.textContent = v; }); });
  on('timer', () => { if (C().wide && document.querySelector('.dg-clock')) renderActive({ mainOnly: true }); });
  // Background re-renders that would drop the form being typed in go through keepInputs in the hosts
  ML.dgEditing = () => !!ed;

  // 3.114 (S1 of proposals/today-plan): the Planning settings in groups. The four hour menus became one ruler from 0 to
  // 24 h: the thick band is My hours (what the calendar shows), the thin one the auto-plan hours (Plan my day). Each
  // handle stops only on the hours the menus offered.
  const RULE = {
    mf: { set: [0, 5, 6, 7, 8, 9, 10], get: () => myHours()[0], put: v => { C().hFrom = v; } },
    mt: { set: [18, 19, 20, 21, 22, 23, 24], get: () => myHours()[1], put: v => { C().hTo = v; } },
    af: { set: [4, 5, 6, 7, 8, 9, 10, 11, 12], get: () => S.planner.startH, put: v => { S.planner.startH = v; } },
    at: { set: [20, 21, 22, 23, 24], get: () => S.planner.endH, put: v => { S.planner.endH = v; } },
  };
  const snap = (set, v) => set.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), set[0]);
  const hh = h => (h % 24) + ':00';
  const pct = h => (h / 24 * 100).toFixed(3) + '%';
  const hrRange = (k, label) => { const R = RULE[k], v = snap(R.set, R.get()); return `<input type="range" class="hr-in hr-${k[0]}" data-hr="${k}" min="0" max="24" step="1" value="${v}" aria-label="${esc(label)}" aria-valuetext="${hh(v)}">`; };
  function rulerHtml() {
    const [mf, mt, af, at] = ['mf', 'mt', 'af', 'at'].map(k => snap(RULE[k].set, RULE[k].get()));
    return `<div class="hr" id="hr">
      <div class="hr-row hr-m"><i class="hr-track"></i><i class="hr-band" style="left:${pct(mf)};width:calc(${pct(mt)} - ${pct(mf)})"></i>${hrRange('mf', t('dg_set_from'))}${hrRange('mt', t('dg_set_to'))}</div>
      <div class="hr-row hr-a"><i class="hr-track"></i><i class="hr-band" style="left:${pct(af)};width:calc(${pct(at)} - ${pct(af)})"></i>${hrRange('af', t('day_start'))}${hrRange('at', t('day_end'))}</div>
      <div class="hr-ticks" aria-hidden="true">${[0, 6, 12, 18, 24].map(h => `<span style="left:${pct(h)}">${h}</span>`).join('')}</div>
      <dl class="hr-leg"><div><dt><i class="hr-k hr-km"></i>${esc(t('dg_hr_mine'))}</dt><dd id="hr-m">${hh(mf)} – ${hh(mt)}</dd></div><div><dt><i class="hr-k hr-ka"></i>${esc(t('dg_hr_auto'))}</dt><dd id="hr-a">${hh(af)} – ${hh(at)}</dd></div></dl>
      <p class="hint">${esc(t('dg_hr_hint'))}</p></div>`;
  }
  function rulerDraw(box) {
    const v = k => +box.querySelector(`[data-hr="${k}"]`).value;
    [['m', 'mf', 'mt'], ['a', 'af', 'at']].forEach(([r, f, to]) => {
      const band = box.querySelector(`.hr-${r} .hr-band`); band.style.left = pct(v(f)); band.style.width = `calc(${pct(v(to))} - ${pct(v(f))})`;
      box.querySelector('#hr-' + r).textContent = `${hh(v(f))} – ${hh(v(to))}`;
    });
  }
  ML.settingsSection({
    order: 28, cat: 'planning',
    render: () => `<h3>${esc(t('dg_set_hours'))}</h3>${rulerHtml()}
      <h3>${esc(t('dg_set_blocks'))}</h3>
      ${ML.ui.sw('set-autostart', t('dg_sw_auto'), S.planner.autoStart, t('dg_sw_auto_h'))}
      ${ML.ui.sw('set-dgpush', t('dg_sw_push'), C().push !== false, t('dg_sw_push_h'))}`,
    bind: r => {
      r.querySelector('#set-autostart').onchange = e => { S.planner.autoStart = e.target.checked; save(); };
      r.querySelector('#set-dgpush').onchange = e => { C().push = e.target.checked; save(); };
      const box = r.querySelector('#hr');
      box.querySelectorAll('[data-hr]').forEach(inp => {
        const k = inp.dataset.hr, R = RULE[k];
        const fix = () => {
          let val = snap(R.set, +inp.value);
          // a start stays before its end
          const pair = { mf: 'mt', mt: 'mf', af: 'at', at: 'af' }[k], other = +box.querySelector(`[data-hr="${pair}"]`).value;
          if (k[1] === 'f' && val >= other) val = R.set.filter(h => h < other).pop() ?? R.set[0];
          if (k[1] === 't' && val <= other) val = R.set.find(h => h > other) ?? R.set[R.set.length - 1];
          inp.value = val; inp.setAttribute('aria-valuetext', hh(val)); rulerDraw(box); return val;
        };
        inp.addEventListener('input', fix);
        inp.addEventListener('change', () => { R.put(fix()); save(); ML.renderAll(); });
      });
    },
  });
})();
