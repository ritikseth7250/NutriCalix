/**
 * NutriCalix sign-in gate (Round 3).
 *
 * Loaded in the <head> of every feature/mode/tool page, before the body
 * renders. It immediately marks the page as "gate-checking" so the
 * feature content stays hidden until js/auth.js reports the Firebase
 * sign-in state:
 *   - signed in  -> gate classes are removed, content shows as before;
 *   - signed out -> page switches to "gate-locked" and auth.js shows a
 *                   lock screen with a "Sign in with Google" button.
 *
 * The homepage, the Privacy page and the Open Source page do not load
 * this script, so they stay open.
 *
 * Safety net: if auth.js never reports back (blocked script, very slow
 * network), the page falls back to a plain lock screen instead of
 * leaving feature content hidden with no explanation.
 */
(function () {
  'use strict';

  window.NUTRICALIX_GATED = true;
  document.documentElement.classList.add('gate-checking');

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      var html = document.documentElement;
      if (!html.classList.contains('gate-checking')) return;
      if (document.getElementById('authGateLock')) return;

      html.classList.remove('gate-checking');
      html.classList.add('gate-locked');

      var lock = document.createElement('section');
      lock.id = 'authGateLock';
      lock.className = 'container auth-gate';
      lock.innerHTML =
        '<div class="auth-gate-card">' +
        '<h1 class="auth-gate-title">Sign in to use this feature</h1>' +
        '<p class="auth-gate-text">Sign-in is taking longer than usual. ' +
        'Please check your connection and reload the page.</p>' +
        '<p class="auth-gate-note"><a href="index.html">Back to home</a></p>' +
        '</div>';

      var main = document.querySelector('main');
      if (main && main.parentNode) {
        main.parentNode.insertBefore(lock, main);
      } else {
        document.body.appendChild(lock);
      }
    }, 10000);
  });
})();
