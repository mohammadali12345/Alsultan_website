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
      var range = BF.start
        ? fmt({ day: 'numeric' }).format(first) + '–' + fmt({ day: 'numeric', month: 'long' }).format(last)
        : 'Until ' + fmt({ day: 'numeric', month: 'long' }).format(last);
      var day = fmt({ weekday: 'long' }).format(last);
      document.querySelectorAll('[data-als-bf-range]').forEach(function (el) { el.textContent = range; });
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

    // Welcome invitation: once per 24 hours, ~3 s after arrival, gone after ~6 s (paused while
    // the visitor hovers, touches or focuses it). It never takes focus and never appears on
    // cart, search, account or builder pages, or while a drawer, menu or the accord is open.
    var wel = document.querySelector('[data-als-bfw]');
    var WEL_MS = 6000, welTimer = 0, welLeft = WEL_MS, welStart = 0, welOpen = false;
    var quietPage = /^\/(cart|checkout|checkouts|search|account|challenge|password)(\/|$)/.test(location.pathname) || !!document.querySelector('.perfume-builder');
    function busy() {
      return dlg.open || /overflow-hidden/.test(document.body.className) ||
        !!document.querySelector('header-drawer details[open], menu-drawer details[open], cart-drawer.active, predictive-search[open], details[open] > .search-modal') ||
        (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
    }
    function welArm() {
      welStart = Date.now();
      wel.classList.remove('is-paused');
      clearTimeout(welTimer);
      welTimer = setTimeout(function () { welClose(false); }, welLeft);
    }
    function welPause() {
      if (!welOpen || wel.classList.contains('is-paused')) return;
      clearTimeout(welTimer);
      welLeft = Math.max(1200, welLeft - (Date.now() - welStart));
      wel.classList.add('is-paused');
    }
    function welResume() {
      if (!welOpen || wel.contains(document.activeElement)) return;
      if (wel.classList.contains('is-paused')) welArm();
    }
    function welShow() {
      if (!wel || welOpen || busy()) return false;
      welOpen = true;
      unpeek();
      wel.hidden = false;
      wel.style.setProperty('--bfw-ms', WEL_MS + 'ms');
      requestAnimationFrame(function () { requestAnimationFrame(function () { wel.classList.add('is-in'); }); });
      store('als_bf_welcome', String(now()));
      store('als_bf_seen', String(now()));
      welLeft = WEL_MS;
      welArm();
      return true;
    }
    function welClose(byUser) {
      if (!welOpen) return;
      welOpen = false;
      clearTimeout(welTimer);
      var hadFocus = wel.contains(document.activeElement);
      wel.classList.remove('is-in', 'is-paused');
      wel.classList.add('is-out');
      setTimeout(function () { wel.hidden = true; wel.classList.remove('is-out'); }, reduce ? 0 : 440);
      if (hadFocus || byUser === 'key') { try { seal.focus({ preventScroll: true }); } catch (e) {} }
    }
    if (wel) {
      wel.addEventListener('pointerenter', welPause);
      wel.addEventListener('pointerleave', welResume);
      wel.addEventListener('touchstart', welPause, { passive: true });
      wel.addEventListener('focusin', welPause);
      wel.addEventListener('focusout', function () { setTimeout(welResume, 0); });
      wel.querySelector('[data-als-bfw-close]').addEventListener('click', function () { welClose(true); });
      wel.querySelector('[data-als-bfw-explore]').addEventListener('click', function () { welClose(true); open(); });
      document.addEventListener('keydown', function (e) { if (welOpen && e.key === 'Escape' && !dlg.open) welClose('key'); });
    }
    // ?als_bf_welcome=show shows the invitation on this visit regardless of the 24-hour memory
    // (for showing it to someone; it changes nothing for customers).
    var forceWelcome = /[?&]als_bf_welcome=show\b/.test(location.search);
    var welcomeDue = wel && !quietPage && (forceWelcome || now() - Number(store('als_bf_welcome') || 0) > 864e5);
    if (welcomeDue) {
      // ~3 s after arrival. If a menu, drawer, search or form field is in use at that moment,
      // wait for it to close (checked every second, up to 20 s) instead of skipping the visit.
      var welTries = 0;
      var welTry = function () {
        if (welShow()) return;
        if (++welTries < 20) { setTimeout(welTry, 1000); return; }
        if (now() - seen > 864e5) peek();
      };
      setTimeout(welTry, 3000);
    } else if (now() - seen > 864e5) {
      if (document.readyState === 'complete') peek();
      else window.addEventListener('load', peek, { once: true });
    }
    window.alsBFWelcome = { show: welShow, close: welClose }; // for QA only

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
      if (wel) { clearTimeout(welTimer); wel.remove(); }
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
