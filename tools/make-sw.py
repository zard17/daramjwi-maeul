#!/usr/bin/env python3
"""sw.js(오프라인 캐시)를 다시 만든다. 웹 파일을 고친 뒤 올리기 전에 한 번 돌린다: python3 tools/make-sw.py
파일 목록과 내용 해시가 sw.js에 들어가므로, 파일이 바뀌면 캐시 이름이 바뀌어 새 버전이 깔린다."""
import hashlib, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = ['index.html', 'manifest.webmanifest']
for d in ('css', 'js', 'icons'):
    for base, _, names in os.walk(os.path.join(root, d)):
        for n in sorted(names):
            files.append(os.path.relpath(os.path.join(base, n), root).replace(os.sep, '/'))
files.sort()
h = hashlib.sha256()
for f in files:
    h.update(f.encode()); h.update(open(os.path.join(root, f), 'rb').read())
ver = h.hexdigest()[:12]
js = """// 다람쥐 마을 오프라인 캐시. tools/make-sw.py 가 만든다 — 직접 고치지 않는다.
const CACHE = 'daramjwi-%s';
const FILES = %s;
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
""" % (ver, '[' + ', '.join("'%s'" % f for f in files) + ']')
open(os.path.join(root, 'sw.js'), 'w', encoding='utf-8').write(js)
print('sw.js', ver, len(files), 'files')
