(function () {
  'use strict';

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CLOSE_MS = 280;

  function initDrawerMotion(drawer) {
    if (!drawer || drawer.dataset.premiumMotionInit) return;
    drawer.dataset.premiumMotionInit = 'true';
    drawer.classList.add('is-motion-enhanced');

    var origClose = drawer.close.bind(drawer);

    drawer.close = function () {
      if (REDUCED || !drawer.classList.contains('active')) {
        origClose();
        return;
      }
      drawer.classList.add('is-closing');
      window.setTimeout(function () {
        origClose();
        drawer.classList.remove('is-closing', 'is-opening');
        resetEnterStates(drawer);
      }, CLOSE_MS);
    };

    var observer = new MutationObserver(function () {
      if (drawer.classList.contains('active') && !drawer.classList.contains('is-closing')) {
        runOpenSequence(drawer);
      }
    });

    observer.observe(drawer, { attributes: true, attributeFilter: ['class'] });
  }

  function resetEnterStates(root) {
    root.querySelectorAll('.cart-premium-enter').forEach(function (el) {
      el.classList.remove('cart-premium-enter');
    });
  }

  function runOpenSequence(drawer) {
    if (REDUCED) return;

    drawer.classList.add('is-opening');
    resetEnterStates(drawer);

    var header = drawer.querySelector('.drawer__header');
    var items = drawer.querySelectorAll('.cart-drawer .cart-item');
    var footerBlocks = drawer.querySelectorAll('.drawer__footer > *');

    if (header) header.classList.add('cart-premium-enter');

    items.forEach(function (item, index) {
      item.style.setProperty('--cp-stagger', index * 65 + 'ms');
      item.classList.add('cart-premium-enter');
    });

    footerBlocks.forEach(function (block, index) {
      block.style.setProperty('--cp-stagger', items.length * 65 + index * 55 + 80 + 'ms');
      block.classList.add('cart-premium-enter');
    });
  }

  function initTotalPulse(root) {
    if (!root) return;
    var totalEl = root.querySelector('.totals__total-value');
    if (!totalEl) return;

    if (totalEl.dataset.premiumTotalInit) return;
    totalEl.dataset.premiumTotalInit = 'true';

    var last = totalEl.textContent.trim();
    var observer = new MutationObserver(function () {
      var next = totalEl.textContent.trim();
      if (next === last || REDUCED) {
        last = next;
        return;
      }
      last = next;
      totalEl.classList.remove('is-total-updated');
      void totalEl.offsetWidth;
      totalEl.classList.add('is-total-updated');
    });

    observer.observe(totalEl, { childList: true, characterData: true, subtree: true });
  }

  function initQuantityFeedback(root) {
    if (!root || root.dataset.qtyFeedbackInit) return;
    root.dataset.qtyFeedbackInit = 'true';

    root.addEventListener('click', function (evt) {
      var btn = evt.target.closest('.quantity__button');
      if (!btn) return;
      var qty = btn.closest('.quantity');
      if (!qty || REDUCED) return;
      qty.classList.add('is-qty-bump');
      window.setTimeout(function () {
        qty.classList.remove('is-qty-bump');
      }, 180);
    });
  }

  function initPageMotion() {
    var page = document.querySelector('cart-items.cart-premium');
    if (!page || page.dataset.premiumPageMotionInit) return;
    page.dataset.premiumPageMotionInit = 'true';
    page.classList.add('is-motion-enhanced');

    if (REDUCED) return;

    var heading = page.querySelector('.title');
    if (heading) heading.classList.add('cart-premium-enter');

    page.querySelectorAll('.cart-items .cart-item').forEach(function (item, index) {
      item.style.setProperty('--cp-stagger', index * 65 + 'ms');
      item.classList.add('cart-premium-enter');
    });
  }

  function refreshAfterCartUpdate() {
    var drawer = document.querySelector('cart-drawer.cart-premium');
    if (drawer && drawer.classList.contains('active')) {
      runOpenSequence(drawer);
    }
    initTotalPulse(drawer);
    initTotalPulse(document.getElementById('main-cart-footer'));
    initQuantityFeedback(drawer);
    initQuantityFeedback(document.querySelector('cart-items.cart-premium'));
  }

  function boot() {
    document.documentElement.classList.add('cart-premium-ready');

    var drawer = document.querySelector('cart-drawer.cart-premium');
    if (drawer) {
      initDrawerMotion(drawer);
      initTotalPulse(drawer);
      initQuantityFeedback(drawer);
    }

    initPageMotion();
    initTotalPulse(document.getElementById('main-cart-footer'));
    initQuantityFeedback(document.querySelector('cart-items.cart-premium'));

    if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
      subscribe(PUB_SUB_EVENTS.cartUpdate, function () {
        window.setTimeout(refreshAfterCartUpdate, 60);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('shopify:section:load', boot);
})();
