// Accounts and cloud sync through Supabase (plain fetch to its Auth and REST APIs, no library).
// Boot asks ML.auth.boot() first: it signs the user in (or shows the login screen) and picks the
// per-user storage key before state loads. Then the whole state object is synced as one JSON row.
(() => {
  'use strict';
  const { $, S, t, esc, on, emit, toast } = ML;

  ML.addStrings({
    fr: {
      auth_login: 'Se connecter', auth_signup: 'Créer un compte', auth_email: 'Adresse e-mail', auth_pw: 'Mot de passe', auth_pw_new: 'Nouveau mot de passe',
      auth_remember: 'Se souvenir de moi', auth_show: 'Afficher', auth_forgot: 'Mot de passe oublié ?', auth_guest: 'Continuer sans compte',
      auth_guest_d: 'Tes données restent seulement sur cet appareil.', auth_tagline: 'Connecte-toi pour retrouver ta progression sur tous tes appareils.',
      auth_sent: 'E-mail envoyé. Ouvre le lien reçu pour choisir un nouveau mot de passe.', auth_confirm: 'Presque fini : ouvre l’e-mail envoyé à {email} et touche le lien. Tu reviendras ici, déjà connecté. Pense à regarder dans les spams.',
      auth_confirm_ext: 'Presque fini : ouvre l’e-mail envoyé à {email} et touche le lien. Il ouvre l’app web ; ensuite, connecte-toi ici avec le même e-mail et mot de passe.',
      auth_resend: 'Renvoyer l’e-mail de confirmation', auth_resent: 'E-mail renvoyé. Il peut mettre une minute à arriver, et finir dans les spams.',
      auth_confirmed: 'Adresse confirmée. Bienvenue dans MerlinsLockIN.', auth_link_bad: 'Ce lien a expiré ou a déjà servi. Connecte-toi, ou renvoie l’e-mail de confirmation.',
      auth_reset_h: 'Choisis un nouveau mot de passe', auth_reset_ok: 'Mot de passe changé. Tu es connecté.', auth_wait: 'Un instant…',
      err_creds: 'Mot de passe incorrect, ou aucun compte avec cet e-mail.', auth_no_account: 'Pas encore de compte ? Crée-le avec cet e-mail',err_exists: 'Un compte existe déjà avec cet e-mail. Connecte-toi.', err_pw: 'Le mot de passe doit faire au moins 6 caractères.',
      err_net: 'Connexion impossible. Vérifie ta connexion internet.', err_rate: 'Trop de tentatives. Réessaie dans quelques minutes.', err_confirm: 'Regarde ta boîte mail : confirme d’abord ton adresse avec le lien reçu.',
      err_same: 'C’est déjà ton mot de passe.', err_no_user: 'Aucun compte avec cet e-mail.', auth_same_ok: 'C’est déjà ton mot de passe. Tu es connecté.',
      auth_expired: 'Ta connexion a expiré. Reconnecte-toi : tes données t’attendent.', auth_back: 'Retour à la connexion', auth_to_login: 'Se connecter avec cet e-mail',
      import_h2: 'Ajouter la progression faite sans compte ?', import_p2: 'Cet appareil garde {n} éléments faits sans compte. Tu peux les ajouter à ton compte. Rien n’est effacé.', import_later: 'Pas maintenant',
      err_email: 'Entre une adresse e-mail valide.', err_generic: 'Erreur : {msg}',
      set_account: 'Compte', acc_signed: 'Connecté : {email}', acc_guest: 'Tu utilises l’app sans compte : tes données restent sur cet appareil.',
      acc_sync_now: 'Synchroniser maintenant', acc_logout: 'Se déconnecter', acc_login: 'Se connecter / créer un compte', acc_last: 'Dernière synchro : {when}', acc_never: 'jamais',
      acc_delete: 'Supprimer mon compte', acc_deleted: 'Compte supprimé. Toutes tes données en ligne ont été effacées.', del_missing: 'La suppression de compte n’est pas encore activée sur le serveur. Contacte l’éditeur.',
      acc_conflict: '(copie de conflit)', acc_stale: 'Synchro impossible depuis un moment : tes changements restent sur cet appareil et partiront dès que la connexion au compte revient.',
      acc_guard: 'Synchro : une des deux copies avait perdu presque tout son contenu. Les deux ont été fusionnées pour ne rien perdre.',
      acc_danger: 'Compte : actions définitives',
      acc_relogin: 'Ta connexion au compte a expiré. Tes données sont sur cet appareil : reconnecte-toi pour les synchroniser.',
      acc_synced: 'Synchronisé', acc_sync_err: 'Synchro impossible pour l’instant. On réessaie bientôt.', acc_wipe: 'Effacer mes données du cloud', acc_wiped: 'Données du cloud effacées.',
      sy_ok: 'Synchronisé · {t}', sy_run: 'Synchronisation…', sy_off: 'Hors ligne · gardé sur cet appareil', sy_err: 'Synchro en échec · gardé sur cet appareil',
      sy_remote: 'Mis à jour depuis ton autre appareil',
      import_h: 'Importer la progression de cet appareil ?', import_p: 'Cet appareil a déjà des tâches, de l’XP et des sessions sans compte. Tu peux les mettre dans ton compte.',
      import_yes: 'Importer dans mon compte', import_no: 'Commencer à zéro',
    },
    en: {
      auth_login: 'Sign in', auth_signup: 'Create account', auth_email: 'Email address', auth_pw: 'Password', auth_pw_new: 'New password',
      auth_remember: 'Remember me', auth_show: 'Show', auth_forgot: 'Forgot password?', auth_guest: 'Continue without an account',
      auth_guest_d: 'Your data stays on this device only.', auth_tagline: 'Sign in to find your progress on all your devices.',
      auth_sent: 'Email sent. Open the link to choose a new password.', auth_confirm: 'Almost done: open the email sent to {email} and tap the link. You will come back here, already signed in. Check your spam folder too.',
      auth_confirm_ext: 'Almost done: open the email sent to {email} and tap the link. It opens the web app; then sign in here with the same email and password.',
      auth_resend: 'Send the confirmation email again', auth_resent: 'Email sent again. It can take a minute, and may land in spam.',
      auth_confirmed: 'Address confirmed. Welcome to MerlinsLockIN.', auth_link_bad: 'This link has expired or was already used. Sign in, or send the confirmation email again.',
      auth_reset_h: 'Choose a new password', auth_reset_ok: 'Password changed. You are signed in.', auth_wait: 'One moment…',
      err_creds: 'Wrong password, or no account with this email.', auth_no_account: 'No account yet? Create one with this email',err_exists: 'An account already exists with this email. Sign in instead.', err_pw: 'The password needs at least 6 characters.',
      err_net: "Can't connect. Check your internet connection.", err_rate: 'Too many attempts. Try again in a few minutes.', err_confirm: 'Check your inbox: confirm your address with the link we sent.',
      err_same: "That's already your password.", err_no_user: 'No account with this email.', auth_same_ok: "That's already your password. You're signed in.",
      auth_expired: 'Your sign-in expired. Sign in again: your data is waiting.', auth_back: 'Back to sign in', auth_to_login: 'Sign in with this email',
      import_h2: 'Add the progress made without an account?', import_p2: 'This device keeps {n} items made without an account. You can add them to your account. Nothing is deleted.', import_later: 'Not now',
      err_email: 'Enter a valid email address.', err_generic: 'Error: {msg}',
      set_account: 'Account', acc_signed: 'Signed in: {email}', acc_guest: "You're using the app without an account: your data stays on this device.",
      acc_sync_now: 'Sync now', acc_logout: 'Sign out', acc_login: 'Sign in / create account', acc_last: 'Last sync: {when}', acc_never: 'never',
      acc_delete: 'Delete my account', acc_deleted: 'Account deleted. All your online data was erased.', del_missing: 'Account deletion is not enabled on the server yet. Contact the publisher.',
      acc_conflict: '(conflict copy)', acc_stale: "Sync hasn't worked for a while: your changes stay on this device and will go up as soon as the account connection is back.",
      acc_guard: 'Sync: one of the two copies had lost almost everything. Both were merged so nothing is lost.',
      acc_danger: 'Account: permanent actions',
      acc_relogin: 'Your account sign-in expired. Your data is on this device: sign in again to sync it.',
      acc_synced: 'Synced', acc_sync_err: "Can't sync right now. Retrying soon.", acc_wipe: 'Delete my cloud data', acc_wiped: 'Cloud data deleted.',
      sy_ok: 'Synced · {t}', sy_run: 'Syncing…', sy_off: 'Offline · saved on this device', sy_err: 'Sync failed · saved on this device',
      sy_remote: 'Updated from your other device',
      import_h: "Import this device's progress?", import_p: 'This device already has tasks, XP and sessions without an account. You can move them into your account.',
      import_yes: 'Import into my account', import_no: 'Start fresh',
    },
  });

  const CFG = window.MLI_CONFIG || {};
  const ENABLED = !!(CFG.supabaseUrl && CFG.supabaseKey) && ML.CAN_DOWNLOAD && 'fetch' in window;
  const BASE = (CFG.supabaseUrl || '').replace(/\/$/, '');
  const SESS = 'mli-auth', GUEST_FLAG = 'mli-guest';
  let user = null, lastSync = null, pushT = null, applying = 0, freshLocal = false; // freshLocal: this device had no data for this account yet
  let pushing = 0; // debounced pushes in flight (for the sync indicator)

  /* ---------- Session storage: localStorage with "Remember me", sessionStorage without ---------- */
  function readSession() {
    try {
      const l = localStorage.getItem(SESS); if (l) return { s: JSON.parse(l), remember: true };
      const s = sessionStorage.getItem(SESS); if (s) return { s: JSON.parse(s), remember: false };
    } catch (e) {}
    return null;
  }
  function writeSession(s, remember) {
    try { localStorage.removeItem(SESS); sessionStorage.removeItem(SESS); if (s) (remember ? localStorage : sessionStorage).setItem(SESS, JSON.stringify(s)); } catch (e) {}
  }
  // premium comes from app_metadata, which only the server (SQL, or a payment webhook later) can set
  const norm = d => ({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600), user: { id: d.user.id, email: d.user.email, premium: !!(d.user.app_metadata && d.user.app_metadata.premium), owner: !!(d.user.app_metadata && d.user.app_metadata.owner) } });

  /* ---------- API ---------- */
  async function api(path, { method = 'GET', body, token, prefer, keepalive } = {}) {
    let r;
    try {
      r = await fetch(BASE + path, {
        method, keepalive: !!keepalive,
        headers: Object.assign({ apikey: CFG.supabaseKey, 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}, prefer ? { Prefer: prefer } : {}),
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) { const err = new Error('network'); err.net = true; throw err; }
    let data = null;
    try { const txt = await r.text(); data = txt ? JSON.parse(txt) : null; } catch (e) {}
    if (!r.ok) { const err = new Error((data && (data.msg || data.error_description || data.message || data.error)) || String(r.status)); err.status = r.status; err.code = data && (data.error_code || data.code); throw err; }
    return data;
  }
  // 3.135: Supabase's error_code first (the old text match showed « at least 6 characters » for « same password »)
  const CODES = { invalid_credentials: 'err_creds', invalid_grant: 'err_creds', email_not_confirmed: 'err_confirm', user_already_exists: 'err_exists', email_exists: 'err_exists',
    same_password: 'err_same', weak_password: 'err_pw', over_email_send_rate_limit: 'err_rate', over_request_rate_limit: 'err_rate', email_address_invalid: 'err_email',
    validation_failed: 'err_email', otp_expired: 'auth_link_bad', user_not_found: 'err_no_user', signup_disabled: 'err_generic' };
  function errText(e) {
    const m = String(e.message || '').toLowerCase();
    if (e.net) return t('err_net');
    if (e.code && CODES[e.code] && CODES[e.code] !== 'err_generic') return t(CODES[e.code]);
    if (e.status === 429 || m.includes('rate limit')) return t('err_rate');
    if (m.includes('invalid login')) return t('err_creds');
    if (m.includes('already registered') || m.includes('already been registered')) return t('err_exists');
    if (m.includes('different from the old')) return t('err_same');
    if (m.includes('at least 6') || m.includes('password should be at least')) return t('err_pw');
    if (m.includes('not confirmed')) return t('err_confirm');
    if (m.includes('email') && m.includes('invalid')) return t('err_email');
    return t('err_generic', { msg: e.message });
  }
  let sess = null, remember = true, refreshing = null;
  async function token(force) {
    if (!sess) throw new Error('signed out');
    if (force || sess.expires_at - 60 < Date.now() / 1000) {
      // one refresh at a time: the launch refresh may still be running when the first sync asks for a token
      // 3.135: another tab or panel may have refreshed already. Refresh tokens are single use, so take its newer
      // session from storage instead of spending a used token (which signed this window out).
      refreshing = refreshing || (async () => {
        const st = readSession();
        if (st && st.s && st.s.user && st.s.user.id === sess.user.id && st.s.refresh_token !== sess.refresh_token) {
          sess = st.s; user = sess.user;
          if (!force && sess.expires_at - 60 >= Date.now() / 1000) return;
        }
        const d = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: sess.refresh_token } });
        const was = sess && sess.user && sess.user.premium;
        sess = norm(d); user = sess.user; writeSession(sess, remember);
        if (was !== user.premium) emit('premium', user.premium);
      })().finally(() => { refreshing = null; });
      await refreshing;
    }
    return sess.access_token;
  }
  // Only these mean the saved session is no longer valid. A network failure, a paused or busy server (5xx, 540)
  // or a rate limit (429) keeps it: signing out then made people think their data was gone.
  const sessionDead = e => !e.net && (e.status === 400 || e.status === 401 || e.status === 403);
  function useSession(s, rem) {
    sess = s; remember = rem; user = s.user;
    writeSession(s, rem);
    try { localStorage.removeItem(GUEST_FLAG); } catch (e) {}
    const key = 'merlins-lockin-v2:u:' + user.id;
    try { freshLocal = !localStorage.getItem(key); } catch (e) {}
    ML.setStorageKey(key);
  }

  /* ---------- Three-way merge ----------
     Each device keeps a "base": the last state it agreed on with the cloud. When both sides changed since
     then, they are merged field by field: lists of items (tasks, notes, events, blocks, sessions…) are merged
     item by item, so an edit or deletion on one device never wipes what the other one added. */
  const LOCAL_ONLY = ['tab', 'section', 'compact', 'showAll', 'audio.open', 'notes.current', 'cal.month', 'cal.sel', 'planner.date', 'sport.tab', 'dayNight'];
  const COUNTERS = ['xp', 'econ.gold'];
  const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const keyOf = v => (isObj(v) ? (v.id != null ? 'id:' + v.id : v.at != null ? 'at:' + v.at : null) : null);
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  function setPath(o, p, v) { const ks = p.split('.'), last = ks.pop(); const tgt = ks.reduce((a, k) => (isObj(a[k]) ? a[k] : (a[k] = {})), o); if (v === undefined) delete tgt[last]; else tgt[last] = v; }
  // localWins: tie-break for plain values changed on both sides; noBase: first merge on this device (prefer the cloud)
  function merge3(base, L, R, localWins, path) {
    if (same(L, R)) return L;
    if (base !== undefined && same(base, L)) return R;
    if (base !== undefined && same(base, R)) return L;
    if (COUNTERS.includes(path) && typeof L === 'number' && typeof R === 'number') return typeof base === 'number' ? base + (L - base) + (R - base) : Math.max(L, R);
    if (isObj(L) && isObj(R)) {
      const out = {}, b = isObj(base) ? base : {};
      new Set([...Object.keys(L), ...Object.keys(R)]).forEach(k => {
        if (k === '_savedAt') return;
        const v = !(k in L) ? (k in b && same(b[k], R[k]) ? undefined : R[k]) : !(k in R) ? (k in b && same(b[k], L[k]) ? undefined : L[k]) : merge3(b[k], L[k], R[k], localWins, path ? path + '.' + k : k);
        if (v !== undefined) out[k] = v;
      });
      return out;
    }
    if (Array.isArray(L) && Array.isArray(R)) {
      const B = Array.isArray(base) ? base : [];
      const all = [...B, ...L, ...R];
      if (all.length && all.every(x => keyOf(x))) {
        const map = a => new Map(a.map(x => [keyOf(x), x]));
        const mb = map(B), ml = map(L), mr = map(R), out = [];
        const keys = [...new Set([...L.map(keyOf), ...R.map(keyOf)])];
        keys.forEach(k => {
          const inL = ml.has(k), inR = mr.has(k), inB = mb.has(k);
          // Items that carry an edit time (notes pages…): on a conflict, the most recently edited side wins
          const lu = inL && ml.get(k).updated, ru = inR && mr.get(k).updated;
          if (inL && inR) out.push(merge3(mb.get(k), ml.get(k), mr.get(k), typeof lu === 'number' && typeof ru === 'number' ? lu >= ru : localWins, path));
          else if (inL) { if (!inB || !same(mb.get(k), ml.get(k))) out.push(ml.get(k)); } // deleted on R: drop unless edited on L
          else if (!inB || !same(mb.get(k), mr.get(k))) out.push(mr.get(k));
        });
        if (all.every(x => x.id == null && typeof x.at === 'number')) out.sort((a, b) => a.at - b.at);
        return out;
      }
      if (all.every(x => x === null || typeof x !== 'object')) {
        const has = (a, x) => a.includes(x);
        return [...new Set([...L, ...R])].filter(x => (has(L, x) && has(R, x)) || !has(B, x));
      }
    }
    return localWins ? L : R;
  }
  // The same notebook page edited on two devices: the newer text stays in the page, the other one is
  // kept as a separate "conflict copy" page, so no writing is ever lost
  function rescueNotes(base, L, R, merged) {
    const pages = d => (d && d.notes && d.notes.pages) || [];
    const bm = new Map(pages(base).map(p => [p.id, p])), rm = new Map(pages(R).map(p => [p.id, p]));
    pages(L).forEach(lp => {
      const rp = rm.get(lp.id), bp = bm.get(lp.id); if (!rp || !merged.notes) return;
      const bh = bp ? bp.html : null;
      if (lp.html === rp.html || lp.html === bh || rp.html === bh) return; // not edited on both sides
      const kept = merged.notes.pages.find(p => p.id === lp.id); if (!kept) return;
      const loser = kept.html === lp.html ? rp : lp;
      merged.notes.pages.push(Object.assign({}, loser, { id: lp.id + '-c' + Date.now().toString(36), date: null, title: (loser.title || '') + ' ' + t('acc_conflict'), updated: Date.now() }));
    });
  }
  const baseKey = () => 'mli-sync-base:' + user.id;
  const getBase = () => { try { return JSON.parse(localStorage.getItem(baseKey())); } catch (e) { return null; } };
  const setBase = d => { try { localStorage.setItem(baseKey(), JSON.stringify(d)); } catch (e) {} };

  /* ---------- Cloud data ---------- */
  // remoteAt: _savedAt of the cloud row as last seen (null: no row yet).
  // ready: a pull succeeded this session. Until then NOTHING is pushed: a device that starts offline, slowly,
  // or with wiped storage must never send its (possibly empty) copy over the cloud one.
  // noRow: the last pull proved the account has no cloud row yet (only then may we create it).
  // hasRow (3.135): the last pull found a row. remoteAt alone can't say it: a row written before any local save had no
  // _savedAt, and such an account never pushed again (its data stayed on one device, the cloud kept the empty start).
  let remoteAt = null, hasRow = false, syncing = null, ready = false, noRow = false, staleWarned = false;
  // Rough size of a state, to spot a copy that lost most of its content
  const weight = d => !d ? 0 : ['tasks', 'sessions', 'parked', 'events', 'blocks'].reduce((a, k) => a + ((d[k] && d[k].length) || 0), 0)
    + ((d.notes && d.notes.pages && d.notes.pages.length) || 0) * 3 + ((d.sport && d.sport.workouts && d.sport.workouts.length) || 0) + Math.floor((+d.xp || 0) / 100);
  const looksWiped = (small, big) => weight(big) >= 8 && weight(small) < weight(big) * 0.4;
  async function pull() {
    const rows = await api('/rest/v1/lockin_data?select=data,updated_at&user_id=eq.' + user.id, { token: await token() });
    return rows && rows[0] ? rows[0] : null;
  }
  // Only overwrites the cloud row if nobody else changed it since we last saw it; otherwise merge first.
  async function push(keepalive, fromSync) {
    if (!user) return;
    clearTimeout(pushT); pushT = null;
    if (!ready && !fromSync) { if (!keepalive) await syncNow(false); return; } // never push blind: sync (pull + merge) first
    if (S._savedAt == null) S._savedAt = Date.now(); // the cloud row always carries a version, or no later push can match it
    const data = JSON.parse(JSON.stringify(S));
    const body = { data, updated_at: new Date().toISOString() };
    const ka = keepalive && JSON.stringify(body).length < 60000;
    if (!hasRow) {
      if (!noRow) return; // a row may exist that we haven't read: don't overwrite it
      await api('/rest/v1/lockin_data?on_conflict=user_id', { method: 'POST', body: Object.assign({ user_id: user.id }, body), token: await token(), prefer: 'resolution=merge-duplicates,return=minimal', keepalive: ka });
    } else {
      const match = remoteAt == null ? 'is.null' : 'eq.' + remoteAt; // a row from before 3.135 may have no version
      const rows = await api('/rest/v1/lockin_data?user_id=eq.' + user.id + '&data->>_savedAt=' + match + '&select=user_id', { method: 'PATCH', body, token: await token(), prefer: 'return=representation', keepalive: ka });
      if (keepalive) return; // the page is closing: the next sync settles it
      if (!rows || !rows.length) { if (!fromSync) await syncNow(false); return; } // the cloud moved on: merge, then push
    }
    if (keepalive) return;
    hasRow = true; remoteAt = data._savedAt; setBase(data);
    lastSync = Date.now(); renderStatus(); syncUi.done(null);
  }
  function syncNow(initial) {
    if (!user) return Promise.resolve(false);
    if (syncing) return syncing;
    syncing = doSync(initial).finally(() => { syncing = null; syncUi.render(); });
    syncUi.render();
    return syncing;
  }
  // Light check (3.100): the regular syncs (every 90 s, coming back to the app) first ask only for the cloud row's
  // _savedAt. When neither side changed since the last sync, nothing else is downloaded. Any doubt (no row, other
  // version, local change, error) takes the full path below, unchanged.
  async function unchanged() {
    if (!ready || freshLocal || remoteAt == null) return false;
    ML.flushSave && ML.flushSave();
    const base = getBase();
    if (!base || base._savedAt !== remoteAt || S._savedAt !== remoteAt) return false;
    try {
      const rows = await api('/rest/v1/lockin_data?select=saved:data->>_savedAt&user_id=eq.' + user.id, { token: await token() });
      return !!(rows && rows[0] && rows[0].saved != null && String(rows[0].saved) === String(remoteAt));
    } catch (e) { return false; }
  }
  async function doSync(initial) {
    try {
      if (!initial && await unchanged()) {
        lastSync = Date.now();
        try { localStorage.setItem('mli-sync-ok:' + user.id, String(Date.now())); } catch (e) {}
        renderStatus(); syncUi.done(null);
        return true;
      }
      const remote = await pull();
      ready = true;
      if (!remote) {
        remoteAt = null; hasRow = false; noRow = true;
        if (initial && freshLocal && guestNew(S)) { const choice = await askImport(false); guestAnswered(); if (choice) applyData(guestData()); }
        await push(false, true);
        noRow = false;
      } else {
        noRow = false; hasRow = true;
        const rd = isObj(remote.data) ? remote.data : {}, rAt = rd._savedAt || 0;
        remoteAt = rd._savedAt == null ? null : rAt;
        ML.flushSave && ML.flushSave(); // a change made a split second ago must be part of the comparison
        const base = getBase();
        // Safety net: a cloud copy that lost most of what this device holds is never taken as "everything was deleted"
        const remoteWiped = !freshLocal && looksWiped(rd, S), localWiped = !freshLocal && looksWiped(S, rd);
        if (remoteWiped || localWiped) {
          ML.snapshot && ML.snapshot('before-merge');
          const merged = merge3(undefined, JSON.parse(JSON.stringify(S)), rd, remoteWiped, ''); // union of both, nothing treated as deleted
          merged._savedAt = Date.now();
          applyData(merged); await push(false, true);
          toast(t('acc_guard'), { ms: 7000 });
        } else if (freshLocal) {
          // A device new to this account takes the cloud copy, plus anything done on it before this first sync
          // (minus the example tasks a fresh install starts with)
          const merged = JSON.parse(JSON.stringify(rd)); let added = 0;
          const addMissing = (from, to, key) => { const have = new Set((to[key] || []).map(keyOf)); (from[key] || []).forEach(x => { if (!x.sample && keyOf(x) && !have.has(keyOf(x))) { (to[key] = to[key] || []).push(x); added++; } }); };
          ['tasks', 'parked', 'events', 'blocks', 'sessions'].forEach(k => addMissing(S, merged, k));
          if (S.notes && merged.notes) addMissing(S.notes, merged.notes, 'pages');
          if ((+S.xp || 0) > (+merged.xp || 0)) { merged.xp = S.xp; added++; }
          if (!added) { applyData(rd); setBase(rd); }
          else { merged._savedAt = Date.now(); applyData(merged); await push(false, true); }
        } else if (rAt === S._savedAt) setBase(rd);
        else {
          const localChanged = !base || S._savedAt !== base._savedAt, remoteChanged = !base || rAt !== base._savedAt;
          if (!remoteChanged) { if (localChanged) await push(false, true); }
          else if (!localChanged) { applyData(rd); setBase(rd); syncUi.remote(); }
          else {
            const merged = merge3(base || undefined, JSON.parse(JSON.stringify(S)), rd, !!base && (S._savedAt || 0) > rAt, '');
            rescueNotes(base, S, rd, merged);
            merged._savedAt = Date.now();
            applyData(merged);
            await push(false, true);
            syncUi.remote();
          }
        }
        // 3.135: progress made on this device without an account used to stay hidden when the account already had a
        // cloud row (e.g. the row was made by the email link opened in another browser). Offer it, once per guest copy.
        if (initial && guestNew(S)) {
          const g = guestData(), choice = await askImport(true, guestMissing(g, S)); guestAnswered();
          if (choice) {
            ML.snapshot && ML.snapshot('before-merge');
            const src = Object.assign({}, g, { tasks: (g.tasks || []).filter(x => !x.sample) });
            const merged = merge3(undefined, JSON.parse(JSON.stringify(S)), src, true, ''); // union: nothing of either side is dropped
            merged._savedAt = Date.now(); applyData(merged); await push(false, true);
          }
        }
        lastSync = Date.now();
      }
      freshLocal = false;
      try { localStorage.setItem('mli-sync-ok:' + user.id, String(Date.now())); } catch (e) {}
      renderStatus(); syncUi.done(null);
      return true;
    } catch (e) {
      syncUi.done(e);
      // Tell the user once if the account hasn't synced for a day (e.g. the Supabase project is paused)
      let okAt = 0; try { okAt = +localStorage.getItem('mli-sync-ok:' + user.id) || 0; } catch (e2) {}
      if (okAt && Date.now() - okAt > 864e5 && !staleWarned) { staleWarned = true; toast(t('acc_stale'), { ms: 9000 }); }
      else if (!initial && !e.net) toast(t('acc_sync_err'));
      return false;
    }
  }
  function applyData(data) {
    applying++;
    data = Object.assign({}, data);
    LOCAL_ONLY.forEach(p => { const v = getPath(S, p); if (v !== undefined) { if (p.includes('.')) { const top = p.split('.')[0]; data[top] = Object.assign({}, data[top]); } setPath(data, p, v); } }); // keep what this screen shows
    ML.applyRemote(data);
    try { localStorage.setItem(ML.storageKey(), JSON.stringify(S)); } catch (e) {}
    setTimeout(() => { applying--; }, 3000); // saves triggered by re-rendering right after don't bounce back
  }
  const guestData = () => { try { return JSON.parse(localStorage.getItem(ML.GUEST_KEY)); } catch (e) { return null; } };
  const hasGuestData = () => { const g = guestData(); return !!(g && ((g.sessions && g.sessions.length) || g.xp > 0 || (g.tasks && g.tasks.some(x => !x.sample)))); };
  // Items of the guest copy that the account doesn't have yet
  function guestMissing(g, st) {
    if (!g) return 0; let n = 0;
    ['tasks', 'parked', 'events', 'blocks', 'sessions'].forEach(k => { const have = new Set((st[k] || []).map(keyOf)); (g[k] || []).forEach(x => { if (!x.sample && keyOf(x) && !have.has(keyOf(x))) n++; }); });
    const hp = new Set(((st.notes && st.notes.pages) || []).map(p => p.id)); ((g.notes && g.notes.pages) || []).forEach(p => { if (p.html && !hp.has(p.id)) n++; });
    return n;
  }
  const askedKey = () => 'mli-guest-asked:' + user.id;
  const guestNew = st => { if (!hasGuestData()) return false; const g = guestData(); try { if (localStorage.getItem(askedKey()) === String(g._savedAt)) return false; } catch (e) {} return guestMissing(g, st) > 0; };
  const guestAnswered = () => { const g = guestData(); try { localStorage.setItem(askedKey(), String(g && g._savedAt)); } catch (e) {} };

  on('saved', () => {
    if (!user || applying) return;
    clearTimeout(pushT);
    pushT = setTimeout(() => { pushing++; syncUi.render(); push().catch(e => syncUi.done(e)).finally(() => { pushing--; syncUi.render(); }); }, 4000);
  });
  addEventListener('pagehide', () => { if (user && pushT && ready) push(true).catch(() => {}); });
  document.addEventListener('visibilitychange', () => {
    if (!user) return;
    if (document.visibilityState === 'hidden' && pushT && ready) push(true).catch(() => {});
    if (document.visibilityState === 'visible') syncNow(false);
  });
  setInterval(() => { if (user && document.visibilityState === 'visible' && !pushT) syncNow(false); }, 90000);

  /* ---------- Login screen ---------- */
  function overlay() {
    let el = $('auth');
    if (!el) { el = document.createElement('div'); el.id = 'auth'; el.className = 'auth-screen'; document.body.appendChild(el); }
    el.hidden = false;
    return el;
  }
  const logoHtml = () => document.querySelector('.logo') ? document.querySelector('.logo').outerHTML : '';
  // Where email links (confirmation, password reset) bring people back: this page on the web app, else the web app
  // itself (the extension and localhost can't be opened from an email). The URL must be in Supabase's Redirect URLs.
  const backUrl = () => (location.protocol === 'https:' && !ML.IS_EXT ? location.href.split('#')[0] : (CFG.appUrl || location.href.split('#')[0]));
  // first: { msg, err, extra } shown when the screen opens (e.g. an expired email link)
  function showAuth(first) {
    return new Promise(resolve => {
      const el = overlay();
      el.classList.add('ml-plum'); // 3.122: the sign-in screen has the intro's own palette, whatever the world
      let mode = 'login';
      try { if (sessionStorage.getItem('mli-auth-mode') === 'signup') mode = 'signup'; sessionStorage.removeItem('mli-auth-mode'); } catch (e) {}
      // extra: 'signup' after a refused sign-in, a link to create the account with the same email (people tried "Sign in"
      // to sign up); 'resend' when the address still needs confirming, a button to send the confirmation email again
      const draw = (msg, isErr, extra) => {
        el.innerHTML = `<div class="auth-box" role="dialog" aria-modal="true" aria-labelledby="auth-h">
          <div class="auth-logo">${logoHtml()}</div>
          <h1 id="auth-h">Merlins<span>LockIN</span></h1>
          <p class="hint">${esc(t('auth_tagline'))}</p>
          <div class="seg-toggle" role="tablist">
            <button type="button" data-am="login" aria-pressed="${mode === 'login'}">${esc(t('auth_login'))}</button>
            <button type="button" data-am="signup" aria-pressed="${mode === 'signup'}">${esc(t('auth_signup'))}</button>
          </div>
          <form id="auth-form" novalidate>
            <label><span class="label">${esc(t('auth_email'))}</span><input type="email" name="email" autocomplete="email" required></label>
            <label><span class="label">${esc(t('auth_pw'))}</span><span class="pw-row"><input type="password" name="pw" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" minlength="6" required><button type="button" class="small ghost" id="auth-show">${esc(t('auth_show'))}</button></span></label>
            <label class="opt"><input type="checkbox" name="remember" checked> ${esc(t('auth_remember'))}</label>
            ${mode === 'signup' ? `<label class="opt consent"><input type="checkbox" name="terms"> <span>${t('consent', { terms: `<button type="button" class="link" data-legal="terms">${esc(t('consent_terms'))}</button>`, privacy: `<button type="button" class="link" data-legal="privacy">${esc(t('consent_privacy'))}</button>` })}</span></label>` : ''}
            <p class="auth-msg ${isErr ? 'err' : ''}" role="alert">${msg ? esc(msg) : ''}</p>
            ${extra === 'signup' ? `<button type="button" class="link auth-offer" id="auth-to-signup">${esc(t('auth_no_account'))}</button>` : ''}
            ${extra === 'resend' ? `<button type="button" class="link auth-offer" id="auth-resend">${esc(t('auth_resend'))}</button>` : ''}
            <button type="submit" class="primary">${esc(mode === 'login' ? t('auth_login') : t('auth_signup'))}</button>
            ${mode === 'login' ? `<button type="button" class="link" id="auth-forgot">${esc(t('auth_forgot'))}</button>` : ''}
          </form>
          <div class="auth-or"></div>
          <button type="button" class="ghost" id="auth-guest">${esc(t('auth_guest'))}</button>
          <small class="hint">${esc(t('auth_guest_d'))}</small>
          <p class="legal-links">${ML.legalLinks ? ML.legalLinks() : ''}</p>
        </div>`;
        const f = $('auth-form');
        setTimeout(() => f.email.focus(), 30);
        el.querySelectorAll('[data-am]').forEach(b => b.onclick = () => { mode = b.dataset.am; draw(); });
        $('auth-show').onclick = () => { f.pw.type = f.pw.type === 'password' ? 'text' : 'password'; };
        if ($('auth-to-signup')) $('auth-to-signup').onclick = () => { const em = f.email.value; mode = 'signup'; draw(); $('auth-form').email.value = em; setTimeout(() => $('auth-form').pw.focus(), 60); }; // after draw's own focus on the email
        if ($('auth-resend')) $('auth-resend').onclick = async () => {
          const email = f.email.value.trim();
          if (!/^\S+@\S+\.\S+$/.test(email)) { draw(t('err_email'), true, 'resend'); return; }
          try { await api('/auth/v1/resend?redirect_to=' + encodeURIComponent(backUrl()), { method: 'POST', body: { type: 'signup', email } }); draw(t('auth_resent'), false, 'resend'); }
          catch (e) { draw(errText(e), true, 'resend'); }
          $('auth-form').email.value = email;
        };
        $('auth-guest').onclick = () => { try { localStorage.setItem(GUEST_FLAG, '1'); } catch (e) {} el.hidden = true; resolve('guest'); };
        if ($('auth-forgot')) $('auth-forgot').onclick = async () => {
          const email = f.email.value.trim();
          if (!/^\S+@\S+\.\S+$/.test(email)) { draw(t('err_email'), true); return; }
          try { await api('/auth/v1/recover?redirect_to=' + encodeURIComponent(backUrl()), { method: 'POST', body: { email } }); draw(t('auth_sent')); }
          catch (e) { draw(errText(e), true); }
          $('auth-form').email.value = email;
        };
        f.onsubmit = async e => {
          e.preventDefault();
          const email = f.email.value.trim(), pw = f.pw.value, rem = f.remember.checked;
          if (!/^\S+@\S+\.\S+$/.test(email)) { draw(t('err_email'), true); return; }
          if (pw.length < 6) { draw(t('err_pw'), true); $('auth-form').email.value = email; return; }
          if (mode === 'signup' && !f.terms.checked) { draw(t('err_consent'), true); $('auth-form').email.value = email; return; }
          const btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = t('auth_wait');
          try {
            const d = mode === 'login'
              ? await api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password: pw } })
              : await api('/auth/v1/signup?redirect_to=' + encodeURIComponent(backUrl()), { method: 'POST', body: { email, password: pw, data: { terms_version: ML.LEGAL_VERSION, terms_accepted_at: new Date().toISOString() } } });
            // 3.135: signing up again with an address that has an account: Supabase answers like a new sign-up but with no
            // identity and sends no email. Said plainly, on the sign-in side (with « Forgot password? » under it).
            if (mode === 'signup' && d && !d.access_token && Array.isArray(d.identities) && !d.identities.length) {
              mode = 'login'; draw(t('err_exists'), true); $('auth-form').email.value = email; setTimeout(() => $('auth-form').pw.focus(), 60); return;
            }
            if (!d || !d.access_token) { // the address must be confirmed first: say where the link leads, offer to send it again
              mode = 'login'; draw(t(location.protocol === 'https:' && !ML.IS_EXT ? 'auth_confirm' : 'auth_confirm_ext', { email }), false, 'resend'); $('auth-form').email.value = email; return;
            }
            useSession(norm(d), rem);
            el.hidden = true; resolve('user');
          } catch (err) {
            const msg = errText(err);
            if (mode === 'signup' && msg === t('err_exists')) mode = 'login';
            draw(msg, true, mode === 'login' && msg === t('err_creds') ? 'signup' : msg === t('err_confirm') ? 'resend' : null); $('auth-form').email.value = email;
          }
        };
      };
      if (first) { draw(first.msg, first.err, first.extra); if (first.email) $('auth-form').email.value = first.email; } else draw();
    });
  }
  // Password reset link from the email lands here with a recovery session in the URL hash
  function showReset(d) {
    return new Promise(resolve => {
      const el = overlay();
      const draw = (msg, isErr) => {
        el.innerHTML = `<div class="auth-box"><div class="auth-logo">${logoHtml()}</div><h2>${esc(t('auth_reset_h'))}</h2>
          <form id="reset-form">${d.user && d.user.email ? `<p class="hint">${esc(d.user.email)}</p>` : ''}<label><span class="label">${esc(t('auth_pw_new'))}</span><span class="pw-row"><input type="password" name="pw" minlength="6" autocomplete="new-password" required><button type="button" class="small ghost" id="reset-show">${esc(t('auth_show'))}</button></span></label>
          <p class="auth-msg ${isErr ? 'err' : ''}" role="alert">${msg ? esc(msg) : ''}</p><button type="submit" class="primary">${esc(t('save'))}</button>
          <button type="button" class="link" id="reset-back">${esc(t('auth_back'))}</button></form></div>`;
        const f = $('reset-form'); setTimeout(() => f.pw.focus(), 30);
        $('reset-show').onclick = () => { f.pw.type = f.pw.type === 'password' ? 'text' : 'password'; };
        $('reset-back').onclick = () => { showAuth().then(resolve); };
        const done = msgKey => { useSession(norm(d), true); el.hidden = true; toast(t(msgKey)); resolve('user'); };
        f.onsubmit = async e => {
          e.preventDefault();
          const pw = f.pw.value; if (pw.length < 6) { draw(t('err_pw'), true); return; }
          const btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = t('auth_wait');
          try { await api('/auth/v1/user', { method: 'PUT', body: { password: pw }, token: d.access_token }); done('auth_reset_ok'); }
          catch (err) {
            // 3.135: the password they typed is already theirs: the link signed them in, so let them in (it showed « at least 6 characters »)
            if (err.code === 'same_password' || /different from the old/i.test(err.message)) { done('auth_same_ok'); return; }
            draw(errText(err), true);
          }
        };
      };
      draw();
    });
  }
  // existing: the account already has data (then « Not now », and the copy stays in Settings → Restore)
  function askImport(existing, n) {
    return new Promise(resolve => {
      const el = overlay();
      el.innerHTML = `<div class="auth-box" role="dialog" aria-modal="true" aria-labelledby="imp-h"><h2 id="imp-h">${esc(t(existing ? 'import_h2' : 'import_h'))}</h2><p class="hint">${esc(existing ? t('import_p2', { n }) : t('import_p'))}</p>
        <button type="button" class="primary" id="imp-yes">${esc(t('import_yes'))}</button><button type="button" class="ghost" id="imp-no">${esc(t(existing ? 'import_later' : 'import_no'))}</button></div>`;
      $('imp-yes').onclick = () => { el.hidden = true; resolve(true); };
      $('imp-no').onclick = () => { el.hidden = true; resolve(false); };
    });
  }

  /* ---------- Boot ---------- */
  async function boot() {
    if (!ENABLED) return 'guest';
    const hash = new URLSearchParams(location.hash.slice(1));
    if (hash.get('access_token')) {
      const d = { access_token: hash.get('access_token'), refresh_token: hash.get('refresh_token'), expires_in: +hash.get('expires_in') || 3600 };
      history.replaceState(null, '', location.pathname + location.search);
      try {
        const u = await api('/auth/v1/user', { token: d.access_token });
        d.user = u;
        if (hash.get('type') === 'recovery') return await showReset(d);
        useSession(norm(d), true); // email confirmation link: signed in straight away, welcomed once the app is up
        on('started', () => toast(t('auth_confirmed'), { ms: 6000 }));
        return 'user';
      } catch (e) {
        // 3.135: a link whose session can't be read used to fall through silently to the guest app
        if (!e.net) return await showAuth({ msg: t('auth_link_bad'), err: true, extra: 'resend' });
      }
    }
    // An email link that expired or was already used comes back with an error instead of a session
    if (hash.get('error_code') || hash.get('error_description')) {
      history.replaceState(null, '', location.pathname + location.search);
      return await showAuth({ msg: t('auth_link_bad'), err: true, extra: 'resend' });
    }
    const found = readSession();
    if (found) {
      sess = found.s; remember = found.remember; user = sess.user;
      // Refreshing at launch also picks up a new Premium status, but the app never waits more than 2 s for it
      // (a weak network held the whole page empty): past that it opens with the saved session and the refresh
      // finishes in the background.
      const refresh = token(true).then(() => 'ok', e => e);
      const r = await Promise.race([refresh, new Promise(res => setTimeout(() => res('slow'), 2000))]);
      if (r !== 'ok' && r !== 'slow' && sessionDead(r)) { const email = sess.user && sess.user.email; writeSession(null); sess = null; user = null; return await showAuth({ msg: t('auth_expired'), err: false, email }); }
      if (r === 'slow') refresh.then(e => {
        if (e === 'ok' || !sessionDead(e)) return;
        writeSession(null); // the session turned out to be dead after the app opened: offer to sign in again
        toast(t('acc_relogin'), { ms: 15000, action: { label: t('acc_login'), fn: () => location.reload() } });
      });
      if (user) { useSession(sess, remember); return 'user'; }
    }
    try { if (localStorage.getItem(GUEST_FLAG) === '1') return 'guest'; } catch (e) {}
    // 3.122: a device that never ran the app starts without an account; the welcome (intro.js) offers « I have an
    // account », which drops the guest flag and reloads here with sessionStorage 'mli-auth-mode'. A device that signed
    // out (mli-current-key is set) still gets the sign-in screen.
    try {
      const fresh = !['merlins-lockin-v2', 'merlins-lockin-v1', 'mli-current-key', SESS].some(k => localStorage.getItem(k) !== null) && !sessionStorage.getItem('mli-auth-mode');
      if (fresh) { localStorage.setItem(GUEST_FLAG, '1'); return 'guest'; }
    } catch (e) {}
    return await showAuth();
  }
  async function afterLoad() { if (user) { if (ML.loadState && ML.loadState() === 'corrupt') freshLocal = true; await syncNow(true); } }
  async function logout() {
    try { if (pushT) await push(); } catch (e) {}
    try { await api('/auth/v1/logout', { method: 'POST', token: sess && sess.access_token }); } catch (e) {}
    writeSession(null); user = null; sess = null;
    ML.setStorageKey(null);
    location.reload();
  }
  // Signed-in REST call for other modules (study rooms): ML.auth.rest('/rest/v1/…', { method, body, prefer })
  const rest = async (path, opts = {}) => api(path, Object.assign({}, opts, { token: await token() }));
  // After a manual recovery: read the cloud row's version, then write this device's state over it
  async function forcePush() {
    if (!user) return false;
    const remote = await pull();
    remoteAt = remote && remote.data && remote.data._savedAt != null ? remote.data._savedAt : null;
    noRow = !remote; hasRow = !!remote; ready = true;
    await push(false, true); noRow = false;
    return true;
  }
  const cloudCopy = async () => { if (!user) return null; const r = await pull(); return r ? r.data : null; };
  // Payments (premium.js): call an Edge Function as the signed-in user, and re-read app_metadata after a purchase
  const fn = async (name, body) => api('/functions/v1/' + name, { method: 'POST', body: body || {}, token: await token() });
  const refresh = async () => { if (!sess) return null; await token(true); return user; };
  ML.auth = { boot, afterLoad, get user() { return user; }, enabled: ENABLED, syncNow, merge3, rest, forcePush, cloudCopy, fn, refresh, errText };

  /* ---------- Sync indicator: a cloud in the header (signed in only) ----------
     ok (check) / run (syncing) / off (no network) / err (server); a tap shows the last sync time and "Sync now".
     A sync that brought another device's changes shows a short bubble at the top. */
  function makeSyncUi() {
    let err = null, popEl = null, flashT = null;
    const CLOUD = '<path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.3 4.4 4.4 0 0 0 7 18z"/>';
    const MARK = { ok: '<path class="sy-m" d="M9.6 13.6l1.9 1.9 3.4-3.6"/>', run: '<path class="sy-m" d="M14.8 12.2a3 3 0 0 1-5.3 1.7M9.2 13a3 3 0 0 1 5.3-1.7"/>', off: '<path d="M4 4l16 16"/>' };
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'ghost icon-only sync-btn'; btn.id = 'sync-btn'; btn.hidden = true;
    const anchor = $('settings-btn'); if (anchor) anchor.before(btn);
    const offline = () => navigator.onLine === false;
    const state = () => (syncing || pushing ? 'run' : err ? (err.net || offline() ? 'off' : 'err') : offline() ? 'off' : lastSync ? 'ok' : 'run');
    const hm = ts => new Date(ts).toLocaleTimeString(ML.locale(), { hour: '2-digit', minute: '2-digit' });
    const label = s => (s === 'ok' ? t('sy_ok', { t: hm(lastSync) }) : t('sy_' + s));
    function render() {
      btn.hidden = !user;
      if (!user) { closePop(); return; }
      const s = state();
      if (btn.dataset.sync !== s) { btn.dataset.sync = s; btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${CLOUD}${MARK[s] || MARK.off}</svg>`; }
      btn.title = label(s); btn.setAttribute('aria-label', label(s));
      if (popEl) fillPop();
    }
    function fillPop() {
      const s = state();
      popEl.innerHTML = `<b>${esc(label(s))}</b><small>${esc(user.email || '')}</small>
        <button type="button" class="small" data-sy="now"${s === 'run' ? ' disabled' : ''}>${esc(t('acc_sync_now'))}</button>`;
    }
    const outside = e => { if (popEl && !popEl.contains(e.target) && !btn.contains(e.target)) closePop(); };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); closePop(); } };
    function openPop() {
      popEl = document.createElement('div'); popEl.className = 'sync-pop'; popEl.setAttribute('role', 'dialog');
      const r = btn.getBoundingClientRect();
      popEl.style.top = Math.round(r.bottom + 8) + 'px'; popEl.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
      document.body.appendChild(popEl); fillPop();
      popEl.addEventListener('click', e => { if (e.target.closest('[data-sy="now"]')) { err = null; syncNow(false); } });
      addEventListener('click', outside, true); addEventListener('keydown', onKey, true); addEventListener('scroll', closePop, true);
    }
    function closePop() {
      if (!popEl) return;
      popEl.remove(); popEl = null;
      removeEventListener('click', outside, true); removeEventListener('keydown', onKey, true); removeEventListener('scroll', closePop, true);
    }
    btn.onclick = () => (popEl ? closePop() : openPop());
    function remote() {
      let el = $('sync-flash');
      if (!el) { el = document.createElement('div'); el.id = 'sync-flash'; el.className = 'sync-flash'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
      el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${esc(t('sy_remote'))}`;
      el.classList.add('on'); clearTimeout(flashT); flashT = setTimeout(() => el.classList.remove('on'), 3000);
    }
    addEventListener('online', () => { err = null; render(); if (user) syncNow(false); });
    addEventListener('offline', render);
    on('render', render);
    return { render, remote, done: e => { err = e || null; render(); } };
  }
  const syncUi = makeSyncUi();

  /* ---------- Settings: account section ---------- */
  function renderStatus() { const el = $('acc-status'); if (el) el.textContent = t('acc_last', { when: lastSync ? new Date(lastSync).toLocaleTimeString(ML.locale(), { hour: '2-digit', minute: '2-digit' }) : t('acc_never') }); }
  if (ENABLED) ML.settingsSection({
    order: 5,
    render: () => `<h3>${esc(t('set_account'))}</h3>${user
      ? `<p class="hint">${esc(t('acc_signed', { email: user.email }))}</p><p class="hint" id="acc-status"></p>
         <div class="backup-btns"><button type="button" class="small" id="acc-sync">${esc(t('acc_sync_now'))}</button>
         <button type="button" class="small ghost" id="acc-logout">${esc(t('acc_logout'))}</button></div>`
      : `<p class="hint">${esc(t('acc_guest'))}</p><button type="button" class="small primary" id="acc-login">${esc(t('acc_login'))}</button>`}`,
    bind: r => {
      renderStatus();
      if (r.querySelector('#acc-sync')) r.querySelector('#acc-sync').onclick = async () => { if (await syncNow(false)) toast(t('acc_synced')); };
      if (r.querySelector('#acc-logout')) r.querySelector('#acc-logout').onclick = logout;
      if (r.querySelector('#acc-login')) r.querySelector('#acc-login').onclick = () => { try { localStorage.removeItem(GUEST_FLAG); } catch (e) {} location.reload(); };
    },
  });
  // The irreversible account actions live in Settings → Advanced
  ML.settingsSection({
    order: 95, group: 'advanced',
    render: () => !user ? '' : `<h3>${esc(t('acc_danger'))}</h3>
      <div class="backup-btns"><button type="button" class="small ghost danger" id="acc-wipe">${esc(t('acc_wipe'))}</button>
      <button type="button" class="small ghost danger" id="acc-delete">${esc(t('acc_delete'))}</button></div>`,
    bind: r => {
      if (r.querySelector('#acc-wipe')) ML.armedButton(r.querySelector('#acc-wipe'), 'acc_wipe', async () => {
        try { await api('/rest/v1/lockin_data?user_id=eq.' + user.id, { method: 'DELETE', token: await token() }); toast(t('acc_wiped')); } catch (e) { toast(errText(e)); }
      });
      if (r.querySelector('#acc-delete')) ML.armedButton(r.querySelector('#acc-delete'), 'acc_delete', async () => {
        try {
          clearTimeout(pushT); pushT = null;
          await api('/rest/v1/rpc/delete_my_account', { method: 'POST', body: {}, token: await token() });
          try {
            [ML.storageKey(), 'mli-snaps:' + ML.storageKey(), 'mli-sync-base:' + user.id, 'mli-sync-ok:' + user.id].forEach(k => localStorage.removeItem(k));
            const priv = 'mli-private:' + ML.storageKey() + ':'; // health and screen time, kept out of the sync (focus.js)
            Object.keys(localStorage).filter(k => k.startsWith(priv)).forEach(k => localStorage.removeItem(k));
          } catch (e) {}
          writeSession(null); user = null; sess = null; ML.setStorageKey(null);
          toast(t('acc_deleted')); setTimeout(() => location.reload(), 1800);
        } catch (e) { toast(e.status === 404 ? t('del_missing') : errText(e)); }
      });
    },
  });
})();
