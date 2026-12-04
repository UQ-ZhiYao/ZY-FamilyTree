/*
 * Zenith Yield (枝叶 · ZY FamilyTree) — data store, available to every page as window.ZY
 * ---------------------------------------------------------------------------------------
 * Two back ends with one API:
 *   cloud : Supabase (sign-in with email + password, Postgres with row-level security,
 *           Storage for photos). Turned on by filling in zy-config.js.
 *   demo  : a sample family kept only in this browser (localStorage). No account needed.
 *
 * Every family has a family key (ZYF-…), every surname line a clan key (ZYC-…) and every
 * person a member key (ZYM-…). In the cloud these are created by the database and never change.
 */
(function () {
  'use strict';
  if (window.ZY) return;
  var SEED = {"schema":1,"family":{"name":"示例家族"},"people":{"father":{"id":"father","name":"父亲","nameEn":"Father","surname":"吴","sex":"m","birth":"1965-01-06","father":"grandpa","mother":"grandma","spouse":"mother"},"c3":{"id":"c3","name":"表哥","nameEn":"Cousin","surname":"","sex":"m","birth":"1990","father":"a1h","mother":"a1","spouse":null},"daughter":{"id":"daughter","name":"女儿","nameEn":"Daughter","surname":"吴","sex":"f","birth":"2024-09-30","father":"me","mother":"wife","spouse":null},"me":{"id":"me","name":"吴明","nameEn":"Ming","surname":"吴","sex":"m","birth":"1995-06-15","father":"father","mother":"mother","spouse":"wife"},"wife":{"id":"wife","name":"妻子","nameEn":"Wife","surname":"林","sex":"f","birth":"1999-03-08","father":"wf","mother":"wm","spouse":"me"},"mgrandma":{"id":"mgrandma","name":"外婆","nameEn":"Grandma","surname":"王","sex":"f","birth":"1940-08-27","father":null,"mother":null,"spouse":"mgrandpa"},"k1":{"id":"k1","name":"侄子","nameEn":"Nephew","surname":"吴","sex":"m","birth":"2018","father":"brother","mother":"brotherW","spouse":null},"son":{"id":"son","name":"儿子","nameEn":"Son","surname":"吴","sex":"m","birth":"2022-02-10","father":"me","mother":"wife","spouse":null},"u2":{"id":"u2","name":"二伯","nameEn":"2nd uncle","surname":"吴","sex":"m","birth":"1961","father":"grandpa","mother":"grandma","spouse":"u2w","partners":[{"id":"u2x","kind":"ex"}]},"sisterY":{"id":"sisterY","name":"妹妹","nameEn":"Younger sister","surname":"吴","sex":"f","birth":"2002","father":"father","mother":"mother","spouse":"sisterYh"},"k5":{"id":"k5","name":"堂侄","nameEn":"Cousin's son","surname":"吴","sex":"m","birth":"2010","father":"c1","mother":"c1w","spouse":null},"grandpa":{"id":"grandpa","name":"爷爷","nameEn":"Grandpa","surname":"吴","sex":"m","birth":"1935-10-12","father":null,"mother":null,"spouse":"grandma"},"c2":{"id":"c2","name":"堂姐","nameEn":"Cousin","surname":"吴","sex":"f","birth":"1988","father":"u1","mother":"u1w","spouse":null},"c1":{"id":"c1","name":"堂哥","nameEn":"Cousin","surname":"吴","sex":"m","birth":"1985","father":"u1","mother":"u1w","spouse":"c1w"},"wm":{"id":"wm","name":"岳母","nameEn":"Mother-in-law","surname":"张","sex":"f","birth":"1971","father":null,"mother":null,"spouse":"wf"},"mother":{"id":"mother","name":"母亲","nameEn":"Mother","surname":"陈","sex":"f","birth":"1968-12-24","father":"mgrandpa","mother":"mgrandma","spouse":"father"},"wsisk":{"id":"wsisk","name":"妻子的外甥女","nameEn":"Wife's niece","surname":"","sex":"f","birth":"2025","father":"wsish","mother":"wsis","spouse":null},"u2x":{"id":"u2x","name":"二伯的前妻","nameEn":"Uncle’s ex-wife","surname":"","sex":"f","birth":"1963","father":null,"mother":null,"spouse":null,"partners":[{"id":"u2","kind":"ex"}]},"grandma":{"id":"grandma","name":"奶奶","nameEn":"Grandma","surname":"李","sex":"f","birth":"1937-01-20","father":null,"mother":null,"spouse":"grandpa"},"wbw":{"id":"wbw","name":"舅嫂","nameEn":"Sister-in-law","surname":"","sex":"f","birth":"1997","father":null,"mother":null,"spouse":"wb"},"brotherW":{"id":"brotherW","name":"嫂子","nameEn":"Sister-in-law","surname":"","sex":"f","birth":"1995","father":null,"mother":null,"spouse":"brother"},"wbk":{"id":"wbk","name":"妻子的侄子","nameEn":"Wife's nephew","surname":"林","sex":"m","birth":"2023","father":"wb","mother":"wbw","spouse":null},"sisterO":{"id":"sisterO","name":"姐姐","nameEn":"Older sister","surname":"吴","sex":"f","birth":"1992","father":"father","mother":"mother","spouse":"sisterOh"},"mc1h":{"id":"mc1h","name":"表妹夫","nameEn":"Cousin's husband","surname":"","sex":"m","birth":"1999","father":null,"mother":null,"spouse":"mc1"},"k4":{"id":"k4","name":"外甥女","nameEn":"Niece","surname":"","sex":"f","birth":"2025","father":"sisterYh","mother":"sisterY","spouse":null},"c4b":{"id":"c4b","name":"堂姐","nameEn":"Cousin","surname":"吴","sex":"f","birth":"1987","father":"u2","mother":"u2x","spouse":null},"k6":{"id":"k6","name":"堂侄女","nameEn":"Cousin's daughter","surname":"吴","sex":"f","birth":"2013","father":"c1","mother":"c1w","spouse":null},"mc1":{"id":"mc1","name":"表妹","nameEn":"Cousin","surname":"陈","sex":"f","birth":"2001","father":"muncle","mother":"muncleW","spouse":"mc1h"},"wb":{"id":"wb","name":"大舅子","nameEn":"Brother-in-law","surname":"林","sex":"m","birth":"1996","father":"wf","mother":"wm","spouse":"wbw"},"k3":{"id":"k3","name":"外甥","nameEn":"Nephew","surname":"","sex":"m","birth":"2021","father":"sisterOh","mother":"sisterO","spouse":null},"k2":{"id":"k2","name":"侄女","nameEn":"Niece","surname":"吴","sex":"f","birth":"2020","father":"brother","mother":"brotherW","spouse":null},"a1":{"id":"a1","name":"大姑","nameEn":"Eldest aunt","surname":"吴","sex":"f","birth":"1959","father":"grandpa","mother":"grandma","spouse":"a1h"},"wsish":{"id":"wsish","name":"连襟","nameEn":"Brother-in-law","surname":"","sex":"m","birth":"2002","father":null,"mother":null,"spouse":"wsis"},"u1w":{"id":"u1w","name":"大伯母","nameEn":"Eldest aunt","surname":"","sex":"f","birth":"1958","father":null,"mother":null,"spouse":"u1"},"c1w":{"id":"c1w","name":"堂嫂","nameEn":"Cousin's wife","surname":"","sex":"f","birth":"1987","father":null,"mother":null,"spouse":"c1"},"c4":{"id":"c4","name":"堂哥","nameEn":"Cousin","surname":"吴","sex":"m","birth":"1992","father":"u2","mother":"u2w","spouse":null},"a1h":{"id":"a1h","name":"大姑丈","nameEn":"Eldest uncle","surname":"","sex":"m","birth":"1957","father":null,"mother":null,"spouse":"a1"},"u2w":{"id":"u2w","name":"二伯母","nameEn":"2nd aunt","surname":"","sex":"f","birth":"1962","father":null,"mother":null,"spouse":"u2"},"mac1k":{"id":"mac1k","name":"表侄","nameEn":"Cousin’s son","surname":"","sex":"m","birth":"2019","father":"mac1","mother":"mac1w","spouse":null},"maunt":{"id":"maunt","name":"姨妈","nameEn":"Aunt","surname":"陈","sex":"f","birth":"1965","father":"mgrandpa","mother":"mgrandma","spouse":"mauntH"},"mac1w":{"id":"mac1w","name":"表嫂","nameEn":"Cousin’s wife","surname":"","sex":"f","birth":"1991","father":null,"mother":null,"spouse":"mac1"},"u1":{"id":"u1","name":"大伯","nameEn":"Eldest uncle","surname":"吴","sex":"m","birth":"1957","father":"grandpa","mother":"grandma","spouse":"u1w"},"muncle":{"id":"muncle","name":"舅舅","nameEn":"Uncle","surname":"陈","sex":"m","birth":"1970","father":"mgrandpa","mother":"mgrandma","spouse":"muncleW"},"k9":{"id":"k9","name":"表外甥","nameEn":"Cousin's son","surname":"","sex":"m","birth":"2023","father":"mc1h","mother":"mc1","spouse":null},"wf":{"id":"wf","name":"岳父","nameEn":"Father-in-law","surname":"林","sex":"m","birth":"1969","father":null,"mother":null,"spouse":"wm"},"wsis":{"id":"wsis","name":"小姨子","nameEn":"Sister-in-law","surname":"林","sex":"f","birth":"2003","father":"wf","mother":"wm","spouse":"wsish"},"mauntH":{"id":"mauntH","name":"姨丈","nameEn":"Uncle","surname":"","sex":"m","birth":"1963","father":null,"mother":null,"spouse":"maunt"},"mac1":{"id":"mac1","name":"表哥","nameEn":"Cousin","surname":"","sex":"m","birth":"1990","father":"mauntH","mother":"maunt","spouse":"mac1w"},"sisterYh":{"id":"sisterYh","name":"妹夫","nameEn":"Brother-in-law","surname":"","sex":"m","birth":"2000","father":null,"mother":null,"spouse":"sisterY"},"brother":{"id":"brother","name":"哥哥","nameEn":"Older brother","surname":"吴","sex":"m","birth":"1994-07-15","father":"father","mother":"mother","spouse":"brotherW"},"sisterOh":{"id":"sisterOh","name":"姐夫","nameEn":"Brother-in-law","surname":"","sex":"m","birth":"1994","father":null,"mother":null,"spouse":"sisterO"},"mgrandpa":{"id":"mgrandpa","name":"外公","nameEn":"Grandpa","surname":"陈","sex":"m","birth":"1938-05-03","father":null,"mother":null,"spouse":"mgrandma"},"k7":{"id":"k7","name":"表侄","nameEn":"Cousin's son","surname":"","sex":"m","birth":"2016","father":"c3","mother":null,"spouse":null},"muncleW":{"id":"muncleW","name":"舅妈","nameEn":"Aunt","surname":"","sex":"f","birth":"1972","father":null,"mother":null,"spouse":"muncle"}},"photos":[{"id":"ph1","title":"春节团圆饭","album":"节日团聚","date":"2025-01-29","tags":["grandpa","father","me"],"path":""},{"id":"ph2","title":"祖屋门前","album":"老照片","date":"1975-06-01","tags":["grandpa","grandma"],"path":""},{"id":"ph3","title":"中秋赏月","album":"节日团聚","date":"2024-09-17","tags":["brother","sisterO","sisterY"],"path":""},{"id":"ph4","title":"全家出游","album":"旅行","date":"2023-12-20","tags":["father","mother","me","wife"],"path":""}],"log":[],"seedV":6};
  var CFG = window.ZY_CONFIG || {};
  // Accept the project URL in any common form: https://abc.supabase.co, …/rest/v1/, a trailing slash, or just the project ref.
  (function () {
    var u = String(CFG.supabaseUrl || '').trim();
    if (u && !/^https?:\/\//.test(u) && /^[a-z0-9]{10,}$/i.test(u)) u = 'https://' + u + '.supabase.co';
    u = u.replace(/\/+(rest|auth|storage|realtime)\/v1\/?.*$/i, '').replace(/\/+$/, '');
    CFG = { supabaseUrl: u, supabaseAnonKey: String(CFG.supabaseAnonKey || '').trim() };
  })();
  var K = { mode: 'zy-mode', family: 'zy-family', me: 'zy-me', demo: 'zy-demo-data', demoPh: 'zy-demo-photo:', snap: 'zy-snap', urls: 'zy-urls' };
  var BUCKET = 'family-media';
  var listeners = [];
  var state = { data: null, rev: 0, saving: 0, error: '', loaded: false, user: null, families: [], familyId: null, needFamily: false };
  var urlCache = {};
  var sb = null;
  var LP = {};
  var channel = null;
  var reloadTimer = null;
  var bc = null;
  try { bc = new BroadcastChannel('zy-data'); } catch (e) {}

  // ---------------------------------------------------------------- helpers
  function ls(k, v) {
    try {
      if (v === undefined) return window.localStorage.getItem(k);
      if (v === null) { window.localStorage.removeItem(k); return null; }
      window.localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function now() { return new Date().toISOString(); }
  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  var ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  function code(prefix, n) {
    var out = '';
    var buf = new Uint8Array(n);
    try { crypto.getRandomValues(buf); } catch (e) { for (var j = 0; j < n; j++) buf[j] = Math.random() * 256 | 0; }
    for (var i = 0; i < n; i++) out += ALPHA.charAt(buf[i] % 32);
    return prefix + out;
  }
  function emit() { state.rev++; listeners.slice().forEach(function (f) { try { f(state.rev); } catch (e) {} }); }
  function notifyTabs() { try { if (bc) bc.postMessage({ t: 'changed' }); } catch (e) {} }
  // ---------------------------------------------------------------- speed: last family snapshot + image links kept between pages
  // Every page is a fresh start, so the last copy of the family is kept on this device: pages draw from it at once
  // and a fresh copy is fetched quietly in the background. It is removed on sign-out.
  function snapSave(d) {
    try {
      if (!state.user || !state.familyId || !d) return;
      var s = clone(d);
      if (s.messages && s.messages.length > 200) s.messages = s.messages.slice(-200);
      ls(K.snap, JSON.stringify({ v: 1, uid: state.user.id, email: state.user.email || '', fid: state.familyId, families: state.families, at: Date.now(), d: s }));
    } catch (e) { ls(K.snap, null); }
  }
  function snapRead() {
    try {
      var s = JSON.parse(ls(K.snap) || 'null');
      if (!s || s.v !== 1 || !s.d || !s.uid || s.fid !== ls(K.family)) return null;
      return s;
    } catch (e) { return null; }
  }
  // Signed links for private photos: asked for in one batch, kept for a day and shared by every page.
  var URL_TTL = 24 * 3600;
  var urlWait = {};
  var urlTimer = null;
  function urlsLoad() {
    try {
      var m = JSON.parse(ls(K.urls) || '{}');
      var t = Date.now();
      Object.keys(m).forEach(function (k) { if (m[k] && m[k].until > t && m[k].u) urlCache[k] = { p: Promise.resolve(m[k].u), until: m[k].until, u: m[k].u }; });
    } catch (e) {}
  }
  function urlsSave() {
    try {
      var m = {};
      var t = Date.now();
      Object.keys(urlCache).forEach(function (k) { var h = urlCache[k]; if (h && h.u && h.until > t) m[k] = { u: h.u, until: h.until }; });
      ls(K.urls, JSON.stringify(m));
    } catch (e) {}
  }
  function urlFlush() {
    urlTimer = null;
    var paths = Object.keys(urlWait);
    if (!paths.length) return;
    var waiting = urlWait;
    urlWait = {};
    var done = function (map) {
      paths.forEach(function (pth) { var u = map[pth] || ''; if (!u) delete urlCache[pth]; else { urlCache[pth].u = u; } waiting[pth].forEach(function (f) { f(u); }); });
      urlsSave();
    };
    var one = function () {
      return Promise.all(paths.map(function (pth) {
        return q(sb.storage.from(BUCKET).createSignedUrl(pth, URL_TTL)).then(function (r) { return (r && r.signedUrl) || ''; }, function () { return ''; });
      })).then(function (us) { var m = {}; paths.forEach(function (pth, i) { m[pth] = us[i]; }); done(m); });
    };
    var st0 = sb && sb.storage && sb.storage.from(BUCKET);
    if (!st0 || !st0.createSignedUrls) { one(); return; }
    q(st0.createSignedUrls(paths, URL_TTL)).then(function (rows) {
      var m = {};
      (rows || []).forEach(function (r) { if (r && r.path && r.signedUrl && !r.error) m[r.path] = r.signedUrl; });
      if (!Object.keys(m).length && paths.length) return one();
      done(m);
    }, one);
  }
  // ---------------------------------------------------------------- phone notifications (Web Push)
  function isIOS() { try { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); } catch (e) { return false; } }
  function standalone() { try { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) { return false; } }
  function pushSupport() {
    if (!('serviceWorker' in navigator)) return 'unsupported';
    if (!('PushManager' in window) || !('Notification' in window)) return isIOS() && !standalone() ? 'install' : 'unsupported';
    return 'ok';
  }
  function b64u(s) { var pad = '='.repeat((4 - s.length % 4) % 4); var b = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/')); var u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function pushReg() { return navigator.serviceWorker.getRegistration().then(function (r) { return r || navigator.serviceWorker.ready; }); }
  function pushSub() { return pushReg().then(function (r) { return r && r.pushManager ? r.pushManager.getSubscription() : null; }).catch(function () { return null; }); }
  function pushSaveSub(sub) {
    var j = sub.toJSON();
    return q(sb.rpc('zy_push_save', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_ua: navigator.userAgent || '' }));
  }
  // Signing out: this phone stops getting the account's notifications. The phone's own subscription is kept, so the
  // next person who signs in here is set up straight away (making a new one can need a tap on iPhone).
  function pushDropHere() {
    return pushSub().then(function (sub) {
      if (!sub || !sb || !state.user) return;
      return q(sb.rpc('zy_push_drop', { p_endpoint: sub.endpoint })).catch(function () {});
    }).catch(function () {});
  }
  // Notifications are always on for a signed-in phone (people turn them off in the phone's own settings).
  // Every time the app opens: if permission is already given, make sure this phone is subscribed and registered to
  // whoever is signed in. Also on the first tap (iPhone allows asking, and sometimes subscribing, only from a tap).
  function pushEnsure() {
    if (mode() !== 'cloud' || !state.user || pushSupport() !== 'ok') return;
    var perm = 'default';
    try { perm = Notification.permission; } catch (e) {}
    if (perm === 'denied') return;
    if (perm === 'granted') ZY.pushOn().catch(function () {});
    if (state.pushArmed) return;
    state.pushArmed = true;
    var done = false;
    var go = function () {
      if (done) return;
      done = true;
      ['click', 'touchend', 'keydown'].forEach(function (ev) { document.removeEventListener(ev, go, true); });
      try { if (Notification.permission === 'denied' || mode() !== 'cloud' || !state.user) return; } catch (e) { return; }
      ZY.pushOn().catch(function () {});
    };
    ['click', 'touchend', 'keydown'].forEach(function (ev) { document.addEventListener(ev, go, true); });
  }
  function errMsg(e) { return (e && (e.message || e.error_description || e.msg)) || String(e); }
  // shrink a picture for upload: halve in steps with high-quality smoothing so it stays sharp
  function resize(file, max, quality) {
    return new Promise(function (res, rej) {
      var img = new Image();
      var u = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        var w = Math.max(1, Math.round(img.naturalWidth * s));
        var h = Math.max(1, Math.round(img.naturalHeight * s));
        var src = img, sw = img.naturalWidth, sh = img.naturalHeight;
        while (sw / 2 >= w * 1.2) {
          var hw = Math.round(sw / 2), hh = Math.round(sh / 2);
          var hc = document.createElement('canvas');
          hc.width = hw; hc.height = hh;
          var hg = hc.getContext('2d');
          hg.imageSmoothingEnabled = true; hg.imageSmoothingQuality = 'high';
          hg.drawImage(src, 0, 0, hw, hh);
          src = hc; sw = hw; sh = hh;
        }
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        var g = c.getContext('2d');
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
        g.drawImage(src, 0, 0, w, h);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? res(b) : rej(new Error('Could not read this image')); }, 'image/jpeg', quality || 0.9);
      };
      img.onerror = function () { URL.revokeObjectURL(u); rej(new Error('Not an image')); };
      img.src = u;
    });
  }
  function blobToDataURL(blob) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result)); }; r.onerror = rej; r.readAsDataURL(blob); });
  }
  var PKINDS = { ex: 1, late: 1, wife: 1, partner: 1 };
  var FIELDS = ['name', 'nameEn', 'surname', 'surnameZh', 'sex', 'birth', 'death', 'nationality', 'hometown', 'city', 'job', 'phone', 'email', 'bio', 'privacy', 'father', 'mother', 'spouse'];
  var COLS = { name: 'name', nameEn: 'name_en', surname: 'surname', surnameZh: 'surname_zh', sex: 'sex', birth: 'birth', death: 'death', nationality: 'nationality', hometown: 'hometown', city: 'city', job: 'job', phone: 'phone', email: 'email', bio: 'bio', privacy: 'privacy', father: 'father_id', mother: 'mother_id', spouse: 'spouse_id' };
  function label(p) { return p ? (p.name || p.nameEn || '') : ''; }

  // ---------------------------------------------------------------- shared data shape
  // data = { family:{id,key,name,joinCode}, people:{id:person}, clans:{id:{id,key,surname}}, photos:[...], log:[...], accounts:[...] }
  function finish(d) {
    d.family = d.family || { id: 'demo', key: '', name: '' };
    d.people = d.people || {};
    d.clans = d.clans || {};
    d.photos = d.photos || [];
    d.log = d.log || [];
    d.accounts = d.accounts || [];
    d.messages = d.messages || [];
    var bySur = {};
    Object.keys(d.clans).forEach(function (k) { bySur[d.clans[k].surname] = d.clans[k]; });
    Object.keys(d.people).forEach(function (id) {
      var p = d.people[id];
      p.id = id;
      var c = p.clanId && d.clans[p.clanId] ? d.clans[p.clanId] : (p.surname ? bySur[p.surname] : null);
      p.clanId = c ? c.id : null;
      p.clanKey = c ? c.key : '';
    });
    return d;
  }

  // ---------------------------------------------------------------- demo back end
  function demoFix(d) {
    d.family = d.family || {};
    if (!d.family.key) d.family.key = code('ZYF-', 6);
    d.family.id = 'demo';
    d.clans = d.clans || {};
    var bySur = {};
    Object.keys(d.clans).forEach(function (k) { bySur[d.clans[k].surname] = k; });
    Object.keys(d.people || {}).forEach(function (id) {
      var p = d.people[id];
      if (!p.key) p.key = code('ZYM-', 8);
      var s = String(p.surname || '').trim().toUpperCase();
      p.surname = s;
      if (s && !bySur[s]) { var cid = 'c_' + code('', 8).toLowerCase(); d.clans[cid] = { id: cid, key: code('ZYC-', 6), surname: s }; bySur[s] = cid; }
      p.clanId = s ? bySur[s] : null;
      ['father', 'mother', 'spouse'].forEach(function (f) { if (p[f] && (!d.people[p[f]] || p[f] === id)) p[f] = null; });
    });
    Object.keys(d.people).forEach(function (id) {
      var p = d.people[id];
      if (p.spouse) { var q = d.people[p.spouse]; if (q.spouse && q.spouse !== id && d.people[q.spouse] && d.people[q.spouse].spouse === p.spouse) d.people[q.spouse].spouse = null; q.spouse = id; }
    });
    Object.keys(d.people).forEach(function (id) { var p = d.people[id]; if (p.spouse && d.people[p.spouse].spouse !== id) p.spouse = null; });
    // other partners (earlier marriage, late spouse, another wife, unmarried partner): kept on both people
    Object.keys(d.people).forEach(function (id) { var p = d.people[id]; var seen = {}; p.partners = (p.partners || []).filter(function (x) { if (!x || !x.id || x.id === id || !d.people[x.id] || x.id === p.spouse || !PKINDS[x.kind] || seen[x.id]) return false; seen[x.id] = 1; return true; }); });
    Object.keys(d.people).forEach(function (id) { d.people[id].partners.forEach(function (x) { var o = d.people[x.id]; if (!o.partners.some(function (y) { return y.id === id; })) o.partners.push({ id: id, kind: x.kind }); }); });
    (d.photos || []).forEach(function (ph) { if (!ph.key) ph.key = code('ZYP-', 8); ph.tags = (ph.tags || []).filter(function (t) { return d.people[t]; }); });
    return d;
  }
  function demoRead() {
    var d = null;
    try { var raw = ls(K.demo); d = raw ? JSON.parse(raw) : null; } catch (e) { d = null; }
    // a newer sample family replaces an older one (the demo only lives in this browser)
    if (!d || !d.people || d.seedV !== SEED.seedV) d = clone(SEED);
    d = demoFix(d);
    demoChatSeed(d);
    demoWrite(d);
    return d;
  }
  function demoWrite(d) {
    try { window.localStorage.setItem(K.demo, JSON.stringify(d)); } catch (e) { throw new Error('This browser has no room left for the demo family.'); }
  }
  function demoMutate(op, summary) {
    var d = demoRead();
    var r = op(d);
    demoFix(d);
    d.log = d.log || [];
    d.log.unshift({ at: now(), by: 'demo', what: summary });
    if (d.log.length > 200) d.log.length = 200;
    demoWrite(d);
    state.data = finish(d);
    return r;
  }

  // ---------------------------------------------------------------- cloud back end (Supabase)
  function cloudConfigured() { return !!(CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase && window.supabase.createClient); }
  function client() {
    if (!sb && cloudConfigured()) {
      sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      sb.auth.onAuthStateChange(function (ev, session) {
        var uid = session && session.user ? session.user.id : null;
        var was = state.user ? state.user.id : null;
        state.user = session && session.user ? { id: session.user.id, email: session.user.email || '' } : null;
        if (ev === 'PASSWORD_RECOVERY') { state.recovery = true; emit(); }
        if (uid !== was && ev !== 'INITIAL_SESSION') { state.loaded = false; load(true).catch(function () {}); }
      });
    }
    return sb;
  }
  function q(p) { return p.then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function fromMsg(m) { return { id: m.id, room: m.room || 'family', sender: m.sender, name: m.sender_name || '', body: m.body || '', photo: m.photo_path || '', kind: m.kind || 'text', extra: m.extra || {}, at: m.created_at, edited: m.edited_at || '', recalled: !!m.recalled }; }
  function fromRow(r) {
    var p = { id: r.id, key: r.member_key, clanId: r.clan_id, userId: r.user_id, createdBy: r.created_by || null, avatar: r.avatar_path || '', updatedAt: r.updated_at };
    Object.keys(COLS).forEach(function (k) { var v = r[COLS[k]]; p[k] = v === null || v === undefined ? (k === 'father' || k === 'mother' || k === 'spouse' ? null : '') : v; });
    return p;
  }
  function toRow(f) {
    var r = {};
    Object.keys(COLS).forEach(function (k) {
      if (f[k] === undefined) return;
      var v = f[k];
      if (k === 'father' || k === 'mother' || k === 'spouse') v = v ? v : null;
      else if (k === 'surname') v = String(v || '').trim().toUpperCase();
      else v = v === null ? '' : String(v);
      r[COLS[k]] = v;
    });
    return r;
  }
  function cloudLoad() {
    var c = client();
    return c.auth.getSession().then(function (r) {
      var s = r.data && r.data.session;
      state.user = s && s.user ? { id: s.user.id, email: s.user.email || '' } : null;
      if (!state.user) { state.families = []; state.familyId = null; return null; }
      return q(c.from('family_users').select('family_id, role, families(id, name, family_key)').eq('user_id', state.user.id)).then(function (rows) {
        state.families = (rows || []).map(function (x) { return { id: x.family_id, role: x.role, name: (x.families && x.families.name) || '', key: (x.families && x.families.family_key) || '' }; });
        var want = ls(K.family);
        var pick = state.families.filter(function (f) { return f.id === want; })[0] || state.families[0] || null;
        state.familyId = pick ? pick.id : null;
        state.needFamily = !pick;
        if (!pick) return null;
        ls(K.family, pick.id);
        var fid = pick.id;
        return Promise.all([
          q(c.from('families').select('id, family_key, name, view_scope, created_by').eq('id', fid).single()),
          q(c.from('members').select('*').eq('family_id', fid)),
          q(c.from('clans').select('id, clan_key, surname').eq('family_id', fid)),
          q(c.from('photos').select('*').eq('family_id', fid).order('created_at', { ascending: false })),
          q(c.from('activity').select('at, by_name, what').eq('family_id', fid).order('at', { ascending: false }).limit(40)),
          q(c.from('family_users').select('*').eq('family_id', fid)),
          q(c.from('messages').select('*').eq('family_id', fid).order('created_at', { ascending: false }).limit(400)).catch(function () { return []; }),
          q(c.rpc('zy_my_invites', { p_family: fid })).catch(function () { return []; }),
          q(c.from('message_votes').select('message_id, user_id, choice').eq('family_id', fid)).catch(function () { return []; }),
          q(c.from('partners').select('a, b, kind').eq('family_id', fid)).catch(function () { return []; }),
          q(c.rpc('zy_my_scope', { fid: fid })).catch(function () { return null; })
        ]).then(function (r) {
          var sc = r[10] || null;
          var d = { family: { id: r[0].id, key: r[0].family_key, name: r[0].name, joinCode: (sc && sc.familyCode) || '', view: r[0].view_scope === 'all' ? 'all' : 'direct' }, people: {}, clans: {}, photos: [], log: [], accounts: [] };
          r[1].forEach(function (row) { d.people[row.id] = fromRow(row); });
          Object.keys(d.people).forEach(function (k) { d.people[k].partners = []; });
          (r[9] || []).forEach(function (x) { if (d.people[x.a] && d.people[x.b]) { d.people[x.a].partners.push({ id: x.b, kind: x.kind }); d.people[x.b].partners.push({ id: x.a, kind: x.kind }); } });
          r[2].forEach(function (cl) { d.clans[cl.id] = { id: cl.id, key: cl.clan_key, surname: cl.surname }; });
          d.photos = r[3].map(function (ph) { return { id: ph.id, key: ph.photo_key, path: ph.path, title: ph.title, album: ph.album, date: ph.taken_on, tags: ph.tags || [], at: ph.created_at, by: ph.uploaded_by || '' }; });
          d.log = r[4].map(function (g) { return { at: g.at, by: g.by_name, what: g.what }; });
          d.accounts = r[5].map(function (a) { return { userId: a.user_id, role: a.role, email: a.email, joined: a.joined_at, clanId: a.clan_id || null }; });
          // my surname line: the owner manages everything; a line's admin manages its people (household)
          d.scope = sc && sc.household ? { owner: !!sc.owner, line: sc.line || null, lineAdmin: !!sc.lineAdmin, household: sc.household || [] } : null;
          d.messages = (r[6] || []).map(fromMsg).reverse();
          d.votes = {};
          (r[8] || []).forEach(function (v) { if (v.choice) (d.votes[v.message_id] = d.votes[v.message_id] || {})[v.user_id] = v.choice; });
          d.invites = (r[7] || []).map(function (x) { return { clanId: x.clan_id, surname: String(x.surname || '').toUpperCase(), code: x.join_code, key: x.clan_key, people: x.people }; });
          listen(fid);
          return d;
        });
      });
    });
  }
  function listen(fid) {
    if (!sb || (channel && channel.__fid === fid)) return;
    try {
      if (channel) sb.removeChannel(channel);
      channel = sb.channel('zy-family-' + fid);
      channel.on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: 'family_id=eq.' + fid }, function (ev) {
        var d = state.data; if (!d) return;
        d.messages = d.messages || [];
        if (ev.eventType === 'INSERT' && ev.new && !d.messages.some(function (m) { return m.id === ev.new.id; })) d.messages.push(fromMsg(ev.new));
        if (ev.eventType === 'DELETE' && ev.old) d.messages = d.messages.filter(function (m) { return m.id !== ev.old.id; });
        if (ev.eventType === 'UPDATE' && ev.new) d.messages = d.messages.map(function (m) { return m.id === ev.new.id ? fromMsg(ev.new) : m; });
        emit();
      });
      channel.on('postgres_changes', { event: '*', schema: 'public', table: 'message_votes', filter: 'family_id=eq.' + fid }, function (ev) {
        var d = state.data; if (!d || !ev.new || !ev.new.message_id) return;
        d.votes = d.votes || {};
        var vm = d.votes[ev.new.message_id] = d.votes[ev.new.message_id] || {};
        if (ev.new.choice) vm[ev.new.user_id] = ev.new.choice; else delete vm[ev.new.user_id];
        emit();
      });
      ['members', 'photos', 'families', 'partners'].forEach(function (t) {
        channel.on('postgres_changes', { event: '*', schema: 'public', table: t, filter: (t === 'families' ? 'id' : 'family_id') + '=eq.' + fid }, function () {
          clearTimeout(reloadTimer);
          reloadTimer = setTimeout(function () { if (!state.saving) load(true).catch(function () {}); }, 400);
        });
      });
      channel.__fid = fid;
      channel.subscribe();
    } catch (e) {}
  }
  function myName() {
    var me = ZY.me;
    return (me && (me.name || me.nameEn)) || (state.user && state.user.email) || '';
  }
  function logAct(what) {
    if (!sb || !state.familyId) return Promise.resolve();
    return sb.from('activity').insert({ family_id: state.familyId, by_user: state.user ? state.user.id : null, by_name: myName(), what: what }).then(function () {}, function () {});
  }

  // ---------------------------------------------------------------- core
  function mode() { return cloudConfigured() && ls(K.mode) !== 'demo' && state.user ? 'cloud' : 'demo'; }
  function load(force) {
    if (state.loaded && !force) return Promise.resolve(state.data);
    if (cloudConfigured() && ls(K.mode) !== 'demo') {
      return cloudLoad().then(function (d) {
        state.loaded = true; state.error = ''; state.fromSnap = false;
        if (d) snapSave(d); else ls(K.snap, null);
        state.data = d ? finish(d) : (state.user ? finish({ family: { id: null, key: '', name: '' } }) : finish(demoRead()));
        emit();
        // notifications: always on for this phone and the account signed in on it
        try { if (d) pushEnsure(); } catch (e) {}
        // ask for every avatar link in one go, so faces appear at once on every page
        try { if (d && mode() === 'cloud') Object.keys(state.data.people).forEach(function (k) { var a = state.data.people[k].avatar; if (a) ZY.imageURL(a); }); } catch (e) {}
        return state.data;
      }).catch(function (e) {
        state.loaded = true; state.error = state.fromSnap ? '' : errMsg(e);
        if (!state.data) state.data = finish({});
        emit();
        throw e;
      });
    }
    state.data = finish(demoRead()); state.loaded = true; state.error = ''; emit();
    return Promise.resolve(state.data);
  }
  // Run a change. Demo: synchronous on the local copy. Cloud: the database call, then a fresh load.
  function run(demoOp, cloudOp, summary) {
    if (mode() !== 'cloud' && !demoOp) return Promise.resolve(null);
    if (mode() === 'cloud' && !cloudOp) return Promise.resolve(null);
    state.saving++; state.error = ''; emit();
    var p;
    if (mode() === 'cloud') {
      p = Promise.resolve().then(cloudOp).then(function (res) {
        return logAct(summary).then(function () { return load(true); }).then(function () { return res; });
      });
    } else {
      p = new Promise(function (res) { res(demoMutate(demoOp, summary)); });
    }
    return p.then(function (res) { state.saving--; emit(); notifyTabs(); return res; }, function (e) { state.saving--; state.error = errMsg(e); emit(); throw e; });
  }
  if (bc) bc.onmessage = function () { load(true).catch(function () {}); };
  // Catch up when the app comes back to the screen (phones and tablets pause the live connection in the background),
  // and check again every 30 seconds while it is open in case the live connection dropped.
  var lastSync = Date.now();
  function catchUp(why) {
    if (mode() !== 'cloud' || !state.familyId || state.saving) return;
    if (why !== 'poll' && Date.now() - lastSync < 4000) return;
    lastSync = Date.now();
    try { if (channel && channel.state !== 'joined' && channel.state !== 'joining') { var f = state.familyId; try { sb.removeChannel(channel); } catch (e) {} channel = null; listen(f); } } catch (e) {}
    load(true).catch(function () {});
  }
  try {
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') catchUp('show'); });
    window.addEventListener('focus', function () { catchUp('focus'); });
    window.addEventListener('pageshow', function (e) { if (e && e.persisted) catchUp('show'); });
    window.addEventListener('online', function () { catchUp('online'); });
    setInterval(function () { if (document.visibilityState === 'visible' && (!channel || channel.state !== 'joined')) catchUp('poll'); }, 30000);
  } catch (e) {}
  window.addEventListener('storage', function (e) { if (e.key === K.demo && mode() === 'demo') load(true).catch(function () {}); });

  function meId() {
    var d = state.data;
    if (!d) return null;
    if (mode() === 'cloud') {
      var uid = state.user && state.user.id;
      var ids = Object.keys(d.people);
      for (var i = 0; i < ids.length; i++) if (uid && d.people[ids[i]].userId === uid) return ids[i];
      return null;
    }
    var m = ls(K.me);
    return m && d.people[m] ? m : (d.people.me ? 'me' : Object.keys(d.people)[0] || null);
  }
  function upload(path, blob) {
    if (mode() === 'cloud') {
      return q(sb.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg', upsert: false })).then(function () { return path; });
    }
    return blobToDataURL(blob).then(function (u) {
      try { window.localStorage.setItem(K.demoPh + path, u); } catch (e) { throw new Error('Demo storage is full. Sign in to keep more photos.'); }
      return path;
    });
  }
  // Small preview next to each photo (photo.jpg -> photo_m.jpg), used by the photo grid so it never holds full-size images.
  // photos are kept up to 2560px; grid previews are 720px so they stay sharp on high-density phone screens
  var PHOTO_MAX = 2560, PHOTO_Q = 0.9, THUMB_MAX = 720, THUMB_Q = 0.86;
  // the demo keeps photos in this browser's small storage, so it stays at the old size there
  function photoMax() { return mode() === 'cloud' ? PHOTO_MAX : 1280; }
  // '_m' previews replace the older, smaller '_t' ones (made again from the full photo when first shown)
  function thumbPath(path) { return path ? String(path).replace(/\.jpg$/i, '') + '_m.jpg' : ''; }
  function oldThumbPath(path) { return path ? String(path).replace(/\.jpg$/i, '') + '_t.jpg' : ''; }
  function removeFile(path) {
    if (!path) return Promise.resolve();
    delete urlCache[path];
    if (mode() === 'cloud') return sb.storage.from(BUCKET).remove([path]).then(function () {}, function () {});
    try { window.localStorage.removeItem(K.demoPh + path); } catch (e) {}
    return Promise.resolve();
  }
  // Works out the extra links when a new person is added "as the child / parent / spouse / sibling of" someone.
  function relFields(fields, o, newId, sexNew) {
    var extra = { self: {}, other: null };
    if (!o) return extra;
    var noSur = !String(fields.surname || '').trim();
    if (fields.rel === 'child') {
      if (o.sex === 'f') { extra.self.mother = o.id; if (o.spouse) extra.self.father = o.spouse; }
      else { extra.self.father = o.id; if (o.spouse) extra.self.mother = o.spouse; }
      var dad = extra.self.father ? ZY.person(extra.self.father) : null;
      if (noSur && dad && dad.surname) extra.self.surname = dad.surname;
    } else if (fields.rel === 'parent') {
      if (noSur && sexNew !== 'f' && o.surname) extra.self.surname = o.surname;
      var otherParent = sexNew === 'f' ? o.father : o.mother;
      extra.other = { id: o.id, field: sexNew === 'f' ? 'mother' : 'father', value: newId };
      if (otherParent && !fields.spouse) { var op = ZY.person(otherParent); if (op && !isPh(op) && (!op.spouse || isPh(ZY.person(op.spouse)))) extra.self.spouse = otherParent; }
    } else if (fields.rel === 'spouse') {
      extra.self.spouse = o.id;
    } else if (fields.rel === 'sibling') {
      extra.self.father = o.father || null; extra.self.mother = o.mother || null;
      if (noSur && o.surname) extra.self.surname = o.surname;
    }
    return extra;
  }


  // ----- keeping parent links tidy -----
  function isPh(p) { return !!p && !p.userId && (p.name === '（待补充）' || p.nameEn === '(to be added)'); }
  // Finds links that are clearly missing or point at an unnamed stand-in parent, e.g. a sister
  // added before the parents existed. Returns { set: {id: {field: value}}, del: [ids] }.
  function planHeal(people) {
    var P = {}; Object.keys(people || {}).forEach(function (k) { P[k] = Object.assign({}, people[k]); });
    var set = {};
    var put = function (id, f, v) { if (!P[id] || P[id][f] === v) return; P[id][f] = v; (set[id] = set[id] || {})[f] = v; };
    var real = function (id) { return !!(id && P[id] && !isPh(P[id])); };
    var ids = Object.keys(P);
    for (var pass = 0; pass < 3; pass++) {
      // 1. a stand-in father/mother whose partner's other children all have one real parent: merge into that parent
      ids.forEach(function (ph) {
        var x = P[ph]; if (!x || !isPh(x)) return;
        var f = x.sex === 'f' ? 'mother' : 'father', g = f === 'father' ? 'mother' : 'father';
        var kids = ids.filter(function (k) { return P[k] && P[k][f] === ph; });
        var partner = real(x.spouse) ? x.spouse : null;
        if (!partner) { var ms = {}; kids.forEach(function (k) { if (real(P[k][g])) ms[P[k][g]] = 1; }); var mk = Object.keys(ms); if (mk.length === 1) partner = mk[0]; }
        if (!partner) return;
        var c = {}; ids.forEach(function (k) { if (P[k] && P[k][g] === partner && real(P[k][f])) c[P[k][f]] = 1; });
        if (P[partner] && real(P[partner].spouse) && P[P[partner].spouse].sex !== (f === 'mother' ? 'm' : 'f')) c[P[partner].spouse] = 1;
        var ck = Object.keys(c); if (ck.length !== 1) return;
        var to = ck[0];
        kids.forEach(function (k) { put(k, f, to); if (!P[k][g]) put(k, g, partner); });
        if (P[partner].spouse === ph || !P[partner].spouse) { put(partner, 'spouse', to); if (!P[to].spouse) put(to, 'spouse', partner); }
      });
      // 2. someone with only one parent whose brothers/sisters (same parent) all share one other parent
      ids.forEach(function (k) {
        var x = P[k]; if (!x) return;
        ['father', 'mother'].forEach(function (f) {
          var g = f === 'father' ? 'mother' : 'father';
          if ((x[f] && !(P[x[f]] && isPh(P[x[f]]))) || !real(x[g])) return;
          var G = x[g], c = {};
          ids.forEach(function (y) { if (y !== k && P[y] && P[y][g] === G && real(P[y][f])) c[P[y][f]] = 1; });
          var ck = Object.keys(c);
          if (ck.length !== 1) return;
          var cand = ck[0];
          if (P[G].spouse !== cand && P[cand].spouse !== G) return;
          if (cand === k) return;
          put(k, f, cand);
        });
      });
    }
    // surnames are always written in capitals (NG, SIAH); Chinese surnames are unchanged
    ids.forEach(function (k) { var sn = P[k] && P[k].surname; if (sn && sn !== String(sn).toUpperCase()) put(k, 'surname', String(sn).toUpperCase()); });
    // 3. stand-ins nobody points at any more
    var del = ids.filter(function (k) {
      if (!isPh(P[k])) return false;
      return !ids.some(function (y) { return y !== k && P[y] && (P[y].father === k || P[y].mother === k); });
    });
    del.forEach(function (k) { Object.keys(set).forEach(function (y) { if (set[y].spouse === k) delete set[y].spouse; }); delete set[k]; });
    Object.keys(set).forEach(function (y) { if (!Object.keys(set[y]).length) delete set[y]; });
    return { set: set, del: del };
  }
  var healing = null;
  var healedOnce = false;
  function heal() {
    if (healing) return healing;
    var d = state.data;
    if (!d || !d.people || (mode() === 'cloud' && !state.familyId)) return Promise.resolve(false);
    var plan = planHeal(d.people);
    var ids = Object.keys(plan.set);
    if (!ids.length && !plan.del.length) return Promise.resolve(false);
    healing = run(function (dd) {
      ids.forEach(function (id) { if (dd.people[id]) Object.keys(plan.set[id]).forEach(function (f) { dd.people[id][f] = plan.set[id][f]; }); });
      plan.del.forEach(function (id) {
        delete dd.people[id];
        Object.keys(dd.people).forEach(function (k) { var x = dd.people[k]; ['father', 'mother', 'spouse'].forEach(function (f) { if (x[f] === id) x[f] = null; }); });
      });
    }, function () {
      var c = Promise.resolve();
      ids.forEach(function (id) { c = c.then(function () { return q(sb.from('members').update(toRow(plan.set[id])).eq('id', id)); }); });
      plan.del.forEach(function (id) { c = c.then(function () { return q(sb.from('members').delete().eq('id', id)); }); });
      return c;
    }, 'Tidy family links').then(function () { healing = null; return true; }, function () { healing = null; return false; });
    return healing;
  }


  // ---------------------------------------------------------------- my surname lines
  // Own line (father's side), mother's line and spouse's line, as clan ids. Mirrors zy_my_clans in the database.
  function lineClans(d, me) {
    var P = (d && d.people) || {};
    if (!me || !P[me]) return [];
    var top = function (id) { var seen = {}; while (P[id] && P[id].father && P[P[id].father] && !seen[id]) { seen[id] = 1; id = P[id].father; } return id; };
    var kids = {};
    Object.keys(P).forEach(function (k) { var f = P[k].father; if (f) (kids[f] = kids[f] || []).push(k); });
    var out = [];
    [[me, 'own'], [P[me].mother, 'mother'], [P[me].spouse, 'spouse']].forEach(function (pair) {
      var st = pair[0];
      if (!st || !P[st]) return;
      var stack = [top(st)]; var seen = {};
      var cnt = {};
      while (stack.length) { var x = stack.pop(); if (seen[x]) continue; seen[x] = 1; if (P[x].clanId) cnt[P[x].clanId] = (cnt[P[x].clanId] || 0) + 1; (kids[x] || []).forEach(function (k) { stack.push(k); }); }
      var best = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
      if (best && !out.some(function (o) { return o.clanId === best; })) out.push({ clanId: best, role: pair[1] });
    });
    return out;
  }

  // ---------------------------------------------------------------- chat
  var DEMO_UID = 'demo-me';
  function myUid() { return mode() === 'cloud' ? (state.user && state.user.id) : DEMO_UID; }
  function readKey(room) { return 'zy-read:' + (state.familyId || 'demo') + ':' + room; }
  function demoChatSeed(d) {
    if (d.messages && d.messages.length) return;
    var meP = d.people && d.people.me;
    var room = meP && meP.clanId ? 'clan:' + meP.clanId : 'family';
    var t = Date.now();
    var at = function (min) { return new Date(t - min * 60000).toISOString(); };
    d.messages = [
      { id: 'm1', room: room, sender: 'demo-dad', name: '父亲', body: '周末回家吃饭吗？妈妈说要煮你最爱的咖喱鸡。', photo: '', at: at(300) },
      { id: 'm2', room: room, sender: 'demo-sis', name: '姐姐', body: '我会带孩子回来 😊', photo: '', at: at(280) },
      { id: 'm3', room: room, sender: 'demo-mom', name: '母亲', body: '好，六点开饭，别迟到哦。', photo: '', at: at(250) }
    ];
  }

  var ZY = {
    version: '2.0.0',
    get cloud() { return cloudConfigured(); },
    get data() { return state.data; },
    get rev() { return state.rev; },
    get mode() { return mode(); },
    get user() { return state.user; },
    get signedIn() { return mode() === 'cloud' ? !!state.user : ls(K.mode) === 'demo'; },
    get needFamily() { return mode() === 'cloud' && !!state.user && state.needFamily; },
    get families() { return state.families.slice(); },
    get familyId() { return mode() === 'cloud' ? state.familyId : 'demo'; },
    get isAdmin() {
      if (mode() !== 'cloud') return true;
      var sc = state.data && state.data.scope;
      if (sc) return sc.lineAdmin || sc.owner;
      var f = state.families.filter(function (x) { return x.id === state.familyId; })[0]; return !!(f && f.role === 'admin');
    },
    // the owner (who started the family space) can manage everything
    get isOwner() { if (mode() !== 'cloud') return true; var sc = state.data && state.data.scope; return !!(sc && sc.owner); },
    // my surname line and the people it looks after (born into it, and the wives who married in)
    get myLine() { var sc = state.data && state.data.scope; return sc ? sc.line : null; },
    inMyLine: function (id) {
      if (mode() !== 'cloud') return true;
      var sc = state.data && state.data.scope;
      if (!sc) return true;
      return sc.household.indexOf(id) >= 0;
    },
    get recovery() { return !!state.recovery; },
    get meId() { return meId(); },
    get me() { var id = meId(); return id && state.data ? state.data.people[id] : null; },
    get login() { return state.user ? state.user.email : ''; },
    get saving() { return state.saving > 0; },
    get error() { return state.error; },
    get loaded() { return state.loaded; },
    seed: SEED,
    label: label,
    ready: function () { return load(false).then(function (d) { if (!healedOnce) { healedOnce = true; setTimeout(function () { heal(); }, 300); } return d; }).catch(function () { return state.data; }); },
    reload: function () { return load(true); },
    subscribe: function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; },
    person: function (id) { return state.data && id ? state.data.people[id] || null : null; },
    people: function () { return state.data ? Object.keys(state.data.people).map(function (k) { return state.data.people[k]; }) : []; },
    clans: function () {
      if (!state.data) return [];
      var ppl = ZY.people();
      return Object.keys(state.data.clans).map(function (k) { var c = state.data.clans[k]; return { id: c.id, key: c.key, surname: String(c.surname || '').toUpperCase(), count: ppl.filter(function (p) { return p.clanId === c.id; }).length }; })
        .filter(function (c) { return c.count > 0; }).sort(function (a, b) { return b.count - a.count; });
    },
    childrenOf: function (id) { return ZY.people().filter(function (p) { return p.father === id || p.mother === id; }); },

    // ----- accounts -----
    signUp: function (o) {
      var c = client();
      if (!c) return Promise.reject(new Error('NOT_CONFIGURED'));
      var back = window.location.href.split('#')[0].split('?')[0];
      return q(c.auth.signUp({ email: String(o.email || '').trim(), password: String(o.password || ''), options: { data: { name: o.name || '' }, emailRedirectTo: back } })).then(function (d) {
        ls(K.mode, 'cloud');
        state.loaded = false;
        return load(true).catch(function () {}).then(function () { return { needsConfirm: !(d && d.session), hasFamily: !!state.familyId }; });
      });
    },
    signIn: function (o) {
      var c = client();
      if (!c) return Promise.reject(new Error('NOT_CONFIGURED'));
      return q(c.auth.signInWithPassword({ email: String(o.email || '').trim(), password: String(o.password || '') })).then(function () {
        ls(K.mode, 'cloud');
        state.loaded = false;
        return load(true).then(function () { return { hasFamily: !!state.familyId, linked: !!meId() }; });
      });
    },
    resetPassword: function (email) {
      var c = client();
      if (!c) return Promise.reject(new Error('NOT_CONFIGURED'));
      return q(c.auth.resetPasswordForEmail(String(email || '').trim(), { redirectTo: window.location.href.split('#')[0].split('?')[0] }));
    },
    // Check the current password (signs in again with the same account; nothing else changes).
    // what a link's page is about (title, description, picture), read by the "preview" server function; kept for a week
    linkPreview: function (url) {
      if (LP[url]) return LP[url].p;
      var e = { d: null, p: null };
      LP[url] = e;
      try { var c = JSON.parse(localStorage.getItem('zy-lp:' + url) || 'null'); if (c && Date.now() - c.t < 7 * 864e5) { e.d = c.d; e.p = Promise.resolve(c.d); return e.p; } } catch (x) {}
      if (mode() !== 'cloud' || !sb || !sb.functions) { e.p = Promise.resolve(null); return e.p; }
      e.p = sb.functions.invoke('preview', { body: { url: url } }).then(function (res) {
        var d = res && res.data;
        if (!d || d.error || !d.title) return null;
        e.d = d;
        try { localStorage.setItem('zy-lp:' + url, JSON.stringify({ t: Date.now(), d: d })); } catch (x) {}
        return d;
      }).catch(function () { return null; });
      return e.p;
    },
    previewNow: function (url) { return LP[url] ? LP[url].d : undefined; },
    verifyPassword: function (pw) {
      var c = client();
      if (!c || !state.user || !state.user.email) return Promise.reject(new Error('NOT_SIGNED_IN'));
      return q(c.auth.signInWithPassword({ email: state.user.email, password: String(pw || '') })).then(function () { return true; });
    },
    updatePassword: function (pw) {
      var c = client();
      return q(c.auth.updateUser({ password: pw })).then(function () { state.recovery = false; emit(); });
    },
    signOut: function () {
      var c = client();
      var stopPush = mode() === 'cloud' && pushSupport() === 'ok' ? pushDropHere() : Promise.resolve();
      return stopPush.then(function () { return ZY._signOut(c); });
    },
    // Delete my account for good (after checking my password): sign-in, messages and this phone's notifications go.
    deleteAccount: function (pw) {
      var c = client();
      if (mode() !== 'cloud' || !c || !state.user) return Promise.reject(new Error('NOT_SIGNED_IN'));
      return ZY.verifyPassword(pw).then(function () {
        return (pushSupport() === 'ok' ? pushDropHere() : Promise.resolve()).then(function () { return q(sb.rpc('zy_delete_me')); });
      }).then(function () {
        try { Object.keys(window.localStorage).forEach(function (k) { if (k.indexOf('zy-') === 0 && k !== 'zy-lang' && k !== 'zy-theme') window.localStorage.removeItem(k); }); } catch (e) {}
        return ZY._signOut(c);
      });
    },
    _signOut: function (c) {
      Object.keys(urlCache).forEach(function (k) { delete urlCache[k]; });
      ls(K.snap, null); ls(K.urls, null);
      state.loaded = false; state.data = null; state.families = []; state.familyId = null;
      if (channel && sb) { try { sb.removeChannel(channel); } catch (e) {} channel = null; }
      ls(K.mode, null); ls(K.family, null);
      return (c ? c.auth.signOut().catch(function () {}) : Promise.resolve()).then(function () { state.user = null; return load(true); });
    },
    // 'on' | 'off' | 'denied' | 'install' (iPhone: add to Home Screen first) | 'unsupported' | 'demo'
    pushState: function () {
      if (mode() !== 'cloud') return Promise.resolve('demo');
      var s = pushSupport();
      if (s !== 'ok') return Promise.resolve(s);
      if (Notification.permission === 'denied') return Promise.resolve('denied');
      return pushSub().then(function (sub) { return sub && Notification.permission === 'granted' ? 'on' : 'off'; });
    },
    // Turn notifications on for this phone. Must be called straight from a tap (iPhone asks permission only then).
    // Resolves to the new state, or 'notready' when the server side is not set up yet.
    pushOn: function () {
      if (mode() !== 'cloud') return Promise.resolve('demo');
      var s = pushSupport();
      if (s !== 'ok') return Promise.resolve(s);
      return Promise.resolve(Notification.requestPermission()).then(function (perm) {
        if (perm !== 'granted') return perm === 'denied' ? 'denied' : 'off';
        client();
        return q(sb.rpc('zy_push_key')).then(function (key) {
          if (!key) return 'notready';
          var appKey = b64u(String(key));
          return pushReg().then(function (reg) {
            return reg.pushManager.getSubscription().then(function (old) {
              // a subscription made with a different key cannot be reused (a browser that does not say which key it used keeps it)
              var known = old && old.options && old.options.applicationServerKey;
              var same = old && (!known || (function (a) { a = new Uint8Array(a); if (a.length !== appKey.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== appKey[i]) return false; return true; })(known));
              if (old && same) return old;
              return (old ? old.unsubscribe().catch(function () {}) : Promise.resolve()).then(function () {
                return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: appKey });
              });
            });
          }).then(function (sub) { return pushSaveSub(sub).then(function () { return 'on'; }); });
        });
      });
    },
    startDemo: function () { ls(K.mode, 'demo'); state.loaded = false; return load(true); },
    useCloud: function () { ls(K.mode, 'cloud'); state.loaded = false; return load(true); },
    resetDemo: function () {
      try { Object.keys(window.localStorage).forEach(function (k) { if (k.indexOf(K.demoPh) === 0) window.localStorage.removeItem(k); }); } catch (e) {}
      ls(K.demo, null); ls(K.me, null); state.loaded = false; return load(true);
    },

    // ----- family spaces -----
    createFamily: function (o) {
      var nm = String(o.name || '').trim();
      var cjk = /[\u3400-\u9fff]/.test(nm);
      return q(client().rpc('zy_create_family', { p_name: o.familyName || '', p_me: { name: cjk ? nm : '', nameEn: cjk ? (o.nameEn || '') : nm, surname: String(o.surname || '').trim().toUpperCase(), sex: o.sex === 'f' ? 'f' : 'm' } })).then(function (fid) {
        ls(K.family, fid); ls(K.mode, 'cloud'); state.loaded = false; return load(true).then(function () { return fid; });
      });
    },
    joinFamily: function (joinCode) {
      return q(client().rpc('zy_join_family', { p_code: String(joinCode || '').trim().toUpperCase() })).then(function (fid) {
        ls(K.family, fid); ls(K.mode, 'cloud'); state.loaded = false; return load(true).then(function () { return { familyId: fid, linked: !!meId() }; });
      });
    },
    switchFamily: function (fid) { ls(K.family, fid); ls(K.snap, null); ls(K.urls, null); state.loaded = false; Object.keys(urlCache).forEach(function (k) { delete urlCache[k]; }); return load(true); },
    invites: function () {
      var d = state.data || {};
      var lines = lineClans(d, ZY.meId);
      var roleOf = function (cid) { var hit = lines.filter(function (l) { return l.clanId === cid; })[0]; return hit ? hit.role : 'other'; };
      var rank = function (cid) { var i = lines.map(function (l) { return l.clanId; }).indexOf(cid); return i < 0 ? 99 : i; };
      if (mode() === 'cloud') return (d.invites || []).map(function (iv) { return Object.assign({}, iv, { role: roleOf(iv.clanId) }); }).sort(function (a, b) { return rank(a.clanId) - rank(b.clanId); });
      return lines.map(function (l) { var c = d.clans[l.clanId] || {}; return { clanId: l.clanId, role: l.role, surname: c.surname || '', code: '', key: c.key || '', people: ZY.people().filter(function (p) { return p.clanId === l.clanId; }).length }; });
    },
    newClanCode: function (clanId) { return run(null, function () { return q(sb.rpc('zy_new_clan_code', { p_clan: clanId })); }, 'New invitation code'); },
    newJoinCode: function () { return run(null, function () { return q(sb.rpc('zy_new_join_code', { p_family: state.familyId })); }, 'New join code'); },
    setRole: function (userId, role) { return run(null, function () { return q(sb.rpc('zy_set_role', { p_family: state.familyId, p_user: userId, p_role: role })); }, 'Change account role'); },
    // Who can see whom in this family: 'direct' (each person sees their direct family only — not, say, the relatives
    // of someone's spouse; the default) or 'all' (everyone connected). Admins always see everyone.
    setViewScope: function (scope) {
      return run(function (d) { d.family.view = scope === 'all' ? 'all' : 'direct'; }, function () { return q(sb.rpc('zy_set_view', { p_family: state.familyId, p_scope: scope })); }, 'Change who can see whom');
    },
    removeAccount: function (userId) { return run(null, function () { return q(sb.from('family_users').delete().eq('family_id', state.familyId).eq('user_id', userId)); }, 'Remove an account'); },
    joinLink: function (codeArg) {
      var c = codeArg || (state.data && state.data.family && state.data.family.joinCode);
      if (!c) return '';
      var base = window.location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
      return base + 'Login.dc.html?join=' + c;
    },
    setFamilyName: function (name) {
      return run(function (d) { d.family.name = name; }, function () { return q(sb.from('families').update({ name: name }).eq('id', state.familyId)); }, 'Rename family');
    },

    // ----- people -----
    savePerson: function (fields) {
      var isNew = !fields.id || !ZY.person(fields.id);
      var nm = fields.name || fields.nameEn || '';
      var o = isNew && fields.rel && fields.of ? ZY.person(fields.of) : null;
      if (mode() === 'cloud') {
        return run(null, function () {
          if (!isNew) return q(sb.from('members').update(toRow(fields)).eq('id', fields.id)).then(function () { return fields.id; });
          var nid = uuid();
          var pre = Promise.resolve(null);
          if (o && fields.rel === 'sibling' && !o.father && !o.mother) {
            var phid = uuid();
            pre = q(sb.from('members').insert({ id: phid, family_id: state.familyId, name: '（待补充）', name_en: '(to be added)', surname: o.surname || '', sex: 'm' }))
              .then(function () { return q(sb.from('members').update({ father_id: phid }).eq('id', o.id)); })
              .then(function () { o = Object.assign({}, o, { father: phid }); return phid; });
          }
          return pre.then(function () {
          var ex = relFields(fields, o, nid, fields.sex);
          var row = toRow(Object.assign({}, fields, ex.self));
          row.id = nid; row.family_id = state.familyId;
          return q(sb.from('members').insert(row)).then(function () {
            if (!ex.other) return nid;
            var upd = {}; upd[COLS[ex.other.field]] = nid;
            var oldP = o[ex.other.field];
            return q(sb.from('members').update(upd).eq('id', ex.other.id)).then(function () {
              // brothers and sisters who shared the stand-in parent get the real one too
              if (!oldP || !isPh(ZY.person(oldP))) return nid;
              return q(sb.from('members').update(upd).eq('family_id', state.familyId).eq(COLS[ex.other.field], oldP)).then(function () { return nid; });
            });
          });
          });
        }, (isNew ? 'Add ' : 'Update ') + nm).then(function (id) { return heal().then(function () { return id; }); });
      }
      return run(function (d) {
        var id = isNew ? 'p_' + code('', 10).toLowerCase() : fields.id;
        var p = d.people[id] || { id: id, createdAt: now() };
        FIELDS.forEach(function (k) { if (fields[k] !== undefined) p[k] = (k === 'father' || k === 'mother' || k === 'spouse') ? (fields[k] || null) : fields[k]; });
        p.updatedAt = now();
        d.people[id] = p;
        if (isNew && o) {
          var oo = d.people[o.id];
          if (fields.rel === 'sibling' && oo && !oo.father && !oo.mother) {
            var phid = 'p_' + code('', 10).toLowerCase();
            d.people[phid] = { id: phid, name: '（待补充）', nameEn: '(to be added)', surname: oo.surname || '', sex: 'm', createdAt: now(), updatedAt: now() };
            oo.father = phid;
          }
          var ex = relFields(fields, oo, id, p.sex);
          Object.keys(ex.self).forEach(function (k) { p[k] = ex.self[k]; });
          if (ex.other && d.people[ex.other.id]) {
            var oldP = d.people[ex.other.id][ex.other.field];
            d.people[ex.other.id][ex.other.field] = id;
            if (oldP && isPh(d.people[oldP])) Object.keys(d.people).forEach(function (k) { if (d.people[k][ex.other.field] === oldP) d.people[k][ex.other.field] = id; });
          }
        }
        return id;
      }, null, (isNew ? 'Add ' : 'Update ') + nm).then(function (id) { return heal().then(function () { return id; }); });
    },
    heal: heal,
    // A surname in the reader's language: "NG" in English, "伍" in Chinese when someone filled in the Chinese surname.
    surnameLabel: function (sur, en) {
      sur = String(sur || '').trim();
      if (!sur) return '';
      var zh = '';
      ZY.people().some(function (p) { if (String(p.surname || '').toUpperCase() === sur.toUpperCase() && p.surnameZh) { zh = p.surnameZh; return true; } return false; });
      if (/[\u3400-\u9fff]/.test(sur)) return sur;
      return en ? sur : (zh || sur);
    },

    // ----- chat -----
    get myUid() { return myUid(); },
    // Admins edit everyone; others edit themselves and the people they added.
    canEdit: function (id) {
      if (mode() !== 'cloud' || ZY.isOwner) return true;
      var p = ZY.person(id); if (!p) return true;
      var u = myUid();
      if (p.userId === u || (!!p.createdBy && p.createdBy === u)) return true;
      var sc = state.data && state.data.scope;
      if (sc) return sc.lineAdmin && sc.household.indexOf(id) >= 0;
      return ZY.isAdmin;
    },
    dmRoom: function (uid) { return 'dm:' + [myUid(), uid].sort().join(':'); },
    rooms: function (extra) {
      var d = state.data || {};
      var msgs = d.messages || [];
      var me = myUid();
      var last = function (room) { var l = ZY.messages(room); return l[l.length - 1] || null; };
      var out = ZY.invites().map(function (iv, i) {
        var room = 'clan:' + iv.clanId;
        return { id: room, kind: 'clan', clanId: iv.clanId, surname: iv.surname, own: i === 0, role: iv.role, last: last(room), unread: ZY.unread(room) };
      });
      // older messages from the single family room now live in your own surname line's group
      if (!out.length && msgs.some(function (m) { return m.room === 'family'; })) out.push({ id: 'family', kind: 'family', name: (d.family && d.family.name) || '', last: last('family'), unread: ZY.unread('family') });
      (d.accounts || []).forEach(function (a) {
        if (!a.userId || a.userId === me) return;
        var room = ZY.dmRoom(a.userId);
        var person = ZY.people().filter(function (p) { return p.userId === a.userId; })[0] || null;
        if (!person) return;
        if (out.some(function (r) { return r.kind === 'dm' && r.person && r.person.id === person.id; })) return;
        out.push({ id: room, kind: 'dm', userId: a.userId, email: a.email || '', person: person, last: last(room), unread: ZY.unread(room) });
      });
      // one-to-one chats with family who have not joined yet ('dm:<my account>:m-<their id>'),
      // plus the chat being opened right now (extra), so a new chat can start from anyone's card
      var myMember = meId();
      var seen = {};
      out.forEach(function (r) { seen[r.id] = true; });
      var cand = msgs.map(function (m) { return m.room; });
      if (extra) cand.push(extra);
      cand.forEach(function (room) {
        if (!room || seen[room] || room.indexOf('dm:') !== 0) return;
        var parts = room.slice(3).split(':');
        var mine = parts.indexOf(me) >= 0 || (myMember && parts.indexOf('m-' + myMember) >= 0);
        if (!mine) return;
        var other = parts.filter(function (x) { return x !== me && x !== 'm-' + myMember; })[0];
        if (!other) return;
        var person = other.indexOf('m-') === 0 ? ZY.person(other.slice(2)) : ZY.people().filter(function (x) { return x.userId === other; })[0];
        if (!person) return;
        // they have joined since: this chat is shown as part of the chat with their account
        if (person.userId && person.userId !== me) {
          var acc = ZY.dmRoom(person.userId);
          if (seen[acc]) return;
          room = acc;
          if (seen[room]) return;
        }
        // one entry per person
        if (out.some(function (r) { return r.kind === 'dm' && r.person && r.person.id === person.id; })) return;
        seen[room] = true;
        out.push({ id: room, kind: 'dm', userId: person.userId || other, email: '', person: person, last: last(room), unread: ZY.unread(room) });
      });
      return out;
    },
    // The one-to-one chat with a family member: by their account when they have joined, otherwise by their place in the family.
    dmRoomFor: function (personId) {
      var p = ZY.person(personId);
      if (!p) return '';
      if (p.userId) return p.userId === myUid() ? '' : ZY.dmRoom(p.userId);
      if (personId === meId()) return '';
      return 'dm:' + [myUid(), 'm-' + personId].sort().join(':');
    },
    // the chat a room now lives in: a pre-join chat with someone who has since joined is the chat with their account
    canonRoom: function (room) {
      if (!room || room.indexOf('dm:') !== 0) return room;
      var parts = room.slice(3).split(':');
      var me = myUid(), myMember = meId();
      var other = parts.filter(function (x) { return x !== me && x !== 'm-' + myMember; })[0];
      if (!other || other.indexOf('m-') !== 0) return room;
      var p = ZY.person(other.slice(2));
      return p && p.userId && p.userId !== me ? ZY.dmRoom(p.userId) : room;
    },
    // A one-to-one chat started before someone joined ('dm:<account>:m-<their card>') continues in the chat with their
    // account once they join: both are one conversation.
    dmAliases: function (room) {
      if (!room || room.indexOf('dm:') !== 0) return [room];
      var parts = room.slice(3).split(':');
      if (parts.length !== 2 || parts[0].indexOf('m-') === 0 || parts[1].indexOf('m-') === 0) return [room];
      var pOf = function (uid) { return ZY.people().filter(function (x) { return x.userId === uid; })[0]; };
      var out = [room];
      var pa = pOf(parts[0]), pb = pOf(parts[1]);
      if (pb) out.push('dm:' + [parts[0], 'm-' + pb.id].sort().join(':'));
      if (pa) out.push('dm:' + [parts[1], 'm-' + pa.id].sort().join(':'));
      return out;
    },
    messages: function (room) {
      var own = ZY.invites()[0];
      var legacy = own && room === 'clan:' + own.clanId;
      var set = {};
      ZY.dmAliases(room).forEach(function (r) { set[r] = true; });
      var l = ((state.data && state.data.messages) || []).filter(function (m) { return set[m.room] || (legacy && m.room === 'family'); });
      if (Object.keys(set).length > 1) l = l.slice().sort(function (x, y) { return (Date.parse(x.at) || 0) - (Date.parse(y.at) || 0); });
      return l;
    },
    unread: function (room) {
      var seen = Date.parse(ls(readKey(room)) || '') || 0;
      var me = myUid();
      return ZY.messages(room).filter(function (m) { return m.sender !== me && (Date.parse(m.at) || 0) > seen; }).length;
    },
    markRead: function (room) {
      var l = ZY.messages(room);
      var t = Math.max.apply(null, [Date.now()].concat(l.map(function (m) { return Date.parse(m.at) || 0; })));
      if ((Date.parse(ls(readKey(room)) || '') || 0) < t) { ls(readKey(room), new Date(t).toISOString()); emit(); }
    },
    sendMessage: function (room, body, file, opt) {
      body = String(body || '').trim().slice(0, 4000);
      if (!body && !file) return Promise.resolve(null);
      var kind = (opt && (opt.kind === 'poll' || opt.kind === 'event')) ? opt.kind : 'text';
      var extra = (opt && opt.extra) || {};
      var id = mode() === 'cloud' ? uuid() : 'm_' + code('', 10).toLowerCase();
      var msg = { id: id, room: room, sender: myUid(), name: myName(), body: body, photo: '', kind: kind, extra: extra, at: now(), pending: true };
      var d = state.data;
      d.messages = d.messages || [];
      d.messages.push(msg);
      emit();
      var pic = file ? resize(file, photoMax(), PHOTO_Q).then(function (blob) { return upload(ZY.familyId + '/chat/' + id + '.jpg', blob); }) : Promise.resolve('');
      return pic.then(function (path) {
        msg.photo = path || '';
        if (mode() === 'cloud') {
          return q(sb.from('messages').insert({ id: id, family_id: state.familyId, room: room, sender: myUid(), sender_name: msg.name, body: body, photo_path: msg.photo, kind: kind, extra: extra }));
        }
        var dd = demoRead(); dd.messages = dd.messages || []; demoChatSeed(dd);
        dd.messages.push({ id: id, room: room, sender: msg.sender, name: msg.name, body: body, photo: msg.photo, kind: kind, extra: extra, at: msg.at });
        if (dd.messages.length > 500) dd.messages = dd.messages.slice(-500);
        demoWrite(dd);
        notifyTabs();
      }).then(function () { delete msg.pending; ZY.markRead(room); emit(); return id; }, function (e) {
        msg.failed = true; delete msg.pending; state.error = errMsg(e); emit(); throw e;
      });
    },
    // answers to a poll or event: { accountId: choice }
    votes: function (id) { return (state.data && state.data.votes && state.data.votes[id]) || {}; },
    vote: function (id, choice) {
      var d = state.data; if (!d) return Promise.resolve();
      var me = myUid();
      d.votes = d.votes || {};
      var vm = d.votes[id] = d.votes[id] || {};
      choice = String(choice || '');
      if (vm[me] === choice) choice = '';   // tapping your answer again takes it back
      if (choice) vm[me] = choice; else delete vm[me];
      emit();
      if (mode() === 'cloud') {
        return q(sb.from('message_votes').upsert({ message_id: id, user_id: me, family_id: state.familyId, choice: choice, at: now() }, { onConflict: 'message_id,user_id' })).catch(function (e) { state.error = errMsg(e); emit(); });
      }
      var dd = demoRead(); dd.votes = dd.votes || {}; dd.votes[id] = vm; demoWrite(dd); notifyTabs();
      return Promise.resolve();
    },
    deleteMessage: function (id) {
      var d = state.data;
      var m = ((d && d.messages) || []).filter(function (x) { return x.id === id; })[0];
      if (!m || m.sender !== myUid()) return Promise.resolve();
      d.messages = d.messages.filter(function (x) { return x.id !== id; });
      emit();
      var p = mode() === 'cloud' ? q(sb.from('messages').delete().eq('id', id)) : Promise.resolve().then(function () { var dd = demoRead(); dd.messages = (dd.messages || []).filter(function (x) { return x.id !== id; }); demoWrite(dd); notifyTabs(); });
      return p.then(function () { if (m.photo) removeFile(m.photo); });
    },
    // the sender changes the words of a text message
    editMessage: function (id, body) {
      body = String(body || '').trim().slice(0, 4000);
      var d = state.data;
      var m = ((d && d.messages) || []).filter(function (x) { return x.id === id; })[0];
      if (!m || m.sender !== myUid() || m.recalled || (m.kind && m.kind !== 'text') || (!body && !m.photo) || body === m.body) return Promise.resolve();
      var old = { body: m.body, edited: m.edited };
      m.body = body; m.edited = now(); emit();
      if (mode() === 'cloud') return q(sb.from('messages').update({ body: body }).eq('id', id)).catch(function (e) { m.body = old.body; m.edited = old.edited; state.error = errMsg(e); emit(); throw e; });
      var dd = demoRead(); (dd.messages || []).forEach(function (x) { if (x.id === id) { x.body = body; x.edited = m.edited; } }); demoWrite(dd); notifyTabs();
      return Promise.resolve();
    },
    // the sender takes a message back (撤回): everyone sees that it was taken back, not what it said
    recallMessage: function (id) {
      var d = state.data;
      var m = ((d && d.messages) || []).filter(function (x) { return x.id === id; })[0];
      if (!m || m.sender !== myUid() || m.recalled) return Promise.resolve();
      var photo = m.photo;
      var old = { body: m.body, photo: m.photo, extra: m.extra };
      m.recalled = true; m.body = ''; m.photo = ''; m.extra = {}; emit();
      var p = mode() === 'cloud' ? q(sb.from('messages').update({ recalled: true }).eq('id', id)).catch(function (e) { m.recalled = false; m.body = old.body; m.photo = old.photo; m.extra = old.extra; state.error = errMsg(e); emit(); throw e; })
        : Promise.resolve().then(function () { var dd = demoRead(); (dd.messages || []).forEach(function (x) { if (x.id === id) { x.recalled = true; x.body = ''; x.photo = ''; x.extra = {}; } }); demoWrite(dd); notifyTabs(); });
      return p.then(function () { if (photo) removeFile(photo); });
    },
    _planHeal: planHeal,
    // set someone's other partners: [{ id, kind: 'ex' | 'late' | 'wife' | 'partner' }]
    setPartners: function (id, list) {
      var me = ZY.person(id); if (!me) return Promise.resolve();
      var seen = {};
      list = (list || []).filter(function (x) { if (!x || !x.id || x.id === id || x.id === me.spouse || !PKINDS[x.kind] || seen[x.id] || !ZY.person(x.id)) return false; seen[x.id] = 1; return true; })
        .map(function (x) { return { id: x.id, kind: x.kind }; });
      return run(function (d) {
        var p = d.people[id]; if (!p) return;
        (p.partners || []).forEach(function (x) { var o = d.people[x.id]; if (o) o.partners = (o.partners || []).filter(function (y) { return y.id !== id; }); });
        p.partners = list.slice();
        list.forEach(function (x) { var o = d.people[x.id]; o.partners = (o.partners || []).filter(function (y) { return y.id !== id; }); o.partners.push({ id: id, kind: x.kind }); });
        p.updatedAt = now();
      }, function () {
        var fid = state.familyId;
        return q(sb.from('partners').delete().eq('family_id', fid).or('a.eq.' + id + ',b.eq.' + id)).then(function () {
          if (!list.length) return null;
          return q(sb.from('partners').insert(list.map(function (x) { return { family_id: fid, a: id < x.id ? id : x.id, b: id < x.id ? x.id : id, kind: x.kind }; })));
        });
      }, 'Update partners of ' + (label(me) || id));
    },
    deletePerson: function (id) {
      var p = ZY.person(id);
      var av = p && p.avatar;
      return run(function (d) {
        delete d.people[id];
        Object.keys(d.people).forEach(function (k) { var x = d.people[k]; ['father', 'mother', 'spouse'].forEach(function (f) { if (x[f] === id) x[f] = null; }); x.partners = (x.partners || []).filter(function (y) { return y.id !== id; }); });
        (d.photos || []).forEach(function (ph) { ph.tags = (ph.tags || []).filter(function (t) { return t !== id; }); });
      }, function () { return q(sb.from('members').delete().eq('id', id)); }, 'Remove ' + (label(p) || id)).then(function (r) { if (av) removeFile(av); return heal().then(function () { return r; }); });
    },
    linkMe: function (id) {
      if (mode() !== 'cloud') { ls(K.me, id); emit(); return Promise.resolve(id); }
      return run(null, function () { return q(sb.rpc('zy_link_me', { p_member: id })); }, 'Linked account to ' + (label(ZY.person(id)) || id));
    },

    // ----- photos and avatars -----
    addPhoto: function (file, meta) {
      meta = meta || {};
      var fid = ZY.familyId;
      var id = mode() === 'cloud' ? uuid() : 'ph_' + code('', 10).toLowerCase();
      return resize(file, photoMax(), PHOTO_Q).then(function (blob) {
        return upload(fid + '/photos/' + id + '.jpg', blob).then(function (path) {
          // preview for the photo grid (cloud only; best effort)
          var thumb = mode() === 'cloud' ? resize(file, THUMB_MAX, THUMB_Q).then(function (b) { return upload(thumbPath(path), b); }).catch(function () {}) : Promise.resolve();
          return thumb.then(function () { return run(function (d) {
            d.photos = d.photos || [];
            d.photos.unshift({ id: id, path: path, title: meta.title || '', album: meta.album || '', date: meta.date || now().slice(0, 10), tags: meta.tags || [], at: now(), by: (state.user && state.user.id) || '' });
            return id;
          }, function () {
            return q(sb.from('photos').insert({ id: id, family_id: fid, path: path, title: meta.title || '', album: meta.album || '', taken_on: meta.date || now().slice(0, 10), tags: meta.tags || [], uploaded_by: state.user.id })).then(function () { return id; });
          }, 'Add photo ' + (meta.title || '')); });
        });
      });
    },
    // A small preview link for the photo grid ('' when there is none yet).
    thumbURL: function (path) {
      if (!path || mode() !== 'cloud') return Promise.resolve('');
      return ZY.imageURL(thumbPath(path));
    },
    thumbURLNow: function (path) { return path && mode() === 'cloud' ? ZY.imageURLNow(thumbPath(path)) : ''; },
    // Older photos have no preview yet: make one from the full photo once (any family member may).
    makeThumb: function (path) {
      if (!path || mode() !== 'cloud') return Promise.resolve('');
      var tp = thumbPath(path);
      delete urlCache[tp];
      return ZY.imageURL(path).then(function (u) {
        if (!u) return '';
        return fetch(u).then(function (r) { if (!r.ok) throw new Error('fetch'); return r.blob(); })
          .then(function (b) { return resize(b, THUMB_MAX, THUMB_Q); })
          .then(function (b) { return upload(tp, b); })
          .then(function () { delete urlCache[tp]; return ZY.imageURL(tp); });
      }).catch(function () { return ''; });
    },
    updatePhoto: function (id, f) {
      return run(function (d) { d.photos.forEach(function (ph) { if (ph.id === id) ['title', 'album', 'date', 'tags'].forEach(function (k) { if (f[k] !== undefined) ph[k] = f[k]; }); }); },
        function () { var u = {}; if (f.title !== undefined) u.title = f.title; if (f.album !== undefined) u.album = f.album; if (f.date !== undefined) u.taken_on = f.date; if (f.tags !== undefined) u.tags = f.tags; return q(sb.from('photos').update(u).eq('id', id)); },
        'Edit photo ' + (f.title || ''));
    },
    deletePhoto: function (id) {
      var ph = ((state.data && state.data.photos) || []).filter(function (x) { return x.id === id; })[0];
      return run(function (d) { d.photos = d.photos.filter(function (x) { return x.id !== id; }); }, function () { return q(sb.from('photos').delete().eq('id', id)); }, 'Delete photo ' + ((ph && ph.title) || ''))
        .then(function (r) { if (ph && ph.path) { removeFile(ph.path); removeFile(thumbPath(ph.path)); removeFile(oldThumbPath(ph.path)); } return r; });
    },
    setAvatar: function (personId, file) {
      var old = (ZY.person(personId) || {}).avatar;
      return resize(file, 800, 0.9).then(function (blob) {
        return upload(ZY.familyId + '/avatars/' + personId + '-' + Date.now().toString(36) + '.jpg', blob).then(function (path) {
          return run(function (d) { if (d.people[personId]) d.people[personId].avatar = path; },
            function () { return q(sb.from('members').update({ avatar_path: path }).eq('id', personId)); }, 'New photo for ' + (label(ZY.person(personId)) || ''))
            .then(function () { if (old && old !== path) removeFile(old); return path; });
        });
      });
    },
    clearAvatar: function (personId) {
      var old = (ZY.person(personId) || {}).avatar;
      return run(function (d) { if (d.people[personId]) d.people[personId].avatar = ''; }, function () { return q(sb.from('members').update({ avatar_path: '' }).eq('id', personId)); }, 'Remove photo')
        .then(function () { if (old) removeFile(old); });
    },
    // A link already at hand (no waiting), or '' — lets pages draw known photos straight away.
    imageURLNow: function (path) { var h = path && urlCache[path]; return h && h.u && h.until > Date.now() ? h.u : ''; },
    // A URL for <img src>. Cloud photos are private: this asks Supabase for a link that works for one hour.
    imageURL: function (path) {
      if (!path) return Promise.resolve('');
      var hit = urlCache[path];
      if (hit && hit.until > Date.now()) return hit.p;
      var p;
      if (mode() === 'cloud' && client()) {
        p = new Promise(function (res) { (urlWait[path] = urlWait[path] || []).push(res); });
        if (!urlTimer) urlTimer = setTimeout(urlFlush, 0);
        urlCache[path] = { p: p, until: Date.now() + (URL_TTL - 3600) * 1000 };
        return p;
      }
      p = Promise.resolve(ls(K.demoPh + path) || '');
      urlCache[path] = { p: p, until: Date.now() + 50 * 60 * 1000 };
      return p;
    },

    // ----- backup -----
    exportJSON: function () {
      var d = state.data || {};
      return JSON.stringify({ schema: 2, family: { key: d.family && d.family.key, name: d.family && d.family.name }, clans: d.clans, people: d.people, photos: d.photos, exportedAt: now() }, null, 1);
    },
    importJSON: function (text) {
      var src = JSON.parse(text);
      if (!src || typeof src.people !== 'object') return Promise.reject(new Error('This is not a Zenith Yield backup file.'));
      var list = Object.keys(src.people).map(function (k) { var p = src.people[k]; p.id = p.id || k; return p; });
      if (mode() !== 'cloud') {
        return run(function (d) { d.people = {}; list.forEach(function (p) { d.people[p.id] = p; }); d.family.name = (src.family && src.family.name) || d.family.name; d.clans = src.clans || {}; d.photos = (src.photos || []).filter(function (x) { return !x.path || true; }); }, null, 'Restore backup');
      }
      // Cloud: copy everyone in as new people (new member keys), then rebuild their links.
      return run(null, function () {
        var map = {};
        list.forEach(function (p) { map[p.id] = uuid(); });
        var rows = list.map(function (p) { var r = toRow(Object.assign({}, p, { father: null, mother: null, spouse: null })); r.id = map[p.id]; r.family_id = state.familyId; return r; });
        return q(sb.from('members').insert(rows)).then(function () {
          var jobs = list.filter(function (p) { return p.father || p.mother || p.spouse; }).map(function (p) {
            return q(sb.from('members').update({ father_id: map[p.father] || null, mother_id: map[p.mother] || null, spouse_id: map[p.spouse] || null }).eq('id', map[p.id]));
          });
          return Promise.all(jobs);
        });
      }, 'Restore backup (' + list.length + ' people)');
    }
  };
  window.ZY = ZY;
  urlsLoad();
  // Signed in before on this device: draw from the saved copy at once, then refresh in the background.
  (function () {
    if (!cloudConfigured() || ls(K.mode) === 'demo') return;
    var s = snapRead();
    if (!s) return;
    try {
      client();
      state.user = { id: s.uid, email: s.email || '' };
      state.families = s.families || [];
      state.familyId = s.fid;
      state.data = finish(clone(s.d));
      state.loaded = true;
      state.fromSnap = true;
      setTimeout(function () { load(true).catch(function () {}); }, 0);
    } catch (e) { state.fromSnap = false; state.loaded = false; state.data = null; }
  })();
  if (!state.fromSnap) load(false).catch(function () {});
})();
