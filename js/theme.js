/**
 * NutriCalix theme toggle (dark / light).
 *
 * Loaded in <head> on every page so the saved theme is applied before the
 * page paints (no flash of the wrong theme). The choice is stored in
 * localStorage under "nutricalix_theme"; the default is dark, which is
 * the original NutriCalix look. A toggle button is added to the header,
 * next to the header call-to-action, on every page.
 */
(function () {
  'use strict';

  var KEY = 'nutricalix_theme';

  function savedTheme() {
    try {
      var value = window.localStorage.getItem(KEY);
      if (value === 'light' || value === 'dark') return value;
    } catch (e) { /* storage unavailable: fall through to dark */ }
    return 'dark';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }

  // Apply immediately, before <body> renders.
  applyTheme(savedTheme());

  document.addEventListener('DOMContentLoaded', function () {
    var container = document.querySelector('.nav-container');
    if (!container || container.querySelector('.theme-toggle')) return;

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';

    function renderButton() {
      var theme = document.documentElement.getAttribute('data-theme') || 'dark';
      var next = theme === 'dark' ? 'light' : 'dark';
      button.textContent = theme === 'dark' ? '☀' : '☾';
      button.setAttribute('aria-label', 'Switch to ' + next + ' mode');
      button.title = 'Switch to ' + next + ' mode';
      button.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    }

    button.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme') || 'dark';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { window.localStorage.setItem(KEY, next); } catch (e) { /* ignore */ }
      renderButton();
    });

    renderButton();

    // Sit in the header corner, just before the call-to-action button.
    var cta = container.querySelector('.nav-cta');
    if (cta) {
      container.insertBefore(button, cta);
    } else {
      container.appendChild(button);
    }
  });
})();
