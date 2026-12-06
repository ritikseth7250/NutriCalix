/**
 * NutriCalix — Transparent Calculation Breakdown ("Show your work").
 *
 * Every number the app shows comes from ONE formula:
 *   result = IFCT 2017 table value per 100 g x portion (g) / 100
 * This page makes that visible: pick a food, set a portion, see each
 * macro worked out line by line, with the source table cited.
 *
 * Values are typical per-100 g IFCT 2017 values, rounded. They are the
 * same values used by the Scanner presets, Thali, Mess, Tiffin and
 * Budget pages, so numbers agree across the app.
 */
(function () {
  'use strict';

  // name, kcal, protein, carbs, fat — all per 100 g (IFCT 2017, typical).
  var FOODS = [
    { name: 'Cooked white rice', kcal: 130, protein: 2.7, carbs: 28.0, fat: 0.3 },
    { name: 'Whole-wheat chapati / roti', kcal: 265, protein: 9.0, carbs: 49.0, fat: 3.5 },
    { name: 'Toor dal (cooked)', kcal: 116, protein: 7.5, carbs: 20.0, fat: 0.5 },
    { name: 'Moong dal (cooked)', kcal: 105, protein: 7.0, carbs: 19.0, fat: 0.4 },
    { name: 'Paneer', kcal: 265, protein: 18.0, carbs: 3.6, fat: 20.0 },
    { name: 'Curd (dahi)', kcal: 61, protein: 3.5, carbs: 4.7, fat: 3.3 },
    { name: 'Soya chunks (dry)', kcal: 345, protein: 52.0, carbs: 33.0, fat: 0.5 },
    { name: 'Boiled egg', kcal: 155, protein: 13.0, carbs: 1.1, fat: 11.0 },
    { name: 'Chicken breast (cooked)', kcal: 165, protein: 31.0, carbs: 0.0, fat: 3.6 },
    { name: 'Banana', kcal: 89, protein: 1.1, carbs: 23.0, fat: 0.3 },
    { name: 'Potato (cooked)', kcal: 87, protein: 1.9, carbs: 20.0, fat: 0.1 },
    { name: 'Toned milk', kcal: 50, protein: 3.3, carbs: 4.8, fat: 1.5 }
  ];

  var SOURCE = 'IFCT 2017 (ICMR–NIN), typical per-100 g value';

  function fmt(n, dp) {
    return n.toFixed(dp === undefined ? 1 : dp);
  }

  function calc(food, grams) {
    function v(per100) { return per100 * grams / 100; }
    return {
      kcal: v(food.kcal),
      protein: v(food.protein),
      carbs: v(food.carbs),
      fat: v(food.fat)
    };
  }

  function render() {
    var sel = document.getElementById('nxCalcFood');
    var gramsInput = document.getElementById('nxCalcGrams');
    var out = document.getElementById('nxCalcOut');
    if (!sel || !gramsInput || !out) return;
    var food = FOODS[Number(sel.value)] || FOODS[0];
    var grams = Math.max(10, Math.min(1000, Number(gramsInput.value) || 150));
    var r = calc(food, grams);

    function line(label, per100, result, unit) {
      return '<p style="font-size: 0.95rem; margin: 0.3rem 0;">' + label + ': ' +
        fmt(per100) + ' ' + unit + '/100 g &times; ' + grams + ' g &divide; 100 = ' +
        '<strong style="color: #f8fafc;">' + fmt(result) + ' ' + unit + '</strong></p>';
    }

    out.innerHTML =
      '<p style="font-size: 0.95rem; margin-bottom: 0.5rem;"><strong style="color: #f8fafc;">' +
      food.name + ' — ' + grams + ' g</strong> <span style="color: #94a3b8;">(source: ' + SOURCE + ')</span></p>' +
      line('Energy', food.kcal, r.kcal, 'kcal') +
      line('Protein', food.protein, r.protein, 'g') +
      line('Carbs', food.carbs, r.carbs, 'g') +
      line('Fat', food.fat, r.fat, 'g');
  }

  function renderTable() {
    var body = document.getElementById('nxCalcTableBody');
    if (!body) return;
    body.innerHTML = FOODS.map(function (f) {
      return '<tr><td>' + f.name + '</td><td>' + fmt(f.kcal, 0) + '</td><td>' +
        fmt(f.protein) + '</td><td>' + fmt(f.carbs) + '</td><td>' + fmt(f.fat) +
        '</td><td style="color: #94a3b8; font-size: 0.85rem;">IFCT 2017</td></tr>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var sel = document.getElementById('nxCalcFood');
    if (sel) {
      sel.innerHTML = FOODS.map(function (f, i) {
        return '<option value="' + i + '">' + f.name + '</option>';
      }).join('');
      sel.value = '4'; // Paneer — matches the worked example on the page.
      sel.addEventListener('change', render);
    }
    var gramsInput = document.getElementById('nxCalcGrams');
    if (gramsInput) gramsInput.addEventListener('input', render);
    var logBtn = document.getElementById('nxCalcLogBtn');
    if (logBtn) {
      logBtn.addEventListener('click', function () {
        var food = FOODS[Number(sel.value)] || FOODS[0];
        var grams = Math.max(10, Math.min(1000, Number(gramsInput.value) || 150));
        var r = calc(food, grams);
        var note = document.getElementById('nxCalcLogged');
        if (window.NutriCalixStore) {
          window.NutriCalixStore.addMeal({
            name: food.name + ' (' + grams + ' g)',
            calories: Math.round(r.kcal),
            protein: Math.round(r.protein * 10) / 10,
            carbs: Math.round(r.carbs * 10) / 10,
            fat: Math.round(r.fat * 10) / 10
          });
          if (note) note.textContent = 'Logged to today\u2019s dashboard: ' + food.name + ' (' + grams + ' g) — ' + Math.round(r.kcal) + ' kcal.';
        } else if (note) {
          note.textContent = 'Dashboard store not available on this page load — try again after a refresh.';
        }
      });
    }
    render();
    renderTable();
  });
})();
