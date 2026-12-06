/**
 * NutriCalix Tiffin Planner.
 *
 * Plan tomorrow's dabba: pick 3-4 items that fit a tiffin box, see the
 * total macros + cost, and which items survive 4 hours without a fridge.
 * Preset combos are one tap away. One-tap logging writes into the shared
 * daily log (js/nutricalix-store.js), so the dashboard on scan.html picks
 * it up.
 *
 * All values are typical per-serving estimates (IFCT-style), not lab
 * measurements. "Survives 4 hours" means the item is still fine to eat
 * after 4 hours at room temperature in a closed tiffin box.
 */
(function () {
  'use strict';

  // fridgeFree: true = still fine after 4 hours without a fridge.
  var ITEMS = [
    { id: 't1', name: 'Veg Pulao', portion: '1 box', calories: 350, protein: 8, carbs: 58, fat: 10, cost: 35, fridgeFree: true, note: 'Stays good 4-5 hrs' },
    { id: 't2', name: 'Roti (2 pcs)', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8, cost: 8, fridgeFree: true, note: 'Stays good 4-5 hrs' },
    { id: 't3', name: 'Dal Tadka (small box)', portion: '1 small box', calories: 150, protein: 8, carbs: 20, fat: 5, cost: 15, fridgeFree: true, note: 'Stays good 4 hrs' },
    { id: 't4', name: 'Paneer Bhurji', portion: '1 box', calories: 260, protein: 16, carbs: 5, fat: 20, cost: 45, fridgeFree: false, note: 'Eat within 2 hrs' },
    { id: 't5', name: 'Aloo Paratha (2)', portion: '2 pcs', calories: 320, protein: 7, carbs: 52, fat: 9, cost: 20, fridgeFree: true, note: 'Stays good 4-5 hrs' },
    { id: 't6', name: 'Curd (100g)', portion: '100g', calories: 60, protein: 3.5, carbs: 4.7, fat: 3.3, cost: 12, fridgeFree: false, note: 'Eat within 2 hrs' },
    { id: 't7', name: 'Boiled Egg (2)', portion: '2 pcs', calories: 140, protein: 12, carbs: 1, fat: 10, cost: 14, fridgeFree: false, note: 'Eat within 2 hrs' },
    { id: 't8', name: 'Chana Masala', portion: '1 bowl', calories: 240, protein: 12, carbs: 30, fat: 7, cost: 20, fridgeFree: true, note: 'Stays good 4-5 hrs' },
    { id: 't9', name: 'Poha', portion: '1 plate', calories: 250, protein: 5, carbs: 45, fat: 5, cost: 15, fridgeFree: true, note: 'Stays good 4 hrs' },
    { id: 't10', name: 'Peanut Chaat', portion: '1 bowl', calories: 200, protein: 9, carbs: 12, fat: 12, cost: 12, fridgeFree: true, note: 'Stays good 4-5 hrs' },
    { id: 't11', name: 'Banana', portion: '1 pc', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, cost: 10, fridgeFree: true, note: 'Stays good all day' },
    { id: 't12', name: 'Soya Chunks Dry Fry', portion: '1 bowl', calories: 180, protein: 22, carbs: 15, fat: 3, cost: 12, fridgeFree: true, note: 'Stays good 4-5 hrs' },
    { id: 't13', name: 'Egg Bhurji', portion: '1 box', calories: 200, protein: 13, carbs: 3, fat: 14, cost: 18, fridgeFree: false, note: 'Eat within 2 hrs' },
    { id: 't14', name: 'Lemon Rice', portion: '1 box', calories: 300, protein: 6, carbs: 52, fat: 8, cost: 20, fridgeFree: true, note: 'Stays good 4-5 hrs' },
    { id: 't15', name: 'Sprouts Salad', portion: '1 bowl', calories: 120, protein: 7, carbs: 18, fat: 2, cost: 10, fridgeFree: true, note: 'Stays good 4 hrs' },
    { id: 't16', name: 'Thepla (2)', portion: '2 pcs', calories: 220, protein: 6, carbs: 34, fat: 7, cost: 15, fridgeFree: true, note: 'Stays good all day' }
  ];

  var PRESETS = [
    { name: 'Veg Power Dabba', items: ['t1', 't12', 't10'], note: 'Pulao + soya fry + peanut chaat — high protein, all 4-hour safe.' },
    { name: 'Egg Dabba', items: ['t5', 't13', 't11'], note: 'Aloo paratha + egg bhurji + banana — eat the egg first, within 2 hours.' },
    { name: 'Light Dabba', items: ['t9', 't15', 't6'], note: 'Poha + sprouts + curd — light, easy on the stomach.' }
  ];

  var selected = {};

  var itemsWrap = null;
  var presetsWrap = null;
  var totalsGrid = null;
  var summaryLine = null;
  var survivalLine = null;
  var logBtn = null;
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

  function pickedItems() {
    return ITEMS.filter(function (it) {
      return selected[it.id];
    });
  }

  function totals() {
    var t = { calories: 0, protein: 0, carbs: 0, fat: 0, cost: 0 };
    pickedItems().forEach(function (it) {
      t.calories += it.calories;
      t.protein += it.protein;
      t.carbs += it.carbs;
      t.fat += it.fat;
      t.cost += it.cost;
    });
    return t;
  }

  function renderItems() {
    itemsWrap.innerHTML = '';
    ITEMS.forEach(function (it) {
      var row = document.createElement('label');
      row.className = 'nx-thali-row nx-tiffin-row' + (selected[it.id] ? '' : ' nx-thali-row-off');

      var check = document.createElement('input');
      check.type = 'checkbox';
      check.className = 'nx-thali-check';
      check.checked = !!selected[it.id];
      check.addEventListener('change', function () {
        selected[it.id] = check.checked;
        renderItems();
        renderTotals();
      });
      row.appendChild(check);

      var nameCell = document.createElement('span');
      nameCell.className = 'nx-thali-name';
      nameCell.textContent = it.name;
      row.appendChild(nameCell);

      var portionCell = document.createElement('span');
      portionCell.className = 'nx-thali-portion';
      portionCell.textContent = it.portion + ' · about ₹' + it.cost;
      row.appendChild(portionCell);

      var badge = document.createElement('span');
      badge.className = 'nx-fridge-badge ' + (it.fridgeFree ? 'nx-badge-ok' : 'nx-badge-warn');
      badge.textContent = it.fridgeFree ? '✓ 4 hrs safe' : '⚠ ' + it.note;
      row.appendChild(badge);

      var macrosCell = document.createElement('span');
      macrosCell.className = 'nx-thali-macros';
      macrosCell.textContent = it.calories + ' kcal · ' + fmt(it.protein) + 'g P · ' +
        fmt(it.carbs) + 'g C · ' + fmt(it.fat) + 'g F';
      row.appendChild(macrosCell);

      itemsWrap.appendChild(row);
    });
  }

  function renderPresets() {
    presetsWrap.innerHTML = '';
    PRESETS.forEach(function (p) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sample-chip nx-preset-chip';
      btn.textContent = p.name;
      btn.title = p.note;
      btn.addEventListener('click', function () {
        selected = {};
        p.items.forEach(function (id) { selected[id] = true; });
        renderItems();
        renderTotals();
        showToast(p.name + ' loaded — ' + p.note);
      });
      presetsWrap.appendChild(btn);
    });
  }

  function renderTotals() {
    var picked = pickedItems();
    var t = totals();

    var cards = [
      { label: 'Calories', val: Math.round(t.calories), unit: 'kcal', cls: 'cal' },
      { label: 'Protein', val: fmt(t.protein), unit: 'g', cls: 'pro' },
      { label: 'Carbs', val: fmt(t.carbs), unit: 'g', cls: 'carb' },
      { label: 'Fat', val: fmt(t.fat), unit: 'g', cls: 'fat' },
      { label: 'Cost', val: '₹' + Math.round(t.cost), unit: '', cls: 'cal' }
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

    if (picked.length === 0) {
      summaryLine.textContent = 'No items picked yet — tick 3-4 items, or tap a preset above.';
      survivalLine.textContent = '';
    } else if (picked.length > 4) {
      summaryLine.textContent = picked.length + ' items picked — that is a heavy dabba. 3-4 items is the ideal tiffin size.';
      survivalLine.textContent = survivalText(picked);
    } else {
      summaryLine.textContent = picked.length + ' items picked — ideal dabba size. Total about ₹' +
        Math.round(t.cost) + ' for the day.';
      survivalLine.textContent = survivalText(picked);
    }

    if (logBtn) logBtn.disabled = picked.length === 0;
  }

  function survivalText(picked) {
    var safe = picked.filter(function (it) { return it.fridgeFree; }).length;
    var risky = picked.filter(function (it) { return !it.fridgeFree; });
    var text = safe + ' of ' + picked.length + ' items survive 4 hours without a fridge.';
    if (risky.length > 0) {
      text += ' Eat first (within 2 hrs): ' + risky.map(function (it) { return it.name; }).join(', ') + '.';
    }
    return text;
  }

  function logTiffin() {
    if (typeof NutriCalixStore === 'undefined') {
      showToast('Daily log is unavailable on this page - please open the Food Scanner dashboard.');
      return;
    }
    var picked = pickedItems();
    if (picked.length === 0) return;
    var t = totals();
    NutriCalixStore.addMeal({
      name: 'Tiffin Dabba (' + picked.length + ' items: ' + picked.map(function (it) { return it.name; }).join(', ') + ')',
      calories: Math.round(t.calories),
      protein: Math.round(t.protein * 10) / 10,
      carbs: Math.round(t.carbs * 10) / 10,
      fat: Math.round(t.fat * 10) / 10
    });
    showToast('Logged tiffin dabba (' + Math.round(t.calories) + ' kcal) to today\'s dashboard!');
    if (loggedNote) loggedNote.style.display = 'block';
  }

  document.addEventListener('DOMContentLoaded', function () {
    itemsWrap = document.getElementById('nxTiffinItems');
    presetsWrap = document.getElementById('nxTiffinPresets');
    totalsGrid = document.getElementById('nxTiffinTotals');
    summaryLine = document.getElementById('nxTiffinSummary');
    survivalLine = document.getElementById('nxTiffinSurvival');
    logBtn = document.getElementById('nxLogTiffinBtn');
    loggedNote = document.getElementById('nxLoggedNote');
    if (!itemsWrap || !totalsGrid) return;

    if (logBtn) logBtn.addEventListener('click', logTiffin);

    renderPresets();
    renderItems();
    renderTotals();
  });
})();
