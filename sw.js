/* service worker — لا يخزّن الصوت أبداً، والبيانات تُجلب من الشبكة أولاً */
var VER = 'laithi-v2';
var SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(VER).then(function(c){ return c.addAll(SHELL).catch(function(){}); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== VER; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

function isData(url){ return /data\.b64\.\d|data\.json|meta\.json/.test(url); }
function isShell(url){ return /\/laithi\/($|index\.html|manifest\.webmanifest|icon-\d+\.png|icon-maskable-512\.png)/.test(url); }

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = req.url;
  if (url.indexOf('archive.org') >= 0 || url.indexOf('ia800') >= 0 || url.indexOf('ia600') >= 0) return; /* الصوت: شبكة فقط */
  if (isData(url)) {
    e.respondWith(fetch(req).then(function(r){
      var cp = r.clone();
      caches.open(VER).then(function(c){ c.put(req, cp); });
      return r;
    }).catch(function(){ return caches.match(req); }));
    return;
  }
  if (isShell(url) || req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function(r){
      var cp = r.clone();
      caches.open(VER).then(function(c){ c.put(req, cp); });
      return r;
    }).catch(function(){ return caches.match(req).then(function(m){ return m || caches.match('./index.html'); }); }));
  }
});
