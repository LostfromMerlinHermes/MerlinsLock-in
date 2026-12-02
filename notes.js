// Notebook tab ("Carnet"): rich-text pages with a page per day, free pages, pins, search and history.
// Pages live in S.notes (so they sync with the account). Stored HTML is always sanitized to a small allowlist.
(() => {
  'use strict';
  const { $, S, t, tn, esc, save, on, emit, toast, uid, today, parseDay, fmtMins, dayKey } = ML;

  ML.addStrings({
    fr: {
      tab_notes: 'Carnet', nb_new: 'Nouvelle page', nb_today: 'Page du jour', nb_search: 'Chercher dans le carnet', nb_pages: 'Mes pages', nb_title_ph: 'Titre de la page',
      nb_empty: 'Aucune page pour l’instant. Ouvre la page du jour pour écrire ce que tu as fait, appris ou ressenti.', nb_none: 'Aucune page ne correspond.',
      nb_body_ph: 'Écris ici… (les boutons au-dessus mettent en forme : titres, listes, cases à cocher, citations, surlignage)',
      nb_saved: 'Enregistré', nb_saving: 'Enregistrement…', nb_words_one: '{n} mot', nb_words: '{n} mots', nb_pin: 'Épingler', nb_unpin: 'Désépingler', nb_delete: 'Supprimer la page',
      nb_deleted: 'Page supprimée', nb_summary: 'Insérer le bilan du jour', nb_export: 'Exporter en texte',
      nb_sum_title: 'Bilan du {d}', nb_sum_focus: 'Focus : {m} en {n} session(s)', nb_sum_tasks: 'Tâches terminées : {list}', nb_sum_none: 'aucune', nb_sum_mood: 'Humeur : {mood}', nb_sum_sport: 'Sport : {list}',
      fmt_b: 'Gras', fmt_i: 'Italique', fmt_u: 'Souligné', fmt_s: 'Barré', fmt_h2: 'Titre', fmt_h3: 'Sous-titre', fmt_ul: 'Liste', fmt_ol: 'Liste numérotée', fmt_check: 'Cases à cocher',
      fmt_quote: 'Citation', fmt_mark: 'Surligner', fmt_hr: 'Séparateur', fmt_clear: 'Effacer la mise en forme', nb_daily_tag: 'jour',
      nb_to_card: 'En flashcard', nb_fc_q: 'Question (ex. Qu’est-ce que… ?)', nb_fc_a: 'Réponse', nb_fc_deck: 'Paquet', nb_fc_new: '+ Nouveau paquet « Carnet »', nb_fc_save: 'Créer la carte', nb_fc_ok: 'Flashcard ajoutée au paquet « {deck} »',
      fmt_math: 'Formule mathématique', nb_math: 'Formule (LaTeX)', nb_math_insert: 'Insérer', nb_math_hint: 'Exemples : x^2, x_i, \\frac{1}{2}, \\sqrt{x}, \\sum_{i=1}^{n} i, \\int_0^1 f(x)dx, \\alpha, \\leq, \\infty, \\vec{v}, \\text{mot}. Clique une formule pour la modifier.',
      fmt_code: 'Code', fmt_link: 'Lien', fmt_table: 'Insérer un tableau', nb_t_rows: 'Lignes', nb_t_cols: 'Colonnes', nb_t_head: 'Ligne d’en-tête', nb_t_insert: 'Insérer le tableau',
      nb_t_addr: '+ Ligne', nb_t_addc: '+ Colonne', nb_t_delr: '− Ligne', nb_t_delc: '− Colonne', nb_t_hdr: 'En-tête figé', nb_t_hdr_h: 'Garder la première ligne visible au défilement', nb_t_sum: 'Somme', nb_t_sum_h: 'Somme de cette colonne',
      nb_t_narrow: 'Plus étroite', nb_t_wide: 'Plus large', nb_t_del: 'Supprimer le tableau', nb_t_deleted: 'Tableau supprimé', nb_l_url: 'Adresse du lien', nb_l_apply: 'Appliquer', nb_l_remove: 'Retirer le lien', nb_l_bad: 'Utilise une adresse en https:// ou mailto:',
    },
    en: {
      fmt_code: 'Code', fmt_link: 'Link', fmt_table: 'Insert a table', nb_t_rows: 'Rows', nb_t_cols: 'Columns', nb_t_head: 'Header row', nb_t_insert: 'Insert table',
      nb_t_addr: '+ Row', nb_t_addc: '+ Column', nb_t_delr: '− Row', nb_t_delc: '− Column', nb_t_hdr: 'Pin header', nb_t_hdr_h: 'Keep the first row visible while scrolling', nb_t_sum: 'Sum', nb_t_sum_h: 'Sum of this column',
      nb_t_narrow: 'Narrower', nb_t_wide: 'Wider', nb_t_del: 'Delete table', nb_t_deleted: 'Table deleted', nb_l_url: 'Link address', nb_l_apply: 'Apply', nb_l_remove: 'Remove link', nb_l_bad: 'Use an address starting with https:// or mailto:',
      tab_notes: 'Notebook', nb_new: 'New page', nb_today: "Today's page", nb_search: 'Search the notebook', nb_pages: 'My pages', nb_title_ph: 'Page title',
      nb_empty: "No pages yet. Open today's page to write what you did, learned or felt.", nb_none: 'No page matches.',
      nb_body_ph: 'Write here… (the buttons above format: headings, lists, checkboxes, quotes, highlight)',
      nb_saved: 'Saved', nb_saving: 'Saving…', nb_words_one: '{n} word', nb_words: '{n} words', nb_pin: 'Pin', nb_unpin: 'Unpin', nb_delete: 'Delete page',
      nb_deleted: 'Page deleted', nb_summary: "Insert today's summary", nb_export: 'Export as text',
      nb_sum_title: 'Summary of {d}', nb_sum_focus: 'Focus: {m} across {n} session(s)', nb_sum_tasks: 'Tasks done: {list}', nb_sum_none: 'none', nb_sum_mood: 'Mood: {mood}', nb_sum_sport: 'Sport: {list}',
      fmt_b: 'Bold', fmt_i: 'Italic', fmt_u: 'Underline', fmt_s: 'Strikethrough', fmt_h2: 'Heading', fmt_h3: 'Subheading', fmt_ul: 'Bullet list', fmt_ol: 'Numbered list', fmt_check: 'Checklist',
      fmt_quote: 'Quote', fmt_mark: 'Highlight', fmt_hr: 'Divider', fmt_clear: 'Clear formatting', nb_daily_tag: 'day',
      nb_to_card: 'Make a flashcard', nb_fc_q: 'Question (e.g. What is…?)', nb_fc_a: 'Answer', nb_fc_deck: 'Deck', nb_fc_new: '+ New "Notebook" deck', nb_fc_save: 'Create card', nb_fc_ok: 'Flashcard added to the "{deck}" deck',
      fmt_math: 'Math formula', nb_math: 'Formula (LaTeX)', nb_math_insert: 'Insert', nb_math_hint: 'Examples: x^2, x_i, \\frac{1}{2}, \\sqrt{x}, \\sum_{i=1}^{n} i, \\int_0^1 f(x)dx, \\alpha, \\leq, \\infty, \\vec{v}, \\text{word}. Click a formula to edit it.',
    },
  });
  ML.defaults(() => ({ notes: { pages: [], current: null } }));

  /* ---------- Sanitizer: only simple formatting survives (also for pasted content) ---------- */
  const ALLOWED = new Set(['P', 'DIV', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'H2', 'H3', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'MARK', 'HR', 'SPAN', 'A', 'CODE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD']);
  const DROP = new Set(['STYLE', 'SCRIPT', 'TITLE', 'META', 'HEAD', 'TEMPLATE', 'NOSCRIPT', 'LINK', 'IFRAME', 'OBJECT', 'SVG']); // their text is never content (Word and Docs pastes carry a <style> block)
  const SAFE_HREF = /^(https?:\/\/|mailto:)/i;
  function clean(node, doc) {
    const out = doc.createDocumentFragment();
    node.childNodes.forEach(ch => {
      if (ch.nodeType === 3) { out.appendChild(doc.createTextNode(ch.textContent)); return; }
      if (ch.nodeType !== 1) return;
      if (DROP.has(ch.tagName.toUpperCase())) return;
      const css = (ch.getAttribute('style') || '').toLowerCase();
      if ((ch.tagName === 'B' || ch.tagName === 'STRONG') && /font-weight:\s*(normal|400)/.test(css)) { out.appendChild(clean(ch, doc)); return; } // Google Docs wraps a whole paste in a "normal" <b>
      if (ch.tagName === 'SPAN' && css && !ch.classList.contains('math')) { // inline styles from other editors become real tags
        let node2 = clean(ch, doc), n = 0;
        const wrap = tg => { const w = doc.createElement(tg); w.appendChild(node2); node2 = w; n++; };
        if (/font-weight:\s*(bold|[6-9]00)/.test(css)) wrap('B');
        if (/font-style:\s*italic/.test(css)) wrap('I');
        if (/text-decoration[^;]*underline/.test(css)) wrap('U');
        if (n) { out.appendChild(node2); return; }
      }
      if (ML.MATHML_NS && ch.namespaceURI === ML.MATHML_NS) { // formulas (see mathml.js): keep MathML structure and a few attributes
        if (!ML.MATHML_TAGS.has(ch.localName.toUpperCase())) return;
        const m = doc.createElementNS(ML.MATHML_NS, ch.localName);
        ['display', 'mathvariant', 'accent', 'stretchy', 'largeop', 'movablelimits'].forEach(a => { if (ch.hasAttribute(a)) m.setAttribute(a, ch.getAttribute(a)); });
        m.appendChild(clean(ch, doc)); out.appendChild(m); return;
      }
      let tag = ch.tagName === 'H1' ? 'H2' : ch.tagName === 'H4' || ch.tagName === 'H5' || ch.tagName === 'H6' ? 'H3' : ch.tagName;
      if (!ALLOWED.has(tag)) { out.appendChild(clean(ch, doc)); return; } // unwrap unknown tags, keep their text
      const el = doc.createElement(tag);
      if (tag === 'UL' && ch.classList.contains('checklist')) el.className = 'checklist';
      if (tag === 'LI' && ch.classList.contains('done')) el.className = 'done';
      if (tag === 'SPAN' && ch.classList.contains('math') && ch.dataset.tex) { el.className = 'math'; el.dataset.tex = ch.dataset.tex.slice(0, 600); }
      if (tag === 'A') {
        const href = (ch.getAttribute('href') || '').trim();
        if (!SAFE_HREF.test(href)) { out.appendChild(clean(ch, doc)); return; }
        el.setAttribute('href', href.slice(0, 600)); el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer');
      }
      if (tag === 'TABLE' && ch.classList.contains('hdr')) el.className = 'hdr';
      if (tag === 'TR' && ch.classList.contains('sumrow')) el.className = 'sumrow';
      if ((tag === 'TD' || tag === 'TH')) {
        if (ch.classList.contains('on')) el.className = 'on';
        const w = parseInt(ch.dataset.w, 10); if (w >= 60 && w <= 600) el.dataset.w = String(w);
        const cs = Math.min(parseInt(ch.getAttribute('colspan'), 10) || 1, 12), rs = Math.min(parseInt(ch.getAttribute('rowspan'), 10) || 1, 12);
        if (cs > 1) el.setAttribute('colspan', cs); if (rs > 1) el.setAttribute('rowspan', rs);
      }
      el.appendChild(clean(ch, doc));
      out.appendChild(el);
    });
    return out;
  }
  function sanitize(html) {
    const doc = new DOMParser().parseFromString('<div>' + (html || '') + '</div>', 'text/html');
    const box = document.createElement('div');
    box.appendChild(clean(doc.body.firstChild, document));
    return box.innerHTML;
  }
  const textOf = html => { const d = document.createElement('div'); d.innerHTML = sanitize(html); return d.textContent || ''; };

  /* ---------- Pages ---------- */
  const N = () => S.notes;
  const page = id => N().pages.find(p => p.id === id);
  const dailyLabel = k => parseDay(k).toLocaleDateString(ML.locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  function openDaily() {
    const k = today();
    let p = N().pages.find(x => x.date === k);
    if (!p) { p = { id: uid(), date: k, title: dailyLabel(k), html: '', created: Date.now(), updated: Date.now(), pinned: false, mood: S.mood }; N().pages.unshift(p); save(); }
    N().current = p.id; render();
  }
  function newPage() {
    const p = { id: uid(), date: null, title: '', html: '', created: Date.now(), updated: Date.now(), pinned: false, mood: S.mood };
    N().pages.unshift(p); N().current = p.id; save(); render();
    setTimeout(() => { const ti = $('nb-title'); if (ti) ti.focus(); }, 30);
  }
  ML.openDailyNote = () => { ML.setTab('notes'); openDaily(); };
  ML.notesSetPage = (id, title, html) => { const p = page(id); if (!p) return false; if (title) p.title = String(title).slice(0, 120); p.html = sanitize(html); p.updated = Date.now(); save(); if (S.tab === 'notes') render(); return true; }; // a shared subject's note changed upstream (share.js)
  ML.notesOpen = id => { if (!page(id)) return; flush(); N().current = id; save(); ML.setTab('notes'); render(); }; // the subject page (subjects.js, 3.111)
  ML.notesNew = (title, subject) => { const p = { id: uid(), date: null, title: String(title || '').slice(0, 120), html: '', created: Date.now(), updated: Date.now(), pinned: false, mood: S.mood }; if (subject) p.subject = subject; N().pages.unshift(p); save(); ML.notesOpen(p.id); return p; };
  // Other modules (Study search, translator) can drop a snippet at the end of today's page
  ML.notesAppend = html => {
    flush();
    const k = today();
    let p = N().pages.find(x => x.date === k);
    if (!p) { p = { id: uid(), date: k, title: dailyLabel(k), html: '', created: Date.now(), updated: Date.now(), pinned: false, mood: S.mood }; N().pages.unshift(p); }
    p.html = sanitize((p.html || '') + html); p.updated = Date.now(); save();
    if (S.tab === 'notes') render();
  };

  // Notes shared in a Room (rooms.js): what leaves is cleaned, and so is what comes in, because another member wrote it
  ML.notesList = () => N().pages.filter(p => textOf(p.html).trim()).slice(0, 60).map(p => ({ id: p.id, title: p.title || t('rm_untitled') }));
  ML.notesExport = id => { flush(); const p = page(id); return p ? { title: p.title || t('rm_untitled'), html: sanitize(p.html) } : null; };
  ML.notesAddPage = (title, html) => {
    const p = { id: uid(), date: null, title: String(title).slice(0, 120), html: sanitize(html), created: Date.now(), updated: Date.now(), pinned: false, mood: S.mood };
    N().pages.unshift(p); save();
    if (S.tab === 'notes') render();
    return p;
  };

  /* ---------- Rendering ---------- */
  let query = '', saveT = null;
  const TOOLS = [['b', 'bold', '<b>B</b>'], ['i', 'italic', '<i>I</i>'], ['u', 'underline', '<u>U</u>'], ['s', 'strikeThrough', '<s>S</s>'], ['|'],
    ['h2', 'h2', 'H1'], ['h3', 'h3', 'H2'], ['|'], ['ul', 'insertUnorderedList', '•'], ['ol', 'insertOrderedList', '1.'], ['check', 'check', '☑'], ['|'],
    ['quote', 'blockquote', '❝'], ['code', 'code', '&lt;/&gt;'], ['mark', 'mark', '<mark>A</mark>'], ['link', 'link', '↗'], ['table', 'table', '▦'], ['hr', 'insertHorizontalRule', '―'], ['math', 'math', '∑'], ['clear', 'removeFormat', '⌫']];
  const SELBAR = ['h2', 'ul', 'check', 'b', 'i', 'u', 'mark', 'link', 'quote', 'code', 'clear'];
  const toolBtn = f => { const x = TOOLS.find(y => y[0] === f); return `<button type="button" class="tool" data-fmt="${f}" title="${esc(t('fmt_' + f))}" aria-label="${esc(t('fmt_' + f))}">${x[2]}</button>`; };
  const TBAR = [['addr', 'nb_t_addr'], ['addc', 'nb_t_addc'], ['delr', 'nb_t_delr'], ['delc', 'nb_t_delc'], ['hdr', 'nb_t_hdr', 'nb_t_hdr_h'], ['sum', 'nb_t_sum', 'nb_t_sum_h'], ['narrow', 'nb_t_narrow'], ['wide', 'nb_t_wide']];
  function listHtml() {
    const q = query.trim().toLowerCase();
    const pages = N().pages.filter(p => !q || (p.title + ' ' + textOf(p.html)).toLowerCase().includes(q))
      .sort((a, b) => (b.pinned - a.pinned) || (b.updated - a.updated));
    if (!N().pages.length) return `<p class="hint">${esc(t('nb_empty'))}</p>`;
    if (!pages.length) return `<p class="hint">${esc(t('nb_none'))}</p>`;
    return `<ul class="nb-list">${pages.map(p => {
      const ex = textOf(p.html).trim().slice(0, 90);
      return `<li><button type="button" class="nb-item ${p.id === N().current ? 'on' : ''}" data-page="${p.id}">
        <b>${p.pinned ? '📌 ' : ''}${esc(p.title || '…')}</b>
        <small>${esc(new Date(p.updated).toLocaleDateString(ML.locale(), { day: 'numeric', month: 'short' }))}${p.date ? ' · ' + esc(t('nb_daily_tag')) : ''}</small>
        ${ex ? `<span>${esc(ex)}</span>` : ''}</button></li>`;
    }).join('')}</ul>`;
  }
  function render() {
    const root = $('notes'); if (!root) return;
    let p = page(N().current);
    if (!p && N().pages.length) { p = N().pages.slice().sort((a, b) => b.updated - a.updated)[0]; N().current = p.id; }
    const words = p ? (textOf(p.html).trim().match(/\S+/g) || []).length : 0;
    root.innerHTML = `
      <div class="nb-head">
        <button type="button" class="primary small" id="nb-today">📖 ${esc(t('nb_today'))}</button>
        <button type="button" class="small" id="nb-new">+ ${esc(t('nb_new'))}</button>
        <input type="search" id="nb-search" placeholder="${esc(t('nb_search'))}" value="${esc(query)}">
      </div>
      <div class="nb-layout">
        <details class="nb-side" ${innerWidth >= 900 || !p ? 'open' : ''}><summary class="label">${esc(t('nb_pages'))} (${N().pages.length})</summary><div id="nb-list">${listHtml()}</div></details>
        ${p ? `<article class="nb-page">
          <input type="text" class="nb-title" id="nb-title" maxlength="120" placeholder="${esc(t('nb_title_ph'))}" value="${esc(p.title)}">
          <div class="nb-meta"><span>${esc(new Date(p.created).toLocaleDateString(ML.locale(), { day: 'numeric', month: 'long', year: 'numeric' }))}</span>
            ${p.mood ? `<span class="chip">${esc(t('mood_' + p.mood))}</span>` : ''}
            <span id="nb-words">${esc(tn('nb_words', words))}</span><span class="nb-state" id="nb-state">${esc(t('nb_saved'))}</span></div>
          <div class="nb-tools" role="toolbar">${TOOLS.filter(x => x[0] !== 'math' || (ML.isPremium && ML.isPremium() && ML.texToMath)).map(x => x[0] === '|' ? '<i class="sep"></i>' : `<button type="button" class="tool" data-fmt="${x[0]}" title="${esc(t('fmt_' + x[0]))}" aria-label="${esc(t('fmt_' + x[0]))}">${x[2]}</button>`).join('')}</div>
          <div id="nb-fc-slot"></div>
          <div class="nb-float nb-sel" id="nb-sel" hidden><div class="nb-selfmt">${SELBAR.map(toolBtn).join('')}</div><div class="nb-selx" id="nb-selx">${ML.NoteHelp && ML.NoteHelp.rewrite ? `<button type="button" class="nb-fc-chip" data-rw="simple">${esc(t('nh_rw_simple'))}</button><button type="button" class="nb-fc-chip" data-rw="short">${esc(t('nh_rw_short'))}</button>` : ''}<button type="button" class="nb-fc-chip" id="nb-fc-chip">✦ ${esc(t('nb_to_card'))}</button></div></div>
          <div class="nb-float nb-tbl" id="nb-tbl" hidden role="toolbar">${TBAR.map(x => `<button type="button" class="small tool" data-tb="${x[0]}" title="${esc(t(x[2] || x[1]))}">${esc(t(x[1]))}</button>`).join('')}<button type="button" class="small tool danger" id="nb-t-del">${esc(t('nb_t_del'))}</button></div>
          <div class="nb-body" id="nb-body" contenteditable="true" spellcheck="true" data-ph="${esc(t('nb_body_ph'))}">${sanitize(p.html)}</div>
          <div class="nb-actions">
            <button type="button" class="small ghost" id="nb-sum">✦ ${esc(t('nb_summary'))}</button>
            ${ML.Rooms && ML.Rooms.active() ? `<button type="button" class="small ghost" data-room-note="${esc(p.id)}">${esc(t('rm_share_in'))}</button>` : ''}
            ${ML.NoteHelp && ML.isPremium && ML.isPremium() ? `<button type="button" class="small ghost" id="nb-resume">≡ ${esc(t('nh_sum'))}</button><button type="button" class="small ghost" id="nb-quiz">? ${esc(t('nh_quiz'))}</button><button type="button" class="small ghost" id="nb-cards">+ ${esc(t('nh_cards_btn'))}</button>` : ''}
            <button type="button" class="small ghost" id="nb-pin">${esc(p.pinned ? t('nb_unpin') : t('nb_pin'))}</button>
            ${ML.CAN_DOWNLOAD ? `<button type="button" class="small ghost" id="nb-export">${esc(t('nb_export'))}</button>` : ''}
            <button type="button" class="small ghost danger" id="nb-del">${esc(t('nb_delete'))}</button>
          </div>
        </article>` : ''}
      </div>`;
    bind(p);
  }
  function setState(saving) { const el = $('nb-state'); if (el) el.textContent = saving ? t('nb_saving') : t('nb_saved'); }
  function persist(p0) {
    clearTimeout(saveT); setState(true);
    saveT = setTimeout(() => {
      saveT = null;
      const p = page(p0.id) || p0; // a sync may have replaced the state since this page was opened
      const body = $('nb-body'), ti = $('nb-title');
      if (body) p.html = sanitize(body.innerHTML);
      if (ti) p.title = ti.value.trim();
      p.updated = Date.now(); save(); setState(false);
      const w = $('nb-words'); if (w) w.textContent = tn('nb_words', (textOf(p.html).trim().match(/\S+/g) || []).length);
      const l = $('nb-list'); if (l) l.innerHTML = listHtml();
    }, 600);
  }
  function bind(p) {
    $('nb-today').onclick = openDaily;
    $('nb-new').onclick = newPage;
    $('nb-search').oninput = e => { query = e.target.value; $('nb-list').innerHTML = listHtml(); };
    $('nb-list').onclick = e => { const b = e.target.closest('[data-page]'); if (b) { flush(); N().current = b.dataset.page; save(); render(); } };
    if (!p) return;
    const body = $('nb-body');
    $('nb-title').oninput = () => persist(p);
    body.oninput = () => { tablesRecalc(body); persist(p); };
    body.querySelectorAll('table').forEach(tablePrep);
    tablesRecalc(body);
    body.addEventListener('paste', e => {
      e.preventDefault();
      const html = e.clipboardData.getData('text/html'), text = e.clipboardData.getData('text/plain');
      const asText = !html || cellOf(body); // inside a table cell a paste stays flat text: no table in a table
      document.execCommand('insertHTML', false, asText ? esc(text).replace(/\n/g, '<br>') : sanitize(html));
      tablesRecalc(body); body.querySelectorAll('table').forEach(tablePrep); persist(p);
    });
    body.querySelectorAll('span.math').forEach(s => { s.contentEditable = 'false'; });
    // Tick checklist items by clicking their box (the left gutter of the line)
    body.addEventListener('click', e => {
      const mth = e.target.closest('span.math'); if (mth && ML.isPremium && ML.isPremium()) { mathForm(p, mth); return; }
      const a = e.target.closest('a[href]'); if (a && (e.ctrlKey || e.metaKey) && SAFE_HREF.test(a.getAttribute('href'))) { window.open(a.getAttribute('href'), '_blank', 'noopener'); return; }
      const li = e.target.closest('ul.checklist > li');
      if (li && e.offsetX < 26) { li.classList.toggle('done'); persist(p); emit('note:check'); }
    });
    body.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) setTimeout(() => { // a new checklist line starts unticked
        const li = elOf(getSelection().anchorNode); const l = li && li.closest('ul.checklist > li');
        if (l && l.classList.contains('done') && !l.textContent.trim()) l.classList.remove('done');
      }, 0);
      if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) { const c = cellOf(body); if (c) { e.preventDefault(); tabMove(c, e.shiftKey); tablesRecalc(body); persist(p); } }
    });
    const runFmt = f => {
      const x = TOOLS.find(y => y[0] === f); if (!x) return;
      const cmd = x[1];
      body.focus();
      if (cmd === 'math') { mathForm(p, null); return; }
      if (cmd === 'table') { tableForm(p); return; }
      if (cmd === 'link') { linkForm(p); return; }
      if (cmd === 'h2' || cmd === 'h3' || cmd === 'blockquote') {
        const cur = document.queryCommandValue('formatBlock').toLowerCase();
        document.execCommand('formatBlock', false, cur === cmd ? 'div' : cmd);
      } else if (cmd === 'mark' || cmd === 'code') {
        wrapInline(body, cmd === 'mark' ? 'mark' : 'code');
      } else if (cmd === 'check') {
        const sel = getSelection(), node = elOf(sel.anchorNode), ul = node && node.closest('ul');
        if (ul && ul.classList.contains('checklist')) document.execCommand('insertUnorderedList'); // off
        else if (ul) ul.classList.add('checklist'); // a plain list becomes a checklist (the browser would switch it off)
        else { document.execCommand('insertUnorderedList'); const u2 = elOf(getSelection().anchorNode); const ul2 = u2 && u2.closest('ul'); if (ul2) ul2.classList.add('checklist'); }
      } else if (cmd === 'removeFormat') {
        document.execCommand('removeFormat');
        const r = selRange(body);
        if (r && !r.collapsed) body.querySelectorAll('mark, code, a, u, s, b, i, strong, em').forEach(el => { if (r.intersectsNode(el)) unwrap(el); });
        if (/^(h2|h3|blockquote)$/.test(document.queryCommandValue('formatBlock').toLowerCase())) document.execCommand('formatBlock', false, 'div');
      } else document.execCommand(cmd);
      persist(p);
    };
    for (const bar of [document.querySelector('.nb-tools'), $('nb-sel')]) {
      bar.addEventListener('mousedown', e => e.preventDefault()); // keep the text selection
      bar.addEventListener('click', e => { const b = e.target.closest('[data-fmt]'); if (b) runFmt(b.dataset.fmt); });
    }
    const tbl = $('nb-tbl');
    tbl.addEventListener('mousedown', e => e.preventDefault());
    tbl.addEventListener('click', e => { const b = e.target.closest('[data-tb]'); if (b) { tableOp(b.dataset.tb, body); tablesRecalc(body); persist(p); syncFloats(); } });
    ML.armedButton($('nb-t-del'), 'nb_t_del', () => { const c = cellOf(body); if (c) { delTable(c.closest('table')); persist(p); toast(t('nb_t_deleted')); syncFloats(); } });
    // Highlight → flashcard (Premium): selecting text in the page shows a chip; it opens a small card form
    const chip = $('nb-fc-chip'), selBar = $('nb-sel');
    selBar.addEventListener('mousedown', e => e.preventDefault());
    selBar.querySelectorAll('[data-rw]').forEach(b => { b.onclick = () => {
      if (!lastSel.trim()) return;
      flush(); selBar.hidden = true;
      ML.NoteHelp.rewrite(p, body, $('nb-fc-slot'), { text: lastSel, range: lastRange }, b.dataset.rw);
      $('nb-fc-slot').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }; });
    chip.onclick = () => {
      const sel = lastSel.trim(); if (!sel) return;
      const m = /^([^\n:–—]{1,120}?)\s*[:–—]\s+([\s\S]+)$/.exec(sel); // "term: definition" splits itself
      const decks = ML.studyDecks ? ML.studyDecks() : [];
      $('nb-fc-slot').innerHTML = `<form class="nb-fc" id="nb-fc-form" autocomplete="off">
        <textarea name="q" rows="2" maxlength="600" placeholder="${esc(t('nb_fc_q'))}">${esc(m ? m[1] : '')}</textarea>
        <textarea name="a" rows="3" maxlength="1200" placeholder="${esc(t('nb_fc_a'))}">${esc(m ? m[2] : sel)}</textarea>
        <label class="field"><span>${esc(t('nb_fc_deck'))}</span><select name="deck">${decks.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}<option value="">${esc(t('nb_fc_new'))}</option></select></label>
        <div class="t-edit-btns"><span class="grow"></span><button type="button" class="small ghost" id="nb-fc-x">${esc(t('cancel'))}</button><button type="submit" class="small primary">${esc(t('nb_fc_save'))}</button></div>
      </form>`;
      selBar.hidden = true;
      const f = $('nb-fc-form');
      (m ? f.a : f.q).focus();
      $('nb-fc-x').onclick = () => { $('nb-fc-slot').innerHTML = ''; };
      f.onsubmit = e => {
        e.preventDefault();
        const q = f.q.value.trim(), a = f.a.value.trim(); if (!q || !a) { (q ? f.a : f.q).focus(); return; }
        const deck = ML.studyAddCard(f.deck.value || null, q, a);
        $('nb-fc-slot').innerHTML = ''; toast(t('nb_fc_ok', { deck: deck.name }));
      };
    };
    if ($('nb-resume')) $('nb-resume').onclick = () => { flush(); ML.NoteHelp.summary(p, body, $('nb-fc-slot')); $('nb-fc-slot').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    if ($('nb-quiz')) $('nb-quiz').onclick = () => { flush(); ML.NoteHelp.quiz(p, body, $('nb-fc-slot')); $('nb-fc-slot').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    if ($('nb-cards')) $('nb-cards').onclick = () => { flush(); ML.NoteHelp.cards(p, body, $('nb-fc-slot')); $('nb-fc-slot').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    $('nb-pin').onclick = () => { const cur = page(p.id) || p; cur.pinned = !cur.pinned; save(); render(); };
    $('nb-sum').onclick = () => { body.focus(); document.execCommand('insertHTML', false, summaryHtml()); persist(p); };
    if ($('nb-export')) $('nb-export').onclick = () => {
      try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([(p.title || 'note') + '\n\n' + body.innerText], { type: 'text/plain' }));
        a.download = (p.title || 'note').replace(/[^\w\-]+/g, '_').slice(0, 60) + '.txt'; document.body.appendChild(a); a.click(); a.remove();
      } catch (e) {}
    };
    ML.armedButton($('nb-del'), 'nb_delete', () => {
      N().pages = N().pages.filter(x => x.id !== p.id); N().current = null; save(); render(); toast(t('nb_deleted'));
    });
  }
  /* ---------- Selection helpers, inline wrapping, links ---------- */
  const elOf = n => n && (n.nodeType === 1 ? n : n.parentElement);
  const selRange = body => { const s = getSelection(); return s.rangeCount && body.contains(s.anchorNode) ? s.getRangeAt(0) : null; };
  function unwrap(el) { const par = el.parentNode; if (!par) return; while (el.firstChild) par.insertBefore(el.firstChild, el); el.remove(); }
  // Wrap the selected text in <mark>/<code> piece by piece (works across blocks); doing it again on a wrapped selection removes it
  function wrapInline(body, tag) {
    const r = selRange(body); if (!r || r.collapsed) return;
    const up = elOf(r.commonAncestorContainer).closest(tag);
    if (up && body.contains(up)) { unwrap(up); return; }
    const root = r.commonAncestorContainer, nodes = [];
    if (root.nodeType === 3) nodes.push(root);
    else { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (r.intersectsNode(n) && n.length) nodes.push(n); } }
    let first = null, last = null;
    nodes.forEach(n => {
      const s = n === r.startContainer ? r.startOffset : 0, e = n === r.endContainer ? r.endOffset : n.length;
      if (s >= e || !n.parentElement || n.parentElement.closest(tag)) return;
      if (!n.data.slice(s, e).trim() && nodes.length > 1) return;
      if (e < n.length) n.splitText(e);
      const mid = s > 0 ? n.splitText(s) : n, w = document.createElement(tag);
      mid.parentNode.insertBefore(w, mid); w.appendChild(mid);
      first = first || w; last = w;
    });
    if (first) { const nr = document.createRange(); nr.setStartBefore(first); nr.setEndAfter(last); const s = getSelection(); s.removeAllRanges(); s.addRange(nr); }
  }
  function linkForm(p) {
    const body = $('nb-body'), r0 = selRange(body), range = r0 ? r0.cloneRange() : null;
    const a0 = r0 && elOf(r0.commonAncestorContainer).closest('a');
    $('nb-fc-slot').innerHTML = `<form class="nb-fc" id="nb-link-form" autocomplete="off">
      <label class="field"><span>${esc(t('nb_l_url'))}</span><input type="text" name="url" maxlength="600" spellcheck="false" inputmode="url" placeholder="https://" value="${esc(a0 ? a0.getAttribute('href') : '')}"></label>
      <small class="hint" id="nb-l-err" hidden>${esc(t('nb_l_bad'))}</small>
      <div class="t-edit-btns">${a0 ? `<button type="button" class="small ghost danger" id="nb-l-del">${esc(t('nb_l_remove'))}</button>` : ''}<span class="grow"></span><button type="button" class="small ghost" id="nb-l-x">${esc(t('cancel'))}</button><button type="submit" class="small primary">${esc(t('nb_l_apply'))}</button></div>
    </form>`;
    const f = $('nb-link-form'), close = () => { $('nb-fc-slot').innerHTML = ''; };
    f.url.focus(); $('nb-l-x').onclick = close;
    if (a0) $('nb-l-del').onclick = () => { unwrap(a0); close(); persist(p); };
    f.onsubmit = e => {
      e.preventDefault();
      let u = f.url.value.trim(); if (!u) return;
      if (!SAFE_HREF.test(u) && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u)) u = 'https://' + u; // "example.com" is fine
      if (!SAFE_HREF.test(u)) { $('nb-l-err').hidden = false; return; }
      if (a0) a0.setAttribute('href', u);
      else if (range && !range.collapsed) {
        body.focus(); const s = getSelection(); s.removeAllRanges(); s.addRange(range);
        document.execCommand('createLink', false, u);
        body.querySelectorAll('a[href]').forEach(a => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
      } else { // nothing selected: insert the address itself as the link text
        const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = u;
        if (range) { range.insertNode(a); a.after(document.createTextNode(' ')); } else body.appendChild(a);
      }
      close(); persist(p);
    };
  }

  /* ---------- Tables (also the "sheet": rows, columns, widths, pinned header, column sums) ---------- */
  const cellOf = body => { const n = elOf(getSelection().anchorNode); const c = n && n.closest('td, th'); return c && body.contains(c) ? c : null; };
  function tablePrep(tbl) { // widths come from data-w on the first row; the sum row is read-only
    const first = tbl.rows[0]; if (!first) return;
    [...tbl.rows].forEach(r => [...r.cells].forEach((c, i) => {
      const w = first.cells[i] ? +first.cells[i].dataset.w : 0;
      c.style.width = c.style.minWidth = w ? w + 'px' : '';
      if (r.classList.contains('sumrow')) c.contentEditable = 'false';
    }));
  }
  const numOf = s => { const x = s.replace(/[\s ]/g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(x) ? parseFloat(x) : null; };
  function tablesRecalc(body) {
    body.querySelectorAll('table').forEach(tbl => {
      const sr = tbl.querySelector('tr.sumrow'); if (!sr) return;
      const hdr = tbl.classList.contains('hdr'), rows = [...tbl.rows].filter((r, i) => r !== sr && !(hdr && i === 0));
      [...sr.cells].forEach((c, i) => {
        let sum = 0, n = 0;
        if (c.classList.contains('on')) rows.forEach(r => { const v = r.cells[i] ? numOf(r.cells[i].textContent) : null; if (v != null) { sum += v; n++; } });
        const txt = n ? sum.toLocaleString(ML.locale(), { maximumFractionDigits: 6 }) : '';
        if (c.textContent !== txt) c.textContent = txt;
      });
    });
  }
  function putCaret(cell) { const r = document.createRange(); r.selectNodeContents(cell); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  const newCell = () => { const c = document.createElement('td'); c.appendChild(document.createElement('br')); return c; };
  function tabMove(c, back) {
    const tbl = c.closest('table'), rows = [...tbl.rows].filter(r => !r.classList.contains('sumrow'));
    const cells = rows.flatMap(r => [...r.cells]), i = cells.indexOf(c) + (back ? -1 : 1);
    if (i < 0) return;
    if (i >= cells.length) { tableOp('addr', null, c); return tabMove(c, false); }
    putCaret(cells[i]);
  }
  function delTable(tbl) { const nx = tbl.nextElementSibling; tbl.remove(); if (nx) { const r = document.createRange(); r.selectNodeContents(nx); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }
  function tableOp(op, body, cell0) {
    const c = cell0 || cellOf(body); if (!c) return;
    const tr = c.parentElement, tbl = tr.closest('table'), idx = c.cellIndex;
    if (op === 'addr') {
      const nr = document.createElement('tr'); for (let i = 0; i < tr.cells.length; i++) nr.appendChild(newCell());
      if (tr.classList.contains('sumrow')) tr.before(nr); else tr.after(nr);
      tablePrep(tbl); putCaret(nr.cells[Math.min(idx, nr.cells.length - 1)]);
    } else if (op === 'addc') {
      [...tbl.rows].forEach(r => { const nc = newCell(), ref = r.cells[idx]; if (ref) ref.after(nc); else r.appendChild(nc); });
      tablePrep(tbl); putCaret(tr.cells[idx + 1] || c);
    } else if (op === 'delr') {
      if (tbl.rows.length <= (tbl.querySelector('tr.sumrow') ? 2 : 1) || tr.classList.contains('sumrow')) { if (!tr.classList.contains('sumrow')) delTable(tbl); return; }
      const nx = tr.nextElementSibling && !tr.nextElementSibling.classList.contains('sumrow') ? tr.nextElementSibling : tr.previousElementSibling;
      tr.remove(); if (nx) putCaret(nx.cells[Math.min(idx, nx.cells.length - 1)]);
    } else if (op === 'delc') {
      if (tr.cells.length <= 1) { delTable(tbl); return; }
      [...tbl.rows].forEach(r => { if (r.cells[idx]) r.cells[idx].remove(); });
      putCaret(tr.cells[Math.min(idx, tr.cells.length - 1)]); tablePrep(tbl);
    } else if (op === 'hdr') tbl.classList.toggle('hdr');
    else if (op === 'sum') {
      let sr = tbl.querySelector('tr.sumrow');
      if (!sr) { sr = document.createElement('tr'); sr.className = 'sumrow'; for (let i = 0; i < tbl.rows[0].cells.length; i++) sr.appendChild(newCell()); (tbl.tBodies[0] || tbl).appendChild(sr); }
      if (tr !== sr && sr.cells[idx]) sr.cells[idx].classList.toggle('on');
      if (![...sr.cells].some(x => x.classList.contains('on'))) sr.remove();
      tablePrep(tbl);
    } else if (op === 'narrow' || op === 'wide') {
      const f = tbl.rows[0].cells[idx]; if (!f) return;
      const w = Math.max(60, Math.min(480, (+f.dataset.w || Math.round(f.getBoundingClientRect().width)) + (op === 'wide' ? 40 : -40)));
      f.dataset.w = String(Math.round(w)); tablePrep(tbl);
    }
  }
  function tableForm(p) {
    const body = $('nb-body'), r0 = selRange(body), range = r0 ? r0.cloneRange() : null;
    $('nb-fc-slot').innerHTML = `<form class="nb-fc nb-tform" id="nb-tform" autocomplete="off">
      <label class="field"><span>${esc(t('nb_t_rows'))}</span><input type="number" name="r" min="1" max="30" value="3" inputmode="numeric"></label>
      <label class="field"><span>${esc(t('nb_t_cols'))}</span><input type="number" name="c" min="1" max="12" value="3" inputmode="numeric"></label>
      <label class="field nb-tchk"><input type="checkbox" name="h" checked><span>${esc(t('nb_t_head'))}</span></label>
      <div class="t-edit-btns"><span class="grow"></span><button type="button" class="small ghost" id="nb-tf-x">${esc(t('cancel'))}</button><button type="submit" class="small primary">${esc(t('nb_t_insert'))}</button></div>
    </form>`;
    const f = $('nb-tform'); f.r.focus(); f.r.select();
    $('nb-tf-x').onclick = () => { $('nb-fc-slot').innerHTML = ''; };
    f.onsubmit = e => {
      e.preventDefault();
      const R = Math.max(1, Math.min(30, parseInt(f.r.value, 10) || 3)), C = Math.max(1, Math.min(12, parseInt(f.c.value, 10) || 3));
      const tb = document.createElement('table'), tbd = document.createElement('tbody');
      if (f.h.checked) tb.className = 'hdr';
      for (let i = 0; i < R; i++) { const tr = document.createElement('tr'); for (let j = 0; j < C; j++) tr.appendChild(newCell()); tbd.appendChild(tr); }
      tb.appendChild(tbd);
      const after = document.createElement('p'); after.appendChild(document.createElement('br'));
      let blk = range && body.contains(range.startContainer) ? range.startContainer : null; // the table goes between blocks, never inside a paragraph
      if (blk === body) blk = body.childNodes[range.startOffset] || null;
      else while (blk && blk.parentNode !== body) blk = blk.parentNode;
      if (!blk) body.appendChild(tb);
      else if (blk.nodeType === 1 && !blk.textContent.trim() && !blk.querySelector('table, math')) blk.replaceWith(tb); // an empty line is replaced
      else blk.after(tb);
      if (!tb.nextElementSibling) tb.after(after);
      $('nb-fc-slot').innerHTML = ''; tablePrep(tb); body.focus(); putCaret(tb.rows[0].cells[0]); persist(p);
    };
  }
  // Floating bars (selection formats, table tools) sit over the page without taking space, so showing them never moves the text
  function placeFloat(el, rect, preferAbove) {
    const art = el.parentElement.getBoundingClientRect(); el.hidden = false;
    const h = el.offsetHeight, w = el.offsetWidth, coarse = matchMedia('(pointer: coarse)').matches;
    let y = (preferAbove && !coarse) ? rect.top - h - 6 : rect.bottom + 8;
    if (y < 0 && preferAbove) y = rect.bottom + 8;
    el.style.left = Math.max(0, Math.min(rect.left - art.left, art.width - w)) + 'px';
    el.style.top = Math.max(0, y - art.top) + 'px';
  }
  function syncFloats() {
    const bar = $('nb-sel'), tb = $('nb-tbl'), body = $('nb-body'); if (!bar || !body || !tb) return;
    const s = getSelection(), ok = s.rangeCount && body.contains(s.anchorNode) && body.contains(s.focusNode);
    const text = ok && !s.isCollapsed ? s.toString() : '';
    if (text.trim().length >= 2) { lastSel = text; lastRange = s.getRangeAt(0).cloneRange(); }
    const x = $('nb-selx'); if (x) x.hidden = !(text.trim().length >= 2 && ML.isPremium && ML.isPremium() && ML.studyAddCard);
    if (text.trim().length) { tb.hidden = true; placeFloat(bar, s.getRangeAt(0).getBoundingClientRect(), true); return; }
    bar.hidden = true;
    const c = ok ? cellOf(body) : null;
    if (!c) { tb.hidden = true; return; }
    const tbl = c.closest('table'), tr = tbl.getBoundingClientRect(), sr = tbl.querySelector('tr.sumrow');
    tb.hidden = false;
    if (tr.top - body.getBoundingClientRect().top > tb.offsetHeight + 14) placeFloat(tb, tr, true); // room above the table, else just under it
    else placeFloat(tb, { top: tr.bottom, bottom: tr.bottom, left: tr.left }, false);
    tb.querySelector('[data-tb="hdr"]').setAttribute('aria-pressed', tbl.classList.contains('hdr'));
    tb.querySelector('[data-tb="sum"]').setAttribute('aria-pressed', !!(sr && sr.cells[c.cellIndex] && sr.cells[c.cellIndex].classList.contains('on')));
  }

  // Formula editor: type LaTeX, see it rendered live, insert it at the cursor (or replace the clicked formula)
  function mathForm(p, existing) {
    const body = $('nb-body'), sel = getSelection();
    const range = !existing && sel.rangeCount && body.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
    $('nb-fc-slot').innerHTML = `<form class="nb-fc nb-math" id="nb-math-form" autocomplete="off">
      <label class="field"><span>${esc(t('nb_math'))}</span><input type="text" name="tex" maxlength="500" spellcheck="false" placeholder="\\frac{a}{b} + x^2 = \\sqrt{y}" value="${esc(existing ? existing.dataset.tex : '')}"></label>
      <div class="nb-math-prev" id="nb-math-prev"></div>
      <small class="hint">${esc(t('nb_math_hint'))}</small>
      <div class="t-edit-btns">${existing ? `<button type="button" class="small ghost danger" id="nb-math-del">${esc(t('delete'))}</button>` : ''}<span class="grow"></span><button type="button" class="small ghost" id="nb-math-x">${esc(t('cancel'))}</button><button type="submit" class="small primary">${esc(existing ? t('save') : t('nb_math_insert'))}</button></div>
    </form>`;
    const f = $('nb-math-form'), prev = () => { const pv = $('nb-math-prev'); pv.innerHTML = ''; if (f.tex.value.trim()) pv.appendChild(ML.texToMath(f.tex.value.trim(), true)); };
    f.tex.oninput = prev; prev(); f.tex.focus();
    const close = () => { $('nb-fc-slot').innerHTML = ''; };
    $('nb-math-x').onclick = close;
    if (existing) $('nb-math-del').onclick = () => { existing.remove(); close(); persist(p); };
    f.onsubmit = e => {
      e.preventDefault();
      const tex = f.tex.value.trim(); if (!tex) return;
      const node = ML.texToMath(tex, false); node.contentEditable = 'false';
      if (existing) existing.replaceWith(node);
      else if (range) { range.deleteContents(); range.insertNode(node); node.after(document.createTextNode(' ')); }
      else { body.appendChild(node); body.appendChild(document.createTextNode(' ')); }
      close(); persist(p);
    };
  }
  function flush() { if (saveT) { clearTimeout(saveT); saveT = null; const p = page(N().current), body = $('nb-body'), ti = $('nb-title'); if (p && body) { p.html = sanitize(body.innerHTML); if (ti) p.title = ti.value.trim(); p.updated = Date.now(); save(); } } }
  // A short recap of the day built from the app's own data
  function summaryHtml() {
    const td = today(), ss = S.sessions.filter(s => dayKey(new Date(s.at)) === td);
    const done = S.tasks.filter(x => x.doneAt && dayKey(new Date(x.doneAt)) === td).map(x => ML.titleOf(x));
    const sport = ((S.sport && S.sport.workouts) || []).filter(w => dayKey(new Date(w.at)) === td).map(w => w.title + ' (' + fmtMins(w.mins) + ')');
    return `<h3>${esc(t('nb_sum_title', { d: parseDay(td).toLocaleDateString(ML.locale(), { day: 'numeric', month: 'long' }) }))}</h3><ul>
      <li>${esc(t('nb_sum_mood', { mood: t('mood_' + S.mood) }))}</li>
      <li>${esc(t('nb_sum_focus', { m: fmtMins(ss.reduce((a, s) => a + s.mins, 0)), n: ss.length }))}</li>
      <li>${esc(t('nb_sum_tasks', { list: done.length ? done.join(', ') : t('nb_sum_none') }))}</li>
      ${sport.length ? `<li>${esc(t('nb_sum_sport', { list: sport.join(', ') }))}</li>` : ''}</ul><p><br></p>`;
  }

  // Remember the last text selected inside the page body (taps on the chip can clear the live selection on phones)
  let lastSel = '', lastRange = null;
  let floatT = 0;
  document.addEventListener('selectionchange', () => { cancelAnimationFrame(floatT); floatT = requestAnimationFrame(syncFloats); });
  on('tab', name => { if (name === 'notes') render(); else flush(); });
  on('render', () => { if (S.tab === 'notes' && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.nb-page'))) ML.keepInputs($('notes'), render); }); // the search box keeps what is typed
  addEventListener('pagehide', flush);
})();
