/* Shared motion and interaction for the Sprite Hollow wiki surfaces.
   Adds the red/purple pulse class, reveals blocks as they scroll in, tilts
   cards under the pointer, ripples on buttons, and wires the puffle-family
   search/chip filter when that toolbar is on the page. Layout is never
   changed: everything here is additive and inert under reduced motion. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('pulse');

  var REVEAL = 'main > section, main > .hub-grid, main > .counts, main > table, main > figure, .hub-card, .collection-tier, .pulse-origin';
  var targets = [].slice.call(document.querySelectorAll(REVEAL));
  if (!reduce && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('pulse-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    targets.forEach(function (node, index) {
      node.classList.add('pulse-reveal');
      node.style.transitionDelay = (index % 6) * 45 + 'ms';
      observer.observe(node);
    });
  }

  /* Card tilt. Only the surfaces that read as cards, never tables or text. */
  if (!reduce && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    var cards = [].slice.call(document.querySelectorAll('.hub-card, .collection-tier, .family-card, .breed-card, .pulse-origin, .pulse-field-guide figure'));
    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        var rect = card.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = 'perspective(700px) rotateX(' + (-py * 5).toFixed(2) + 'deg) rotateY(' + (px * 6).toFixed(2) + 'deg) translateY(-3px)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* Ripple on the classic button surfaces. */
  if (!reduce) {
    [].slice.call(document.querySelectorAll('.play, .pulse-chip, .pulse-toolbar button')).forEach(function (button) {
      button.addEventListener('click', function (event) {
        var rect = button.getBoundingClientRect();
        var ripple = document.createElement('span');
        ripple.className = 'pulse-ripple';
        ripple.style.width = ripple.style.height = Math.max(rect.width, rect.height) + 'px';
        ripple.style.left = (event.clientX - rect.left) + 'px';
        ripple.style.top = (event.clientY - rect.top) + 'px';
        var before = getComputedStyle(button).position;
        if (before === 'static') button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);
        window.setTimeout(function () { ripple.remove(); }, 650);
      });
    });
  }

  /* The family filter: a search box plus element chips over the puffle tables. */
  var search = document.querySelector('[data-pulse-filter]');
  var toolbar = document.querySelector('.pulse-toolbar');
  if (search && toolbar) {
    var rows = [].slice.call(document.querySelectorAll('table tbody tr[data-puffle-element]'));
    var chips = [].slice.call(toolbar.querySelectorAll('.pulse-chip'));
    var activeElement = '';
    var apply = function () {
      var term = String(search.value || '').trim().toLowerCase();
      rows.forEach(function (row) {
        var element = row.getAttribute('data-puffle-element') || '';
        var text = row.textContent.toLowerCase();
        var keep = (!activeElement || element === activeElement) && (!term || text.indexOf(term) !== -1);
        row.classList.toggle('pulse-hidden-row', !keep);
      });
    };
    search.addEventListener('input', apply);
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var value = chip.getAttribute('data-element') || '';
        activeElement = activeElement === value ? '' : value;
        chips.forEach(function (other) {
          other.setAttribute('aria-pressed', String((other.getAttribute('data-element') || '') === activeElement && activeElement !== ''));
        });
        apply();
      });
    });
  }
})();
