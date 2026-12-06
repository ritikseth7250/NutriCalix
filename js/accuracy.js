/**
 * NutriCalix — Measured Accuracy Report (50 real Indian dishes).
 *
 * This page is a MEASUREMENT LOG, not a result. It lists the 50 dishes
 * to be measured and lets Ritik record real weighed measurements
 * (weighed grams, app estimate, IFCT-based reference). Error % is
 * computed live: |estimate - reference| / reference x 100.
 *
 * Until a dish is actually weighed, it shows "Pending" and NO accuracy
 * figure is claimed for it. Nothing here is fabricated.
 */
(function () {
  'use strict';

  var KEY = 'nutricalix_accuracy_v1';

  var DISHES = [
    // Breakfast (1-10)
    'Poha', 'Upma', 'Idli (2 pc) + sambar', 'Dosa (plain)', 'Aloo paratha (1)',
    'Poori sabzi', 'Bread omelette', 'Chana (boiled, breakfast)', 'Curd + banana', 'Tea + biscuits (2)',
    // Lunch / dinner mains (11-25)
    'Dal tadka + rice', 'Rajma + rice', 'Chole + rice', 'Paneer butter masala + roti', 'Mix veg + roti',
    'Chicken curry + rice', 'Egg curry + rice', 'Fish curry + rice', 'Palak paneer + roti', 'Jeera rice',
    'Veg biryani', 'Chicken biryani', 'Khichdi (dal-rice)', 'Roti + sabzi (mess lunch)', 'Roti + dal (mess dinner)',
    // Thali / combos (26-32)
    'North veg thali', 'South Indian thali', 'Paneer thali', 'Chicken thali', 'Gujarati thali',
    'Bengali thali', 'Mess special thali',
    // Snacks (33-42)
    'Samosa (1)', 'Vada pav', 'Pani puri (6 pc)', 'Bhel puri', 'Momos (veg, 6 pc)',
    'Maggi (1 pack)', 'Sandwich (veg grilled)', 'Pakora (mixed, 100 g)', 'Chaat (aloo tikki)', 'Roasted chana (100 g)',
    // Sweets / drinks (43-50)
    'Gulab jamun (2 pc)', 'Rasgulla (2 pc)', 'Kheer (1 katori)', 'Jalebi (100 g)', 'Lassi (sweet, 1 glass)',
    'Buttermilk / chaas (1 glass)', 'Milk (1 glass)', 'Fruit salad (1 bowl)'
  ];

  function loadMeasurements() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw) || {};
    } catch (e) { /* fall through */ }
    return {};
  }

  function saveMeasurements(m) {
    try { window.localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* ignore */ }
  }

  function errorPct(est, ref) {
    if (!ref || ref <= 0) return null;
    return Math.abs(est - ref) / ref * 100;
  }

  function render() {
    var m = loadMeasurements();
    var measured = Object.keys(m).length;
    var countEl = document.getElementById('nxAccCount');
    if (countEl) countEl.textContent = measured + ' / 50 dishes';
    var meanEl = document.getElementById('nxAccMean');
    if (meanEl) {
      if (measured === 0) {
        meanEl.textContent = 'Mean error: \u2014 (no data yet)';
      } else {
        var sum = 0;
        var n = 0;
        Object.keys(m).forEach(function (k) {
          var e = errorPct(m[k].est, m[k].ref);
          if (e !== null) { sum += e; n += 1; }
        });
        meanEl.textContent = n > 0
          ? 'Mean absolute error: ' + (sum / n).toFixed(1) + '% across ' + n + ' measured dish(es)'
          : 'Mean error: \u2014 (no data yet)';
      }
    }

    var body = document.getElementById('nxAccTableBody');
    if (body) {
      body.innerHTML = DISHES.map(function (dish, i) {
        var rec = m[dish];
        if (!rec) {
          return '<tr><td>' + (i + 1) + '</td><td>' + dish + '</td><td>\u2014</td><td>\u2014</td><td>\u2014</td><td>\u2014</td><td><span class="badge-pill badge-warn">Pending</span></td></tr>';
        }
        var e = errorPct(rec.est, rec.ref);
        return '<tr><td>' + (i + 1) + '</td><td>' + dish + '</td><td>' + rec.grams + '</td><td>' + rec.est + '</td><td>' + rec.ref + '</td><td>' + (e === null ? '\u2014' : e.toFixed(1) + '%') + '</td><td><span class="badge-pill badge-ok">Measured</span></td></tr>';
      }).join('');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var sel = document.getElementById('nxAccDish');
    if (sel) {
      sel.innerHTML = DISHES.map(function (d) {
        return '<option value="' + d.replace(/"/g, '') + '">' + d + '</option>';
      }).join('');
    }
    var saveBtn = document.getElementById('nxAccSaveBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        var dish = sel ? sel.value : DISHES[0];
        var grams = Number(document.getElementById('nxAccGrams').value) || 0;
        var est = Number(document.getElementById('nxAccEst').value) || 0;
        var ref = Number(document.getElementById('nxAccRef').value) || 0;
        var note = document.getElementById('nxAccSaved');
        if (grams <= 0 || est <= 0 || ref <= 0) {
          if (note) note.textContent = 'All three numbers are needed — weighed grams, app estimate and reference. Weigh the dish first; never guess.';
          return;
        }
        var m = loadMeasurements();
        m[dish] = { grams: grams, est: est, ref: ref, date: new Date().toISOString().slice(0, 10) };
        saveMeasurements(m);
        var e = errorPct(est, ref);
        if (note) note.textContent = 'Saved: ' + dish + ' — error ' + (e === null ? '\u2014' : e.toFixed(1) + '%') + ' (' + Object.keys(m).length + ' / 50 dishes measured).';
        render();
      });
    }
    render();
  });
})();
