/**
 * NutriCalix — On-Device Privacy page.
 *
 * Shows, live, what NutriCalix has stored in THIS browser (keys + bytes),
 * and offers a one-tap erase of every NutriCalix localStorage entry.
 * Nothing here talks to a server — there is none.
 */
(function () {
  'use strict';

  var KEYS = [
    'nutricalix_daily_log_v1',
    'nutricalix_vrat_v1',
    'nutricalix_accuracy_v1',
    'nutricalix_canteen_ratings_v1',
    'nutricalix_profile_v1'
  ];

  function liveSummary() {
    var el = document.getElementById('nxPrivacyLive');
    if (!el) return;
    var found = [];
    var bytes = 0;
    KEYS.forEach(function (k) {
      try {
        var v = window.localStorage.getItem(k);
        if (v !== null) {
          found.push(k);
          bytes += v.length;
        }
      } catch (e) { /* storage unavailable — report nothing stored */ }
    });
    if (found.length === 0) {
      el.textContent = 'Right now: nothing stored in this browser yet. Log a meal or pick a profile and it will appear here.';
    } else {
      el.textContent = 'Right now in this browser: ' + found.length + ' item(s) stored (' +
        found.join(', ') + ') — about ' + bytes + ' characters in total. All of it stays on this device.';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    liveSummary();
    var btn = document.getElementById('nxPrivacyEraseBtn');
    if (btn) {
      btn.addEventListener('click', function () {
        var removed = 0;
        KEYS.forEach(function (k) {
          try {
            if (window.localStorage.getItem(k) !== null) {
              window.localStorage.removeItem(k);
              removed += 1;
            }
          } catch (e) { /* ignore */ }
        });
        var note = document.getElementById('nxPrivacyErased');
        if (note) {
          note.textContent = removed > 0
            ? 'Done — erased ' + removed + ' stored item(s) from this browser. Your food log, fasting state, measurements, ratings and profile choice are gone.'
            : 'Nothing to erase — no NutriCalix data was stored in this browser.';
        }
        liveSummary();
      });
    }
  });
})();
