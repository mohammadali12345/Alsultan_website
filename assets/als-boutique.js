/* ==========================================================================
   AL SULTAN — Boutique layer, Phase 5 (site-wide)
   Stage 2: navigation + predictive search.
   Every link here is taken from the store's real Shopify menu.
   ========================================================================== */
(function () {
  'use strict';

  var SEARCH_SVG =
    '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false"><circle cx="8.5" cy="8.5" r="6" stroke="currentColor" stroke-width="1.5"/><path d="M13 13l4.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* Real menu data, read from the rendered drawer */
  function menuData() {
    var drawer = document.getElementById('menu-drawer');
    if (!drawer) return null;
    var shop = [];
    var houses = [];
    drawer.querySelectorAll('.menu-drawer__menu.has-submenu > li > details').forEach(function (details) {
      var title = (details.querySelector(':scope > summary') || {}).textContent || '';
      var list = details.querySelector(':scope > .menu-drawer__submenu .menu-drawer__menu');
      if (!list || !/shop/i.test(title)) return;
      Array.prototype.forEach.call(list.children, function (li) {
        var a = li.querySelector(':scope > a.menu-drawer__menu-item');
        if (a) {
          shop.push({ name: a.textContent.replace(/\s+/g, ' ').trim(), href: a.getAttribute('href') });
          return;
        }
        var sub = li.querySelector(':scope > details');
        if (sub && /brand/i.test((sub.querySelector('summary') || {}).textContent || '')) {
          sub.querySelectorAll('.menu-drawer__submenu a.menu-drawer__menu-item').forEach(function (b) {
            houses.push({ name: b.textContent.replace(/\s+/g, ' ').trim(), href: b.getAttribute('href') });
          });
        }
      });
    });
    return { shop: shop, houses: houses };
  }

  /* ── 1. Boutique menu ──────────────────────────────────────────────── */

  function openSearch() {
    var trigger = document.querySelector('details-modal.header__search summary, .header__icon--search');
    if (trigger) trigger.click();
  }

  function initMenu() {
    var drawer = document.getElementById('menu-drawer');
    var nav = drawer && drawer.querySelector('.menu-drawer__navigation');
    if (!nav || drawer.dataset.alsbMenu) return;
    var data = menuData();
    if (!data) return;
    drawer.dataset.alsbMenu = 'true';

    var reveal = 12;

    // Search entry point
    var search = el('button', 'alsb-menu-search alsb-reveal');
    search.type = 'button';
    search.innerHTML = SEARCH_SVG + '<span>Search fragrances, brands…</span>';
    search.style.setProperty('--i', 1);
    search.addEventListener('click', function () {
      var summary = document.querySelector('header-drawer details[open] > summary');
      if (summary) summary.click();
      setTimeout(openSearch, 380);
    });
    nav.parentNode.insertBefore(search, nav);

    // Shop tiles: Shop's own links, plus Gift Set when it exists in the menu
    var tiles = data.shop.slice();
    var gift = data.houses.filter(function (h) {
      return /gift/i.test(h.name);
    })[0];
    if (gift && !tiles.some(function (t) { return t.href === gift.href; })) tiles.splice(2, 0, gift);

    var anchor = drawer.querySelector('.menu-drawer__utility-links');
    var host = anchor ? anchor.parentNode : nav.parentNode;

    if (tiles.length) {
      var block = el('div', 'alsb-menu-block alsb-reveal');
      block.style.setProperty('--i', reveal++);
      block.appendChild(el('p', 'alsb-menu-block__label', 'Shop the house'));
      var ul = el('ul', 'alsb-tiles');
      tiles.slice(0, 8).forEach(function (t, i) {
        var li = el('li');
        var a = el('a', 'alsb-tile' + (i < 2 ? ' alsb-tile--feature' : ''));
        a.href = t.href;
        a.appendChild(el('span', 'alsb-tile__num', (i + 1 < 10 ? '0' : '') + (i + 1)));
        a.appendChild(el('span', 'alsb-tile__name', t.name.replace(/^For\s+/i, '')));
        a.setAttribute('aria-label', t.name);
        li.appendChild(a);
        ul.appendChild(li);
      });
      block.appendChild(ul);
      host.insertBefore(block, anchor || null);
    }

    var houses = data.houses.filter(function (h) {
      return !/gift/i.test(h.name);
    });
    if (houses.length) {
      var hb = el('div', 'alsb-menu-block alsb-reveal');
      hb.style.setProperty('--i', reveal++);
      hb.appendChild(el('p', 'alsb-menu-block__label', 'Our houses'));
      var row = el('div', 'alsb-houses');
      houses.forEach(function (h) {
        var a = el('a', 'alsb-house', h.name);
        a.href = h.href;
        row.appendChild(a);
      });
      hb.appendChild(row);
      host.insertBefore(hb, anchor || null);
    }
  }

  /* ── 2. Predictive search ──────────────────────────────────────────── */

  function initSearch() {
    var modalSearch = document.querySelector('.search-modal predictive-search');
    if (!modalSearch || modalSearch.dataset.alsbSearch) return;
    modalSearch.dataset.alsbSearch = 'true';
    var input = modalSearch.querySelector('input[type="search"]');
    var data = menuData();
    if (!input || !data) return;

    var links = data.shop.slice();
    var gift = data.houses.filter(function (h) {
      return /gift/i.test(h.name);
    })[0];
    if (gift) links.push(gift);
    if (!links.length) return;

    var start = el('div', 'alsb-search-start');
    start.appendChild(el('p', 'alsb-search-start__label', 'Popular collections'));
    var chips = el('div', 'alsb-search-start__chips');
    links.slice(0, 8).forEach(function (l) {
      var a = el('a', null, l.name);
      a.href = l.href;
      chips.appendChild(a);
    });
    start.appendChild(chips);

    // Child of <predictive-search> (position: relative) so it drops below the
    // field exactly where Shopify's results panel appears.
    modalSearch.appendChild(start);

    function sync() {
      start.hidden = input.value.trim().length > 0;
    }
    input.addEventListener('input', sync);
    sync();
  }

  function boot() {
    initMenu();
    initSearch();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  document.addEventListener('shopify:section:load', boot);
})();
