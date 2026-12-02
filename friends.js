// Friends (proposals/social-v1, Friends B; step D of « Friends, stats and Room »). Lives in the Room tab, under the room.
// Add a friend with their code or an invite link (no search by email). A request can be accepted, declined or cancelled;
// a friend can be removed. Each friend has their own level, « Sees »: Nothing (the default), Focus time, or More.
// What a friend reads is a summary this device publishes (friend_pub, one row per tier), never the synced data:
//   tier 1, Focus time: minutes per day for 62 days, and whether I am focusing now (and until when);
//   tier 2, More: the sessions of 62 days (start, length, subject name and colour, Flow), the day streak, the current subject.
// Never shared: task titles, notes, documents, energy, wellbeing, screen time. The server deletes a tier nobody may read
// any more (supabase/friends.sql), and removing a friend takes back both levels at once.
// Nothing is published before this page has synced once, so a new device never sends an empty summary over a good one.
(() => {
  'use strict';
  const { S, t, esc, on, save, toast, dayKey, today } = ML;
  const $ = id => document.getElementById(id);

  ML.addStrings({
    fr: {
      fd_title: 'Amis', fd_intro: 'Ajoute un ami avec son code. Rien n’est partagé tant que tu n’as pas choisi ce que chaque ami voit.',
      fd_code: 'Ton code', fd_copy: 'Copier', fd_link: 'Copier le lien', fd_copied: 'Copié', fd_new: 'Nouveau code', fd_new_done: 'Nouveau code : l’ancien ne marche plus.',
      fd_name: 'Ton nom pour tes amis', fd_add: 'Ajouter', fd_add_ph: 'Code d’un ami (6 caractères)', fd_add_h: 'Ajouter un ami',
      fd_from_link: 'Code reçu par un lien. Appuie sur Ajouter pour envoyer la demande.',
      fd_req: 'Demandes', fd_accept: 'Accepter', fd_decline: 'Refuser', fd_wants: 'veut être ton ami',
      fd_sent: 'Envoyée', fd_sent_code: 'Demande au code {c}', fd_waiting: 'en attente de réponse', fd_cancel: 'Annuler',
      fd_list: 'Tes amis', fd_none: 'Pas encore d’ami.', fd_sees: 'Voit', fd_lv0: 'Rien', fd_lv1: 'Temps de focus', fd_lv2: 'Plus',
      fd_lv_help: 'Temps de focus : tes minutes par jour et si tu es en focus. Plus : aussi tes sessions, ta série et la matière en cours. Jamais tes titres, notes ou documents.',
      fd_shares0: 'Ne partage rien avec toi', fd_focusing: 'En focus · encore {m}', fd_break: 'En pause', fd_week: 'Cette semaine : {d}', fd_week0: 'Rien cette semaine',
      fd_streak: 'Série : {n} jours', fd_remove: 'Retirer', fd_stop_all: 'Ne plus rien partager',
      fd_sent_ok: 'Demande envoyée.', fd_now_friends: 'Vous êtes amis.', fd_err: 'Amis indisponibles pour le moment.',
      fd_why_none: 'Aucun compte avec ce code.', fd_why_self: 'C’est ton propre code.', fd_why_already: 'Déjà amis, ou une demande attend.',
      fd_why_slow: 'Trop d’essais. Réessaie dans quelques minutes.', fd_why_full: 'Tu as déjà 50 amis, le maximum.', fd_why_their_full: 'Cette personne a déjà 50 amis.',
      fd_need_name: 'Choisis d’abord ton nom pour tes amis.', fd_signin: 'Connecte-toi pour ajouter des amis.', fd_friend: 'Ami',
      tg_title: 'En focus maintenant', tg_join: 'Rejoindre', tg_none: 'Aucun ami en focus en ce moment.', tg_task: 'Avec {n}',
      tg_with: 'Tu es en focus avec {n}.', tg_here: 'Avec toi : {n}', tg_joined_you: '{n} te rejoint.', tg_leave: 'Quitter', tg_left: 'encore {m}',
      tg_help: 'Rejoindre lance ton minuteur jusqu’à la fin du sien. Ton ami et les autres personnes de sa session voient ton nom.',
    },
    en: {
      fd_title: 'Friends', fd_intro: 'Add a friend with their code. Nothing is shared until you choose what each friend sees.',
      fd_code: 'Your code', fd_copy: 'Copy', fd_link: 'Copy link', fd_copied: 'Copied', fd_new: 'New code', fd_new_done: 'New code: the old one no longer works.',
      fd_name: 'Your name for friends', fd_add: 'Add', fd_add_ph: 'A friend’s code (6 characters)', fd_add_h: 'Add a friend',
      fd_from_link: 'Code from an invite link. Tap Add to send the request.',
      fd_req: 'Requests', fd_accept: 'Accept', fd_decline: 'Decline', fd_wants: 'wants to be your friend',
      fd_sent: 'Sent', fd_sent_code: 'Request to code {c}', fd_waiting: 'waiting for an answer', fd_cancel: 'Cancel',
      fd_list: 'Your friends', fd_none: 'No friends yet.', fd_sees: 'Sees', fd_lv0: 'Nothing', fd_lv1: 'Focus time', fd_lv2: 'More',
      fd_lv_help: 'Focus time: your minutes per day and whether you are focusing. More: also your sessions, your streak and the current subject. Never your titles, notes or documents.',
      fd_shares0: 'Shares nothing with you', fd_focusing: 'Focusing · {m} left', fd_break: 'On a break', fd_week: 'This week: {d}', fd_week0: 'Nothing this week',
      fd_streak: 'Streak: {n} days', fd_remove: 'Remove', fd_stop_all: 'Stop sharing with everyone',
      fd_sent_ok: 'Request sent.', fd_now_friends: 'You are friends.', fd_err: 'Friends are unavailable right now.',
      fd_why_none: 'No account has this code.', fd_why_self: 'This is your own code.', fd_why_already: 'Already friends, or a request is waiting.',
      fd_why_slow: 'Too many tries. Try again in a few minutes.', fd_why_full: 'You already have 50 friends, the most there can be.', fd_why_their_full: 'This person already has 50 friends.',
      fd_need_name: 'First choose your name for friends.', fd_signin: 'Sign in to add friends.', fd_friend: 'Friend',
      tg_title: 'Focusing now', tg_join: 'Join', tg_none: 'No friend is focusing right now.', tg_task: 'With {n}',
      tg_with: 'You are focusing with {n}.', tg_here: 'With you: {n}', tg_joined_you: '{n} joined you.', tg_leave: 'Leave', tg_left: '{m} left',
      tg_help: 'Join starts your timer until the end of theirs. Your friend and the others in their session see your name.',
    },
  });

  ML.defaults(() => ({ friends: { name: '', sent: {}, with: null } }));
  const F = () => S.friends;
  const me = () => ML.auth && ML.auth.user;
  const rest = (p, o) => ML.auth.rest(p, o);
  const rpc = (fn, body) => rest('/rest/v1/rpc/' + fn, { method: 'POST', body: body || {} });
  const APP = (window.MLI_CONFIG && window.MLI_CONFIG.appUrl) || 'https://lostfrommerlinhermes.github.io/MerlinsLock-in/';
  const DAYS = 62, MAX_SES = 300, POLL = 45000;
  const dur = m => (ML.fmtDur ? ML.fmtDur(Math.round(m)) : ML.fmtMins(m));
  const initials = n => { const w = (n || '?').trim().split(/\s+/); return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase() || '?'; };

  let code = null, links = [], names = {}, myLevels = {}, theirLevels = {}, pubs = {}, loaded = false, err = false, busy = false;
  let openId = null, pollT = null, synced = false, lastPub = '', pubT = null, fromLink = '';
  let together = [], seenWithMe = null; // focus_together rows I may read (my session, the one I joined); who was with me at the last load

  /* ---------- server ---------- */
  const uid = () => me() && me().id;
  const friends = () => links.filter(l => l.status === 'accepted').map(l => (l.a === uid() ? l.b : l.a));
  const received = () => links.filter(l => l.status === 'pending' && l.b === uid()).map(l => l.a);
  const sent = () => links.filter(l => l.status === 'pending' && l.a === uid()).map(l => l.b);
  // never made from the email address: friends would read part of it
  const myName = () => (F().name || (S.room && S.room.me) || '').trim().slice(0, 24);

  async function load() {
    if (!me() || busy) return;
    busy = true;
    try {
      const [c, l, lv, prof, tg] = await Promise.all([
        code || rpc('friend_code', { p_new: false }),
        rest('/rest/v1/friend_links?select=a,b,status,created_at&order=created_at.desc'),
        rest('/rest/v1/friend_levels?select=owner,viewer,level'),
        rest('/rest/v1/friend_profiles?select=user_id,name'),
        rest('/rest/v1/focus_together?select=anchor,member,name,state,ends_at&ends_at=gt.' + encodeURIComponent(new Date().toISOString())).catch(() => []),
      ]);
      together = tg || []; noticeJoins();
      code = c; links = l || []; names = {}; myLevels = {}; theirLevels = {};
      (prof || []).forEach(p => { names[p.user_id] = p.name; });
      (lv || []).forEach(x => { if (x.owner === uid()) myLevels[x.viewer] = x.level; else theirLevels[x.owner] = x.level; });
      const ids = friends().filter(id => theirLevels[id]);
      pubs = {};
      if (ids.length) {
        const rows = await rest('/rest/v1/friend_pub?select=user_id,tier,live,live_at,data,data_at&user_id=in.(' + ids.join(',') + ')');
        (rows || []).forEach(r => { (pubs[r.user_id] = pubs[r.user_id] || {})[r.tier] = r; });
      }
      // sent requests that became friendships (or were declined) are no longer « sent »
      const still = new Set(sent()); Object.keys(F().sent || {}).forEach(id => { if (!still.has(id)) delete F().sent[id]; });
      err = false; loaded = true;
      if (names[uid()] == null && myName()) await saveName(myName());
      else if (names[uid()] && !F().name) { F().name = names[uid()]; save(); }
    } catch (e) { err = true; }
    busy = false;
    paint(); paintTg();
    schedulePub();
  }
  async function saveName(n) {
    n = (n || '').trim().slice(0, 24); if (!n) return;
    F().name = n; save();
    await rest('/rest/v1/friend_profiles?on_conflict=user_id', { method: 'POST', body: { user_id: uid(), name: n }, prefer: 'resolution=merge-duplicates,return=minimal' });
    names[uid()] = n;
  }
  async function add(c) {
    c = (c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 6) return;
    if (!names[uid()]) { if (!myName()) { toast(t('fd_need_name')); return; } await saveName(myName()); }
    const r = await rpc('friend_request', { p_code: c });
    if (!r || !r.ok) { toast(t('fd_why_' + ((r && r.why) || 'none'))); return; }
    if (!r.accepted) { F().sent = F().sent || {}; F().sent[r.id] = c; save(); }
    fromLink = ''; toast(t(r.accepted ? 'fd_now_friends' : 'fd_sent_ok'));
    await load();
  }
  const unlink = id => rest(`/rest/v1/friend_links?or=(and(a.eq.${id},b.eq.${uid()}),and(a.eq.${uid()},b.eq.${id}))`, { method: 'DELETE', prefer: 'return=minimal' });
  async function setLevel(id, lv) {
    if (lv) await rest('/rest/v1/friend_levels?on_conflict=owner,viewer', { method: 'POST', body: { owner: uid(), viewer: id, level: lv }, prefer: 'resolution=merge-duplicates,return=minimal' });
    else await rest(`/rest/v1/friend_levels?owner=eq.${uid()}&viewer=eq.${id}`, { method: 'DELETE', prefer: 'return=minimal' });
    if (lv) myLevels[id] = lv; else delete myLevels[id];
    lastPub = ''; await publish();
  }
  async function stopAll() {
    await rest(`/rest/v1/friend_levels?owner=eq.${uid()}`, { method: 'DELETE', prefer: 'return=minimal' });
    await rest(`/rest/v1/friend_pub?user_id=eq.${uid()}`, { method: 'DELETE', prefer: 'return=minimal' }); // the server prunes too; this makes sure
    myLevels = {}; lastPub = '';
  }

  /* ---------- what I publish ---------- */
  const maxLevel = () => Object.values(myLevels).reduce((a, b) => Math.max(a, b), 0);
  function liveOf(tier) {
    const run = ML.running && ML.running(), o = { st: run ? (S.mode === 'focus' ? 'focus' : 'pause') : 'idle' };
    if (run) o.end = S.endAt;
    if (tier === 2 && run && S.mode === 'focus') {
      const task = (S.tasks || []).find(x => x.id === S.activeId), sub = task && task.subject && (S.subjects || []).find(x => x.id === task.subject);
      if (sub) o.sub = String(sub.name || '').slice(0, 40);
    }
    return o;
  }
  function dataOf(tier) {
    const from = Date.now() - DAYS * 86400000, list = (S.sessions || []).filter(s => s.mins >= 1 && (s.start || s.at) >= from);
    if (tier === 1) {
      const d = {}; list.forEach(s => { const k = dayKey(new Date(s.start || (s.at - s.mins * 60000))); d[k] = (d[k] || 0) + Math.round(s.mins); });
      return { v: 1, d };
    }
    const subs = [], idx = {};
    const ses = list.slice(-MAX_SES).map(s => {
      const x = { s: s.start || (s.at - s.mins * 60000), m: Math.round(s.mins) };
      const sub = s.subject && (S.subjects || []).find(y => y.id === s.subject);
      if (sub) { if (idx[sub.id] == null) { idx[sub.id] = subs.length; subs.push({ n: String(sub.name || '').slice(0, 40), c: String(sub.color || '').slice(0, 20) }); } x.j = idx[sub.id]; }
      if (ML.isFlow && ML.isFlow(s)) x.f = 1;
      return x;
    });
    const st = ML.streaks ? ML.streaks() : null;
    return { v: 1, ses, subs, streak: st ? { cur: st.cur, best: st.best } : null };
  }
  function schedulePub() { clearTimeout(pubT); pubT = setTimeout(() => publish().catch(() => {}), 1500); }
  async function publish() {
    if (!me() || !loaded) return;
    const top = maxLevel(); if (!top) return;
    if (!synced) { const ok = await ML.auth.syncNow(); if (ok !== true) return; synced = true; } // never a summary from an unsynced device
    const rows = []; for (let tier = 1; tier <= top; tier++) rows.push({ user_id: uid(), tier, live: liveOf(tier), data: dataOf(tier) });
    const sig = JSON.stringify(rows); if (sig === lastPub) return;
    await rest('/rest/v1/friend_pub?on_conflict=user_id,tier', { method: 'POST', body: rows, prefer: 'resolution=merge-duplicates,return=minimal' });
    lastPub = sig;
  }

  /* ---------- a friend's summary ---------- */
  function liveNow(id) {
    const p = pubs[id] || {}, r = p[2] || p[1]; if (!r || !r.live) return null;
    const L = r.live, fresh = Date.now() - new Date(r.live_at).getTime() < 4 * 3600000;
    if (L.st === 'focus' && L.end > Date.now()) return { st: 'focus', left: (L.end - Date.now()) / 60000, sub: L.sub };
    if (L.st === 'pause' && fresh && (!L.end || L.end > Date.now())) return { st: 'pause' };
    return null;
  }
  function friendSrc(id) {
    const p = pubs[id] || {}, d2 = p[2] && p[2].data, d1 = p[1] && p[1].data;
    if (d2 && Array.isArray(d2.ses)) return {
      key: 'f:' + id, own: false, energy: false,
      sessions: () => d2.ses.map(x => ({ start: x.s, mins: x.m, sub: x.j != null ? 'j' + x.j : null, flow: !!x.f })),
      subject: k => { const x = d2.subs && d2.subs[+String(k).slice(1)]; return x ? { name: x.n, color: x.c } : null; },
    };
    if (d1 && d1.d) return {
      key: 'f:' + id, own: false, energy: false, dayOnly: true, flow: false,
      sessions: () => Object.keys(d1.d).map(k => ({ start: ML.parseDay(k).getTime() + 12 * 3600000, mins: d1.d[k] })),
      subject: () => null,
    };
    return null;
  }
  function weekMins(id) {
    const src = friendSrc(id); if (!src) return null;
    const now = ML.parseDay(today()), mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    return src.sessions().filter(s => s.start >= mon.getTime()).reduce((a, s) => a + s.mins, 0);
  }
  function statusLine(id) {
    if (!theirLevels[id]) return t('fd_shares0');
    const L = liveNow(id); if (L) return L.st === 'focus' ? [t('fd_focusing', { m: dur(Math.max(1, L.left)) }), L.sub].filter(Boolean).join(' · ') : t('fd_break');
    const w = weekMins(id), st = pubs[id] && pubs[id][2] && pubs[id][2].data && pubs[id][2].data.streak;
    return [w ? t('fd_week', { d: dur(w) }) : t('fd_week0'), st && st.cur > 1 ? t('fd_streak', { n: st.cur }) : ''].filter(Boolean).join(' · ');
  }

  /* ---------- drawing ---------- */
  const host = () => $('friends-root');
  const armed = (attr, val, key) => `<button type="button" class="small ghost" ${attr}="${esc(val)}" data-arm="${key}">${esc(t(key))}</button>`;
  function html() {
    if (!me()) return '';
    if (!loaded) return `<section class="fd"><h3 class="fd-h">${esc(t('fd_title'))}</h3>${err ? `<p class="tx-aside">${esc(t('fd_err'))}</p>` : ''}</section>`;
    const fr = friends(), rq = received(), sn = sent();
    const name = id => names[id] || t('fd_friend');
    const av = (id, live) => `<span class="fd-av${live ? ' on ' + live.st : ''}" aria-hidden="true">${esc(initials(name(id)))}</span>`;
    const reqs = rq.length || sn.length ? `<div class="fd-block"><span class="label">${esc(t('fd_req'))}</span><ul class="fd-list">
      ${rq.map(id => `<li class="fd-row">${av(id)}<span class="fd-tx"><b>${esc(name(id))}</b><small>${esc(t('fd_wants'))}</small></span>
        <span class="fd-acts"><button type="button" class="small primary" data-faccept="${id}">${esc(t('fd_accept'))}</button>${armed('data-fdrop', id, 'fd_decline')}</span></li>`).join('')}
      ${sn.map(id => `<li class="fd-row">${`<span class="fd-av" aria-hidden="true">…</span>`}<span class="fd-tx"><b>${esc(t('fd_sent_code', { c: (F().sent || {})[id] || '······' }))}</b><small>${esc(t('fd_waiting'))}</small></span>
        <span class="fd-acts">${armed('data-fdrop', id, 'fd_cancel')}</span></li>`).join('')}</ul></div>` : '';
    const list = `<div class="fd-block"><span class="label">${esc(t('fd_list'))}${fr.length ? ' · ' + fr.length : ''}</span>
      ${fr.length ? `<ul class="fd-list">${fr.map(id => {
        const live = liveNow(id), open = openId === id, lv = myLevels[id] || 0, canOpen = !!friendSrc(id);
        return `<li class="fd-row fd-friend${open ? ' open' : ''}">
          <button type="button" class="fd-main" data-fopen="${id}" aria-expanded="${open}" ${canOpen ? '' : 'disabled'}>${av(id, live)}<span class="fd-tx"><b>${esc(name(id))}</b><small>${esc(statusLine(id))}</small></span></button>
          <label class="fd-sees"><span>${esc(t('fd_sees'))}</span><select data-flevel="${id}">${[0, 1, 2].map(n => `<option value="${n}" ${n === lv ? 'selected' : ''}>${esc(t('fd_lv' + n))}</option>`).join('')}</select></label>
          ${open ? `<div class="fd-open"><div class="fd-sx" id="fd-sx"></div><div class="fd-foot">${armed('data-fremove', id, 'fd_remove')}</div></div>` : ''}</li>`;
      }).join('')}</ul><p class="fd-help">${esc(t('fd_lv_help'))}</p>` : `<p class="tx-aside">${esc(t('fd_none'))} ${esc(t('fd_intro'))}</p>`}</div>`;
    const addBlock = `<div class="fd-block fd-add"><span class="label">${esc(t('fd_add_h'))}</span>
      <form class="sr-form" id="fd-add" autocomplete="off"><input type="text" id="fd-code-in" maxlength="8" placeholder="${esc(t('fd_add_ph'))}" autocapitalize="characters" spellcheck="false" value="${esc(fromLink)}"><button type="submit" class="small primary">${esc(t('fd_add'))}</button></form>
      ${fromLink ? `<p class="fd-help">${esc(t('fd_from_link'))}</p>` : ''}
      <div class="fd-me">
        <div class="fd-code"><small>${esc(t('fd_code'))}</small><b>${esc(code || '······')}</b></div>
        <div class="fd-acts"><button type="button" class="small ghost" data-fcopy>${esc(t('fd_copy'))}</button><button type="button" class="small ghost" data-flink>${esc(t('fd_link'))}</button>${armed('data-fnew', '1', 'fd_new')}</div>
      </div>
      <label class="field"><span>${esc(t('fd_name'))}</span><input type="text" id="fd-name" maxlength="24" value="${esc(F().name || names[uid()] || myName())}" ${myName() || names[uid()] ? '' : 'required'}></label>
      ${maxLevel() ? `<div>${armed('data-fstop', '1', 'fd_stop_all')}</div>` : ''}</div>`;
    return `<section class="fd"><h3 class="fd-h">${esc(t('fd_title'))}</h3>${err ? `<p class="tx-aside">${esc(t('fd_err'))}</p>` : ''}${reqs}${list}${addBlock}</section>`;
  }
  let lastHtml = '';
  function paint(force) {
    const el = host(); if (!el) return;
    const s = html(); if (!force && s === lastHtml) return;
    lastHtml = s;
    ML.keepInputs(el, () => { el.innerHTML = s; });
    const sx = $('fd-sx'); if (sx && openId && ML.statsMount) { const src = friendSrc(openId); if (src) ML.statsMount(sx, src); }
  }

  /* ---------- Focusing now: join a friend's session (focus_together, Room above the friends) ---------- */
  // Join starts my own timer until the end of theirs; my row tells them (and the others with them) my name.
  // Only a friend who gives me Focus time or more shows here, and the server refuses a join otherwise.
  const isLive = r => (r.state === 'focus' || r.state === 'pause') && new Date(r.ends_at).getTime() > Date.now();
  const withId = () => { const w = F().with; return w && w.end > Date.now() ? w.anchor : null; };
  const mates = anchor => together.filter(r => r.anchor === anchor && r.member !== uid() && isLive(r));
  function noticeJoins() {
    const ids = mates(uid()).map(r => r.member);
    if (seenWithMe) ids.filter(id => !seenWithMe.includes(id)).forEach(id => {
      const r = together.find(x => x.anchor === uid() && x.member === id); toast(t('tg_joined_you', { n: (r && r.name) || t('fd_friend') }));
    });
    seenWithMe = ids;
  }
  async function join(id) {
    const L = liveNow(id); if (!L || L.st !== 'focus') { await load(); return; }
    if (!ML.lockIn({ title: t('tg_task', { n: names[id] || t('fd_friend') }), mins: Math.max(1, Math.round(L.left)) })) return;
    F().with = { anchor: id, end: Date.now() + L.left * 60000 }; save();
    await rest('/rest/v1/focus_together?on_conflict=anchor,member', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal',
      body: { anchor: id, member: uid(), state: 'focus', ends_at: new Date(F().with.end).toISOString() } });
    await load();
  }
  async function leaveTg() {
    const w = F().with; if (!w) return;
    F().with = null; save();
    together = together.filter(r => !(r.anchor === w.anchor && r.member === uid())); paintTg();
    if (me()) await rest(`/rest/v1/focus_together?anchor=eq.${w.anchor}&member=eq.${uid()}`, { method: 'DELETE', prefer: 'return=minimal' }).catch(() => {});
  }
  function tgHtml() {
    if (!me() || !loaded) return '';
    const fr = friends().filter(id => theirLevels[id]), w = withId(), mine = mates(uid()), others = w ? mates(w) : [];
    if (!fr.length && !mine.length && !w) return '';
    const name = id => names[id] || t('fd_friend');
    const now = fr.map(id => ({ id, L: liveNow(id) })).filter(x => x.L && x.L.st === 'focus').sort((a, b) => b.L.left - a.L.left);
    const withLine = w ? `<div class="tg-with"><span>${esc(t('tg_with', { n: [name(w)].concat(others.map(r => r.name || t('fd_friend'))).join(', ') }))}</span><button type="button" class="small ghost" data-tgleave>${esc(t('tg_leave'))}</button></div>` : '';
    const hereLine = mine.length ? `<p class="tg-here">${esc(t('tg_here', { n: mine.map(r => r.name || t('fd_friend')).join(', ') }))}</p>` : '';
    const list = now.length ? `<ul class="fd-list">${now.map(({ id, L }) => `<li class="fd-row tg-row"><span class="fd-av on focus" aria-hidden="true">${esc(initials(name(id)))}</span>
        <span class="fd-tx"><b>${esc(name(id))}</b><small>${esc([L.sub, t('tg_left', { m: dur(Math.max(1, L.left)) })].filter(Boolean).join(' · '))}</small></span>
        ${w === id ? '' : `<button type="button" class="small" data-tgjoin="${id}">${esc(t('tg_join'))}</button>`}</li>`).join('')}</ul>${w ? '' : `<p class="fd-help">${esc(t('tg_help'))}</p>`}`
      : `<p class="tx-aside">${esc(t('tg_none'))}</p>`;
    return `<section class="fd tg"><h3 class="fd-h">${esc(t('tg_title'))}</h3>${withLine}${hereLine}${list}</section>`;
  }
  let lastTg = '';
  function paintTg() {
    const el = $('together-root'); if (!el) return;
    const s = tgHtml(); if (s === lastTg) return;
    lastTg = s; el.innerHTML = s;
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('#together-root button'); if (!b) return;
    try {
      if (b.dataset.tgjoin) await join(b.dataset.tgjoin);
      else if (b.hasAttribute('data-tgleave')) await leaveTg();
    } catch (err2) { toast(t('fd_err')); }
  });
  // My session ended (or a joined one ran out): my row goes, so nobody sees me there any more
  on('session', () => { if (F() && F().with) leaveTg(); });
  on('minute', () => { if (F() && F().with && !withId()) leaveTg(); if (S.tab === 'room') paintTg(); });

  /* ---------- events ---------- */
  document.addEventListener('submit', async e => {
    if (e.target.id !== 'fd-add') return;
    e.preventDefault();
    try { await add($('fd-code-in').value); } catch (err2) { toast(t('fd_err')); }
  });
  document.addEventListener('change', async e => {
    const el = e.target;
    try {
      if (el.id === 'fd-name') { await saveName(el.value); paint(true); }
      else if (el.dataset && el.dataset.flevel) { await setLevel(el.dataset.flevel, +el.value); paint(true); }
    } catch (err2) { toast(t('fd_err')); load(); }
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('#friends-root button'); if (!b) return;
    if (b.dataset.arm && !b.dataset.armed) { // first tap asks again; after 3 s it goes back
      b.dataset.armed = '1'; b.textContent = t('tap_again');
      setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = t(b.dataset.arm); } }, 3000);
      return;
    }
    const copy = txt => { try { navigator.clipboard.writeText(txt).then(() => toast(t('fd_copied'))).catch(() => {}); } catch (err2) {} };
    try {
      if (b.dataset.fopen) { openId = openId === b.dataset.fopen ? null : b.dataset.fopen; paint(true); return; }
      if (b.dataset.faccept) { await rpc('friend_accept', { p_from: b.dataset.faccept }); toast(t('fd_now_friends')); await load(); return; }
      if (b.dataset.fdrop || b.dataset.fremove) { const id = b.dataset.fdrop || b.dataset.fremove; await unlink(id); delete myLevels[id]; if (openId === id) openId = null; lastPub = ''; await load(); return; }
      if (b.hasAttribute('data-fcopy')) { if (code) copy(code); return; }
      if (b.hasAttribute('data-flink')) { if (code) copy(APP + '?friend=' + code); return; }
      if (b.hasAttribute('data-fnew')) { code = await rpc('friend_code', { p_new: true }); toast(t('fd_new_done')); paint(true); return; }
      if (b.hasAttribute('data-fstop')) { await stopAll(); paint(true); return; }
    } catch (err2) { toast(t('fd_err')); }
  });

  function startPoll() { clearInterval(pollT); pollT = setInterval(() => { if (S.tab === 'room' && document.visibilityState === 'visible') load(); }, POLL); }
  function reset() { code = null; links = []; names = {}; myLevels = {}; theirLevels = {}; pubs = {}; loaded = false; synced = false; lastPub = ''; openId = null; lastHtml = ''; together = []; seenWithMe = null; lastTg = ''; paintTg(); }
  on('tab', n => { if (n === 'room') { if (me()) { load(); startPoll(); } else paint(true); } else clearInterval(pollT); });
  on('timer', () => { if (me() && loaded) schedulePub(); });
  on('session', () => { if (me() && loaded) schedulePub(); });
  on('newday', () => { if (me() && loaded) schedulePub(); });
  on('lang', () => { paint(true); lastTg = ''; paintTg(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && me() && S.tab === 'room') load(); });

  // An invite link (…/?friend=CODE): the code waits in the Add field; nothing is sent until « Add » is tapped
  try {
    const q = new URLSearchParams(location.search), c = (q.get('friend') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (c.length === 6) {
      fromLink = c; q.delete('friend');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    }
  } catch (e) {}
  on('started', () => {
    if (me()) { load(); if (fromLink && ML.setTab) ML.setTab('room'); }
    else reset();
  });
  ML.Friends = { load, publish, friendSrc };
})();
