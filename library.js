// Library (its own tab since 3.55, Premium): PDFs, photos and study sheets kept on this device, sorted with tags, and a reader to work on them without
// leaving the app. The list is one searchable list (PDF text included); a document opens with its notes and its flashcards: tabs on
// a phone, side by side with the timer from 900 px. Files live in IndexedDB (per account, never in S: they are far too large for
// localStorage and for the sync row), so they stay on the device they were added on.
// PDFs: pdf.js 3.11.174 (pdf.min.js and its worker ship with the app; only the artifact, which can't serve them, takes the CDN), else the browser's own viewer.
(() => {
  'use strict';
  const { S, t, esc, save, on, emit, toast, uid, $ } = ML;

  ML.addStrings({
    fr: {
      lb_add: 'Ajouter', lb_photo: 'Photo', lb_sheet: 'Fiche', lb_search: 'Chercher dans les titres, notes et PDF…', lb_all: 'Tout', lb_untagged: 'Sans étiquette', lb_any: 'Tous les types', lb_pdf: 'PDF', lb_images: 'Photos', lb_sheets: 'Fiches',
      lb_s_recent: 'Ajoutés récemment', lb_s_opened: 'Ouverts récemment', lb_s_name: 'Nom', lb_s_size: 'Taille', lb_resume: 'Reprendre', lb_page: 'page {n}', lb_pages: '{n} pages', lb_pages_one: '{n} page', lb_empty_h: 'Ta bibliothèque est vide', lb_empty: 'Ajoute un PDF, une photo de cours ou crée une fiche. Tu peux aussi déposer un fichier ici ou coller une image.',
      lb_none: 'Aucun document ne correspond.', lb_rename: 'Nom', lb_tags: 'Étiquettes', lb_tag_ph: 'Ajouter une étiquette', lb_download: 'Télécharger', lb_delete: 'Supprimer', lb_deleted: 'Document supprimé', lb_edit: 'Modifier', lb_done: 'Terminé',
      lb_added: '{n} document(s) ajouté(s)', lb_bad: 'Ce type de fichier n’est pas pris en charge : {name}', lb_cut: 'Fichier « {name} » trop long : seul le début a été gardé (environ 1000 pages).', lb_full: 'Plus assez de place sur cet appareil.', lb_err: 'La bibliothèque ne peut pas s’ouvrir ici (navigation privée ?).', lb_new_sheet: 'Nouvelle fiche', lb_used: '{used} utilisés sur cet appareil', lb_free: '{free} disponibles', lb_local: 'Les fichiers restent sur cet appareil. Garde une copie de ce qui compte : vider les données du navigateur les efface.',
      lb_hit: 'p. {n}', lb_today: 'aujourd’hui', lb_yest: 'hier', lb_worked: '{t} de travail',
      lb_groups: 'Dossiers', lb_nogroup: 'Sans dossier', lb_gnew: 'Nouveau dossier', lb_gnew_s: '+ Dossier', lb_gname: 'Nom du dossier', lb_gmove: 'Déplacer le dossier', lb_gtop: 'Bibliothèque (premier niveau)', lb_gsub: '{n} dossiers', lb_gsub_one: '1 dossier', lb_gn: '{n} documents', lb_gn_one: '1 document', lb_gn_zero: 'Vide', lb_gopened: 'ouvert {d}',
      lb_move: 'Déplacer vers', lb_moved: 'Déplacé dans « {g} »', lb_moved_none: 'Retiré du dossier', lb_back: 'Bibliothèque', lb_gren: 'Renommer', lb_gdel: 'Supprimer le dossier', lb_gdel_hint: 'Son contenu remonte d’un niveau.', lb_gdeleted: 'Dossier supprimé, son contenu est remonté d’un niveau', lb_ok: 'OK', lb_gdrop: 'Glisse un document sur un dossier pour l’y ranger.',
      rd_close: 'Fermer', rd_doc: 'Document', rd_notes: 'Notes', rd_cards: 'Cartes', rd_sheet: 'Fiche', rd_prev: 'Page précédente', rd_next: 'Page suivante', rd_of: 'sur {n}', rd_zoom_in: 'Agrandir', rd_zoom_out: 'Réduire', rd_fit: 'Ajuster', rd_flash: 'Flashcard', rd_loading: 'Ouverture…', rd_load_err: 'Ce document ne s’ouvre pas ici.', rd_open_out: 'Ouvrir dans un onglet',
      rd_native: 'Lecteur du navigateur : la sélection, le suivi des pages et la recherche dans le PDF ne sont pas disponibles.',
      rd_notes_ph: 'Tes notes sur ce document. Elles s’enregistrent toutes seules.', rd_mark: 'Marquer la page', rd_to_nb: 'Envoyer au Carnet', rd_sent: 'Notes envoyées au Carnet', rd_sheet_ph: 'Écris ta fiche ici. Elle s’enregistre toute seule.',
      rd_card_front: 'Question', rd_card_back: 'Réponse', rd_card_add: 'Ajouter la carte', rd_card_none: 'Pas encore de carte. Sélectionne du texte puis touche Carte, ou écris-en une ici.', rd_review: 'Réviser', rd_due: '{n} à revoir', rd_card_added: 'Carte ajoutée à « {deck} »', rd_lockin: 'Lock in sur ce document', rd_pause: 'Pause', rd_resume: 'Reprendre', rd_resize: 'Largeur des panneaux',
    },
    en: {
      lb_add: 'Add', lb_photo: 'Photo', lb_sheet: 'Sheet', lb_search: 'Search titles, notes and PDFs…', lb_all: 'All', lb_untagged: 'No tag', lb_any: 'All types', lb_pdf: 'PDF', lb_images: 'Photos', lb_sheets: 'Sheets',
      lb_s_recent: 'Recently added', lb_s_opened: 'Recently opened', lb_s_name: 'Name', lb_s_size: 'Size', lb_resume: 'Resume', lb_page: 'page {n}', lb_pages: '{n} pages', lb_pages_one: '{n} page', lb_empty_h: 'Your library is empty', lb_empty: 'Add a PDF or a photo of your notes, or write a sheet. You can also drop a file here or paste an image.',
      lb_none: 'No document matches.', lb_rename: 'Name', lb_tags: 'Tags', lb_tag_ph: 'Add a tag', lb_download: 'Download', lb_delete: 'Delete', lb_deleted: 'Document deleted', lb_edit: 'Edit', lb_done: 'Done',
      lb_added: '{n} document(s) added', lb_bad: "This file type isn't supported: {name}", lb_cut: '"{name}" is too long: only the start was kept (about 1000 pages).', lb_full: 'Not enough space left on this device.', lb_err: "The library can't open here (private browsing?).", lb_new_sheet: 'New sheet', lb_used: '{used} used on this device', lb_free: '{free} available', lb_local: 'Files stay on this device. Keep a copy of what matters: clearing browser data erases them.',
      lb_hit: 'p. {n}', lb_today: 'today', lb_yest: 'yesterday', lb_worked: '{t} of work',
      lb_groups: 'Folders', lb_nogroup: 'No folder', lb_gnew: 'New folder', lb_gnew_s: '+ Folder', lb_gname: 'Folder name', lb_gmove: 'Move folder', lb_gtop: 'Library (top level)', lb_gsub: '{n} folders', lb_gsub_one: '1 folder', lb_gn: '{n} documents', lb_gn_one: '1 document', lb_gn_zero: 'Empty', lb_gopened: 'opened {d}',
      lb_move: 'Move to', lb_moved: 'Moved to "{g}"', lb_moved_none: 'Taken out of the folder', lb_back: 'Library', lb_gren: 'Rename', lb_gdel: 'Delete folder', lb_gdel_hint: 'What it holds moves up one level.', lb_gdeleted: 'Folder deleted, what it held moved up one level', lb_ok: 'OK', lb_gdrop: 'Drag a document onto a folder to put it there.',
      rd_close: 'Close', rd_doc: 'Document', rd_notes: 'Notes', rd_cards: 'Cards', rd_sheet: 'Sheet', rd_prev: 'Previous page', rd_next: 'Next page', rd_of: 'of {n}', rd_zoom_in: 'Zoom in', rd_zoom_out: 'Zoom out', rd_fit: 'Fit', rd_flash: 'Flashcard', rd_loading: 'Opening…', rd_load_err: "This document can't open here.", rd_open_out: 'Open in a tab',
      rd_native: "Browser viewer: text selection, page tracking and PDF search aren't available.",
      rd_notes_ph: 'Your notes on this document. They save by themselves.', rd_mark: 'Mark the page', rd_to_nb: 'Send to Notebook', rd_sent: 'Notes sent to the Notebook', rd_sheet_ph: 'Write your sheet here. It saves by itself.',
      rd_card_front: 'Question', rd_card_back: 'Answer', rd_card_add: 'Add card', rd_card_none: 'No cards yet. Select text then tap Card, or write one here.', rd_review: 'Review', rd_due: '{n} due', rd_card_added: 'Card added to "{deck}"', rd_lockin: 'Lock in on this document', rd_pause: 'Pause', rd_resume: 'Resume', rd_resize: 'Panel width',
    },
  });
  ML.defaults(() => ({ lib: { sort: 'recent', kind: '', tag: '', split: .62, groups: [] } }));
  const L = () => S.lib;

  /* ---------- Groups (3.71, B1): one group per document, tags on top. The list of groups lives in S (it syncs), a document
     keeps its group's id (d.group, on this device). A group named like a Plan project is linked to it by the name (B2). ---------- */
  const groups = () => (Array.isArray(L().groups) ? L().groups : (L().groups = []));
  const gkey = s => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const groupById = id => groups().find(g => g.id === id);
  /* Folders in folders (3.85, L1): a group may have a parent (g.parent, another group's id). Old groups have none, so they
     are the first level and nothing is migrated. A parent that is gone, or a loop made by two devices, reads as the first level. */
  const parentId = g => {
    if (!g.parent || !groupById(g.parent)) return '';
    const seen = new Set([g.id]);
    for (let x = groupById(g.parent); x; x = x.parent && groupById(x.parent)) { if (seen.has(x.id)) return ''; seen.add(x.id); }
    return g.parent;
  };
  const kidsOf = pid => groups().filter(g => parentId(g) === (pid || '')).sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || a.name.localeCompare(b.name, ML.locale(), { numeric: true }));
  const treeOf = (pid = '', depth = 0) => (depth > 20 ? [] : kidsOf(pid).flatMap(g => [{ g, depth }, ...treeOf(g.id, depth + 1)]));
  const underOf = id => new Set([id, ...treeOf(id).map(x => x.g.id)]); // the folder and everything below it
  const pathOf = g => { const out = []; for (let x = g; x; x = groupById(parentId(x))) out.unshift(x); return out; };
  const pathName = g => pathOf(g).map(x => x.name).join(' › ');
  const docsUnder = id => { const u = underOf(id); return (docs || []).filter(d => u.has(d.group)); };
  const optName = x => '   '.repeat(x.depth) + x.g.name;
  // A project's folder is looked for on the first level first
  const groupByName = name => { const all = groups().filter(g => gkey(g.name) === gkey(name)); return all.find(g => !parentId(g)) || all[0]; };
  const groupOf = d => (d.group && groupById(d.group)) || null;
  const projOf = g => (ML.planProjects ? ML.planProjects().find(p => gkey(p) === gkey(g.name)) : null) || null;
  const gColor = g => { if (g.color) return ML.colorVar(g.color); const p = projOf(g); return p && ML.projColor ? ML.projColor(p) : ''; };
  let openG = ''; // the group shown in the list ('' = the top of the Library)
  function addGroup(name, parent) {
    name = String(name || '').trim().slice(0, 40); if (!name) return null;
    const pid = parent && groupById(parent) ? parent : '';
    let g = kidsOf(pid).find(x => gkey(x.name) === gkey(name));
    if (!g) { g = { id: uid(), name }; if (pid) g.parent = pid; groups().push(g); save(); }
    return g;
  }
  function moveDoc(d, gid) {
    d.group = gid || null; putDoc(d).catch(() => {});
    const g = gid && groupById(gid);
    toast(g ? t('lb_moved', { g: g.name }) : t('lb_moved_none'), { key: 'lbmove' });
  }
  function groupsChanged() { save(); refresh(); renderSide(); emit('lib:groups'); }

  /* ---------- Storage: IndexedDB, one database per account ---------- */
  let dbP = null, dbKey = '', docs = null, texts = null, loadErr = false;
  function db() {
    const k = 'mli-library:' + ML.storageKey();
    if (dbP && dbKey === k) return dbP;
    dbKey = k; docs = null; texts = null;
    dbP = new Promise((res, rej) => {
      const r = indexedDB.open(k, 1);
      r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('docs', { keyPath: 'id' }); d.createObjectStore('blobs'); d.createObjectStore('text'); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked'));
    });
    dbP.catch(() => { dbP = null; });
    return dbP;
  }
  const idb = async (store, mode, fn) => {
    const d = await db();
    return new Promise((res, rej) => {
      const tx = d.transaction(store, mode), r = fn(tx.objectStore(store));
      tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error);
    });
  };
  const putDoc = d => idb('docs', 'readwrite', s => s.put(d));
  const getBlob = id => idb('blobs', 'readonly', s => s.get(id));
  async function load() {
    if (docs) return docs;
    try { docs = (await idb('docs', 'readonly', s => s.getAll())) || []; docs.forEach(d => { if (!Array.isArray(d.tags)) d.tags = []; }); loadErr = false; }
    catch (e) { docs = null; loadErr = true; }
    return docs;
  }
  let savers = {};
  const saveDocSoon = d => { clearTimeout(savers[d.id]); savers[d.id] = setTimeout(() => { delete savers[d.id]; putDoc(d).catch(() => {}); }, 400); };
  const flushDocs = () => { if (!docs) return; Object.keys(savers).forEach(id => { clearTimeout(savers[id]); delete savers[id]; const d = docs.find(x => x.id === id); if (d) putDoc(d).catch(() => {}); }); };
  addEventListener('pagehide', flushDocs);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushDocs(); });

  /* ---------- pdf.js, loaded the first time it's needed ---------- */
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  let pdfP = null;
  const addScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  function pdfLib() {
    if (pdfP) return pdfP;
    pdfP = (async () => {
      let base = '';
      try { await addScript('pdf.min.js'); } catch (e) { base = CDN; await addScript(CDN + 'pdf.min.js'); }
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js';
      // Asian scripts and fonts not embedded in the file come from the CDN when online; a PDF still opens without them
      return { lib: window.pdfjsLib, opts: { cMapUrl: CDN + 'cmaps/', cMapPacked: true, standardFontDataUrl: CDN + 'standard_fonts/' } };
    })();
    pdfP.catch(() => { pdfP = null; });
    return pdfP;
  }
  // isEvalSupported off: a crafted PDF must never run code through a font program
  const openPdf = async blob => { const { lib, opts } = await pdfLib(); return lib.getDocument(Object.assign({ data: await blob.arrayBuffer(), isEvalSupported: false }, opts)).promise; };

  /* ---------- Adding documents ---------- */
  const kindOf = f => {
    const n = (f.name || '').toLowerCase(), m = f.type || '';
    if (m === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
    if (m.startsWith('image/') || /\.(jpe?g|png|webp|gif|heic|bmp|avif)$/.test(n)) return 'image';
    if (m === 'text/plain' || m === 'text/markdown' || /\.(txt|md)$/.test(n)) return 'sheet';
    return null;
  };
  const thumbFrom = (src, w, h) => { const k = 112 / Math.max(w, h), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .72); };
  const imageThumb = blob => new Promise(res => { const u = URL.createObjectURL(blob), i = new Image(); i.onload = () => { let r = ''; try { r = thumbFrom(i, i.naturalWidth, i.naturalHeight); } catch (e) {} URL.revokeObjectURL(u); res(r); }; i.onerror = () => { URL.revokeObjectURL(u); res(''); }; i.src = u; });
  // In the background: page count, thumbnail and searchable text of a PDF, one at a time
  let enrichQ = [], enriching = false;
  function enrich(d) { enrichQ.push(d); if (!enriching) enrichNext(); }
  async function enrichNext() {
    const d = enrichQ.shift(); if (!d) { enriching = false; return; }
    enriching = true;
    try {
      const blob = await getBlob(d.id), pdf = await openPdf(blob);
      d.pages = pdf.numPages;
      const p1 = await pdf.getPage(1), vp0 = p1.getViewport({ scale: 1 }), sc = 224 / Math.max(vp0.width, vp0.height), vp = p1.getViewport({ scale: sc });
      const c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
      await p1.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      d.thumb = thumbFrom(c, c.width, c.height);
      const pagesText = []; let total = 0;
      for (let i = 1; i <= pdf.numPages && total < 1500000; i++) {
        const pg = await pdf.getPage(i), tc = await pg.getTextContent(), s = tc.items.map(x => x.str).join(' ').replace(/\s+/g, ' ');
        pagesText.push(s); total += s.length; pg.cleanup();
      }
      await idb('text', 'readwrite', st => st.put(pagesText, d.id));
      if (texts) texts[d.id] = pagesText;
      pdf.destroy();
    } catch (e) { d.noPdfjs = true; }
    d.enriched = true;
    await putDoc(d).catch(() => {});
    refresh();
    enrichNext();
  }
  const SHEET_MAX = 2e6; // about 1000 pages: a sheet opens in a text box, PDFs and photos have no limit but the device's space
  async function addFiles(files) {
    files = [...files]; if (!files.length) return;
    if (!(await load())) { toast(t('lb_err')); return; }
    let n = 0;
    for (const f of files) {
      const kind = kindOf(f);
      if (!kind) { toast(t('lb_bad', { name: f.name || '?' }), { ms: 5000 }); continue; }
      const d = { id: uid(), name: (f.name || t('lb_photo')).replace(/\.\w{1,5}$/, '').slice(0, 120) || t('lb_photo'), kind, mime: f.type || (kind === 'pdf' ? 'application/pdf' : ''), size: f.size, tags: L().tag && L().tag !== '-' ? [L().tag] : [], group: openG && groupById(openG) ? openG : null, created: Date.now(), opened: 0, page: 1, zoom: 1, notes: '', deck: null, mins: 0, thumb: '', text: '' };
      try {
        if (kind === 'sheet') {
          const txt = await ML.readText(f);
          d.text = txt.slice(0, SHEET_MAX);
          if (txt.length > SHEET_MAX) toast(t('lb_cut', { name: d.name }), { ms: 6000 });
        } else { await idb('blobs', 'readwrite', s => s.put(f, d.id)); if (kind === 'image') d.thumb = await imageThumb(f); }
        await putDoc(d); docs.push(d); n++;
        if (kind === 'pdf') enrich(d);
      } catch (e) {
        if (e && e.name === 'NotText') { toast(t('lb_bad', { name: f.name || '?' }), { ms: 5000 }); continue; }
        toast(t(e && e.name === 'QuotaExceededError' ? 'lb_full' : 'lb_err'), { ms: 5000 }); break;
      }
    }
    if (n) { toast(t('lb_added', { n })); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }
    refresh();
  }
  async function newSheet() {
    if (!(await load())) { toast(t('lb_err')); return; }
    const d = { id: uid(), name: t('lb_new_sheet'), kind: 'sheet', mime: 'text/plain', size: 0, tags: L().tag && L().tag !== '-' ? [L().tag] : [], group: openG && groupById(openG) ? openG : null, created: Date.now(), opened: 0, page: 1, zoom: 1, notes: '', deck: null, mins: 0, thumb: '', text: '' };
    try { await putDoc(d); docs.push(d); openReader(d.id); } catch (e) { toast(t('lb_err')); }
  }
  async function removeDoc(id) {
    clearTimeout(savers[id]); delete savers[id];
    enrichQ = enrichQ.filter(x => x.id !== id);
    try { await Promise.all([idb('docs', 'readwrite', s => s.delete(id)), idb('blobs', 'readwrite', s => s.delete(id)), idb('text', 'readwrite', s => s.delete(id))]); } catch (e) {}
    docs = docs.filter(x => x.id !== id); if (texts) delete texts[id];
    if (editing === id) editing = null;
    refresh(); toast(t('lb_deleted'));
  }
  async function downloadDoc(d) {
    let blob;
    if (d.kind === 'sheet') blob = new Blob([d.text || ''], { type: 'text/plain' }); else blob = await getBlob(d.id);
    if (!blob) return;
    const u = URL.createObjectURL(blob), a = document.createElement('a'), ext = d.kind === 'sheet' ? '.txt' : d.kind === 'pdf' ? '.pdf' : '';
    a.href = u; a.download = d.name + ext; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
  }

  /* ---------- The list ---------- */
  let host = null, query = '', editing = null, armed = null, moveFor = null, gNew = false, gRen = false, gMove = false, gDelArmed = 0, arranging = false;
  const canDrag = () => matchMedia('(pointer: fine)').matches;
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const fmtSize = b => { const u = S.lang === 'en' ? ['B', 'KB', 'MB', 'GB'] : ['o', 'Ko', 'Mo', 'Go']; let i = 0; while (b >= 1024 && i < 3) { b /= 1024; i++; } return (i > 1 ? (+b.toFixed(1)).toLocaleString(ML.locale()) : Math.round(b)) + ' ' + u[i]; };
  const fmtDay = ms => { const d = new Date(ms), td = ML.today(), k = ML.dayKey(d); if (k === td) return t('lb_today'); if (k === ML.addDays(td, -1)) return t('lb_yest'); return d.toLocaleDateString(ML.locale(), { day: 'numeric', month: 'short' }); };
  const metaOf = d => [d.kind === 'pdf' ? (d.pages ? ML.tn('lb_pages', d.pages) : t('lb_pdf')) : d.kind === 'image' ? t('lb_photo') : t('lb_sheet'), fmtDay(d.opened || d.created), d.mins ? t('lb_worked', { t: ML.fmtMins(d.mins) }) : ''].filter(Boolean).join(' · ');
  const allTags = () => { const m = new Map(); (docs || []).forEach(d => d.tags.forEach(x => m.set(x, (m.get(x) || 0) + 1))); return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
  async function loadTexts() {
    if (texts) return texts;
    const out = {}, keys = docs.filter(d => d.kind === 'pdf').map(d => d.id);
    for (const k of keys) { try { const v = await idb('text', 'readonly', s => s.get(k)); if (v) out[k] = v; } catch (e) {} }
    return (texts = out);
  }
  const snippet = (txt, i, len) => (i > 30 ? '…' : '') + txt.slice(Math.max(0, i - 30), i + len + 50).trim() + '…';
  // Results: the name and tags first, then what's inside (notes, sheet, PDF pages)
  // inGroup: a group's id, '-' for the documents without a group, '' for every document
  function matches(inGroup = '') {
    const q = norm(query.trim()), f = L();
    const out = [];
    (docs || []).forEach(d => {
      if (inGroup === '-' ? groupOf(d) : inGroup && d.group !== inGroup) return;
      if (f.kind && d.kind !== f.kind) return;
      if (f.tag === '-' ? d.tags.length : f.tag && !d.tags.includes(f.tag)) return;
      if (!q) { out.push({ d }); return; }
      if (norm(d.name).includes(q) || d.tags.some(x => norm(x).includes(q))) { out.push({ d, rank: 0 }); return; }
      for (const src of [d.notes, d.text]) { const i = norm(src).indexOf(q); if (src && i >= 0) { out.push({ d, rank: 1, hit: snippet(src, i, q.length) }); return; } }
      const pages = texts && texts[d.id];
      if (pages) for (let p = 0; p < pages.length; p++) { const i = norm(pages[p]).indexOf(q); if (i >= 0) { out.push({ d, rank: 2, hit: snippet(pages[p], i, q.length), page: p + 1 }); return; } }
    });
    if (q) return out.sort((a, b) => a.rank - b.rank);
    // B1 (3.115): « My order » — a document dragged into place keeps d.order (per folder); new ones, without one, come first
    const by = { mine: (a, b) => ((a.d.order ?? -Infinity) - (b.d.order ?? -Infinity)) || b.d.created - a.d.created, recent: (a, b) => b.d.created - a.d.created, opened: (a, b) => (b.d.opened || 0) - (a.d.opened || 0) || b.d.created - a.d.created, name: (a, b) => a.d.name.localeCompare(b.d.name, ML.locale(), { numeric: true }), size: (a, b) => b.d.size - a.d.size };
    return out.sort(by[f.sort] || by.recent);
  }
  const tileHtml = d => (d.thumb ? `<img class="lb-thumb" src="${esc(d.thumb)}" alt="">` : `<span class="lb-thumb lb-${d.kind}" aria-hidden="true">${d.kind === 'pdf' ? 'PDF' : d.kind === 'sheet' ? 'Aa' : ''}</span>`);
  function rowHtml(m, i, a) {
    const d = m.d;
    if (editing === d.id) return `<li class="lb-row editing">${tileHtml(d)}<div class="lb-edit">
        <label><span>${esc(t('lb_rename'))}</span><input type="text" data-lb-name="${d.id}" maxlength="120" value="${esc(d.name)}"></label>
        <div class="lb-tagedit"><span class="lb-lbl">${esc(t('lb_tags'))}</span>${d.tags.map(x => `<button type="button" class="lb-tag on" data-lb-untag="${esc(x)}">${esc(x)} ×</button>`).join('')}
          ${allTags().filter(([x]) => !d.tags.includes(x)).slice(0, 8).map(([x]) => `<button type="button" class="lb-tag" data-lb-addtag="${esc(x)}">+ ${esc(x)}</button>`).join('')}
          <form class="lb-tagform" data-lb-tagform="${d.id}" autocomplete="off"><input type="text" maxlength="30" placeholder="${esc(t('lb_tag_ph'))}" aria-label="${esc(t('lb_tag_ph'))}"></form></div>
        ${moveFor === d.id ? `<form class="lb-gform" data-lb-gform="${d.id}" autocomplete="off"><label><span>${esc(t('lb_gnew'))}</span><input type="text" maxlength="40" placeholder="${esc(t('lb_gname'))}"></label><button type="submit" class="small">${esc(t('lb_ok'))}</button></form>`
          : `<label><span>${esc(t('lb_move'))}</span><select data-lb-move="${d.id}"><option value="">${esc(t('lb_nogroup'))}</option>${treeOf().map(x => `<option value="${esc(x.g.id)}" ${groupOf(d) === x.g ? 'selected' : ''}>${esc(optName(x))}</option>`).join('')}<option value="+">${esc(t('lb_gnew'))}…</option></select></label>`}
        <div class="lb-editacts"><button type="button" class="small ghost danger" data-lb-del="${d.id}">${esc(t(armed === d.id ? 'tap_again' : 'lb_delete'))}</button>
          ${ML.CAN_DOWNLOAD ? `<button type="button" class="small ghost" data-lb-dl="${d.id}">${esc(t('lb_download'))}</button>` : ''}
          <button type="button" class="small primary" data-lb-editdone>${esc(t('lb_done'))}</button></div></div></li>`;
    const g = m.showGroup && groupOf(d);
    if (arranging && !m.showGroup) return `<li class="lb-row og-arr" data-og-row data-og-id="d:${d.id}">${GRIP}<button type="button" class="lb-open" data-lb-open="${d.id}">${tileHtml(d)}<span class="lb-tx"><b>${esc(d.name)}</b><small>${esc(metaOf(d))}</small></span></button>${arrBtns('d:' + d.id, i, a ? a.length : 0)}</li>`;
    return `<li class="lb-row" data-og-row data-og-id="d:${d.id}"><button type="button" class="lb-open" data-lb-open="${d.id}"${m.page ? ` data-lb-page="${m.page}"` : ''}>${tileHtml(d)}
        <span class="lb-tx"><b>${esc(d.name)}</b><small>${g ? esc(pathName(g)) + ' · ' : ''}${esc(metaOf(d))}</small>${m.hit ? `<em>${m.page ? esc(t('lb_hit', { n: m.page })) + ' · ' : ''}${esc(m.hit)}</em>` : ''}</span></button>
      ${d.tags.length ? `<span class="lb-rowtags">${d.tags.slice(0, 2).map(x => `<i class="lb-tag">${esc(x)}</i>`).join('')}${d.tags.length > 2 ? `<i class="lb-tag">+${d.tags.length - 2}</i>` : ''}</span>` : ''}
      <button type="button" class="icon-btn lb-more" data-lb-edit="${d.id}" aria-label="${esc(t('lb_edit'))} : ${esc(d.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button></li>`;
  }
  /* B3 (3.115): the Arrange mode, a grip and up / down arrows on each folder and document row */
  const GRIP = '<span class="og-grip" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg></span>';
  const arrBtns = (key, i, n) => `<span class="og-ud"><button type="button" class="icon-btn" data-lb-mv="${esc(key)}" data-dir="-1" aria-label="${esc(t('lb_up'))}"${i ? '' : ' disabled'}>${ICO('M6 15l6-6 6 6')}</button><button type="button" class="icon-btn" data-lb-mv="${esc(key)}" data-dir="1" aria-label="${esc(t('lb_down'))}"${i < n - 1 ? '' : ' disabled'}>${ICO('M6 9l6 6 6-6')}</button></span>`;
  const arrBar = () => (arranging ? `<div class="og-arrbar"><span>${esc(t('lb_arr_hint'))}</span><button type="button" class="small primary" data-lb-arrange>${esc(t('lb_arr_done'))}</button></div>` : '');
  const arrBtn = n => (n > 1 && !arranging ? `<button type="button" class="ghost small lb-arrbtn" data-lb-arrange>${esc(t('lb_arrange'))}</button>` : '');
  const lastOpened = list => list.filter(d => d.opened).sort((a, b) => b.opened - a.opened)[0];
  const gDot = g => { const c = gColor(g); return c ? `<i class="pl-dot" style="--pc:${c}"></i>` : '<i class="pl-dot lb-nodot"></i>'; };
  const gMeta = g => { const ds = docsUnder(g.id), lo = lastOpened(ds), k = kidsOf(g.id).length; return [k ? ML.tn('lb_gsub', k) : '', ds.length ? ML.tn('lb_gn', ds.length) : k ? '' : t('lb_gn_zero'), lo ? t('lb_gopened', { d: fmtDay(lo.opened) }) : ''].filter(Boolean).join(' · '); };
  const grpRow = (g, i, a) => (arranging ? `<li class="og-arr lb-garr" data-og-row data-og-id="g:${g.id}">${GRIP}<button type="button" class="lb-grp" data-lb-gopen="${g.id}">${gDot(g)}<b>${esc(g.name)}</b><small>${esc(gMeta(g))}</small></button>${arrBtns('g:' + g.id, i, a ? a.length : 0)}</li>`
    : `<li data-og-row data-og-id="g:${g.id}"><button type="button" class="lb-grp" data-lb-gopen="${g.id}">${gDot(g)}<b>${esc(g.name)}</b><small>${esc(gMeta(g))}</small>${CHEV}</button></li>`);
  const CHEV = '<svg class="lb-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const newGroupHtml = cls => (gNew ? `<form class="lb-gform ${cls}" data-lb-gform="new" autocomplete="off"><input type="text" maxlength="40" placeholder="${esc(t('lb_gname'))}" aria-label="${esc(t('lb_gname'))}"><button type="submit" class="small">${esc(t('lb_ok'))}</button></form>`
    : `<button type="button" class="ghost small lb-gnew ${cls}" data-lb-gnew>+ ${esc(t('lb_gnew'))}</button>`);
  // One group opened: its name, rename, delete (the documents stay), then its documents
  function groupViewHtml(g) {
    const ms = matches(g.id), up = groupById(parentId(g)), kids = kidsOf(g.id), path = pathOf(g).slice(0, -1), mine = underOf(g.id);
    // Where this folder may go: anywhere but inside itself
    const dest = treeOf().filter(x => !mine.has(x.g.id));
    return `<div class="lb-ghead" data-drop-into="${g.id}">
        <button type="button" class="ghost small lb-gback" data-lb-gopen="${up ? up.id : ''}" data-drop-into="${up ? up.id : ''}">‹ ${esc(up ? up.name : t('lb_back'))}</button>
        ${path.length > 1 ? `<small class="lb-gpath">${esc(path.map(x => x.name).join(' › '))}</small>` : ''}
        ${gMove ? `<label class="lb-gform lb-gren"><span>${esc(t('lb_gmove'))}</span><select data-lb-gmove><option value="">${esc(t('lb_gtop'))}</option>${dest.map(x => `<option value="${esc(x.g.id)}" ${up === x.g ? 'selected' : ''}>${esc(optName(x))}</option>`).join('')}</select></label>` : ''}
        ${gRen ?`<form class="lb-gform lb-gren" data-lb-gform="ren" autocomplete="off"><input type="text" maxlength="40" value="${esc(g.name)}" aria-label="${esc(t('lb_gren'))}"><button type="submit" class="small">${esc(t('lb_ok'))}</button></form>`
          : `<h3 class="lb-gtitle">${gDot(g)}<span>${esc(g.name)}</span></h3><small class="lb-gsub">${esc(gMeta(g))}</small>
          <span class="lb-gacts">${arrBtn(kids.length + ms.length)}<button type="button" class="ghost small" data-lb-gren>${esc(t('lb_gren'))}</button>${gMove || !(groups().length > 1) ? '' : `<button type="button" class="ghost small" data-lb-gmv>${esc(t('lb_move'))}</button>`}<button type="button" class="ghost small" data-lb-gdel title="${esc(t('lb_gdel_hint'))}">${esc(t(gDelArmed ? 'tap_again' : 'lb_gdel'))}</button></span>`}
      </div>
      ${arrBar()}
      ${kids.length ? `<ul class="lb-groups">${kids.map(grpRow).join('')}</ul>` : ''}
      ${arranging ? '' : newGroupHtml('')}
      ${ms.length ? `<ul class="lb-list">${ms.map(rowHtml).join('')}</ul>` : kids.length ? '' : `<p class="hint">${esc(query || L().tag || L().kind ? t('lb_none') : t('lb_gn_zero'))}</p>`}`;
  }
  function listHtml() {
    const f = L(), flat = !!(query || f.tag || f.kind), og = openG && groupById(openG);
    if (!og) openG = '';
    const tags = allTags();
    const chips = tags.length ? `<div class="lb-chips" role="group" aria-label="${esc(t('lb_tags'))}"><button type="button" class="lb-chip" data-lb-tag="" aria-pressed="${!f.tag}">${esc(t('lb_all'))} <i>${(docs || []).length}</i></button>${tags.map(([x, n]) => `<button type="button" class="lb-chip" data-lb-tag="${esc(x)}" aria-pressed="${f.tag === x}">${esc(x)} <i>${n}</i></button>`).join('')}${(docs || []).some(d => !d.tags.length) ? `<button type="button" class="lb-chip" data-lb-tag="-" aria-pressed="${f.tag === '-'}">${esc(t('lb_untagged'))}</button>` : ''}</div>` : '';
    if (og) return groupViewHtml(og); // no tag chips here: their counts are for the whole Library
    // A search or a filter: one list across the groups, each row says its group
    if (flat) { const ms = matches().map(m => Object.assign(m, { showGroup: true })); return chips + (ms.length ? `<ul class="lb-list">${ms.map(rowHtml).join('')}</ul>` : `<p class="hint">${esc(t('lb_none'))}</p>`); }
    // The top: groups as compact rows first, then the documents without a group (B1)
    const last = lastOpened(docs || []), gs = kidsOf(''), loose = matches('-');
    return `${last ? `<button type="button" class="lb-resume" data-lb-open="${last.id}">${tileHtml(last)}<span><small>${esc(t('lb_resume'))}</small><b>${esc(last.name)}</b>${last.kind === 'pdf' && last.page > 1 ? `<small>${esc(t('lb_page', { n: last.page }))}</small>` : ''}</span></button>` : ''}
      ${chips}
      ${gs.length || loose.length > 1 ? `<div class="lb-lh"><h3 class="lb-h">${esc(t(gs.length ? 'lb_groups' : 'lb_docs'))}</h3>${arrBtn(gs.length + loose.length)}</div>${arrBar()}${L().arranged || arranging ? '' : `<p class="og-hint">${esc(t('og_drag_hint'))}</p>`}` : ''}
      ${gs.length ? `<section class="lb-gsec"><ul class="lb-groups">${gs.map(grpRow).join('')}</ul>${arranging ? '' : newGroupHtml('')}</section>` : ''}
      <section class="lb-gsec">${gs.length && (loose.length || canDrag()) ? `<h3 class="lb-h" data-drop-into="">${esc(t('lb_nogroup'))}</h3>` : ''}
      ${gs.length && !loose.length && canDrag() ? `<p class="hint lb-dropnote" data-drop-into="">${esc(t('lb_gdrop'))}</p>` : ''}
      ${loose.length ? `<ul class="lb-list">${loose.map(rowHtml).join('')}</ul>` : gs.length ? '' : `<p class="hint">${esc(t('lb_none'))}</p>`}
      ${gs.length ? '' : newGroupHtml('lb-gnew-solo')}</section>`;
  }
  function mainHtml() {
    if (loadErr) return `<p class="hint fi-err">${esc(t('lb_err'))}</p>`;
    if (!docs) return '<div class="sr-loading"><i></i><i></i><i></i></div>';
    const f = L();
    return `<div class="lb-bar">
        <label class="primary lb-addbtn"><input type="file" id="lb-file" multiple accept="application/pdf,.pdf,image/*,.txt,.md,text/plain,text/markdown"><span>+ ${esc(t('lb_add'))}</span></label>
        <label class="lb-addbtn lb-camera"><input type="file" id="lb-cam" accept="image/*" capture="environment"><span>${esc(t('lb_photo'))}</span></label>
        <button type="button" class="small" data-lb-sheet>${esc(t('lb_sheet'))}</button>
      </div>
      ${docs.length ? `<input type="search" id="lb-q" maxlength="80" placeholder="${esc(t('lb_search'))}" value="${esc(query)}" autocomplete="off" aria-label="${esc(t('lb_search'))}">
      <div class="lb-filters">
        <select id="lb-kind" aria-label="${esc(t('lb_any'))}">${[['', 'lb_any'], ['pdf', 'lb_pdf'], ['image', 'lb_images'], ['sheet', 'lb_sheets']].map(([v, k]) => `<option value="${v}" ${f.kind === v ? 'selected' : ''}>${esc(t(k))}</option>`).join('')}</select>
        <select id="lb-sort" aria-label="${esc(t('lb_s_recent'))}">${['mine', 'recent', 'opened', 'name', 'size'].map(v => `<option value="${v}" ${f.sort === v ? 'selected' : ''}>${esc(t('lb_s_' + v))}</option>`).join('')}</select>
      </div>` : ''}
      ${docs.length || groups().length ? `
      <div id="lb-results">${listHtml()}</div>
      <p class="hint lb-foot" id="lb-usage">${esc(t('lb_local'))}</p>` : `<div class="lb-empty"><h3>${esc(t('lb_empty_h'))}</h3><p class="hint">${esc(t('lb_empty'))}</p></div>`}`;
  }
  async function usage() {
    const el = $('lb-usage'); if (!el || !navigator.storage || !navigator.storage.estimate) return;
    try { const u = await navigator.storage.estimate(); if ($('lb-usage') === el) el.textContent = `${t('lb_used', { used: fmtSize(u.usage || 0) })} · ${t('lb_free', { free: fmtSize(Math.max(0, (u.quota || 0) - (u.usage || 0))) })}. ${t('lb_local')}`; } catch (e) {}
  }
  function refresh() {
    if (!host || !host.isConnected) return;
    const box = $('lb-results');
    if (box && docs && docs.length) box.innerHTML = listHtml(); else { host.innerHTML = mainHtml(); usage(); }
    renderSide();
  }
  function bind(el) {
    host = el; el.innerHTML = mainHtml();
    load().then(() => { if (host === el && el.isConnected) { el.innerHTML = mainHtml(); usage(); } });
  }
  ML.addStrings({ fr: { tab_lib: 'Bibliothèque', nav_lib: 'Biblio' }, en: { tab_lib: 'Library', nav_lib: 'Library' } });
  const tab = $('library');
  function renderTab() {
    const lock = $('lib-lock'), ok = ML.isPremium();
    if (lock) lock.style.display = ok ? 'none' : '';
    if (ok) bind(tab); else { host = null; tab.innerHTML = ML.studyLockedHtml(); }
  }
  on('tab', name => { if (name === 'lib') renderTab(); });
  on('premium', () => { if (S.tab === 'lib') renderTab(); else { const l = $('lib-lock'); if (l) l.style.display = ML.isPremium() ? 'none' : ''; } });
  on('started', () => { const l = $('lib-lock'); if (l) l.style.display = ML.isPremium() ? 'none' : ''; if (S.tab === 'lib') renderTab(); });
  // Text of every document that has some, for the Mock exam (mock.js)
  async function sources() {
    await load(); if (!docs) return [];
    const tx = await loadTexts();
    return docs.map(d => ({ id: d.id, name: d.name, pages: d.kind === 'sheet' ? (d.text ? [d.text] : null) : tx[d.id] })).filter(x => x.pages && x.pages.some(p => p && p.length > 80));
  }
  ML.Library = { bind, sources };

  /* ---------- Groups in the computer's section column, under Library (PC-5), like the projects under the Plan's views ---------- */
  const sideEl = $('sub-lib');
  let sideNew = false;
  function renderSide() {
    if (!sideEl) return;
    const ok = ML.isPremium && ML.isPremium() && docs;
    const gs = ok ? treeOf() : [];
    const n = id => docs.filter(d => d.group === id).length;
    const html = !ok ? '' : `${gs.map(({ g, depth }) => `<button type="button" class="pl-sit ${S.tab === 'lib' && openG === g.id ? 'on' : ''}" data-lb-sgo="${g.id}" data-drop-into="${g.id}" title="${esc(pathName(g))}">${depth ? `<i class="lb-ind" style="width:${Math.min(depth, 4) * 12 - 7}px"></i>` : gDot(g)}<span>${esc(g.name)}</span><small>${n(g.id) || ''}</small></button>`).join('')}
      ${sideNew ? `<form class="pl-snew" data-lb-snew><input type="text" maxlength="40" placeholder="${esc(t('lb_gname'))}" aria-label="${esc(t('lb_gnew'))}"><button type="submit" class="small">${esc(t('lb_ok'))}</button></form>` : `<button type="button" class="pl-sit pl-sadd" data-lb-sadd>${esc(t('lb_gnew_s'))}</button>`}`;
    if (sideEl.dataset.h !== html) { sideEl.innerHTML = html; sideEl.dataset.h = html; if (sideNew) sideEl.querySelector('input').focus(); }
    sideEl.hidden = !ok;
  }
  if (sideEl) {
    sideEl.addEventListener('click', e => {
      const g = e.target.closest('[data-lb-sgo]'), a = e.target.closest('[data-lb-sadd]');
      if (g) libOpenGroup(g.dataset.lbSgo);
      if (a) { sideNew = true; renderSide(); }
    });
    sideEl.addEventListener('submit', e => { e.preventDefault(); const g = addGroup(e.target.querySelector('input').value); sideNew = false; if (g) libOpenGroup(g.id); else renderSide(); });
    sideEl.addEventListener('focusout', () => setTimeout(() => { if (sideNew && !sideEl.contains(document.activeElement)) { sideNew = false; renderSide(); } }, 150));
  }
  on('tab', renderSide); on('lang', renderSide); on('render', renderSide);
  on('started', () => { if (ML.isPremium()) load().then(() => { renderSide(); emit('lib:groups'); }); });
  on('premium', () => { if (ML.isPremium()) load().then(() => { renderSide(); emit('lib:groups'); }); else renderSide(); });

  /* ---------- The link with Plan projects, by the name (B2) ---------- */
  // { id, name, n } for the group named like this project (n: its documents, null until the list has loaded)
  ML.libGroupInfo = name => {
    if (!name || !(ML.isPremium && ML.isPremium())) return null;
    const g = groupByName(name); if (!g) return null;
    return { id: g.id, name: g.name, n: docs ? docsUnder(g.id).length : null };
  };
  function libOpenGroup(id) {
    openG = groupById(id) ? id : ''; gRen = false; gNew = false; gMove = false; editing = null;
    if (S.tab === 'lib') refresh(); else if (ML.setMobileView && document.documentElement.classList.contains('mnav-on')) ML.setMobileView('lib'); else ML.setTab('lib');
    renderSide();
  }
  ML.libOpenGroup = libOpenGroup;
  // Library itself, in the section column, opens on the top of the list
  { const b = $('t-lib'); if (b) b.addEventListener('click', () => { if (!openG) return; openG = ''; gRen = false; if (S.tab === 'lib') refresh(); renderSide(); }); }
  // Renaming a project in the Plan renames its group (plan.js), unless another group already has the new name
  ML.libRenameGroup = (from, to) => { const g = groupByName(from); if (g && to && !groupByName(to)) { g.name = String(to).slice(0, 40); renderSide(); emit('lib:groups'); } };

  /* ---------- List events (delegated on the Library tab, which keeps its node across renders) ---------- */
  const inLib = () => host && host.isConnected;
  tab.addEventListener('click', e => {
    if (!inLib()) return;
    const b = e.target.closest('button'); if (!b) return;
    const d = id => docs.find(x => x.id === id);
    if (b.dataset.lbOpen) { openReader(b.dataset.lbOpen, +b.dataset.lbPage || 0); return; }
    if (b.hasAttribute('data-lb-sheet')) { newSheet(); return; }
    if (b.dataset.lbTag != null) { L().tag = b.dataset.lbTag; save(); refresh(); return; }
    if (b.dataset.lbEdit) { editing = editing === b.dataset.lbEdit ? null : b.dataset.lbEdit; armed = null; refresh(); return; }
    if (b.hasAttribute('data-lb-editdone')) { editing = null; refresh(); return; }
    if (b.dataset.lbDl) { const x = d(b.dataset.lbDl); if (x) downloadDoc(x); return; }
    if (b.dataset.lbDel) {
      if (armed !== b.dataset.lbDel) { armed = b.dataset.lbDel; b.textContent = t('tap_again'); setTimeout(() => { armed = null; }, 3000); return; }
      armed = null; removeDoc(b.dataset.lbDel); return;
    }
    // Groups: open one (or back to the top), new group, rename, delete (its documents stay, without a group)
    if (b.dataset.lbGopen != null) { openG = b.dataset.lbGopen; gRen = false; gNew = false; gMove = false; gDelArmed = 0; editing = null; refresh(); host.scrollIntoView({ block: 'nearest' }); return; }
    if (b.hasAttribute('data-lb-gnew')) { gNew = true; refresh(); const i = tab.querySelector('[data-lb-gform="new"] input'); if (i) i.focus(); return; }
    if (b.hasAttribute('data-lb-gren')) { gRen = true; refresh(); const i = tab.querySelector('[data-lb-gform="ren"] input'); if (i) { i.focus(); i.select(); } return; }
    if (b.hasAttribute('data-lb-gdel')) {
      if (Date.now() - gDelArmed > 3000) { gDelArmed = Date.now(); b.textContent = t('tap_again'); return; }
      gDelArmed = 0;
      // What the folder holds (folders and documents) moves up one level: nothing is deleted with it
      const id = openG, gone = groupById(id), up = gone ? parentId(gone) : '';
      groups().forEach(g => { if (g.parent === id) { if (up) g.parent = up; else delete g.parent; } });
      L().groups = groups().filter(g => g.id !== id);
      (docs || []).forEach(x => { if (x.group === id) { x.group = up || null; putDoc(x).catch(() => {}); } });
      openG = up; gMove = false; toast(t('lb_gdeleted')); groupsChanged(); return;
    }
    if (b.hasAttribute('data-lb-gmv')) { gMove = true; refresh(); const s = tab.querySelector('[data-lb-gmove]'); if (s) s.focus(); return; }
    if (b.hasAttribute('data-lb-arrange')) { arranging = !arranging; editing = null; if (arranging) L().sort = 'mine'; else L().arranged = true; save(); host.innerHTML = mainHtml(); usage(); renderSide(); return; }
    if (b.dataset.lbMv) { moveBy(b.dataset.lbMv, +b.dataset.dir); return; }
    const cur = editing && d(editing); if (!cur) return;
    if (b.dataset.lbUntag) { cur.tags = cur.tags.filter(x => x !== b.dataset.lbUntag); putDoc(cur).catch(() => {}); if (L().tag === b.dataset.lbUntag && !docs.some(x => x.tags.includes(L().tag))) { L().tag = ''; save(); } refresh(); return; }
    if (b.dataset.lbAddtag) { cur.tags.push(b.dataset.lbAddtag); putDoc(cur).catch(() => {}); refresh(); }
  });
  tab.addEventListener('submit', e => {
    const gf = e.target.dataset && e.target.dataset.lbGform;
    if (gf) {
      e.preventDefault(); e.stopPropagation();
      const v = e.target.querySelector('input').value.trim().slice(0, 40);
      if (gf === 'ren') { const g = groupById(openG), other = g && v && kidsOf(parentId(g)).find(x => gkey(x.name) === gkey(v)); if (g && v && (!other || other === g)) g.name = v; gRen = false; groupsChanged(); return; }
      const g = v ? addGroup(v, gf === 'new' ? openG : '') : null;
      if (gf === 'new') gNew = false;
      else { moveFor = null; const x = docs.find(y => y.id === gf); if (x && g) moveDoc(x, g.id); }
      groupsChanged(); return;
    }
    const f = e.target; if (!f.dataset || !f.dataset.lbTagform) return;
    e.preventDefault(); e.stopPropagation();
    const cur = docs.find(x => x.id === f.dataset.lbTagform), v = f.querySelector('input').value.trim().slice(0, 30);
    if (cur && v && !cur.tags.some(x => norm(x) === norm(v))) { cur.tags.push(v); putDoc(cur).catch(() => {}); }
    refresh();
    const again = tab.querySelector('.lb-tagform input'); if (again) again.focus();
  }, true);
  let qT = 0;
  tab.addEventListener('input', e => {
    if (!inLib()) return;
    if (e.target.id === 'lb-q') {
      query = e.target.value; clearTimeout(qT);
      qT = setTimeout(async () => { if (query.trim().length > 1) await loadTexts(); const box = $('lb-results'); if (box) box.innerHTML = listHtml(); }, 160);
    } else if (e.target.dataset.lbName) { const d = docs.find(x => x.id === e.target.dataset.lbName); if (d) { d.name = e.target.value.trim() || d.name; saveDocSoon(d); } }
  });
  tab.addEventListener('change', e => {
    if (!inLib()) return;
    if (e.target.id === 'lb-file' || e.target.id === 'lb-cam') { addFiles(e.target.files); e.target.value = ''; }
    else if (e.target.id === 'lb-kind') { L().kind = e.target.value; save(); refresh(); }
    else if (e.target.id === 'lb-sort') { L().sort = e.target.value; save(); refresh(); }
    else if (e.target.hasAttribute('data-lb-gmove')) {
      const g = groupById(openG), v = e.target.value;
      if (g && !underOf(g.id).has(v) && (!v || groupById(v))) { if (v) g.parent = v; else delete g.parent; }
      gMove = false; groupsChanged();
    }
    else if (e.target.dataset.lbMove) {
      const x = docs.find(y => y.id === e.target.dataset.lbMove), v = e.target.value; if (!x) return;
      if (v === '+') { moveFor = x.id; refresh(); const i = tab.querySelector(`[data-lb-gform="${x.id}"] input`); if (i) i.focus(); return; }
      moveDoc(x, v); refresh(); renderSide(); emit('lib:groups');
    }
  });
  // An empty new-group field loses focus: it closes again
  tab.addEventListener('focusout', e => {
    const f = e.target.closest && e.target.closest('[data-lb-gform]'); if (!f) return;
    setTimeout(() => { if (!f.isConnected || f.contains(document.activeElement)) return; if (!f.querySelector('input').value.trim() || f.dataset.lbGform === 'ren') { gNew = false; gRen = false; moveFor = null; refresh(); } }, 150);
  });
  tab.addEventListener('keydown', e => { if (e.key === 'Escape' && e.target.closest && e.target.closest('[data-lb-gform]')) { e.stopPropagation(); gNew = false; gRen = false; moveFor = null; refresh(); } });

  /* ---------- Drag a document onto a group (computer, PC-5): in the list or in the section column ---------- */
  const DT = 'application/x-ml-doc';
  let dragId = null;
  document.addEventListener('dragstart', e => {
    const r = e.target.closest && e.target.closest('[data-lb-drag]'); if (!r || !inLib()) return;
    dragId = r.dataset.lbDrag; e.dataTransfer.setData(DT, dragId); e.dataTransfer.effectAllowed = 'move';
    document.documentElement.classList.add('lb-dragging');
    r.addEventListener('dragend', dragDone, { once: true }); // the row may leave the page after the drop: its dragend no longer bubbles
  });
  function dragDone() { dragId = null; document.documentElement.classList.remove('lb-dragging'); document.querySelectorAll('.lb-drop-on').forEach(x => x.classList.remove('lb-drop-on')); }
  document.addEventListener('dragend', dragDone);
  const dropOf = e => (dragId && e.target.closest ? e.target.closest('[data-lb-drop]') : null);
  document.addEventListener('dragover', e => { const z = dropOf(e); if (!z) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; document.querySelectorAll('.lb-drop-on').forEach(x => { if (x !== z) x.classList.remove('lb-drop-on'); }); z.classList.add('lb-drop-on'); });
  document.addEventListener('dragleave', e => { const z = dropOf(e); if (z && !z.contains(e.relatedTarget)) z.classList.remove('lb-drop-on'); });
  document.addEventListener('drop', e => {
    const z = dropOf(e); if (!z) return;
    e.preventDefault(); e.stopPropagation();
    const x = (docs || []).find(y => y.id === dragId), gid = z.dataset.lbDrop;
    dragDone();
    if (x && (x.group || '') !== gid && (!gid || groupById(gid))) { moveDoc(x, gid); refresh(); emit('lib:groups'); }
  }, true);
  tab.addEventListener('dragover', e => { if (inLib() && [...(e.dataTransfer.types || [])].includes('Files')) { e.preventDefault(); host.classList.add('lb-over'); } });
  tab.addEventListener('dragleave', e => { if (inLib() && !host.contains(e.relatedTarget)) host.classList.remove('lb-over'); });
  tab.addEventListener('drop', e => { if (inLib() && e.dataTransfer.files.length) { e.preventDefault(); host.classList.remove('lb-over'); addFiles(e.dataTransfer.files); } });
  addEventListener('paste', e => {
    if (!inLib() || cur || S.tab !== 'lib' || ML.isTyping(e)) return;
    const files = [...((e.clipboardData && e.clipboardData.files) || [])]; if (files.length) { e.preventDefault(); addFiles(files); }
  });

  /* ---------- The reader ---------- */
  const rd = document.createElement('div');
  rd.className = 'rd'; rd.id = 'reader'; rd.hidden = true; rd.setAttribute('role', 'dialog'); rd.setAttribute('aria-modal', 'true');
  document.body.appendChild(rd);
  const htmlEl = document.documentElement, ICO = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const wide = () => innerWidth >= 900;
  let cur = null, pane = 'doc', side = 'notes', release = null, from = null, url = null, pdfDoc = null, pdfMode = '', lastSel = '', obs = null, pageObs = null, zoomBase = 1, cardDraft = null, renderTok = 0, vmenu = false;
  // 3.129 (Cards v2): pinDeck = the deck chosen in the Cards column (else it follows the page), shownDeck = the deck drawn there now
  let pinDeck = '', shownDeck = '', newDeckOpen = false;
  const imgCache = new Map(); // page number → where it draws pictures (Dark keeps their colours)
  const isSheet = () => cur && cur.kind === 'sheet';

  ML.libCount = () => (docs ? docs.length : 0);
  ML.libDocs = () => load().then(() => docs || []); // the search bar (search.js)
  ML.libOpen = (id, page) => { ML.setTab('lib'); load().then(() => openReader(id, page)); };
  // For the Cards tab: is this document on this device (null while the Library has not loaded), the list (loads it once)
  let listAsked = false;
  ML.libHas = id => (docs ? docs.some(d => d.id === id) : (ML.libList(), null));
  ML.libList = () => { if (!docs && !listAsked) { listAsked = true; load().then(() => emit('lib:list')); } return docs || []; };
  ML.libClose = () => { if (cur) closeReader(); };
  // A deck's « Open »: the document at the deck's first page, with that deck in the Cards column
  ML.libOpenCards = (id, deckId, page) => load().then(() => {
    if (!(docs || []).some(d => d.id === id)) { toast(t('rd2_gone')); return; }
    ML.setTab('lib'); openReader(id, page || 0, { deck: deckId });
  });
  // Subjects (3.111, D1): a document's subject is its own (d.subject, on this device like the rest of its record), else
  // the subject named like its folder or one of the folders above it
  const subjectOfDoc = d => {
    if (d.subject) return d.subject;
    const subs = S.subjects || []; if (!subs.length) return null;
    for (let g = groupOf(d), n = 0; g && n < 20; g = g.parent && groupById(g.parent), n++) { const s = subs.find(x => x.name.trim().toLowerCase() === String(g.name || '').trim().toLowerCase()); if (s) return s.id; }
    return null;
  };
  ML.libSubjectOf = subjectOfDoc;
  ML.libDocsOf = subj => load().then(() => (docs || []).filter(d => subjectOfDoc(d) === subj));
  ML.libSetSubject = (id, subj) => load().then(() => { const d = (docs || []).find(x => x.id === id); if (!d) return; if (subj) d.subject = subj; else delete d.subject; putDoc(d).catch(() => {}); emit('lib:subject'); });
  async function openReader(id, page, o = {}) {
    const d = (docs || []).find(x => x.id === id); if (!d) return;
    if (cur) closeReader(true);
    cur = d; pane = 'doc'; lastSel = ''; cardDraft = null; sel = null; sheetSt = null;
    // 3.129: the side column remembers Cards / Notes / closed (S.lib.side); a deck's « Open » shows its cards
    side = o.deck ? 'cards' : ['cards', 'notes', ''].includes(L().side) ? L().side : 'cards';
    pinDeck = o.deck || ''; shownDeck = ''; newDeckOpen = false;
    if (ML.studyPanel) ML.studyPanel.stop();
    // Before 3.129 a document had one deck (d.deck, on this device): that deck now says it comes from the whole document
    if (d.deck && ML.studyDeckInfo && ML.studyDeckInfo(d.deck).exists && !ML.studyDocDecks(d.id).length) ML.studyLinkDeck(d.deck, { doc: d.id, name: d.name });
    if (page) { d.page = page; d.at = null; }
    d.opened = Date.now(); saveDocSoon(d);
    from = document.activeElement;
    rd.hidden = false; htmlEl.classList.add('rd-on', 'app-covered');
    release = ML.backClose(() => { release = null; closeReader(); });
    renderReader();
    addEventListener('keydown', onKey, true);
    await mountDoc();
  }
  function closeReader(silent) {
    if (!cur) return;
    saveDocSoon(cur); flushDocs();
    teardownDoc();
    cur = null; rd.hidden = true; rd.innerHTML = ''; htmlEl.classList.remove('rd-on', 'app-covered');
    removeEventListener('keydown', onKey, true);
    if (release) release(); release = null;
    if (from && from.isConnected && !silent) from.focus({ preventScroll: true }); from = null;
    if (!silent) refresh();
  }
  function teardownDoc() {
    renderTok++;
    if (obs) obs.disconnect(); if (pageObs) pageObs.disconnect(); obs = pageObs = null;
    if (pdfDoc) { try { pdfDoc.destroy(); } catch (e) {} pdfDoc = null; }
    if (url) { URL.revokeObjectURL(url); url = null; }
    pdfMode = ''; imgCache.clear(); vmenu = false;
  }
  const timerHtml = () => {
    const run = ML.running && ML.running(), rem = ML.remainingNow ? ML.remainingNow() : 0, started = run || rem < (S.total || 0) - .5;
    return `<b class="rd-clock" id="rd-clock">${esc(($('clock') || {}).textContent || '')}</b><button type="button" class="small ${run ? 'ghost' : 'primary'}" data-rd-timer>${esc(run ? t('rd_pause') : started ? t('rd_resume') : wide() ? t('rd_lockin') : t('lock_in'))}</button>`;
  };
  const refreshTimer = () => { if (!cur) return; rd.querySelectorAll('.rd-timer').forEach(x => { x.innerHTML = timerHtml(); }); };
  on('tick', refreshTimer); on('timer', refreshTimer);
  on('session', s => { if (cur && s && s.mins) { cur.mins = (cur.mins || 0) + s.mins; saveDocSoon(cur); refreshTimer(); } });

  function renderReader() {
    const d = cur, W = wide(), sheet = isSheet();
    // 3.129 (Cards v2): phones get three tabs (Document, Cards, Notes; Passages sit at the top of Notes). From 900 px the
    // Cards and Notes buttons of the top bar open the column beside the document, or close it (the document takes the width).
    const tabs = sheet ? [['doc', 'rd_sheet'], ['cards', 'rd_cards']] : [['doc', 'rd_doc'], ['cards', 'rd_cards'], ['notes', 'rd_notes']];
    const sides = sheet ? [['cards', 'rd_cards']] : [['cards', 'rd_cards'], ['notes', 'rd_notes']];
    if (sheet && side === 'notes') side = 'cards';
    rd.classList.toggle('wide', W);
    rd.classList.toggle('rd-noside', W && !side);
    rd.style.setProperty('--rd-split', (L().split || .62));
    rd.innerHTML = `<header class="rd-top">
        <button type="button" class="ghost icon-only" data-rd-close aria-label="${esc(t('rd_close'))}">${ICO('M15 5l-7 7 7 7')}</button>
        <input type="text" class="rd-title" id="rd-name" maxlength="120" value="${esc(d.name)}" aria-label="${esc(t('lb_rename'))}">
        <div class="rd-tools" id="rd-tools">${toolsHtml()}</div>
        ${W ? `<div class="rd-sidet" role="group">${sides.map(([k, l]) => `<button type="button" class="small" data-rd-sidet="${k}" aria-pressed="${side === k}">${esc(t(l))}</button>`).join('')}</div>` : ''}
        <div class="rd-timer rd-timer-mini">${timerHtml()}</div>
      </header>
      ${W ? '' : `<div class="seg-toggle rd-seg" role="group">${tabs.map(([k, l]) => `<button type="button" data-rd-pane="${k}" aria-pressed="${pane === k}">${esc(t(l))}</button>`).join('')}</div>`}
      <div class="rd-body">
        <section class="rd-doc" id="rd-doc" ${!W && pane !== 'doc' ? 'hidden' : ''}></section>
        ${W ? `<div class="rd-split" id="rd-split" role="separator" aria-orientation="vertical" aria-label="${esc(t('rd_resize'))}" tabindex="0"></div>` : ''}
        <aside class="rd-side" ${!W && pane === 'doc' ? 'hidden' : ''}>
          <div class="rd-sidebody" id="rd-sidebody">${sideHtml(W ? side : pane)}</div>
        </aside>
      </div>
      <div class="rd-hlbar" id="rd-hlbar" role="toolbar" hidden></div><div class="rd-csheet" id="rd-csheet" role="dialog" hidden></div>
      <div class="rd-vmenu" id="rd-vmenu" role="dialog" aria-label="${esc(t('rd_view'))}" hidden></div>`;
    vmenu = false; applyLook();
  }
  function toolsHtml() {
    const d = cur; if (isSheet()) return '';
    const pdf = d.kind === 'pdf' && pdfMode === 'js';
    return `${pdf ? `<button type="button" class="ghost icon-only" data-rd-go="-1" aria-label="${esc(t('rd_prev'))}">${ICO('M6 15l6-6 6 6')}</button>
        <span class="rd-pageno"><input type="text" inputmode="numeric" id="rd-page" value="${d.page || 1}" aria-label="${esc(t('rd_doc'))}"><small>${esc(t('rd_of', { n: pdfDoc ? pdfDoc.numPages : '' }))}</small></span>
        <button type="button" class="ghost icon-only" data-rd-go="1" aria-label="${esc(t('rd_next'))}">${ICO('M6 9l6 6 6-6')}</button>` : ''}
      ${pdf || d.kind === 'image' ? `<button type="button" class="ghost icon-only" data-rd-zoom="-1" aria-label="${esc(t('rd_zoom_out'))}">${ICO('M5 12h14')}</button>
        <button type="button" class="ghost rd-fit" data-rd-zoom="0">${Math.round((d.zoom || 1) * 100)} %</button>
        <button type="button" class="ghost icon-only" data-rd-zoom="1" aria-label="${esc(t('rd_zoom_in'))}">${ICO('M12 5v14M5 12h14')}</button>` : ''}
      ${pdf ? `<button type="button" class="ghost icon-only" data-rd-view aria-haspopup="dialog" aria-expanded="${vmenu}" aria-label="${esc(t('rd_view'))}" title="${esc(t('rd_view'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" style="fill:currentColor"/></svg></button>` : ''}`;
  }
  const refreshTools = () => { const el = $('rd-tools'); if (el) el.innerHTML = toolsHtml(); };

  /* ---------- Document pane ---------- */
  async function mountDoc() {
    const box = $('rd-doc'), d = cur; if (!box || !d) return;
    if (d.kind === 'sheet') {
      box.innerHTML = `<textarea id="rd-sheet" class="rd-sheet" spellcheck="true" placeholder="${esc(t('rd_sheet_ph'))}">${esc(d.text || '')}</textarea>`;
      return;
    }
    box.innerHTML = `<div class="rd-msg">${esc(t('rd_loading'))}</div>`;
    let blob = null;
    try { blob = await getBlob(d.id); } catch (e) {}
    if (cur !== d) return;
    if (!blob) { box.innerHTML = `<div class="rd-msg">${esc(t('rd_load_err'))}</div>`; return; }
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    if (d.kind === 'image') {
      box.innerHTML = `<div class="rd-scroll rd-imgwrap" id="rd-scroll"><img id="rd-img" src="${url}" alt="${esc(d.name)}"></div>`;
      const img = $('rd-img');
      img.onerror = () => { box.innerHTML = fallbackHtml(); };
      applyImageZoom(); refreshTools();
      return;
    }
    const tok = ++renderTok;
    try {
      const pdf = await openPdf(blob);
      if (cur !== d || tok !== renderTok) { pdf.destroy(); return; }
      pdfDoc = pdf; pdfMode = 'js';
      if (d.pages !== pdf.numPages) { d.pages = pdf.numPages; saveDocSoon(d); }
      await layoutPdf(tok);
      refreshTools();
    } catch (e) {
      if (cur !== d) return;
      pdfMode = 'native';
      box.innerHTML = `<p class="rd-note">${esc(t('rd_native'))}</p><iframe class="rd-native" title="${esc(d.name)}" src="${url}#page=${d.page || 1}"></iframe>${fallbackHtml(true)}`;
      refreshTools();
    }
  }
  const fallbackHtml = small => `<div class="${small ? 'rd-out' : 'rd-msg'}">${small ? '' : `<p>${esc(t('rd_load_err'))}</p>`}<a class="small-link" href="${url}" target="_blank" rel="noopener">${esc(t('rd_open_out'))} ↗</a></div>`;
  function applyImageZoom() { const img = $('rd-img'), z = (cur && cur.zoom) || 1; if (img) img.style.width = (z * 100) + '%'; }

  // Pages are empty frames of the right size; only those near the screen get a canvas and a text layer
  async function layoutPdf(tok) {
    const box = $('rd-doc'), d = cur, pdf = pdfDoc;
    box.innerHTML = '<div class="rd-scroll rd-pages" id="rd-scroll"></div>';
    const sc = $('rd-scroll');
    sc.classList.toggle('rd-single', single());
    const p1 = await pdf.getPage(1); if (tok !== renderTok) return;
    const vp1 = p1.getViewport({ scale: 1 });
    zoomBase = fitScale(sc, vp1.width, vp1.height, d);
    const scale = zoomBase * (d.zoom || 1);
    const frag = document.createDocumentFragment();
    for (let i = 1; i <= pdf.numPages; i++) {
      const f = document.createElement('div'); f.className = 'rd-pg'; f.dataset.p = i; f._w1 = vp1.width; f._h1 = vp1.height;
      f.style.width = Math.floor(vp1.width * scale) + 'px'; f.style.height = Math.floor(vp1.height * scale) + 'px';
      frag.appendChild(f);
    }
    sc.appendChild(frag);
    sc.dataset.scale = scale;
    if (obs) obs.disconnect(); if (pageObs) pageObs.disconnect();
    obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) paintPage(e.target, tok); else unpaintPage(e.target); }), { root: sc, rootMargin: '700px 0px' });
    pageObs = new IntersectionObserver(es => {
      let best = null; es.forEach(e => { if (e.isIntersecting && (!best || e.intersectionRatio > best.intersectionRatio)) best = e; });
      if (best && cur) { const was = cur.page; cur.page = +best.target.dataset.p; saveDocSoon(cur); const inp = $('rd-page'); if (inp && document.activeElement !== inp) inp.value = cur.page; if (was !== cur.page) pageMoved(); }
    }, { root: sc, threshold: [.3, .6] });
    sc.querySelectorAll('.rd-pg').forEach(f => { obs.observe(f); pageObs.observe(f); });
    // back where the reader left this document: the page at the top of the view, how far into it, how far right
    const at = d.at && d.at.p ? d.at : { p: d.page || 1, y: 0, x: 0 };
    goPage(at.p, true, at.y);
    if (at.x) sc.scrollLeft = at.x * (sc.scrollWidth - sc.clientWidth);
    pageMoved(); // the side column was drawn before the page count was known
  }
  const topOf = (sc, f) => f.offsetTop - sc.offsetTop;
  function goPage(n, instant, y) {
    const sc = $('rd-scroll'), max = pdfDoc ? pdfDoc.numPages : 1; if (!sc) return;
    n = Math.max(1, Math.min(max, n || 1));
    const f = sc.querySelector(`.rd-pg[data-p="${n}"]`); if (!f) return;
    if (single()) { sc.querySelectorAll('.rd-pg.rd-cur').forEach(x => { if (x !== f) x.classList.remove('rd-cur'); }); f.classList.add('rd-cur'); }
    sc.scrollTo({ top: topOf(sc, f) + (y ? y * f.offsetHeight : -6), behavior: instant || single() || ML.reducedMotion() ? 'auto' : 'smooth' });
    if (cur) { cur.page = n; saveDocSoon(cur); }
    const inp = $('rd-page'); if (inp) inp.value = n;
  }
  // again: the page is drawn anew at the current scale (after a zoom); the old drawing stays until the new one is ready
  async function paintPage(f, tok, again) {
    if ((f.dataset.on && !again) || !pdfDoc) return;
    f.dataset.on = '1';
    const gen = f._gen = (f._gen || 0) + 1, live = () => tok === renderTok && f.isConnected && f.dataset.on && f._gen === gen;
    if (f._task) { try { f._task.cancel(); } catch (e) {} f._task = null; }
    try {
      const page = await pdfDoc.getPage(+f.dataset.p); if (!live()) return;
      const sc = $('rd-scroll'), scale = +sc.dataset.scale, vp = page.getViewport({ scale });
      f._w1 = vp.width / scale; f._h1 = vp.height / scale;
      f.style.width = Math.floor(vp.width) + 'px'; f.style.height = Math.floor(vp.height) + 'px';
      const dpr = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas');
      c.className = 'rd-c'; c.width = Math.floor(vp.width * dpr); c.height = Math.floor(vp.height * dpr);
      if (!again) f.appendChild(c);
      const task = page.render({ canvasContext: c.getContext('2d'), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null });
      f._task = task;
      await task.promise;
      if (!live()) return;
      f._task = null;
      if (again) { f.querySelectorAll('canvas, .textLayer').forEach(x => { if (x.tagName === 'CANVAS') x.width = x.height = 0; x.remove(); }); f.insertBefore(c, f.firstChild); }
      const layer = document.createElement('div'); layer.className = 'textLayer'; layer.style.setProperty('--scale-factor', scale);
      f.appendChild(layer);
      const { lib } = await pdfLib();
      await lib.renderTextLayer({ textContentSource: page.streamTextContent(), container: layer, viewport: vp, textDivs: [] }).promise;
      // 3.120: dragging a selection past a line into the gaps used to select the whole page. pdf.js's own viewer adds this
      // end-of-content sentinel that covers the layer while the mouse is down, so the selection ends where the pointer is.
      const end = document.createElement('div'); end.className = 'endOfContent'; layer.appendChild(end);
      layer.addEventListener('mousedown', () => { end.classList.add('active'); addEventListener('mouseup', () => end.classList.remove('active'), { once: true }); });
      paintMarks(f); paintImages(f);
    } catch (e) { /* a cancelled paint, or a damaged page */ }
  }
  function unpaintPage(f) {
    if (!f.dataset.on) return;
    delete f.dataset.on;
    if (f._task) { try { f._task.cancel(); } catch (e) {} f._task = null; }
    f.querySelectorAll('canvas').forEach(c => { c.width = c.height = 0; });
    f.innerHTML = '';
  }
  function zoom(dir) {
    const d = cur; if (!d) return;
    const z = dir === 0 ? 1 : Math.max(.5, Math.min(4, Math.round(((d.zoom || 1) + dir * .25) * 100) / 100));
    if (d.kind === 'image') { d.zoom = z; saveDocSoon(d); applyImageZoom(); refreshTools(); return; }
    if (pdfMode === 'js') zoomTo(z);
  }

  /* ---------- Notes and cards ---------- */
  function sideHtml(k) {
    const d = cur;
    if (k === 'notes') {
      const marks = [...new Set([...(d.notes || '').matchAll(/\[p\.\s*(\d+)\]/g)].map(m => +m[1]))].sort((a, b) => a - b);
      // 3.129: the highlighted passages sit at the top of Notes (they had their own tab), folded once there are many
      const ms = d.kind === 'pdf' ? marksOf(d).length : 0;
      return `${ms ? `<details class="rd-pass"${ms <= 4 ? ' open' : ''}><summary>${esc(t('rd_marks'))} · ${ms}</summary>${marksHtml()}</details>` : ''}
        <div class="rd-notebar">${d.kind === 'pdf' ? `<button type="button" class="small" data-rd-mark>${esc(t('rd_mark'))}</button>` : ''}<button type="button" class="small ghost" data-rd-tonb ${d.notes ? '' : 'disabled'}>${esc(t('rd_to_nb'))}</button></div>
        ${marks.length ? `<div class="rd-marks" id="rd-marks">${marks.map(p => `<button type="button" class="lb-chip" data-rd-jump="${p}">${esc(t('lb_hit', { n: p }))}</button>`).join('')}</div>` : '<div class="rd-marks" id="rd-marks" hidden></div>'}
        <textarea id="rd-notes" class="rd-notes" placeholder="${esc(t('rd_notes_ph'))}">${esc(d.notes || '')}</textarea>`;
    }
    if (k === 'cards') return cardsSideHtml();
    return '';
  }
  /* ---------- The Cards column (3.129, Cards v2): the real deck beside the document ----------
     The deck shown is the one chosen in the menu (pin), else the deck of the page being read (ML.studyDeckForPage: the
     narrowest page range holding it, else a deck for the whole document). Turning pages swaps it, never during a review. */
  ML.addStrings({
    fr: { rd2_follow: 'Suivre la page', rd2_newopt: 'Nouveau paquet…', rd2_page: 'Page {n}', rd2_nodeck: 'Aucun paquet ne couvre la page {n}.', rd2_new_h: 'Un paquet pour ce document',
      rd2_name: 'Nom du paquet', rd2_all: 'Tout le document', rd2_part: 'Des pages', rd2_from: 'de', rd2_to: 'à', rd2_create: 'Créer le paquet', rd2_link: 'Ou relier un paquet existant',
      rd2_pick: 'Choisir…', rd2_linked: 'Paquet relié à ce document', rd2_gone: 'Ce document n’est pas sur cet appareil.', rd2_part_btn: 'Paquet pour cette partie', rd2_deck: 'Paquet' },
    en: { rd2_follow: 'Follow the page', rd2_newopt: 'New deck…', rd2_page: 'Page {n}', rd2_nodeck: 'No deck covers page {n}.', rd2_new_h: 'A deck for this document',
      rd2_name: 'Deck name', rd2_all: 'Whole document', rd2_part: 'Some pages', rd2_from: 'from', rd2_to: 'to', rd2_create: 'Create the deck', rd2_link: 'Or link a deck you have',
      rd2_pick: 'Pick…', rd2_linked: 'Deck linked to this document', rd2_gone: 'This document is not on this device.', rd2_part_btn: 'Deck for this part', rd2_deck: 'Deck' },
  });
  const pageNow = () => (cur && cur.kind === 'pdf' ? cur.page || 1 : 0);
  const docDecks = () => (ML.studyDocDecks ? ML.studyDocDecks(cur.id) : []);
  const deckNow = () => { const ds = docDecks(); if (pinDeck && ds.some(x => x.id === pinDeck)) return pinDeck; return ML.studyDeckForPage ? ML.studyDeckForPage(cur.id, pageNow()) : ''; };
  function newDeckHtml(ds) {
    const p = pageNow(), n = pdfDoc ? pdfDoc.numPages : cur.pages || 0, part = !!p && ds.length > 0;
    const others = (ML.studyDecks ? ML.studyDecks() : []).filter(x => !ds.some(y => y.id === x.id));
    return `<form class="rd-dnew" id="rd-dnew" autocomplete="off"><h4>${esc(t('rd2_new_h'))}</h4>
        <input type="text" name="dname" maxlength="60" value="${esc(cur.name.replace(/\.[a-z0-9]{2,4}$/i, '').slice(0, 60))}" aria-label="${esc(t('rd2_name'))}" required>
        ${p ? `<div class="rd-dscope"><label><input type="radio" name="scope" value="all" ${part ? '' : 'checked'}> ${esc(t('rd2_all'))}</label>
          <label><input type="radio" name="scope" value="part" ${part ? 'checked' : ''}> ${esc(t('rd2_part'))}</label>
          <span>${esc(t('rd2_from'))} <input type="number" name="from" min="1"${n ? ` max="${n}"` : ''} value="${p}" inputmode="numeric" aria-label="${esc(t('rd2_part') + ' ' + t('rd2_from'))}"> ${esc(t('rd2_to'))} <input type="number" name="to" min="1"${n ? ` max="${n}"` : ''} value="${Math.min(n || p, p + 9)}" inputmode="numeric" aria-label="${esc(t('rd2_part') + ' ' + t('rd2_to'))}"></span></div>` : ''}
        <div class="rd-dacts">${ds.length ? `<button type="button" class="small ghost" data-rd-dcancel>${esc(t('cancel'))}</button>` : ''}<button type="submit" class="small primary">${esc(t('rd2_create'))}</button></div></form>
      ${others.length ? `<label class="rd-dlink"><span>${esc(t('rd2_link'))}</span><select id="rd-dlink"><option value="">${esc(t('rd2_pick'))}</option>${others.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label>` : ''}`;
  }
  function cardsSideHtml() {
    if (!ML.studyPanel) return '';
    const ds = docDecks(), id = deckNow(), p = pageNow(); shownDeck = id;
    const mine = ds.find(x => x.id === id), range = mine && ML.studyRangeTxt(mine.from ? { from: mine.from, to: mine.to } : {});
    const head = ds.length ? `<div class="rd-part"><i aria-hidden="true"></i><span>${esc([p ? t('rd2_page', { n: p }) : '', range].filter(Boolean).join(' · '))}</span>
        <select id="rd-dsel" aria-label="${esc(t('rd2_deck'))}"><option value="" ${pinDeck ? '' : 'selected'}>${esc(t('rd2_follow'))}</option>${ds.map(x => `<option value="${esc(x.id)}" ${pinDeck === x.id ? 'selected' : ''}>${esc(x.name + (x.from ? ' · ' + ML.studyRangeTxt({ from: x.from, to: x.to }) : ''))}</option>`).join('')}<option value="__new">${esc(t('rd2_newopt'))}</option></select></div>` : '';
    if (!ds.length || newDeckOpen) return head + newDeckHtml(ds);
    if (!id) return `${head}<p class="hint">${esc(t('rd2_nodeck', { n: p }))}</p><button type="button" class="small" data-rd-dnew>${esc(t('rd2_part_btn'))}</button>`;
    return head + `<div class="rdc" id="rd-sp">${ML.studyPanel.html(id)}</div>`;
  }
  // The page moved: the gutter's marker, and the column's deck when it follows the page
  function pageMoved() {
    paintGut();
    if (!cur || pinDeck || newDeckOpen || !(wide() ? side === 'cards' : pane === 'cards')) return;
    if (ML.studyPanel && ML.studyPanel.busy()) return;
    if (deckNow() !== shownDeck) refreshSide();
    else { const s = rd.querySelector('.rd-part span'); if (s) { const p = pageNow(), m = docDecks().find(x => x.id === shownDeck); s.textContent = [p ? t('rd2_page', { n: p }) : '', m ? ML.studyRangeTxt(m.from ? { from: m.from, to: m.to } : {}) : ''].filter(Boolean).join(' · '); } }
  }
  // The decks' page ranges on the document's right edge, and the page being read
  function paintGut() {
    const box = $('rd-doc'); if (!box || !cur) return;
    let g = box.querySelector(':scope > .rd-gut');
    const n = pdfDoc && pdfMode === 'js' ? pdfDoc.numPages : 0, ds = n > 1 ? docDecks().filter(x => x.from) : [];
    if (!ds.length) { if (g) g.remove(); return; }
    if (!g) { g = document.createElement('div'); g.className = 'rd-gut'; g.setAttribute('aria-hidden', 'true'); box.appendChild(g); }
    const on = shownDeck;
    g.innerHTML = ds.map(x => { const a = (x.from - 1) / n, z = Math.min(n, x.to || n) / n; return `<i class="${x.id === on ? 'on' : ''}" style="top:${(a * 100).toFixed(2)}%;height:${Math.max(.8, (z - a) * 100).toFixed(2)}%"></i>`; }).join('')
      + `<u style="top:${(((cur.page || 1) - .5) / n * 100).toFixed(2)}%"></u>`;
  }
  const refreshSide = () => { if (!cur) return; const el = $('rd-sidebody'); if (el) el.innerHTML = sideHtml(wide() ? side : pane); if (wide() ? side === 'cards' : pane === 'cards') paintGut(); };
  function showPane(k) {
    pane = k;
    if (wide()) { if (k !== 'doc') { setSide(k); } return; }
    rd.querySelectorAll('[data-rd-pane]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rdPane === k));
    const docEl = $('rd-doc'), aside = rd.querySelector('.rd-side');
    docEl.hidden = k !== 'doc'; aside.hidden = k === 'doc';
    if (k !== 'doc') refreshSide();
  }
  // Text selected in the PDF or the sheet: a button offers to make it a card (phones lose the selection on tap, so it's kept here)
  document.addEventListener('selectionchange', () => {
    if (!cur) return;
    const s = getSelection(), el = document.activeElement;
    let txt = '';
    if (el && el.id === 'rd-sheet') txt = el.value.slice(el.selectionStart, el.selectionEnd);
    else if (s && !s.isCollapsed && s.anchorNode && rd.querySelector('.rd-doc') && rd.querySelector('.rd-doc').contains(s.anchorNode)) txt = String(s);
    txt = txt.replace(/\s+/g, ' ').trim();
    const b = $('rd-flash'); if (txt) lastSel = txt;
    if (b) b.hidden = !txt;
  });
  // From 900 px: Cards / Notes beside the document, or nothing (the document takes the whole width)
  function setSide(k) {
    side = k; L().side = k; save();
    rd.querySelectorAll('[data-rd-sidet]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rdSidet === k));
    const was = rd.classList.contains('rd-noside');
    rd.classList.toggle('rd-noside', !k);
    if (k) refreshSide();
    if (was !== !k) relayout();
  }
  function makeCard() {
    const txt = lastSel; lastSel = ''; const b = $('rd-flash'); if (b) b.hidden = true;
    const src = cur.kind === 'pdf' && pdfMode === 'js' ? ` (${t('lb_hit', { n: cur.page })})` : '';
    cardDraft = { front: '', back: txt + src };
    if (wide()) { side = 'cards'; rd.querySelectorAll('[data-rd-side]').forEach(x => x.setAttribute('aria-pressed', x.dataset.rdSide === 'cards')); refreshSide(); } else showPane('cards');
    const f = rd.querySelector('#rd-cardform [name=front]'); if (f) f.focus();
    try { getSelection().removeAllRanges(); } catch (e) {}
  }
  function addCard(f) {
    const front = f.front.value.trim(), back = f.back.value.trim(); if (!front || !back) return;
    const exists = cur.deck && ML.studyDeckInfo(cur.deck).exists;
    const deck = ML.studyAddCard(exists ? cur.deck : cur.name.slice(0, 60), front, back);
    cur.deck = deck.id; saveDocSoon(cur); cardDraft = null;
    toast(t('rd_card_added', { deck: deck.name }), { key: 'rdcard' });
    refreshSide();
    const n = rd.querySelector('#rd-cardform [name=front]'); if (n && matchMedia('(pointer: fine)').matches) n.focus();
  }
  on('study:closed', () => { if (cur) refreshSide(); });

  /* ---------- Highlights and the card sheet (3.115, H1 + H2, Premium like the rest of the Library) ----------
     A passage selected in a PDF shows a small bar: three colours, Card, Copy. A highlight stays on its page: cur.marks
     [{ id, page, color, text, rects: [[x, y, w, h] in 0..1 of the page], section, card }], kept with the document on this device.
     The « Passages » tab lists them. Card opens a sheet over the document: Question (the part's title offered as the
     question, the passage as the answer) or Cloze (tap the words to hide). Sheets (text files) get Card and Copy only. */
  ML.addStrings({
    fr: { rd_marks: 'Passages', rd_hl_y: 'Surligner en jaune', rd_hl_g: 'Surligner en vert', rd_hl_b: 'Surligner en bleu', rd_hl_card: 'Carte', rd_hl_copy: 'Copier', rd_copied: 'Passage copié',
      rd_m_none: 'Pas encore de passage. Sélectionne du texte dans le PDF, puis choisis une couleur.', rd_m_card: 'Faire une carte', rd_m_done: 'Carte faite', rd_m_todo: 'Pas encore de carte', rd_m_del: 'Retirer le surlignage', rd_m_go: 'Aller à la page {n}',
      rd_c_h: 'Nouvelle carte', rd_c_q: 'Question', rd_c_cloze: 'Texte à trous', rd_c_tap: 'Touche les mots à cacher.', rd_c_front: 'Recto', rd_c_pick: 'Choisis au moins un mot.', rd_c_to: '{doc} · p. {n} → paquet « {deck} »', rd_c_to_s: '{doc} → paquet « {deck} »', rd_c_add: 'Ajouter', rd_c_q_ph: 'Question' },
    en: { rd_marks: 'Passages', rd_hl_y: 'Highlight in yellow', rd_hl_g: 'Highlight in green', rd_hl_b: 'Highlight in blue', rd_hl_card: 'Card', rd_hl_copy: 'Copy', rd_copied: 'Passage copied',
      rd_m_none: 'No passages yet. Select text in the PDF, then pick a colour.', rd_m_card: 'Make a card', rd_m_done: 'Card made', rd_m_todo: 'No card yet', rd_m_del: 'Remove the highlight', rd_m_go: 'Go to page {n}',
      rd_c_h: 'New card', rd_c_q: 'Question', rd_c_cloze: 'Cloze', rd_c_tap: 'Tap the words to hide.', rd_c_front: 'Front', rd_c_pick: 'Pick at least one word.', rd_c_to: '{doc} · p. {n} → deck "{deck}"', rd_c_to_s: '{doc} → deck "{deck}"', rd_c_add: 'Add', rd_c_q_ph: 'Question' },
  });
  const HL = { y: 'var(--hl-y)', g: 'var(--hl-g)', b: 'var(--hl-b)' };
  const marksOf = d => (Array.isArray(d.marks) ? d.marks : (d.marks = []));
  let sel = null, selT = 0, sheetSt = null; // sel: the passage under the bar { text, page, rects, section, frame? }
  function paintMarks(f) {
    if (!cur || !f) return;
    let layer = f.querySelector('.rd-hl');
    const list = marksOf(cur).filter(m => m.page === +f.dataset.p);
    if (!list.length) { if (layer) layer.remove(); return; }
    if (!layer) { layer = document.createElement('div'); layer.className = 'rd-hl'; layer.setAttribute('aria-hidden', 'true'); f.insertBefore(layer, f.querySelector('.textLayer')); }
    layer.innerHTML = list.map(m => m.rects.map(([x, y, w, h]) => `<i style="left:${(x * 100).toFixed(3)}%;top:${(y * 100).toFixed(3)}%;width:${(w * 100).toFixed(3)}%;height:${(h * 100).toFixed(3)}%;background:${HL[m.color] || HL.y}"></i>`).join('')).join('');
  }
  const repaint = page => { const f = rd.querySelector(`.rd-pg[data-p="${page}"]`); if (f && f.dataset.on) paintMarks(f); };
  // The title of the part a passage sits in: the nearest line above it that is bigger than the page's text, or numbered (« 4.2 … »)
  function sectionAbove(frame, top) {
    const spans = [...frame.querySelectorAll('.textLayer span')]; if (!spans.length) return '';
    const sz = s => parseFloat(getComputedStyle(s).fontSize) || 0, sizes = spans.map(sz).filter(Boolean).sort((a, b) => a - b), med = sizes[Math.floor(sizes.length / 2)] || 0;
    let best = null;
    spans.forEach(s => {
      const r = s.getBoundingClientRect(), txt = s.textContent.trim();
      if (r.bottom > top + 2 || !txt || txt.length > 90) return;
      const big = sz(s) > med * 1.12 || (/^(\d+(\.\d+)*\.?|[IVX]+\.|[A-Z]\.)\s+\S/.test(txt) && txt.length < 70);
      if (big && (!best || r.top > best.top)) best = { top: r.top, txt };
    });
    return best ? best.txt.replace(/\s+/g, ' ') : '';
  }
  // The selection, read while it is still there (a tap on a phone may drop it)
  function readSel() {
    const s = getSelection(), el = document.activeElement, docEl = rd.querySelector('.rd-doc');
    if (el && el.id === 'rd-sheet') { const txt = el.value.slice(el.selectionStart, el.selectionEnd).replace(/\s+/g, ' ').trim(); return txt ? { text: txt, sheet: true, box: el.getBoundingClientRect() } : null; }
    if (!s || s.isCollapsed || !s.rangeCount || !docEl || !docEl.contains(s.anchorNode)) return null;
    const text = String(s).replace(/\s+/g, ' ').trim(); if (!text) return null;
    const range = s.getRangeAt(0), an = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement, frame = an && an.closest('.rd-pg');
    const box = range.getBoundingClientRect();
    if (!frame || pdfMode !== 'js') return { text, box };
    const fr = frame.getBoundingClientRect(), rects = [];
    [...range.getClientRects()].forEach(r => {
      if (r.width < 2 || r.height < 3) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (cx < fr.left || cx > fr.right || cy < fr.top || cy > fr.bottom) return;
      const k = [(r.left - fr.left) / fr.width, (r.top - fr.top) / fr.height, r.width / fr.width, r.height / fr.height];
      // one rectangle per line: a span inside another (pdf.js nests some) is dropped
      if (!rects.some(o => Math.abs(o[1] - k[1]) < .004 && k[0] >= o[0] - .002 && k[0] + k[2] <= o[0] + o[2] + .002)) rects.push(k);
    });
    return { text, box, page: +frame.dataset.p, rects: rects.slice(0, 80), section: sectionAbove(frame, box.top) };
  }
  function showBar() {
    const bar = $('rd-hlbar'); if (!bar) return;
    if (!sel) { bar.hidden = true; return; }
    const canMark = !!(sel.rects && sel.rects.length);
    bar.innerHTML = `${canMark ? ['y', 'g', 'b'].map(c => `<button type="button" class="rd-sw" data-rd-hl="${c}" style="--c:${HL[c]}" aria-label="${esc(t('rd_hl_' + c))}" title="${esc(t('rd_hl_' + c))}"></button>`).join('') + '<i class="rd-hlsep"></i>' : ''}
      <button type="button" class="small" data-rd-hlcard>${esc(t('rd_hl_card'))}</button><button type="button" class="small ghost" data-rd-hlcopy>${esc(t('rd_hl_copy'))}</button>`;
    bar.hidden = false;
    const b = sel.box, W = innerWidth, bw = bar.offsetWidth, bh = bar.offsetHeight, coarse = matchMedia('(pointer: coarse)').matches;
    let y = coarse ? b.bottom + 12 : b.top - bh - 10; if (y < 56) y = b.bottom + 12; if (y + bh > innerHeight - 8) y = Math.max(56, b.top - bh - 10);
    bar.style.left = Math.max(8, Math.min(W - bw - 8, b.left)) + 'px'; bar.style.top = y + 'px';
  }
  document.addEventListener('selectionchange', () => {
    if (!cur) return;
    clearTimeout(selT);
    selT = setTimeout(() => { if (!cur) return; const s = readSel(); if (s) { sel = s; showBar(); } else if (!rd.querySelector("#rd-hlbar:hover, #rd-hlbar:focus-within")) { sel = null; showBar(); } }, 140);
  });
  rd.addEventListener("scroll", () => { if (!sel || sel.sheet) return; const s = readSel(); sel = s; showBar(); }, true);
  function addMark(color) {
    if (!sel || !sel.rects || !sel.rects.length) return null;
    const m = { id: uid(), page: sel.page, color, text: sel.text.slice(0, 2000), rects: sel.rects, section: (sel.section || '').slice(0, 120), at: Date.now() };
    marksOf(cur).push(m); saveDocSoon(cur); repaint(m.page);
    return m;
  }
  const clearSel = () => { sel = null; showBar(); try { getSelection().removeAllRanges(); } catch (e) {} const ta = $('rd-sheet'); if (ta && document.activeElement === ta) ta.selectionEnd = ta.selectionStart; };
  const refreshMarksTab = () => { if ((wide() ? side : pane) === 'notes' && !(document.activeElement && document.activeElement.id === 'rd-notes')) refreshSide(); };
  // The card sheet
  // 3.129: a card from a passage goes to the deck of its page (else the deck chosen in the column, else the whole document's;
  // a document without a deck gets one, tied to it)
  const deckFor = page => (page && ML.studyDeckForPage(cur.id, page)) || (pinDeck && docDecks().some(x => x.id === pinDeck) ? pinDeck : '') || ML.studyDeckForPage(cur.id, 0);
  const deckName = page => { const id = deckFor(page || (sheetSt && sheetSt.page)), x = id && ML.studyDecks().find(d => d.id === id); return x ? x.name : cur.name.slice(0, 60); };
  const words = s => s.split(/\s+/).filter(Boolean);
  const hideWord = w => w.replace(/^((?:[ldjmnstc]|qu)['’])?[\p{L}\p{N}][\p{L}\p{N}'’-]*/iu, (x, p) => (p || '') + '_____'); // « l'ATP » hides ATP, keeps l'
  const clozeFront = () => words(sheetSt.text).map((w, i) => (sheetSt.hide.has(i) ? hideWord(w) : w)).join(' ');
  function openSheet(text, mark, page, section) {
    sheetSt = { text, markId: mark ? mark.id : null, page: page || 0, mode: 'q', front: section || '', back: text, hide: new Set(), y: sel && sel.box ? sel.box.top : null };
    renderSheet();
    const f = rd.querySelector('#rd-csheet [name=front]'); if (f && matchMedia('(pointer: fine)').matches) f.focus();
  }
  function renderSheet() {
    const box = $('rd-csheet'); if (!box) return;
    if (!sheetSt) { box.hidden = true; box.innerHTML = ''; return; }
    const st = sheetSt, q = st.mode === 'q';
    const to = st.page ? t('rd_c_to', { doc: cur.name, n: st.page, deck: deckName() }) : t('rd_c_to_s', { doc: cur.name, deck: deckName() });
    box.innerHTML = `<div class="rd-chead"><h3>${esc(t('rd_c_h'))}</h3><div class="seg-toggle" role="group"><button type="button" data-rd-cmode="q" aria-pressed="${q}">${esc(t('rd_c_q'))}</button><button type="button" data-rd-cmode="cloze" aria-pressed="${!q}">${esc(t('rd_c_cloze'))}</button></div></div>
      ${q ? `<form class="rd-cform" id="rd-cform" autocomplete="off"><textarea name="front" rows="2" maxlength="2000" placeholder="${esc(t('rd_c_q_ph'))}">${esc(st.front)}</textarea><textarea name="back" rows="4" maxlength="4000">${esc(st.back)}</textarea></form>`
        : `<p class="hint">${esc(t('rd_c_tap'))}</p><div class="rd-cwords">${words(st.text).slice(0, 160).map((w, i) => `<button type="button" class="rd-cw" data-rd-cw="${i}" aria-pressed="${st.hide.has(i)}">${esc(w)}</button>`).join(' ')}</div>
          <p class="rd-cprev"><small>${esc(t('rd_c_front'))} :</small> ${st.hide.size ? esc(clozeFront()) : `<i>${esc(t('rd_c_pick'))}</i>`}</p>`}
      <div class="rd-cfoot"><small>${esc(to)}</small><button type="button" class="small ghost" data-rd-ccancel>${esc(t('cancel'))}</button><button type="button" class="small primary" data-rd-cadd ${q || st.hide.size ? '' : 'disabled'}>${esc(t('rd_c_add'))}</button></div>`;
    box.hidden = false;
    // On a computer the sheet sits over the document's lower corner; on a phone it is a bottom sheet (CSS)
    const docEl = $('rd-doc');
    // …or its upper corner when the passage sits in the lower half, so the passage stays in sight
    const m = st.markId && marksOf(cur).find(x => x.id === st.markId), frame = m && rd.querySelector(`.rd-pg[data-p="${m.page}"]`);
    const fr = frame && frame.getBoundingClientRect(), y = fr && m.rects[0] ? fr.top + m.rects[0][1] * fr.height : st.y;
    if (wide() && docEl) {
      const r = docEl.getBoundingClientRect(), up = y != null && y > r.top + r.height * .45;
      box.style.left = (r.left + 16) + 'px'; box.style.width = Math.min(460, r.width - 32) + 'px';
      box.style.bottom = up ? '' : '16px'; box.style.top = up ? (r.top + 16) + 'px' : '';
    } else { box.style.left = box.style.width = box.style.bottom = box.style.top = ''; }
  }
  function sheetAdd() {
    const st = sheetSt; if (!st) return;
    const src = st.page ? ` (${t('lb_hit', { n: st.page })})` : '';
    let front, back;
    if (st.mode === 'q') { const f = rd.querySelector('#rd-cform'); front = (f ? f.front.value : st.front).trim(); back = (f ? f.back.value : st.back).trim(); if (!front) { const x = f && f.front; if (x) x.focus(); return; } }
    else { if (!st.hide.size) return; front = clozeFront(); back = st.text; }
    const target = deckFor(st.page) || ML.studyNewDocDeck(cur.name.replace(/\.[a-z0-9]{2,4}$/i, ''), { doc: cur.id, name: cur.name });
    const deck = ML.studyAddCard(target, front, back + src);
    cur.deck = deck.id;
    const m = st.markId && marksOf(cur).find(x => x.id === st.markId); if (m) m.card = Date.now();
    saveDocSoon(cur); sheetSt = null; renderSheet();
    toast(t('rd_card_added', { deck: deck.name }), { key: 'rdcard' });
    refreshSide();
  }
  rd.addEventListener('pointerdown', e => { if (e.target.closest('#rd-hlbar')) e.preventDefault(); }); // keep the selection while a bar button is pressed
  rd.addEventListener('click', e => {
    if (!cur) return;
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rdHl) { const m = addMark(b.dataset.rdHl); clearSel(); if (m) refreshMarksTab(); return; }
    if (b.hasAttribute('data-rd-hlcard')) { if (!sel) return; const s = sel, m = s.rects && s.rects.length ? addMark('y') : null; clearSel(); if (m) refreshMarksTab(); openSheet(s.text, m, s.page, s.section); return; }
    if (b.hasAttribute('data-rd-hlcopy')) { if (!sel) return; const txt = sel.text; clearSel(); try { navigator.clipboard.writeText(txt).then(() => toast(t('rd_copied'), { key: 'rdcopy' }), () => {}); } catch (err) {} return; }
    if (b.dataset.rdMcard) { const m = marksOf(cur).find(x => x.id === b.dataset.rdMcard); if (m) { if (!wide()) showPane('doc'); goPage(m.page, true); openSheet(m.text, m, m.page, m.section); } return; }
    if (b.dataset.rdMgo) { goPage(+b.dataset.rdMgo); if (!wide()) showPane('doc'); return; }
    if (b.dataset.rdMdel) { const m = marksOf(cur).find(x => x.id === b.dataset.rdMdel); cur.marks = marksOf(cur).filter(x => x.id !== b.dataset.rdMdel); saveDocSoon(cur); if (m) repaint(m.page); refreshMarksTab(); return; }
    if (b.dataset.rdCmode && sheetSt) { const f = rd.querySelector('#rd-cform'); if (f) { sheetSt.front = f.front.value; sheetSt.back = f.back.value; } sheetSt.mode = b.dataset.rdCmode; renderSheet(); return; }
    if (b.dataset.rdCw != null && sheetSt) { const i = +b.dataset.rdCw; if (sheetSt.hide.has(i)) sheetSt.hide.delete(i); else sheetSt.hide.add(i); renderSheet(); const n = rd.querySelector(`[data-rd-cw="${i}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if (b.hasAttribute('data-rd-ccancel')) { sheetSt = null; renderSheet(); return; }
    if (b.hasAttribute('data-rd-cadd')) { sheetAdd(); }
  });
  rd.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetSt && e.target.closest && e.target.closest('#rd-csheet')) { e.stopPropagation(); sheetSt = null; renderSheet(); } }, true);
  function marksHtml() {
    const list = marksOf(cur).slice().sort((a, b) => a.page - b.page || (a.rects[0] || [0, 0])[1] - (b.rects[0] || [0, 0])[1]);
    if (!list.length) return `<p class="hint">${esc(t('rd_m_none'))}</p>`;
    return `<ul class="rd-mlist">${list.map(m => `<li style="--hl:${HL[m.color] || HL.y}"><button type="button" class="rd-mgo" data-rd-mgo="${m.page}" aria-label="${esc(t('rd_m_go', { n: m.page }))}"><small>${esc(t('lb_hit', { n: m.page }))}${m.section ? ' · ' + esc(m.section) : ''}</small><span>« ${esc(m.text.length > 260 ? m.text.slice(0, 257) + '…' : m.text)} »</span></button>
      <div class="rd-mrow"><small>${esc(t(m.card ? 'rd_m_done' : 'rd_m_todo'))}</small><button type="button" class="icon-btn" data-rd-mdel="${m.id}" aria-label="${esc(t('rd_m_del'))}" title="${esc(t('rd_m_del'))}">${ICO('M6 6l12 12M18 6L6 18')}</button><button type="button" class="small" data-rd-mcard="${m.id}">${esc(t('rd_m_card'))}</button></div></li>`).join('')}</ul>`;
  }

  /* ---------- Display (3.125): page White / Dark / Sepia, brightness and contrast, Fit width or Fit page, pinch and
     Ctrl+wheel zoom, one page or scroll. The choices live in S.lib.view (they sync); zoom, fit and the place in the
     document stay with each document (d.zoom, d.fit, d.at { p, y, x }). The looks are CSS on the page canvas, so a switch
     is instant. Dark inverts the canvas; the pictures found in the page's drawing operations are copied back on top with
     their real colours, unless they are grey and mostly white (a scan or a line drawing reads better inverted, like text). */
  ML.addStrings({
    fr: { rd_view: 'Affichage', rd_pg: 'Page', rd_pg_white: 'Blanc', rd_pg_dark: 'Sombre', rd_pg_sepia: 'Sépia', rd_bri: 'Luminosité', rd_con: 'Contraste', rd_vreset: 'Réinitialiser',
      rd_fit_h: 'Ajuster', rd_fit_w: 'Largeur', rd_fit_p: 'Page entière', rd_flow: 'Vue', rd_flow_1: 'Une page', rd_flow_s: 'Défilement', rd_follow: 'Sombre dans les mondes sombres' },
    en: { rd_view: 'Display', rd_pg: 'Page', rd_pg_white: 'White', rd_pg_dark: 'Dark', rd_pg_sepia: 'Sepia', rd_bri: 'Brightness', rd_con: 'Contrast', rd_vreset: 'Reset',
      rd_fit_h: 'Fit', rd_fit_w: 'Fit width', rd_fit_p: 'Fit page', rd_flow: 'View', rd_flow_1: 'One page', rd_flow_s: 'Scroll', rd_follow: 'Dark in dark worlds' },
  });
  const V = () => { const l = L(); if (!l.view || typeof l.view !== 'object') l.view = {}; return l.view; };
  // Follow the world (off by default): Dark in every dark world, White under a light skin
  const pageMode = () => { const v = V(); if (v.follow) return htmlEl.dataset.light ? 'white' : 'dark'; return ['white', 'dark', 'sepia'].includes(v.page) ? v.page : 'white'; };
  const fitOf = d => (d.fit === 'page' || d.fit === 'width' ? d.fit : V().fit === 'page' ? 'page' : 'width');
  const single = () => V().flow === 'single';
  function fitScale(sc, w1, h1, d) {
    const W = Math.max(120, sc.clientWidth - 16), H = Math.max(120, sc.clientHeight - 16);
    return fitOf(d) === 'page' ? Math.min(W / w1, H / h1) : W / w1;
  }
  function applyLook() {
    if (!cur) return;
    const v = V(), pg = pageMode(), b = (+v.bri || 100) / 100, c = (+v.con || 100) / 100;
    rd.dataset.pg = pg;
    const f = [b !== 1 ? `brightness(${b})` : '', c !== 1 ? `contrast(${c})` : ''].filter(Boolean).join(' ');
    if (f) rd.style.setProperty('--rd-f', f); else rd.style.removeProperty('--rd-f');
    if (b !== 1) rd.style.setProperty('--rd-fi', `brightness(${b})`); else rd.style.removeProperty('--rd-fi');
    if (pg === 'dark') rd.querySelectorAll('.rd-pg[data-on]').forEach(paintImages);
  }
  new MutationObserver(() => { if (cur && V().follow) { applyLook(); refreshMenu(); } }).observe(htmlEl, { attributes: true, attributeFilter: ['data-light'] });

  // Where a page draws its pictures, as fractions of the page, read from pdf.js's list of drawing operations
  async function imageRects(page) {
    const { lib } = await pdfLib(), O = lib.OPS, ops = await page.getOperatorList(), vp = page.getViewport({ scale: 1 });
    const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    const six = x => x && x.length === 6, out = [], st = [];
    let m = Array.from(vp.transform);
    const add = t => { // a picture fills the unit square of the current transform
      const xs = [t[4], t[0] + t[4], t[2] + t[4], t[0] + t[2] + t[4]], ys = [t[5], t[1] + t[5], t[3] + t[5], t[1] + t[3] + t[5]];
      const x0 = Math.max(0, Math.min(...xs) / vp.width), x1 = Math.min(1, Math.max(...xs) / vp.width), y0 = Math.max(0, Math.min(...ys) / vp.height), y1 = Math.min(1, Math.max(...ys) / vp.height);
      if (x1 - x0 > .01 && y1 - y0 > .01 && out.length < 200) out.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    };
    const fns = ops.fnArray, args = ops.argsArray;
    for (let i = 0; i < fns.length; i++) {
      const fn = fns[i], a = args[i];
      if (fn === O.save) st.push(m);
      else if (fn === O.restore) m = st.pop() || m;
      else if (fn === O.transform) m = mul(m, a);
      else if (fn === O.paintFormXObjectBegin) { st.push(m); if (a && six(a[0])) m = mul(m, a[0]); }
      else if (fn === O.beginGroup) { st.push(m); if (a && a[0] && six(a[0].matrix)) m = mul(m, a[0].matrix); }
      else if (fn === O.beginAnnotation) { st.push(m); if (a && six(a[2])) m = mul(m, a[2]); if (a && six(a[3])) m = mul(m, a[3]); }
      else if (fn === O.paintFormXObjectEnd || fn === O.endGroup || fn === O.endAnnotation) m = st.pop() || m;
      else if (fn === O.paintImageXObject || fn === O.paintInlineImageXObject || fn === O.paintJpegXObject) add(m);
      else if (fn === O.paintImageXObjectRepeat && a && a[3]) for (let j = 0; j + 1 < a[3].length && j < 400; j += 2) add(mul(m, [a[1], 0, 0, a[2], a[3][j], a[3][j + 1]]));
      else if (fn === O.paintInlineImageXObjectGroup && a && a[1]) a[1].forEach(x => { if (x && six(x.transform)) add(mul(m, x.transform)); });
    }
    return out;
  }
  // A grey picture that is mostly white is a scan or a drawing: it goes dark with the text
  function keepsColour(c, r) {
    try {
      const k = document.createElement('canvas'); k.width = k.height = 40;
      const x = k.getContext('2d', { willReadFrequently: true });
      x.drawImage(c, r.x * c.width, r.y * c.height, Math.max(1, r.w * c.width), Math.max(1, r.h * c.height), 0, 0, 40, 40);
      const px = x.getImageData(0, 0, 40, 40).data, n = px.length / 4; let lum = 0, col = 0;
      for (let i = 0; i < px.length; i += 4) { const R = px[i], G = px[i + 1], B = px[i + 2]; lum += (R * .3 + G * .59 + B * .11) / 255; if (Math.max(R, G, B) - Math.min(R, G, B) > 40) col++; }
      return !(lum / n > .72 && col / n < .06);
    } catch (e) { return true; }
  }
  async function paintImages(f) {
    if (pageMode() !== 'dark' || !pdfDoc || !f.dataset.on) return;
    const c = f.querySelector('canvas.rd-c'); if (!c || c._img || f._task) return; // f._task: still drawing
    c._img = 1;
    const n = +f.dataset.p, doc = pdfDoc;
    try {
      let rs = imgCache.get(n);
      if (!rs) { rs = await imageRects(await doc.getPage(n)); if (doc !== pdfDoc) return; imgCache.set(n, rs); }
      if (!c.isConnected || !rs.length) return;
      rs.forEach(r => { if (r.keep == null) r.keep = keepsColour(c, r); });
      const keep = rs.filter(r => r.keep); if (!keep.length) return;
      const o = document.createElement('canvas'); o.className = 'rd-ci'; o.width = c.width; o.height = c.height;
      const x = o.getContext('2d');
      keep.forEach(r => { const sx = r.x * c.width, sy = r.y * c.height, sw = Math.max(1, r.w * c.width), sh = Math.max(1, r.h * c.height); x.drawImage(c, sx, sy, sw, sh, sx, sy, sw, sh); });
      c.after(o);
    } catch (e) { /* the document closed meanwhile */ }
  }

  // Zooming: the frames (and the text layers, sized by --scale-factor) take the new size at once and the canvases stretch;
  // the pages are drawn again at the new size a moment after the last step. The point under the fingers or the pointer stays put.
  let zT = 0, zq = null;
  function zoomTo(z, ax, ay) {
    const d = cur, sc = $('rd-scroll'); if (!d || !sc || pdfMode !== 'js') return;
    z = Math.round(Math.max(.5, Math.min(4, z)) * 1000) / 1000; if (Math.abs(z - (d.zoom || 1)) < .001) return;
    if (ax == null) { ax = sc.clientWidth / 2; ay = sc.clientHeight / 2; }
    const sr = sc.getBoundingClientRect(); let a = null;
    for (const f of sc.querySelectorAll('.rd-pg')) {
      if (!f.offsetParent) continue;
      const r = f.getBoundingClientRect(); if (r.bottom < sr.top + ay) continue;
      a = { f, fx: (sr.left + ax - r.left) / r.width, fy: (sr.top + ay - r.top) / r.height }; break;
    }
    const scale = zoomBase * z;
    sc.querySelectorAll('.rd-pg').forEach(f => {
      f.style.width = Math.floor(f._w1 * scale) + 'px'; f.style.height = Math.floor(f._h1 * scale) + 'px';
      const tl = f.querySelector('.textLayer'); if (tl) tl.style.setProperty('--scale-factor', scale);
    });
    sc.dataset.scale = scale; d.zoom = z; saveDocSoon(d);
    if (a) { sc.scrollLeft = a.f.offsetLeft - sc.offsetLeft + a.fx * a.f.offsetWidth - ax; sc.scrollTop = topOf(sc, a.f) + a.fy * a.f.offsetHeight - ay; }
    const lb = rd.querySelector('.rd-fit'); if (lb) lb.textContent = Math.round(z * 100) + ' %';
    clearTimeout(zT); zT = setTimeout(() => { const s = $('rd-scroll'); if (s && cur) s.querySelectorAll('.rd-pg[data-on]').forEach(f => paintPage(f, renderTok, true)); }, 220);
  }
  const zoomSoon = (z, ax, ay) => { const first = !zq; zq = [z, ax, ay]; if (first) requestAnimationFrame(() => { const q = zq; zq = null; if (q) zoomTo(...q); }); };
  const zNow = () => (zq ? zq[0] : (cur && cur.zoom) || 1);
  rd.addEventListener('wheel', e => {
    if (!e.ctrlKey || !cur || pdfMode !== 'js') return;
    const sc = $('rd-scroll'); if (!sc || !sc.contains(e.target)) return;
    e.preventDefault(); // no page zoom: Ctrl+wheel (and a trackpad pinch) zooms the document
    const r = sc.getBoundingClientRect(), dy = Math.max(-100, Math.min(100, e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY));
    zoomSoon(zNow() * Math.exp(-dy * .002), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  let pin = null;
  const tDist = ts => Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY) || 1;
  rd.addEventListener('touchstart', e => {
    const sc = $('rd-scroll'); if (!cur || pdfMode !== 'js' || !sc || !sc.contains(e.target) || e.touches.length !== 2) return;
    pin = { d: tDist(e.touches), z: zNow() };
  }, { passive: true });
  rd.addEventListener('touchmove', e => {
    if (!pin || e.touches.length !== 2) return;
    e.preventDefault();
    const r = $('rd-scroll').getBoundingClientRect(), [p, q] = e.touches;
    zoomSoon(pin.z * tDist(e.touches) / pin.d, (p.clientX + q.clientX) / 2 - r.left, (p.clientY + q.clientY) / 2 - r.top);
  }, { passive: false });
  rd.addEventListener('touchend', e => { if (e.touches.length < 2) pin = null; });
  rd.addEventListener('touchcancel', () => { pin = null; });

  // The place in the document: the page at the top of the view and how far into it
  let atT = 0;
  function notePlace() {
    const sc = $('rd-scroll'); if (!sc || !cur || pdfMode !== 'js') return;
    const top = sc.scrollTop; let f = null;
    for (const x of sc.querySelectorAll('.rd-pg')) { if (!x.offsetParent) continue; f = x; if (topOf(sc, x) + x.offsetHeight > top) break; }
    if (!f) return;
    const y = Math.max(0, Math.min(1, (top - topOf(sc, f)) / (f.offsetHeight || 1))), xs = sc.scrollWidth - sc.clientWidth;
    cur.at = { p: +f.dataset.p, y: Math.round(y * 1e4) / 1e4, x: xs > 0 ? Math.round(sc.scrollLeft / xs * 1e3) / 1e3 : 0 };
    saveDocSoon(cur);
  }
  rd.addEventListener('scroll', e => { if (cur && e.target.id === 'rd-scroll' && pdfMode === 'js') { clearTimeout(atT); atT = setTimeout(notePlace, 150); } }, true);
  const relayout = () => { if (!cur || pdfMode !== 'js') return; notePlace(); renderTok++; return layoutPdf(renderTok).then(refreshTools); };

  // The menu
  const segH = (attr, now, opts) => `<div class="seg-toggle" role="group">${opts.map(([v, k]) => `<button type="button" data-${attr}="${v}" aria-pressed="${now === v}">${esc(t(k))}</button>`).join('')}</div>`;
  function menuHtml() {
    const v = V(), b = +v.bri || 100, c = +v.con || 100;
    return `<div class="rd-vrow"><small>${esc(t('rd_pg'))}</small>${segH('rd-vpg', pageMode(), [['white', 'rd_pg_white'], ['dark', 'rd_pg_dark'], ['sepia', 'rd_pg_sepia']])}</div>
      <label class="rd-vrange"><span>${esc(t('rd_bri'))}</span><input type="range" min="50" max="130" step="5" value="${b}" data-rd-vr="bri"><output>${b} %</output></label>
      <label class="rd-vrange"><span>${esc(t('rd_con'))}</span><input type="range" min="70" max="150" step="5" value="${c}" data-rd-vr="con"><output>${c} %</output></label>
      <div class="rd-vfoot"><button type="button" class="small ghost" data-rd-vreset ${b === 100 && c === 100 ? 'disabled' : ''}>${esc(t('rd_vreset'))}</button></div>
      <div class="rd-vrow"><small>${esc(t('rd_fit_h'))}</small>${segH('rd-vfit', fitOf(cur), [['width', 'rd_fit_w'], ['page', 'rd_fit_p']])}</div>
      <div class="rd-vrow"><small>${esc(t('rd_flow'))}</small>${segH('rd-vflow', single() ? 'single' : 'scroll', [['single', 'rd_flow_1'], ['scroll', 'rd_flow_s']])}</div>
      <label class="rd-vcheck"><input type="checkbox" data-rd-vfollow ${v.follow ? 'checked' : ''}><span>${esc(t('rd_follow'))}</span></label>`;
  }
  function placeMenu() {
    const m = $('rd-vmenu'), b = rd.querySelector('[data-rd-view]'); if (!m || m.hidden || !b) return;
    const r = b.getBoundingClientRect(), w = m.offsetWidth;
    m.style.top = (r.bottom + 6) + 'px'; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
  }
  function toggleMenu(open) {
    const m = $('rd-vmenu'); if (!m) return;
    vmenu = open == null ? m.hidden : !!open;
    const b = rd.querySelector('[data-rd-view]'); if (b) b.setAttribute('aria-expanded', vmenu);
    if (!vmenu) { m.hidden = true; m.innerHTML = ''; return; }
    m.innerHTML = menuHtml(); m.hidden = false; placeMenu();
  }
  function refreshMenu() { const m = $('rd-vmenu'); if (m && !m.hidden) { m.innerHTML = menuHtml(); placeMenu(); } }
  document.addEventListener('pointerdown', e => { if (vmenu && !(e.target.closest && e.target.closest('#rd-vmenu, [data-rd-view]'))) toggleMenu(false); }, true);
  rd.addEventListener('click', e => {
    if (!cur) return;
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-rd-view')) { toggleMenu(); return; }
    if (b.dataset.rdVpg) { const v = V(); v.page = b.dataset.rdVpg; v.follow = false; save(); applyLook(); refreshMenu(); return; }
    if (b.hasAttribute('data-rd-vreset')) { const v = V(); v.bri = 100; v.con = 100; save(); applyLook(); refreshMenu(); return; }
    if (b.dataset.rdVfit) { if (fitOf(cur) !== b.dataset.rdVfit || (cur.zoom || 1) !== 1) { cur.fit = V().fit = b.dataset.rdVfit; cur.zoom = 1; saveDocSoon(cur); save(); relayout(); } refreshMenu(); return; }
    if (b.dataset.rdVflow) { if ((b.dataset.rdVflow === 'single') !== single()) { V().flow = b.dataset.rdVflow; save(); relayout(); } refreshMenu(); }
  });
  rd.addEventListener('input', e => {
    const k = e.target.dataset && e.target.dataset.rdVr; if (!k || !cur) return;
    const v = V(); v[k] = +e.target.value; save(); applyLook();
    const o = e.target.nextElementSibling; if (o) o.textContent = v[k] + ' %';
    const r = rd.querySelector('[data-rd-vreset]'); if (r) r.disabled = (+v.bri || 100) === 100 && (+v.con || 100) === 100;
  });
  rd.addEventListener('change', e => { if (e.target.hasAttribute && e.target.hasAttribute('data-rd-vfollow') && cur) { V().follow = e.target.checked; save(); applyLook(); refreshMenu(); } });

  /* ---------- Reader events ---------- */
  rd.addEventListener('click', e => {
    if (!cur) return;
    // 3.129: a tap on the card in the Cards column shows its answer
    const fl = e.target.closest('[data-sp-flip]'); if (fl && !String(getSelection() || '') && ML.studyPanel.flip()) { refreshSide(); return; }
    const b = e.target.closest('button'); if (!b) return;
    if (b.closest('#rd-sp')) { if (ML.studyPanel.click(b)) refreshSide(); return; }
    if (b.hasAttribute('data-rd-close')) { closeReader(); return; }
    if (b.dataset.rdPane) { showPane(b.dataset.rdPane); return; }
    if (b.dataset.rdSidet) { setSide(side === b.dataset.rdSidet ? '' : b.dataset.rdSidet); return; }
    if (b.hasAttribute('data-rd-dnew')) { newDeckOpen = true; refreshSide(); const i = rd.querySelector('#rd-dnew [name=dname]'); if (i) i.focus(); return; }
    if (b.hasAttribute('data-rd-dcancel')) { newDeckOpen = false; refreshSide(); return; }
    if (b.dataset.rdGo) { goPage((cur.page || 1) + +b.dataset.rdGo); return; }
    if (b.dataset.rdZoom != null) { zoom(+b.dataset.rdZoom); return; }
    if (b.hasAttribute('data-rd-flash')) { makeCard(); return; }
    if (b.hasAttribute('data-rd-timer')) {
      if (ML.running() || (ML.remainingNow() < (S.total || 0) - .5)) ML.toggleTimer();
      else ML.lockIn({ title: cur.name, mins: S.focusMins });
      refreshTimer(); return;
    }
    if (b.hasAttribute('data-rd-mark')) {
      const ta = $('rd-notes'); if (!ta) return;
      const mark = `[p. ${cur.page || 1}] `, at = ta.selectionStart ?? ta.value.length, before = ta.value.slice(0, at);
      ta.value = before + (before && !before.endsWith('\n') ? '\n' : '') + mark + ta.value.slice(at);
      ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.indexOf(mark, Math.max(0, at - 1)) + mark.length;
      ta.dispatchEvent(new Event('input', { bubbles: true })); return;
    }
    if (b.dataset.rdJump) { goPage(+b.dataset.rdJump); if (!wide()) showPane('doc'); return; }
    if (b.hasAttribute('data-rd-tonb')) {
      if (ML.notesAppend && cur.notes) { ML.notesAppend(`<h3>${esc(cur.name)}</h3>${cur.notes.split('\n').map(l => `<p>${esc(l)}</p>`).join('')}`); toast(t('rd_sent')); }
      return;
    }
    if (b.hasAttribute('data-rd-review') && cur.deck) { ML.studyReview(cur.deck); }
  });
  rd.addEventListener('input', e => {
    if (!cur) return;
    const id = e.target.id;
    if (id === 'rd-notes') {
      cur.notes = e.target.value; saveDocSoon(cur);
      const m = $('rd-marks'); if (m) { const ps = [...new Set([...cur.notes.matchAll(/\[p\.\s*(\d+)\]/g)].map(x => +x[1]))].sort((a, b) => a - b); m.hidden = !ps.length; m.innerHTML = ps.map(p => `<button type="button" class="lb-chip" data-rd-jump="${p}">${esc(t('lb_hit', { n: p }))}</button>`).join(''); }
      const tb = rd.querySelector('[data-rd-tonb]'); if (tb) tb.disabled = !cur.notes;
    }
    else if (id === 'rd-sheet') { cur.text = e.target.value; cur.size = cur.text.length; saveDocSoon(cur); }
    else if (id === 'rd-name') { cur.name = e.target.value.trim() || cur.name; saveDocSoon(cur); }
    else if (e.target.closest('#rd-cardform')) { cardDraft = { front: e.target.form.front.value, back: e.target.form.back.value }; }
  });
  rd.addEventListener('change', e => {
    if (!cur) return;
    if (e.target.id === 'rd-page') { goPage(parseInt(e.target.value, 10) || cur.page); return; }
    if (e.target.id === 'rd-dsel') {
      const v = e.target.value;
      if (v === '__new') { newDeckOpen = true; refreshSide(); const i = rd.querySelector('#rd-dnew [name=dname]'); if (i) i.focus(); return; }
      pinDeck = v; newDeckOpen = false; ML.studyPanel.stop(); refreshSide(); return;
    }
    if (e.target.id === 'rd-dlink' && e.target.value) {
      const f = $('rd-dnew'), part = f && f.scope && f.scope.value === 'part', a = part ? parseInt(f.from.value, 10) : 0, z = part ? parseInt(f.to.value, 10) : 0;
      ML.studyLinkDeck(e.target.value, Object.assign({ doc: cur.id, name: cur.name }, a > 0 ? { from: a } : null, a > 0 && z > 0 ? { to: Math.max(a, z) } : null));
      pinDeck = e.target.value; newDeckOpen = false; toast(t('rd2_linked'), { key: 'rdlink' }); refreshSide();
    }
  });
  rd.addEventListener('submit', e => {
    e.preventDefault(); if (!cur) return;
    const f = e.target;
    if (f.id === 'rd-cardform') { addCard(f); return; }
    if (ML.studyPanel && ML.studyPanel.submit(f)) { refreshSide(); const n = rd.querySelector('#sp-add [name=front]'); if (n) n.focus(); return; }
    if (f.id === 'rd-dnew') {
      const name = f.dname.value.trim(); if (!name) return;
      const part = f.scope && f.scope.value === 'part', a = part ? parseInt(f.from.value, 10) : 0, z = part ? parseInt(f.to.value, 10) : 0;
      const id = ML.studyNewDocDeck(name, Object.assign({ doc: cur.id, name: cur.name }, a > 0 ? { from: a } : null, a > 0 && z > 0 ? { to: Math.max(a, z) } : null));
      pinDeck = part ? '' : id; newDeckOpen = false; refreshSide();
    }
  });
  rd.addEventListener('keydown', e => { if (e.target.id === 'rd-page' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
  // The divider between the document and the side column
  let sp = null;
  rd.addEventListener('pointerdown', e => { if (e.target.id === 'rd-split') { sp = { w: rd.querySelector('.rd-body').getBoundingClientRect() }; e.target.setPointerCapture(e.pointerId); e.preventDefault(); } });
  rd.addEventListener('pointermove', e => { if (sp) { L().split = Math.max(.35, Math.min(.8, (e.clientX - sp.w.left) / sp.w.width)); rd.style.setProperty('--rd-split', L().split); } });
  const spEnd = () => { if (!sp) return; sp = null; save(); relayout(); };
  rd.addEventListener('pointerup', spEnd); rd.addEventListener('pointercancel', spEnd);
  function onKey(e) {
    if (!cur || (htmlEl.classList.contains('fc-stage-on'))) return; // a review on top has its own keys
    if (vmenu && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); toggleMenu(false); const b = rd.querySelector('[data-rd-view]'); if (b) b.focus(); return; }
    if (e.target.closest && e.target.closest('#rd-vmenu')) { if (e.key !== 'Tab') e.stopPropagation(); return; } // arrows move the sliders, not the pages
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (ML.isTyping(e)) e.target.blur(); else closeReader(); return; }
    if (ML.isTyping(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    // 3.129: a review in the Cards column takes Space / Enter (show, then Good) and 1-4, unless a button has the focus
    const onBtn = e.target.closest && e.target.closest('button, select, a');
    if ((wide() ? side : pane) === 'cards' && ML.studyPanel && ML.studyPanel.busy() && !((e.key === ' ' || e.key === 'Enter') && onBtn) && ML.studyPanel.key(e)) { e.preventDefault(); e.stopPropagation(); refreshSide(); return; }
    if (pdfMode === 'js' && (e.key === 'PageDown' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopPropagation(); goPage((cur.page || 1) + 1); return; }
    if (pdfMode === 'js' && (e.key === 'PageUp' || e.key === 'ArrowLeft')) { e.preventDefault(); e.stopPropagation(); goPage((cur.page || 1) - 1); return; }
    if (e.key !== 'Tab') e.stopPropagation(); // nothing reaches the app's shortcuts behind
  }
  // Rotating a phone or resizing the window: phone tabs or side by side, and the pages fit again
  let rsT = 0;
  addEventListener('resize', () => {
    if (!cur) return; clearTimeout(rsT);
    rsT = setTimeout(async () => {
      if (!cur) return;
      const W = wide();
      if (W !== rd.classList.contains('wide')) { notePlace(); flushDocs(); const page = cur.page; teardownDoc(); renderReader(); cur.page = page; await mountDoc(); return; }
      if (vmenu) placeMenu();
      await relayout();
    }, 220);
  });

  /* ---------- Arranging (3.101, organize.js): right-click / long press menus, drag folders and documents ---------- */
  ML.addStrings({
    fr: { lb_c_open: 'Ouvrir', lb_c_ren: 'Renommer', lb_c_sub: 'Nouveau sous-dossier', lb_c_out: 'Sortir du dossier', lb_c_edit: 'Nom, étiquettes, dossier…', lb_c_top: 'Mettre à la racine' },
    en: { lb_c_open: 'Open', lb_c_ren: 'Rename', lb_c_sub: 'New subfolder', lb_c_out: 'Take out of the folder', lb_c_edit: 'Name, tags, folder…', lb_c_top: 'Move to the top level' },
  });
  function delGroup(id) { // what the folder holds (folders and documents) moves up one level
    const gone = groupById(id), up = gone ? parentId(gone) : '';
    groups().forEach(g => { if (g.parent === id) { if (up) g.parent = up; else delete g.parent; } });
    L().groups = groups().filter(g => g.id !== id);
    (docs || []).forEach(x => { if (x.group === id) { x.group = up || null; putDoc(x).catch(() => {}); } });
    if (openG === id) openG = up;
    gMove = false; toast(t('lb_gdeleted')); groupsChanged();
  }
  const focusIn = sel => { const i = tab.querySelector(sel); if (i) { i.focus(); if (i.select) i.select(); } };
  const ogId = el => el.dataset.ogId || '';
  ML.ctx.add('#library [data-og-id]', el => {
    const [k, id] = ogId(el).split(':');
    if (k === 'g') {
      const g = groupById(id); if (!g) return [];
      return [
        { label: t('lb_c_open'), fn: () => { openG = id; gRen = gNew = gMove = false; editing = null; refresh(); } },
        { label: t('lb_c_ren'), fn: () => { openG = id; gRen = true; gNew = false; refresh(); focusIn('[data-lb-gform="ren"] input'); } },
        { label: t('og_color'), colors: { value: g.color, pick: c => { if (c) g.color = c; else delete g.color; groupsChanged(); } } },
        { label: t('lb_c_sub'), fn: () => { openG = id; gNew = true; gRen = false; refresh(); focusIn('[data-lb-gform="new"] input'); } },
        parentId(g) ? { label: t('lb_c_top'), fn: () => { delete g.parent; g.order = 1e6; groupsChanged(); } } : null,
        { sep: true },
        { label: t('lb_gdel'), danger: true, armed: true, fn: () => delGroup(id) },
      ];
    }
    const d = (docs || []).find(x => x.id === id); if (!d) return [];
    return [
      { label: t('lb_c_open'), fn: () => openReader(id, 0) },
      { label: t('lb_c_edit'), fn: () => { editing = id; armed = null; refresh(); focusIn(`[data-lb-name="${id}"]`); } },
      d.group ? { label: t('lb_c_out'), fn: () => { moveDoc(d, ''); refresh(); emit('lib:groups'); } } : null,
      (S.subjects || []).length && ML.subjectPick ? { label: t('sj_task_field') + ((s => (s ? ' : ' + s.name : ''))((S.subjects || []).find(x => x.id === subjectOfDoc(d)))), fn: () => ML.subjectPick(el, subjectOfDoc(d), v => ML.libSetSubject(d.id, v)) } : null,
      ML.CAN_DOWNLOAD ? { label: t('lb_download'), fn: () => downloadDoc(d) } : null,
      { sep: true },
      { label: t('lb_delete'), danger: true, armed: true, fn: () => removeDoc(id) },
    ];
  }, el => { const [k, id] = ogId(el).split(':'); const x = k === 'g' ? groupById(id) : (docs || []).find(y => y.id === id); return x ? x.name : ''; });
  ML.addStrings({
    fr: { lb_s_mine: 'Mon ordre', lb_docs: 'Documents', lb_arrange: 'Ranger', lb_arr_hint: 'Glisse par la poignée ou utilise les flèches.', lb_arr_done: 'Terminé', lb_up: 'Monter', lb_down: 'Descendre' },
    en: { lb_s_mine: 'My order', lb_docs: 'Documents', lb_arrange: 'Arrange', lb_arr_hint: 'Drag by the handle or use the arrows.', lb_arr_done: 'Done', lb_up: 'Move up', lb_down: 'Move down' },
  });
  // B1 (3.115): the documents of one folder ('' = no folder) in the order shown, then numbered again after a move
  const flatList = () => !!(query || L().tag || L().kind);
  const setMine = () => { L().sort = 'mine'; const s = $('lb-sort'); if (s) s.value = 'mine'; };
  const shownIn = gid => matches(gid || '-').map(m => m.d);
  function placeDocs(ids) { ids.forEach((id, i) => { const x = (docs || []).find(y => y.id === id); if (x && x.order !== i) { x.order = i; putDoc(x).catch(() => {}); } }); }
  function moveBy(key, dir) {
    const [k, id] = key.split(':');
    if (k === 'g') { const g = groupById(id); if (!g) return; const ids = kidsOf(parentId(g)).map(x => x.id), i = ids.indexOf(id), j = i + dir; if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; ids.forEach((x, n) => { groupById(x).order = n; }); save(); }
    else { const x = (docs || []).find(y => y.id === id); if (!x) return; setMine(); const ids = shownIn(groupOf(x) ? x.group : '').map(y => y.id), i = ids.indexOf(id), j = i + dir; if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; placeDocs(ids); save(); }
    refresh(); renderSide();
    const b = tab.querySelector(`[data-lb-mv="${key}"][data-dir="${dir}"]`); if (b && !b.disabled) b.focus({ preventScroll: true });
  }
  // A folder: before / after another folder (same parent as it), or into one. A document: into a folder, or before / after
  // another document (it then takes that document's folder and the list switches to « My order »).
  const folderOk = (dragId, tid) => { const [k, id] = dragId.split(':'); return k !== 'g' || !underOf(id).has(tid); };
  ML.dragSort({
    root: () => (inLib() && !cur ? host : null), item: '[data-og-id]', id: ogId, anyZone: false,
    into: (dragId, tid) => { const [tk, tv] = tid.includes(':') ? tid.split(':') : ['z', tid]; if (tk === 'd') return false; return folderOk(dragId, tv); },
    order: (dragId, tid) => (dragId[0] === 'g' && tid[0] === 'g') || (dragId[0] === 'd' && tid[0] === 'd' && !flatList()),
    drop: (dragId, tid, where) => {
      const [k, id] = dragId.split(':'), target = tid.includes(':') ? tid.split(':')[1] : tid;
      L().arranged = true;
      if (k === 'd' && where !== 'into') {
        const x = (docs || []).find(y => y.id === id), tx = (docs || []).find(y => y.id === target); if (!x || !tx || x === tx) return;
        const gid = groupOf(tx) ? tx.group : '';
        if ((groupOf(x) ? x.group : '') !== gid) moveDoc(x, gid);
        setMine();
        placeDocs(ML.reorder(shownIn(gid).map(y => y.id), id, target, where));
        save(); refresh(); emit('lib:groups'); return;
      }
      if (where === 'into') {
        if (target && !groupById(target)) return;
        if (k === 'd') { const x = (docs || []).find(y => y.id === id); if (x && (x.group || '') !== target) { moveDoc(x, target); refresh(); emit('lib:groups'); } return; }
        const g = groupById(id); if (!g || underOf(id).has(target)) return;
        if (target) g.parent = target; else delete g.parent;
        g.order = 1e6; groupsChanged(); toast(t('lb_moved', { g: target ? groupById(target).name : t('lb_back') }), { key: 'lbmove' }); return;
      }
      const g = groupById(id), tg = groupById(target); if (!g || !tg || underOf(id).has(target)) return;
      const pid = parentId(tg);
      if (pid) g.parent = pid; else delete g.parent;
      ML.reorder(kidsOf(pid).map(x => x.id), id, target, where).forEach((x, i) => { groupById(x).order = i; });
      groupsChanged();
    },
  });
})();
