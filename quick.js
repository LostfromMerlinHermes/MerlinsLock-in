// Quick tools (3.58, redone in 3.119 from proposals/quick-tools: A1 B3 C2 D1 E). One sliders button in the header on
// every screen size opens a small panel sized to its content (a popover under the button on a computer, a bottom sheet
// on phones and the side panel). It holds two things: the look in one tap (the current World or a Plain palette, then
// the accent) and one field to keep a thought, in Inbox or in today's Notes page. The calculator and translate live in
// Study › Tools; the phone sound player is reached from the music button (here too, next to mute, on phones).
(() => {
  'use strict';
  const { $, S, t, esc, on } = ML;

  ML.addStrings({
    en: { qt_title: 'Quick tools', qt_look_set: 'Settings', qt_keep_h: 'Keep a thought', qt_keep_ph: 'An idea for later', qt_add: 'Keep', qt_to_inbox: 'Inbox', qt_to_notes: 'Notes', qt_note_ok: 'Added to today’s page.', qt_sound: 'Music and sound' },
    fr: { qt_title: 'Outils rapides', qt_look_set: 'Réglages', qt_keep_h: 'Garder une pensée', qt_keep_ph: 'Une idée pour plus tard', qt_add: 'Garder', qt_to_inbox: 'Inbox', qt_to_notes: 'Carnet', qt_note_ok: 'Ajouté à la page du jour.', qt_sound: 'Musique et son' },
  });
  ML.defaults(() => ({ qtTo: 'inbox' }));

  const root = document.documentElement, mq = matchMedia('(max-width: 899px)');
  const el = document.createElement('aside');
  el.className = 'qt'; el.id = 'quick'; el.hidden = true; el.setAttribute('aria-label', 'Quick tools');
  const shade = document.createElement('div');
  shade.className = 'qt-shade'; shade.hidden = true;
  document.body.append(shade, el);
  const btn = $('quick-btn');
  let draft = '';

  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const CHEV = '<svg class="qt-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V6l10-2v11"/><circle cx="6.5" cy="17" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/></svg>';
  const to = () => (S.qtTo === 'notes' ? 'notes' : 'inbox');

  function html() {
    const mute = $('mute-btn');
    return `<header class="qt-head"><h2>${esc(t('qt_title'))}</h2>
        <button type="button" class="ghost icon-only qt-ph" data-qt="sound" aria-label="${esc(t('qt_sound'))}" title="${esc(t('qt_sound'))}">${NOTE}</button>
        <button type="button" class="ghost icon-only qt-ph qt-mute" data-qt="mute" aria-label="${esc(t('mute_all'))}" aria-pressed="${mute.getAttribute('aria-pressed')}">${mute.innerHTML}</button>
        <button type="button" class="ghost icon-only" data-qt="close" aria-label="${esc(t('close'))}">${X}</button></header>
      <section class="qt-sec"><div class="qt-row qt-sh"><span class="label">${esc(t('look_h'))}</span><button type="button" class="linkish qt-more" data-qt="settings">${esc(t('qt_look_set'))}${CHEV}</button></div>
        ${ML.lookSwatches(true)}${ML.sober() ? ML.lookAccents() : ''}</section>
      <form class="qt-sec" id="qt-keep" autocomplete="off"><div class="qt-row qt-sh"><label for="qt-keep-in" class="label">${esc(t('qt_keep_h'))}</label>
        <div class="seg-toggle qt-to" role="group" aria-label="${esc(t('qt_keep_h'))}">${['inbox', 'notes'].map(k => `<button type="button" data-qto="${k}" aria-pressed="${to() === k}">${esc(t('qt_to_' + k))}</button>`).join('')}</div></div>
        <div class="qt-row"><input type="text" id="qt-keep-in" maxlength="${to() === 'notes' ? 2000 : 140}" placeholder="${esc(t('qt_keep_ph'))}" value="${esc(draft)}"><button type="submit" class="small">${esc(t('qt_add'))}</button></div></form>`;
  }
  // On a computer the panel hangs under the button, its right edge on the button's
  function place() {
    if (mq.matches || !btn) { el.style.top = el.style.right = ''; return; }
    const r = btn.getBoundingClientRect();
    el.style.top = Math.round(r.bottom + 8) + 'px';
    el.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
  }
  function render(focusSel) {
    el.innerHTML = html();
    if (btn) { btn.setAttribute('aria-label', t('qt_title')); btn.title = t('qt_title'); }
    if (focusSel) { const f = el.querySelector(focusSel); if (f) f.focus(); }
  }
  const isOpen = () => !el.hidden;
  function open() {
    render(); el.hidden = false; shade.hidden = false; place();
    if (btn) btn.setAttribute('aria-expanded', 'true');
    root.classList.add('qt-on'); ML.emit('gesture');
  }
  function close() { el.hidden = true; shade.hidden = true; if (btn) btn.setAttribute('aria-expanded', 'false'); root.classList.remove('qt-on'); }
  ML.quickTools = { open, close };
  if (btn) btn.onclick = () => (isOpen() ? close() : open());
  shade.onclick = close;

  const sel = b => (b.dataset.pal ? `[data-pal="${b.dataset.pal}"]` : b.dataset.acc ? `[data-acc="${b.dataset.acc}"]` : b.dataset.look ? `[data-look="${b.dataset.look}"]` : b.dataset.qto ? `[data-qto="${b.dataset.qto}"]` : null);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const q = b.dataset.qt;
    if (q === 'close') return close();
    if (q === 'settings') { close(); return ML.openSettings('look'); }
    if (q === 'sound') return ML.openSound && ML.openSound();
    if (q === 'mute') { $('mute-btn').click(); b.setAttribute('aria-pressed', $('mute-btn').getAttribute('aria-pressed')); return; }
    if (b.dataset.look === '0') { if (ML.sober()) ML.setSober(false); render(sel(b)); return; }
    if (b.dataset.pal) { ML.setSober(true, b.dataset.pal); render(sel(b)); return; }
    if (b.dataset.acc) { ML.setSober(true, null, b.dataset.acc); render(sel(b)); return; }
    if (b.dataset.qto) { S.qtTo = b.dataset.qto; ML.save(); render(sel(b)); }
  });
  el.addEventListener('input', e => { if (e.target.id === 'qt-keep-in') draft = e.target.value; });
  el.addEventListener('submit', e => {
    e.preventDefault();
    const i = $('qt-keep-in'), v = i.value.trim(); if (!v) return;
    if (to() === 'notes') { ML.notesAppend(`<p>${esc(v)}</p>`); ML.toast(t('qt_note_ok')); }
    else { $('park-input').value = v.slice(0, 140); $('park-form').requestSubmit(); }
    draft = ''; i.value = ''; i.focus();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); close(); if (btn) btn.focus(); } }, true);
  addEventListener('resize', () => { if (isOpen()) place(); });
  on('started', () => render());
  const reRender = () => { if (isOpen()) { const a = document.activeElement, f = a && el.contains(a) && a.tagName === 'BUTTON' ? sel(a) : null; render(f); } };
  on('premium', reRender); on('lang', reRender); on('sober', reRender); on('world', reRender); on('mood', reRender); on('remote', reRender);
  mq.addEventListener ? mq.addEventListener('change', close) : mq.addListener(close);
})();
