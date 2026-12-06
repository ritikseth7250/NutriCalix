/**
 * NutriCalix shared navigation: Features dropdown + mobile hamburger menu.
 * Plain JavaScript, no dependencies. Loaded by every page.
 *
 * Behaviour:
 * - "Features" button toggles the dropdown on click/tap (desktop + mobile).
 * - Hamburger button toggles the mobile nav panel (<= 992px).
 * - Clicking anywhere outside closes the dropdown; Esc closes everything.
 * - Choosing a link closes the menus. ArrowDown on the Features button
 *   opens the dropdown and moves focus to its first item.
 */
(function () {
  'use strict';

  var nav = document.querySelector('.main-nav');
  var toggle = document.querySelector('.nav-toggle');
  var dropBtn = document.querySelector('.nav-drop-btn');
  var dropdown = document.querySelector('.nav-dropdown');
  var dropMenu = document.getElementById('featuresMenu');
  if (!nav || !toggle) return;

  function setExpanded(el, value) {
    el.setAttribute('aria-expanded', value ? 'true' : 'false');
  }

  function closeDropdown(refocus) {
    if (!dropdown) return;
    dropdown.classList.remove('open');
    setExpanded(dropBtn, false);
    if (refocus && dropBtn) dropBtn.focus();
  }

  function closeMobileNav() {
    nav.classList.remove('open');
    setExpanded(toggle, false);
    toggle.setAttribute('aria-label', 'Open menu');
    closeDropdown(false);
  }

  function isDropdownOpen() {
    return dropdown && dropdown.classList.contains('open');
  }

  function isMobileNavOpen() {
    return nav.classList.contains('open');
  }

  toggle.addEventListener('click', function () {
    var willOpen = !isMobileNavOpen();
    if (willOpen) {
      nav.classList.add('open');
      setExpanded(toggle, true);
      toggle.setAttribute('aria-label', 'Close menu');
    } else {
      closeMobileNav();
    }
  });

  if (dropBtn && dropdown) {
    dropBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      if (isDropdownOpen()) {
        closeDropdown(false);
      } else {
        dropdown.classList.add('open');
        setExpanded(dropBtn, true);
      }
    });

    dropBtn.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (!isDropdownOpen()) {
          dropdown.classList.add('open');
          setExpanded(dropBtn, true);
        }
        var first = dropMenu && dropMenu.querySelector('a');
        if (first) first.focus();
      }
    });

    dropMenu.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeDropdown(true);
      }
    });
  }

  document.addEventListener('click', function (event) {
    if (dropdown && !dropdown.contains(event.target)) {
      closeDropdown(false);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeDropdown(false);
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
