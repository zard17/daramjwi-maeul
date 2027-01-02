// 다람쥐 마을 오프라인 캐시. tools/make-sw.py 가 만든다 — 직접 고치지 않는다.
const CACHE = 'daramjwi-61f2a310b68b';
const FILES = ['css/app.css', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'index.html', 'js/art.js', 'js/engine.js', 'js/english/pics.js', 'js/english/read.js', 'js/english/report.js', 'js/english/scenes.js', 'js/english/sentences.js', 'js/english/words.js', 'js/firebase.js', 'js/games/addsub.js', 'js/games/alike.js', 'js/games/blocks.js', 'js/games/bridge.js', 'js/games/build.js', 'js/games/clap.js', 'js/games/count.js', 'js/games/diff.js', 'js/games/errand.js', 'js/games/floors.js', 'js/games/hidden.js', 'js/games/index.js', 'js/games/length.js', 'js/games/make.js', 'js/games/match.js', 'js/games/maze.js', 'js/games/memory.js', 'js/games/mirror.js', 'js/games/missing.js', 'js/games/more.js', 'js/games/onemore.js', 'js/games/order.js', 'js/games/pattern.js', 'js/games/rods.js', 'js/games/route.js', 'js/games/samech.js', 'js/games/sequence.js', 'js/games/shadow.js', 'js/games/shape.js', 'js/games/shellword.js', 'js/games/sort.js', 'js/games/split.js', 'js/games/sudoku.js', 'js/games/swap.js', 'js/games/table.js', 'js/games/treasure.js', 'js/games/views.js', 'js/games/weigh.js', 'js/games/wpair.js', 'js/games/wsplit.js', 'js/hangul.js', 'js/link.js', 'js/main.js', 'js/read.js', 'js/rng.js', 'js/screens.js', 'js/speech.js', 'js/store.js', 'js/sync.js', 'js/town.js', 'js/ui.js', 'js/wordart.js', 'js/words/a1.js', 'js/words/a2.js', 'js/words/a3.js', 'js/words/a4.js', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', ...FILES])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'daramjwi-fonts').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 서체(구글 폰트): 한 번 받으면 캐시에서
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('daramjwi-fonts').then(c => c.match(req).then(hit => hit || fetch(req).then(res => { c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // 앱 파일: 인터넷이 되면 새 것을 받고(캐시도 갱신), 안 되면 캐시에서
  e.respondWith(fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./'))));
});
