/* Mosparta Digital Hub site script.
   META PIXEL: paste your Pixel ID between the quotes below (numbers only), e.g. '123456789012345'.
   Leave it empty and nothing loads. */
var PIXEL_ID = '';

(function () {
  var d = document, html = d.documentElement;
  html.classList.remove('no-js');

  /* ---------- Meta Pixel (loads only when PIXEL_ID is set) ---------- */
  if (PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,d,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID); fbq('track', 'PageView');
  }

  /* ---------- tracking helper: Pixel + dataLayer (GA4/GTM ready) ---------- */
  window.dataLayer = window.dataLayer || [];
  function track(name, params) {
    params = params || {};
    params.page = location.pathname; params.lang = html.lang;
    try {
      if (window.fbq) {
        if (name === 'Lead') fbq('track', 'Lead', params);
        else {
          fbq('trackCustom', name, params);
          if (name !== 'InstagramClick') fbq('track', 'Contact', params);
        }
      }
    } catch (e) {}
    window.dataLayer.push(Object.assign({ event: 'mosparta_' + name.toLowerCase() }, params));
  }

  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h.indexOf('https://wa.me') === 0) track('WhatsAppClick', { where: a.dataset.where || 'link' });
    else if (h.indexOf('tel:') === 0) track('CallClick', { number: h.slice(4), where: a.dataset.where || 'link' });
    else if (h.indexOf('mailto:') === 0) track('EmailClick', { where: a.dataset.where || 'link' });
    else if (h.indexOf('instagram.com') > -1) track('InstagramClick', {});
  });

  /* ---------- language memory ---------- */
  var KEY = 'mosparta_lang';
  d.querySelectorAll('[data-setlang]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem(KEY, a.dataset.setlang); } catch (e) {} });
  });
  try {
    var saved = localStorage.getItem(KEY), alt = d.querySelector('[data-setlang]:not(.on)');
    var internal = d.referrer && d.referrer.indexOf(location.host) > -1;
    if (saved && saved !== html.lang && alt && !internal) location.replace(alt.href);
  } catch (e) {}

  /* ---------- forms: answers go to WhatsApp ---------- */
  var WA = '255622050743';
  d.querySelectorAll('form[data-wa]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var sw = html.lang === 'sw';
      function fail(el, msg, all) {
        el.setCustomValidity(msg); el.reportValidity();
        [].forEach.call(all, function (x) {
          x.addEventListener(x.type === 'checkbox' ? 'change' : 'input', function c() { el.setCustomValidity(''); x.removeEventListener(x.type === 'checkbox' ? 'change' : 'input', c); });
        });
      }
      var group = f.querySelectorAll('[data-oneof]');
      [].forEach.call(group, function (x) { x.setCustomValidity(''); });
      if (group.length && ![].some.call(group, function (x) { return x.value.trim(); })) { fail(group[0], group[0].dataset.oneof, group); return; }
      var plats = f.querySelectorAll('input[name="plat"]');
      [].forEach.call(plats, function (x) { x.setCustomValidity(''); });
      if (plats.length && ![].some.call(plats, function (x) { return x.checked; })) {
        fail(plats[0], sw ? 'Chagua angalau platform moja.' : 'Pick at least one platform.', plats); return;
      }
      var lines = [f.dataset.intro, ''];
      var seen = {};
      f.querySelectorAll('[data-q]').forEach(function (el) {
        var q = el.dataset.q, v = '';
        if (seen[q]) return;
        if (el.type === 'checkbox' || el.type === 'radio') {
          var picked = [].map.call(f.querySelectorAll('[data-q="' + q + '"]:checked'), function (x) { return x.value; });
          seen[q] = 1; v = picked.join(', ');
        } else v = (el.value || '').trim();
        if (v) lines.push('*' + q.replace(/[?:]\s*$/, '') + ':* ' + v);
      });
      lines.push('', '[Web: ' + f.dataset.wa + ']');
      track('Lead', { content_name: f.dataset.wa });
      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      var w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
    });
  });

  /* ---------- mobile menu ---------- */
  var burger = d.querySelector('.burger'), mnav = d.querySelector('.mnav');
  function menu(open) {
    mnav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    d.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger && mnav) {
    burger.addEventListener('click', function () { menu(!mnav.classList.contains('open')); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mnav.classList.contains('open')) { menu(false); burger.focus(); } });
    var here = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
    mnav.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href').replace(/\/$/, '') || '/';
      if (h === here || (here === '/sw' && h === '/sw')) { a.classList.add('on'); a.setAttribute('aria-current', 'page'); }
    });
  }
  d.querySelectorAll('.dd > button').forEach(function (b) {
    var dd = b.parentNode;
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-haspopup', 'true');
    function set() { b.setAttribute('aria-expanded', dd.matches(':hover,:focus-within')); }
    dd.addEventListener('mouseenter', set); dd.addEventListener('mouseleave', set);
    dd.addEventListener('focusin', set); dd.addEventListener('focusout', function () { setTimeout(set, 0); });
  });

  /* ---------- reveal + counters ---------- */
  function count(el) {
    var end = parseFloat(el.dataset.n), dec = (el.dataset.n.split('.')[1] || '').length, suf = el.dataset.s || '', t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1400, 1), v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add('in');
        x.target.querySelectorAll('[data-n]').forEach(count);
        io.unobserve(x.target);
      });
    }, { threshold: .15 });
    d.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else d.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });

  /* ---------- card glow ---------- */
  d.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });


  /* ---------- home hero: grid glow under mouse + pause flow off-screen ---------- */
  var hh = d.querySelector('.home-hero');
  if (hh) {
    var raf = 0;
    hh.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        var r = hh.getBoundingClientRect();
        hh.style.setProperty('--gx', (e.clientX - r.left) + 'px');
        hh.style.setProperty('--gy', (e.clientY - r.top) + 'px');
        raf = 0;
      });
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      hh.classList.toggle('paused', !es[0].isIntersecting);
    }).observe(hh);
  }

  /* ---------- mobile bar: appear after the first screen ---------- */
  var bar = d.querySelector('.mbar');
  if (bar) {
    var tick = 0;
    function sb() { tick = 0; bar.classList.toggle('show', window.scrollY > window.innerHeight * 0.45); }
    window.addEventListener('scroll', function () { if (!tick) { tick = 1; requestAnimationFrame(sb); } }, { passive: true });
    window.addEventListener('load', sb);
  }

  var y = d.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
})();
