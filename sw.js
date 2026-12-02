// Service worker for the installed web app: app files load from cache first (works offline),
// fonts are cached the first time they load. Bump VERSION whenever app files change.
const VERSION = 'mli-v3.134.0';
const FILES = ['./', 'index.html', 'app.css', 'fonts.css', 'mini-view.js', 'core.js', 'strings.js', 'audio.js', 'app.js', 'daygrid.js', 'calendar.js', 'planner.js', 'plan.js', 'plantools.js', 'lists.js', 'place.js', 'mail.js', 'extras.js', 'dim.js','game.js', 'mathml.js', 'notes.js', 'organize.js', 'study.js', 'rooms.js', 'friends.js', 'library.js', 'learn.js', 'pdf.min.js', 'pdf.worker.min.js', 'notehelp.js',
  'juice.js', 'washi.js', 'codex.js', 'cartouche.js', 'observatory.js', 'evening.js', 'sanctuary.js', 'abyss.js', 'netrunner.js', 'sorcerer.js', 'neon.js', 'arcade.js', 'fog.js', 'neonfs.js', 'transitions.js', 'worldobj.js', 'lightplus.js','worlds.js', 'energy.js', 'sfx.js', 'focusplus.js', 'economy.js', 'companion.js', 'hood.js', 'expeditions.js', 'island-art.js', 'island.js', 'buildisle.js', 'refuge.js', 'subjects.js', 'share.js', 'lecture.js', 'mock.js', 'exams.js', 'nav.js', 'quick.js', 'guide.js', 'tour.js', 'intro.js', 'today.js', 'search.js', 'gestures.js', 'stats.js', 'focus.js', 'guard.js', 'health.js', 'tree-art.js', 'tree3d.js', 'tree.js', 'pause.html', 'pause.js', 'endscreen.js', 'legal.js', 'whatsnew.js', 'config.js', 'sync.js', 'premium.js', 'restore.js', 'push.js', 'usage.js', 'main.js',
  'world-aube.jpg', 'world-atelier.jpg', 'world-atelier-focus.jpg', 'world-atelier-pause.jpg', 'world-atelier-fin.jpg', 'world-tokyo.jpg', 'world-cartouche.jpg',
  'world-sanctuary.jpg', 'world-observatory.jpg', 'world-netrunner.jpg', 'world-arcade.jpg',
  'shop-observatory.jpg', 'shop-sorcerer.jpg', 'shop-atelier.jpg', 'shop-abyss.jpg', 'shop-netrunner.jpg', 'shop-neoncity.jpg', 'shop-tokyo.jpg', 'shop-arcade.jpg', 'shop-fog.jpg', 'shop-cartouche.jpg', 'shop-sanctuary.jpg',
  'site.webmanifest', 'icon32.png', 'icon192.png', 'icon512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Timer-end and evening-reminder notifications sent by the Supabase function send-push (push.js schedules it)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'MerlinsLockIN', {
    body: d.body || '', tag: d.tag || 'mli-timer', renotify: true, icon: 'icon192.png', badge: 'icon192.png', data: { url: d.tag === 'mli-evening' ? './?check=1' : './', evening: d.tag === 'mli-evening' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => 'focus' in c);
    const d = e.notification.data || {};
    if (open && d.evening) open.postMessage({ type: 'evening' });
    return open ? open.focus() : self.clients.openWindow(d.url || './');
  }));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !isFont) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      const net = fetch(e.request).then(res => {
        if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
