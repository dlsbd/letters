/* দাপ্তরিক পত্র — অফলাইন সহায়ক। নতুন সংস্করণে CACHE নাম বদলায়, পুরোনোটা মুছে যায়।
   ব্যবহারকারীর লেখা/সেটিং ব্রাউজারের localStorage-এ থাকে, এখানে নয়; তাই আপডেটে তা মোছে না। */
var CACHE = 'dls-letters-v1.1.2a';
var FILES = ['./', './index.html', './manifest.json', './dls-icon-192.png', './dls-icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('dls-letters-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var isPage = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (isPage) {
    /* পাতা: আগে ইন্টারনেট থেকে নতুনটা, না পেলে রাখা কপি */
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put('./index.html', cp); }); }
      return res;
    }).catch(function () { return caches.match('./index.html').then(function (r) { return r || caches.match('./'); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (r) {
    return r || fetch(req).then(function (res) {
      if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); }
      return res;
    });
  }));
});
