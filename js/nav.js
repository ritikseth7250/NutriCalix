/**
 * NutriCalix shared navigation: Features + Modes dropdowns, mobile hamburger menu.
 * Plain JavaScript, no dependencies. Loaded by every page.
 *
 * Behaviour:
 * - Each dropdown button toggles its own menu on click/tap (desktop + mobile).
 *   Opening one closes the other.
 * - Hamburger button toggles the mobile nav panel (<= 992px).
 * - Clicking anywhere outside closes open dropdowns; Esc closes everything.
 * - Choosing a link closes the menus. ArrowDown on a dropdown button
 *   opens its menu and moves focus to its first item.
 */
(function () {
  'use strict';

  var nav = document.querySelector('.main-nav');
  var toggle = document.querySelector('.nav-toggle');
  var dropdowns = Array.prototype.slice.call(document.querySelectorAll('.nav-dropdown'));
  if (!nav || !toggle) return;

  function setExpanded(el, value) {
    el.setAttribute('aria-expanded', value ? 'true' : 'false');
  }

  function getParts(dropdown) {
    return {
      el: dropdown,
      btn: dropdown.querySelector('.nav-drop-btn'),
      menu: dropdown.querySelector('.nav-drop-menu')
    };
  }

  function closeDropdown(parts, refocus) {
    parts.el.classList.remove('open');
    if (parts.btn) setExpanded(parts.btn, false);
    if (refocus && parts.btn) parts.btn.focus();
  }

  function closeAllDropdowns() {
    dropdowns.forEach(function (dropdown) {
      closeDropdown(getParts(dropdown), false);
    });
  }

  function isOpen(parts) {
    return parts.el.classList.contains('open');
  }

  function closeMobileNav() {
    nav.classList.remove('open');
    setExpanded(toggle, false);
    toggle.setAttribute('aria-label', 'Open menu');
    closeAllDropdowns();
  }

  function isMobileNavOpen() {
    return nav.classList.contains('open');
  }

  toggle.addEventListener('click', function () {
    if (!isMobileNavOpen()) {
      nav.classList.add('open');
      setExpanded(toggle, true);
      toggle.setAttribute('aria-label', 'Close menu');
    } else {
      closeMobileNav();
    }
  });

  dropdowns.forEach(function (dropdown) {
    var parts = getParts(dropdown);
    if (!parts.btn) return;

    parts.btn.addEventListener('click', function (event) {
      event.stopPropagation();
      var wasOpen = isOpen(parts);
      closeAllDropdowns();
      if (!wasOpen) {
        parts.el.classList.add('open');
        setExpanded(parts.btn, true);
      }
    });

    parts.btn.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        closeAllDropdowns();
        parts.el.classList.add('open');
        setExpanded(parts.btn, true);
        var first = parts.menu && parts.menu.querySelector('a');
        if (first) first.focus();
      }
    });

    if (parts.menu) {
      parts.menu.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          event.stopPropagation();
          closeDropdown(parts, true);
        }
      });
    }
  });

  document.addEventListener('click', function (event) {
    dropdowns.forEach(function (dropdown) {
      if (!dropdown.contains(event.target)) closeDropdown(getParts(dropdown), false);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeAllDropdowns();
      if (isMobileNavOpen()) closeMobileNav();
    }
  });

  nav.addEventListener('click', function (event) {
    var link = event.target.closest('a');
    if (link) closeMobileNav();
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 992 && isMobileNavOpen()) {
      closeMobileNav();
    }
  });
})();
