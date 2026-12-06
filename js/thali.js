/**
 * NutriCalix Thali Decomposition.
 *
 * Breaks an Indian thali into its individual items with per-item macros.
 * The user picks a thali preset, toggles items on/off to build their own
 * thali, and totals auto-sum against the daily target (2200 kcal / 120g
 * protein - the same targets as the dashboard in js/app.js).
 *
 * "Log thali to dashboard" writes one entry into the shared daily log
 * (js/nutricalix-store.js, same entry shape app.js uses), so the dashboard
 * on scan.html picks it up the next time it loads.
 *
 * All values are typical per-serving estimates for a home portion, not lab
 * measurements - the page says so plainly.
 */
(function () {
  'use strict';

  var DAILY_TARGETS = { calories: 2200, protein: 120 };

  var THALIS = [
    {
      id: 'north-veg',
      name: 'North Indian Veg Thali',
      tag: 'Vegetarian',
      desc: 'Dal, jeera rice, roti, sabzi, salad, curd and papad - the classic North Indian plate.',
      items: [
        { name: 'Dal Tadka', portion: '1 bowl', calories: 180, protein: 9, carbs: 24, fat: 6, fiber: 7 },
        { name: 'Jeera Rice', portion: '1 cup', calories: 220, protein: 4, carbs: 46, fat: 2, fiber: 1 },
        { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8, fiber: 4 },
        { name: 'Mixed Veg Sabzi', portion: '1 bowl', calories: 140, protein: 4, carbs: 16, fat: 7, fiber: 5 },
        { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3, fiber: 4 },
        { name: 'Curd', portion: '100g', calories: 60, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0 },
        { name: 'Papad (roasted)', portion: '1 pc', calories: 40, protein: 1, carbs: 7, fat: 0.5, fiber: 0.5 }
      ]
    },
    {
      id: 'south',
      name: 'South Indian Thali',
      tag: 'Vegetarian',
      desc: 'Rice, sambar, rasam, poriyal, curd and papad - light, fibre-rich and easy on the stomach.',
      items: [
        { name: 'Steamed Rice', portion: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0.4, fiber: 1 },
        { name: 'Sambar', portion: '1 bowl', calories: 150, protein: 7, carbs: 22, fat: 4, fiber: 5 },
        { name: 'Rasam', portion: '1 bowl', calories: 60, protein: 2, carbs: 10, fat: 1, fiber: 1 },
        { name: 'Cabbage Poriyal', portion: '1 bowl', calories: 90, protein: 2, carbs: 10, fat: 5, fiber: 4 },
        { name: 'Curd', portion: '100g', calories: 60, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0 },
        { name: 'Papad (roasted)', portion: '1 pc', calories: 40, protein: 1, carbs: 7, fat: 0.5, fiber: 0.5 }
      ]
    },
    {
      id: 'paneer',
      name: 'Paneer Thali',
      tag: 'Vegetarian · High protein',
      desc: 'Paneer butter masala with roti, jeera rice, dal fry, salad and curd - the protein-heavy veg plate.',
      items: [
        { name: 'Paneer Butter Masala', portion: '1 serving', calories: 380, protein: 16, carbs: 12, fat: 28, fiber: 3 },
        { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8, fiber: 4 },
        { name: 'Jeera Rice', portion: '1 cup', calories: 220, protein: 4, carbs: 46, fat: 2, fiber: 1 },
        { name: 'Dal Fry', portion: '1 bowl', calories: 170, protein: 8, carbs: 22, fat: 5, fiber: 6 },
        { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3, fiber: 4 },
        { name: 'Curd', portion: '100g', calories: 60, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0 }
      ]
    },
    {
      id: 'chicken',
      name: 'Chicken Thali',
      tag: 'Non-veg · High protein',
      desc: 'Chicken curry with roti, steamed rice, salad, curd and raita - the most protein per plate.',
      items: [
        { name: 'Chicken Curry', portion: '1 serving', calories: 290, protein: 28, carbs: 8, fat: 16, fiber: 1 },
        { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8, fiber: 4 },
        { name: 'Steamed Rice', portion: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0.4, fiber: 1 },
        { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3, fiber: 4 },
        { name: 'Curd', portion: '100g', calories: 60, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0 },
        { name: 'Onion Raita', portion: '1 small bowl', calories: 70, protein: 3, carbs: 7, fat: 3, fiber: 0.5 }
      ]
    }
  ];

  var currentThali = THALIS[0];
  var selected = []; // booleans, one per item in currentThali

  var itemsList = null;
  var totalsGrid = null;
  var thaliTitle = null;
  var thaliDesc = null;
  var thaliTag = null;
  var calProgress = null;
  var proProgress = null;
  var targetNote = null;
  var logBtn = null;
  var resetBtn = null;
  var loggedNote = null;

  function showToast(message) {
    var toast = document.getElementById('toastNotification');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toastNotification';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(function () {
      toast.classList.remove('show');
    }, 3200);
  }

  function fmt(n) {
    return (Math.round(n * 10) / 10).toString();
  }

  function computeTotals() {
    var t = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, count: 0 };
    currentThali.items.forEach(function (item, i) {
      if (!selected[i]) return;
      t.calories += item.calories;
      t.protein += item.protein;
      t.carbs += item.carbs;
      t.fat += item.fat;
      t.fiber += item.fiber;
      t.count += 1;
    });
    return t;
  }

  function renderItems() {
    itemsList.innerHTML = '';
    currentThali.items.forEach(function (item, i) {
      var row = document.createElement('label');
      row.className = 'nx-thali-row' + (selected[i] ? '' : ' nx-thali-row-off');

      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = selected[i];
      checkbox.className = 'nx-thali-check';
      checkbox.setAttribute('aria-label', 'Include ' + item.name);
      checkbox.addEventListener('change', function () {
        selected[i] = checkbox.checked;
        renderAll();
      });

      var nameCell = document.createElement('span');
      nameCell.className = 'nx-thali-name';
      nameCell.textContent = item.name;

      var portionCell = document.createElement('span');
      portionCell.className = 'nx-thali-portion';
      portionCell.textContent = item.portion;

      var macrosCell = document.createElement('span');
      macrosCell.className = 'nx-thali-macros';
      macrosCell.textContent = item.calories + ' kcal · ' + fmt(item.protein) + 'g P · ' +
        fmt(item.carbs) + 'g C · ' + fmt(item.fat) + 'g F · ' + fmt(item.fiber) + 'g Fib';

      row.appendChild(checkbox);
      row.appendChild(nameCell);
      row.appendChild(portionCell);
      row.appendChild(macrosCell);
      itemsList.appendChild(row);
    });
  }

  function renderTotals() {
    var t = computeTotals();
    var cards = [
      { label: 'Calories', val: Math.round(t.calories), unit: 'kcal', cls: 'cal' },
      { label: 'Protein', val: fmt(t.protein), unit: 'g', cls: 'pro' },
      { label: 'Carbs', val: fmt(t.carbs), unit: 'g', cls: 'carb' },
      { label: 'Fat', val: fmt(t.fat), unit: 'g', cls: 'fat' },
      { label: 'Fiber', val: fmt(t.fiber), unit: 'g', cls: 'fib' }
    ];
    totalsGrid.innerHTML = '';
    cards.forEach(function (c) {
      var card = document.createElement('div');
      card.className = 'nutrient-card ' + c.cls;
      var label = document.createElement('div');
      label.className = 'nutrient-label';
      label.textContent = c.label;
      var val = document.createElement('div');
      val.className = 'nutrient-val';
      val.textContent = c.val;
      var unit = document.createElement('span');
      unit.className = 'nutrient-unit';
      unit.textContent = c.unit;
      val.appendChild(unit);
      card.appendChild(label);
      card.appendChild(val);
      totalsGrid.appendChild(card);
    });

    var calPct = Math.min(100, (t.calories / DAILY_TARGETS.calories) * 100);
    var proPct = Math.min(100, (t.protein / DAILY_TARGETS.protein) * 100);
    if (calProgress) calProgress.style.width = calPct.toFixed(1) + '%';
    if (proProgress) proProgress.style.width = proPct.toFixed(1) + '%';
    if (targetNote) {
      targetNote.textContent = t.count === 0
        ? 'No items selected - tick at least one item to build your thali.'
        : 'This thali is ' + Math.round((t.calories / DAILY_TARGETS.calories) * 100) +
          '% of your daily 2,200 kcal and ' +
          Math.round((t.protein / DAILY_TARGETS.protein) * 100) +
          '% of your daily 120g protein target.';
    }
    if (logBtn) logBtn.disabled = t.count === 0;
  }

  function renderAll() {
    thaliTitle.textContent = currentThali.name;
    thaliDesc.textContent = currentThali.desc;
    thaliTag.textContent = currentThali.tag;
    renderItems();
    renderTotals();
    if (loggedNote) loggedNote.style.display = 'none';
  }

  function selectThali(id) {
    var found = null;
    THALIS.forEach(function (t) {
      if (t.id === id) found = t;
    });
    if (!found) return;
    currentThali = found;
    selected = currentThali.items.map(function () { return true; });
    document.querySelectorAll('.nx-thali-chip').forEach(function (chip) {
      chip.classList.toggle('active', chip.getAttribute('data-thali') === id);
    });
    renderAll();
  }

  function logThali() {
    var t = computeTotals();
    if (t.count === 0) {
      showToast('Select at least one item before logging.');
      return;
    }
    if (typeof NutriCalixStore === 'undefined') {
      showToast('Daily log is unavailable on this page - please open the Food Scanner dashboard.');
      return;
    }
    NutriCalixStore.addMeal({
      name: currentThali.name + ' (' + t.count + ' items)',
      calories: Math.round(t.calories),
      protein: Math.round(t.protein * 10) / 10,
      carbs: Math.round(t.carbs * 10) / 10,
      fat: Math.round(t.fat * 10) / 10
    });
    showToast('Logged "' + currentThali.name + '" (' + Math.round(t.calories) + ' kcal) to today\'s dashboard!');
    if (loggedNote) loggedNote.style.display = 'block';
  }

  document.addEventListener('DOMContentLoaded', function () {
    itemsList = document.getElementById('nxThaliItems');
    totalsGrid = document.getElementById('nxThaliTotals');
    thaliTitle = document.getElementById('nxThaliTitle');
    thaliDesc = document.getElementById('nxThaliDesc');
    thaliTag = document.getElementById('nxThaliTag');
    calProgress = document.getElementById('nxThaliCalProgress');
    proProgress = document.getElementById('nxThaliProProgress');
    targetNote = document.getElementById('nxThaliTargetNote');
    logBtn = document.getElementById('nxLogThaliBtn');
    resetBtn = document.getElementById('nxResetThaliBtn');
    loggedNote = document.getElementById('nxLoggedNote');
    if (!itemsList || !totalsGrid || !logBtn) return;

    selected = currentThali.items.map(function () { return true; });

    document.querySelectorAll('.nx-thali-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        selectThali(chip.getAttribute('data-thali'));
      });
    });

    logBtn.addEventListener('click', logThali);
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        selected = currentThali.items.map(function () { return true; });
        renderAll();
        showToast('Thali reset to the full preset.');
      });
    }

    renderAll();
  });
})();
