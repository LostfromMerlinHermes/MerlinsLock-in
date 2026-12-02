// What's new (one small panel per version, then re-readable from Settings → About) and Feedback (Idea / Bug).
// Add a new entry at the TOP of ENTRIES for each release; ENTRIES[0].v is the app version shown to the person
// and sent with feedback (keep it equal to VERSION in sw.js). Lines are short, one per point.
// Feedback goes to the Supabase table `feedback` (supabase/feedback.sql): insert only, nobody can read it but the owner.
// It sends the kind, the message, the app version and the screen size, nothing else. Offline, it waits in
// localStorage ('mli-feedback-q', this device only) and leaves later.
(() => {
  'use strict';
  const { $, S, on, t, esc } = ML;
  const CFG = window.MLI_CONFIG || {};
  const ENTRIES = [
    {
      v: '3.127.0', d: '2026-12-01',
      fr: {
        added: [
          'Today « le cap » : un choix du jour avec sa raison, deux autres dessous, et « Clore la journée » dès 19 h.',
          'Échéances sur Today, en règle des 14 prochains jours.',
          'Plan « le fil » : cartes Sans horaire, fil du jour, et blocs qui s’ouvrent sur place.',
          'Lecteur PDF : page blanche, sombre ou sépia, luminosité, contraste, zoom gardé par document.',
          'Premier lancement refait : un accueil en deux questions, et les outils proposés un par jour.',
          'Ce panneau et un espace pour envoyer une idée ou un bug.',
        ],
        fixed: [
          'Les tâches répétées changent de date quand on les coche.',
          'Le glisser des blocs du Plan s’aligne sur 15 minutes (5 avec Alt).',
          'Le site en ligne chargeait un app.js cassé.',
        ],
        removed: [
          'La vue Agenda pleine largeur (le Plan la remplace).',
          'Les cartes à réviser en grandes cartes sur Today : il reste une ligne discrète.',
        ],
      },
      en: {
        added: [
          'Today “le cap”: one pick for the day with its reason, two more below, and “Close the day” from 7 pm.',
          'Deadlines on Today, as a ruler of the next 14 days.',
          'Plan “le fil”: No time cards, a day thread, and blocks that open in place.',
          'PDF reader: white, dark or sepia page, brightness, contrast, zoom kept per document.',
          'First launch redone: a welcome with two questions, and tools offered one a day.',
          'This panel, and a way to send an idea or a bug.',
        ],
        fixed: [
          'Repeating tasks move their date when ticked.',
          'Dragging Plan blocks snaps to 15 minutes (5 with Alt).',
          'The online site was loading a broken app.js.',
        ],
        removed: [
          'The full-width Calendar view (Plan replaces it).',
          'Cards due as big cards on Today: a faint line is left.',
        ],
      },
    },
  ];
  const VERSION = ENTRIES[0].v;
  ML.APP_VERSION = VERSION;
  const SEEN = 'mli-wn-seen';
  const QKEY = 'mli-feedback-q';
  const MAX_LEN = 2000;
  const BASE = (CFG.supabaseUrl || '').replace(/\/$/, '');

  ML.addStrings({
    fr: {
      wn_h: 'Nouveautés', wn_link: 'Nouveautés', wn_added: 'Ajouté', wn_fixed: 'Corrigé', wn_removed: 'Retiré', wn_ver: 'Version {v}',
      wn_close: 'Fermer', wn_feedback: 'Envoyer un avis',
      fb_h: 'Avis', fb_link: 'Envoyer une idée ou un bug', fb_idea: 'Idée', fb_bug: 'Bug', fb_ph: 'Écris ici, en quelques mots.',
      fb_send: 'Envoyer', fb_note: 'Part avec ton message : la version de l’app et la taille de l’écran. Rien d’autre, pas d’e-mail.',
      fb_sent: 'Merci, c’est envoyé.', fb_wait: 'Gardé, il partira dès que tu es en ligne.', fb_empty: 'Écris quelques mots d’abord.',
      fb_pending: '{n} en attente d’envoi.',
    },
    en: {
      wn_h: 'What’s new', wn_link: 'What’s new', wn_added: 'Added', wn_fixed: 'Fixed', wn_removed: 'Removed', wn_ver: 'Version {v}',
      wn_close: 'Close', wn_feedback: 'Send feedback',
      fb_h: 'Feedback', fb_link: 'Send an idea or a bug', fb_idea: 'Idea', fb_bug: 'Bug', fb_ph: 'Write here, a few words is fine.',
      fb_send: 'Send', fb_note: 'Sent with your message: the app version and the screen size. Nothing else, no email.',
      fb_sent: 'Thanks, it’s sent.', fb_wait: 'Saved, it will go once you’re online.', fb_empty: 'Write a few words first.',
      fb_pending: '{n} waiting to send.',
    },
  });

  const lang = () => (S.lang === 'en' ? 'en' : S.lang === 'fr' ? 'fr' : ((navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en'));
  const getSeen = () => { try { return localStorage.getItem(SEEN); } catch (e) { return null; } };
  const setSeen = v => { try { localStorage.setItem(SEEN, v); } catch (e) {} };
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  // ---- What's new ----
  function panelHTML(entry) {
    const L = entry[lang()] || entry.en;
    const part = (k) => (L[k] && L[k].length) ? `<h4>${esc(t('wn_' + k))}</h4><ul>${L[k].map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    return `<div class="wn-head"><div><b>${esc(t('wn_h'))}</b><span class="hint">${esc(t('wn_ver', { v: entry.v }))}</span></div>
        <button type="button" class="ghost icon-only" data-wn-close aria-label="${esc(t('wn_close'))}">${X}</button></div>
      <div class="wn-body">${part('added')}${part('fixed')}${part('removed')}</div>
      <button type="button" class="link" data-wn-fb>${esc(t('wn_feedback'))}</button>`;
  }
  function closeWN() { const el = $('wn'); if (el) el.hidden = true; }
  function openWN() {
    let el = $('wn');
    if (!el) {
      el = document.createElement('aside'); el.id = 'wn'; el.className = 'wn-panel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', t('wn_h'));
      el.addEventListener('click', e => {
        if (e.target.closest('[data-wn-close]')) closeWN();
        else if (e.target.closest('[data-wn-fb]')) { closeWN(); openFB(); }
      });
      document.body.appendChild(el);
    }
    el.innerHTML = panelHTML(ENTRIES[0]);
    el.hidden = false;
    setSeen(VERSION);
  }
  ML.openWhatsNew = openWN;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const el = $('wn'); if (el && !el.hidden) closeWN(); } });

  on('started', () => {
    const seen = getSeen();
    if (seen == null) { setSeen(VERSION); return; } // a new device: nothing is new yet
    if (seen === VERSION) return;
    setTimeout(() => {
      if (document.querySelector('.overlay:not([hidden])')) { setTimeout(() => { if (!document.querySelector('.overlay:not([hidden])')) openWN(); }, 20000); return; }
      openWN();
    }, 3000);
  });

  // ---- Feedback ----
  const readQ = () => { try { const v = JSON.parse(localStorage.getItem(QKEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const writeQ = q => { try { if (q.length) localStorage.setItem(QKEY, JSON.stringify(q)); else localStorage.removeItem(QKEY); } catch (e) {} };
  const screenSize = () => Math.round(window.innerWidth) + 'x' + Math.round(window.innerHeight);

  let flushing = false;
  async function flush() {
    if (flushing || !BASE || !CFG.supabaseKey) return;
    flushing = true;
    try {
      let q = readQ();
      while (q.length) {
        const m = q[0];
        let r;
        try {
          r = await fetch(BASE + '/rest/v1/feedback', {
            method: 'POST',
            headers: { apikey: CFG.supabaseKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
            body: JSON.stringify({ kind: m.kind, message: m.message, app_version: m.app_version, screen: m.screen }),
          });
        } catch (e) { break; } // offline: keep it
        if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 408 && r.status !== 429)) { q = readQ(); q.shift(); writeQ(q); } // refused for good: drop it
        else break;
        q = readQ();
      }
    } finally { flushing = false; }
    refreshPending();
  }
  function refreshPending() {
    document.querySelectorAll('[data-fb-pending]').forEach(p => { const n = readQ().length; p.textContent = n ? t('fb_pending', { n }) : ''; });
  }
  function submit(kind, message) {
    message = String(message || '').trim().slice(0, MAX_LEN);
    if (!message) return false;
    const q = readQ(); q.push({ kind: kind === 'bug' ? 'bug' : 'idea', message, app_version: VERSION, screen: screenSize() });
    writeQ(q.slice(-10));
    flush().then(() => { ML.toast(t(readQ().length ? 'fb_wait' : 'fb_sent')); });
    return true;
  }
  addEventListener('online', flush);
  setInterval(flush, 5 * 60 * 1000);
  on('started', () => setTimeout(flush, 5000));

  function closeFB() { const el = $('fb'); if (el) el.hidden = true; }
  function openFB() {
    let el = $('fb');
    if (!el) {
      el = document.createElement('div'); el.id = 'fb'; el.className = 'overlay';
      el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-fb-close]')) closeFB(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) closeFB(); });
      document.body.appendChild(el);
    }
    let kind = 'idea';
    el.innerHTML = `<form class="sheet fb-sheet" role="dialog" aria-modal="true" aria-labelledby="fb-h">
      <div class="sheet-head"><h2 id="fb-h">${esc(t('fb_h'))}</h2>
        <button type="button" class="ghost icon-only" data-fb-close aria-label="${esc(t('wn_close'))}">${X}</button></div>
      <div class="seg-toggle" role="group" aria-label="${esc(t('fb_h'))}">
        <button type="button" data-kind="idea" aria-pressed="true">${esc(t('fb_idea'))}</button>
        <button type="button" data-kind="bug" aria-pressed="false">${esc(t('fb_bug'))}</button></div>
      <textarea rows="5" maxlength="${MAX_LEN}" placeholder="${esc(t('fb_ph'))}" aria-label="${esc(t('fb_h'))}"></textarea>
      <p class="hint">${esc(t('fb_note'))}</p>
      <p class="hint" data-fb-pending></p>
      <button type="submit" class="primary">${esc(t('fb_send'))}</button></form>`;
    const form = el.querySelector('form'), ta = el.querySelector('textarea');
    el.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => {
      kind = b.dataset.kind; el.querySelectorAll('[data-kind]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    });
    form.onsubmit = e => {
      e.preventDefault();
      if (submit(kind, ta.value)) closeFB(); else ML.toast(t('fb_empty'));
    };
    refreshPending();
    el.hidden = false;
    setTimeout(() => ta.focus(), 50);
  }
  ML.openFeedback = openFB;

  // ---- Settings → About ----
  ML.settingsSection({
    order: 96, cat: 'about',
    render: () => `<h3>${esc(t('wn_h'))}</h3><p class="hint">${esc(t('wn_ver', { v: VERSION }))}</p>
      <p class="legal-links"><button type="button" class="link" id="set-wn">${esc(t('wn_link'))}</button> · <button type="button" class="link" id="set-fb">${esc(t('fb_link'))}</button></p>`,
    bind: root => {
      const a = root.querySelector('#set-wn'), b = root.querySelector('#set-fb');
      if (a) a.onclick = () => { const s = $('settings'); if (s) s.hidden = true; openWN(); };
      if (b) b.onclick = () => { const s = $('settings'); if (s) s.hidden = true; openFB(); };
    },
  });
})();
