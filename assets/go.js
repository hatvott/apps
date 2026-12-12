(function () {
  var q = new URLSearchParams(location.search);
  var UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  function utmString(defMedium) {
    var o = new URLSearchParams();
    UTM.forEach(function (k) { if (q.get(k)) o.set(k, q.get(k)); });
    if (!o.get('utm_source')) o.set('utm_source', 'vhs-apps');
    if (!o.get('utm_medium')) o.set('utm_medium', defMedium || 'web');
    return o;
  }
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  function decorate(a, medium, slug) {
    var u = utmString(medium); if (slug && !u.get('utm_campaign')) u.set('utm_campaign', slug);
    var href = a.getAttribute('href'); var s = a.getAttribute('data-store');
    if (s === 'android') {
      var url = new URL(href); url.searchParams.set('referrer', u.toString());
      u.forEach(function (v, k) { url.searchParams.set(k, v); }); a.href = url.toString();
    } else if (s === 'ios') {
      var iu = new URL(href); iu.searchParams.set('ct', (u.get('utm_source') + '-' + u.get('utm_campaign')).slice(0, 100));
      iu.searchParams.set('mt', '8'); u.forEach(function (v, k) { iu.searchParams.set(k, v); }); a.href = iu.toString();
    } else if (a.hasAttribute('data-utm') || a.hasAttribute('data-page')) {
      var p = new URL(href, location.href); u.forEach(function (v, k) { p.searchParams.set(k, v); }); a.href = p.toString();
    }
  }
  var A = window.APP;
  var medium = A ? 'smartlink' : 'web';
  document.querySelectorAll('[data-store],[data-utm],[data-page]').forEach(function (a) { decorate(a, medium, A && A.slug); });
  if (q.get('platform') === 'ios') { var n = document.getElementById('iosnote'); if (n) n.hidden = false; }
  if (!A) return;
  function track(dest) {
    if (window.gtag) gtag('event', 'smart_link', { app: A.slug, dest: dest, utm_source: q.get('utm_source'), utm_medium: q.get('utm_medium'), utm_campaign: q.get('utm_campaign') });
  }
  var target = null, dest = 'page';
  if (isAndroid && A.android) { target = document.querySelector('[data-store=android]').href; dest = 'play'; }
  else if (isIOS && A.ios) { target = document.querySelector('[data-store=ios]').href; dest = 'appstore'; }
  else {
    var p = new URL('../../' + A.slug + '/', location.href); q.forEach(function (v, k) { p.searchParams.set(k, v); });
    if (isIOS) p.searchParams.set('platform', 'ios');
    target = p.toString(); dest = isIOS ? 'ios-soon' : 'desktop';
  }
  track(dest);
  setTimeout(function () { location.replace(target); }, window.gtag ? 200 : 0);
})();
