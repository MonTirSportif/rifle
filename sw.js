/* MonTirSportif – site Carabine : fonctionnement hors connexion (application installable).
   À chaque modification importante du site, augmenter VERSION pour que les téléphones récupèrent la nouvelle version. */
var VERSION = 'mts-rifle-2026-12-07pt-sq-logoen-logodeit-logoes-logopt-somm-visuels-listes';
var PRECACHE = [
  "./",
  "img/icones.svg",
  "a-propos.html",
  "annonce.html",
  "bernard-dropsy.html",
  "c-est-nouveau.html",
  "christian-alquier.html",
  "disciplines.html",
  "epreuves/carabine-10m.html",
  "epreuves/carabine-300m-3x40.html",
  "epreuves/carabine-300m-arme-sport.html",
  "epreuves/carabine-300m-couche.html",
  "epreuves/carabine-300m-standard.html",
  "epreuves/carabine-50m-3x20.html",
  "epreuves/carabine-50m-3x40.html",
  "epreuves/carabine-50m-couche.html",
  "index.html",
  "la-position-a-genou.html",
  "la-position-couche.html",
  "la-position-debout.html",
  "le-lacher.html",
  "ma-categorie.html",
  "michel-bury.html",
  "navigation.html",
  "plan-du-site.html",
  "progression-pedagogique.html",
  "questions-frequentes.html",
  "reglage-de-la-carabine.html",
  "securite.html",
  "timer-match.html",
  "tir-et-sante.html",
  "offline.html",
  "pt/offline.html",
  "en/offline.html",
  "it/offline.html",
  "de/offline.html",
  "es/offline.html",
  "css/site.css?v=20261124b",
  "fonts/barlow-condensed-latin-600-normal.woff2",
  "fonts/barlow-condensed-latin-700-normal.woff2",
  "fonts/inter-latin-400-normal.woff2",
  "fonts/inter-latin-500-normal.woff2",
  "fonts/inter-latin-600-normal.woff2",
  "img/app/apple-touch-icon-v2.png",
  "img/app/icone-192-v2.png",
  "img/app/icone-512-v2.png",
  "img/cahiers-michel-bury.png",
  "img/coeur.png",
  "img/fftir-ecole-de-tir.png",
  "img/logo.png",
  "img/picto-actu.png",
  "img/picto-carabine-fftir.png",
  "img/picto-pistolet-fftir.png",
  "img/picto-sq.png",
  "img/picto-tar-fftir.png",
  "img/picto-thot.png",
  "img/sportquantum.png",
  "js/listen.js?v=20261207pt",
  "js/nav.js?v=20261208sq",
  "js/search.js?v=20261207pt",
  "js/share.js?v=20261207pt",
  "manifest.webmanifest"
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('mts-rifle-') === 0 && k !== VERSION; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function fromCache(req) {
  return caches.match(req).then(function (r) { return r || caches.match(req, { ignoreSearch: true }); });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return; /* Google, YouTube… : jamais interceptés */

  /* Pages : réseau d'abord (pour avoir la dernière version), sinon la copie enregistrée */
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return fromCache(req).then(function (r) { return r || caches.match(url.pathname.indexOf('/it/') >= 0 ? 'it/offline.html' : url.pathname.indexOf('/es/') >= 0 ? 'es/offline.html' : url.pathname.indexOf('/de/') >= 0 ? 'de/offline.html' : url.pathname.indexOf('/en/') >= 0 ? 'en/offline.html' : 'offline.html'); });
    }));
    return;
  }

  /* Fichiers (CSS, JS, images, polices) : la copie enregistrée tout de suite, mise à jour en arrière-plan */
  if (/\.(pdf|mp4)$/i.test(url.pathname)) return; /* gros documents : pas enregistrés */
  /* Une adresse exacte déjà enregistrée sert tout de suite. Une nouvelle adresse (ex. site.css?v=nouvelle)
     passe par le réseau : changer le ?v= d'un fichier le met donc à jour immédiatement. */
  e.respondWith(caches.match(req).then(function (cached) {
    var net = fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
    if (cached) { net.catch(function () {}); return cached; }
    return net.catch(function () { return caches.match(req, { ignoreSearch: true }); });
  }));
});
