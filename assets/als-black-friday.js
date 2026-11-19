/* Black Friday 2026: "The Noir Accord". Loaded by the head gate only while the campaign is active. */
(function () {
  var BF = window.alsBF;
  if (!BF || !BF.active) return;

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }
  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  }

  ready(function () {
    var tpl = document.getElementById('als-bf-tpl');
    if (!tpl || document.querySelector('[data-als-bf]')) return;
    document.body.appendChild(tpl.content.cloneNode(true));

    var root = document.querySelector('[data-als-bf]');
    var seal = root.querySelector('.als-bf-seal');
    var dlg = document.getElementById('als-bf-dialog');
    var title = dlg.querySelector('#als-bf-title');
    var clockEl = dlg.querySelector('[data-als-bf-clock]');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var html = document.documentElement;
    var now = function () { return Date.now() + BF.clockOffset; };
    var lastFocus = null, tickTimer = 0, peekTimer = 0;

    // Dates in Beirut time, whatever the visitor's own time zone.
    try {
      var fmt = function (o) { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: 'Asia/Beirut' }, o)); };
      var first = new Date(BF.start), last = new Date(BF.end - 1000);
      var range = fmt({ day: 'numeric' }).format(first) + '–' + fmt({ day: 'numeric', month: 'long' }).format(last);
      var day = fmt({ weekday: 'long' }).format(last);
      dlg.querySelector('[data-als-bf-range]').textContent = range;
      dlg.querySelector('[data-als-bf-when]').textContent = day + ' ' + fmt({ day: 'numeric', month: 'long' }).format(last) + ', midnight · Beirut time';
      root.querySelector('[data-als-bf-until]').textContent = 'until ' + day;
    } catch (e) {}
    dlg.querySelectorAll('.als-bf-note__meta').forEach(function (el) {
      el.textContent = el.textContent.replace(/\d+/, function (n) { return Number(n).toLocaleString('en-US'); });
    });
    dlg.querySelectorAll('[data-als-bf-missing]').forEach(function (el) {
      console.warn('[Black Friday] No collection set for the "' + el.getAttribute('data-als-bf-missing') + '" note (Theme settings › Black Friday campaign).');
    });
    if (BF.preview) dlg.querySelector('[data-als-bf-preview]').hidden = false;

    function left() {
      var ms = BF.end - now();
      if (ms <= 0) return '';
      var d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
      if (d > 0) return d + (d > 1 ? ' days ' : ' day ') + h + (h === 1 ? ' hour' : ' hours');
      if (h > 0) return h + ' h ' + (m < 10 ? '0' : '') + m + ' min';
      return Math.max(m, 1) + ' min';
    }
    function tick() {
      var t = left();
      if (!t) return end();
      clockEl.textContent = t;
    }

    function open() {
      if (dlg.open) return;
      lastFocus = document.activeElement;
      unpeek();
      tick();
      dlg.showModal();
      html.classList.add('als-bf-lock');
      seal.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { dlg.classList.add('is-open'); });
      });
      try { title.focus({ preventScroll: true }); } catch (e) { title.focus(); }
      tickTimer = setInterval(tick, 30000);
    }
    function close() {
      if (!dlg.open || dlg.classList.contains('is-closing')) return;
      dlg.classList.remove('is-open');
      dlg.classList.add('is-closing');
      setTimeout(function () {
        dlg.classList.remove('is-closing');
        dlg.close();
      }, reduce ? 0 : 280);
    }
    dlg.addEventListener('close', function () {
      dlg.classList.remove('is-open', 'is-closing');
      html.classList.remove('als-bf-lock');
      seal.setAttribute('aria-expanded', 'false');
      clearInterval(tickTimer);
      var to = lastFocus && document.contains(lastFocus) ? lastFocus : seal;
      try { to.focus({ preventScroll: true }); } catch (e) {}
    });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-als-bf-open],[data-als-bf-close]');
      if (!t) return;
      if (t.hasAttribute('data-als-bf-close')) close();
      else { e.preventDefault(); open(); }
    });

    // A one-time introduction per day: the seal opens its label for a few seconds. No modal.
    function unpeek() { clearTimeout(peekTimer); root.classList.remove('is-peek'); }
    var seen = Number(store('als_bf_seen') || 0);
    function peek() {
      setTimeout(function () {
        if (dlg.open) return;
        root.classList.add('is-peek');
        store('als_bf_seen', String(now()));
        peekTimer = setTimeout(unpeek, 6500);
      }, 1800);
    }
    if (now() - seen > 864e5) {
      if (document.readyState === 'complete') peek();
      else window.addEventListener('load', peek, { once: true });
    }

    // Collection cards: the key light drifts toward the pointer (fine pointers only, one rAF per frame).
    if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.querySelectorAll('[data-als-bfc-light]').forEach(function (card) {
        var raf = 0;
        card.addEventListener('pointermove', function (e) {
          if (raf) return;
          raf = requestAnimationFrame(function () {
            raf = 0;
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', Math.round(((e.clientX - r.left) / r.width) * 100) + '%');
            card.style.setProperty('--my', Math.round(((e.clientY - r.top) / r.height) * 100) + '%');
          });
        });
        card.addEventListener('pointerleave', function () { card.style.removeProperty('--mx'); card.style.removeProperty('--my'); });
      });
    }

    // Stay clear of the product page's sticky Add to cart bar.
    var bar = document.querySelector('.product-premium__sticky-bar');
    if (bar) {
      var lift = function () {
        var on = bar.classList.contains('is-visible') || bar.classList.contains('is-sticky-visible');
        root.style.setProperty('--als-bf-lift', on ? bar.offsetHeight + 'px' : '0px');
      };
      new MutationObserver(lift).observe(bar, { attributes: true, attributeFilter: ['class'] });
      lift();
    }

    // The campaign ends while the page is open: everything quietly leaves.
    function end() {
      if (dlg.open) dlg.close();
      clearInterval(tickTimer);
      html.classList.remove('als-bf-on', 'als-bf-quiet');
      root.remove();
      dlg.remove();
    }
    var remaining = BF.end - now();
    if (remaining <= 0) return end();
    if (remaining < 2147483647) setTimeout(end, remaining);

    requestAnimationFrame(function () {
      setTimeout(function () { root.classList.add('is-in'); }, reduce ? 0 : 600);
    });
  });
})();
