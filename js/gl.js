/**
 * NutriCalix Glycemic Load Lens.
 *
 * Glycemic Load (GL) = (Glycemic Index x available carbs in grams) / 100.
 * Unlike GI alone, GL accounts for how much carbohydrate is actually in a
 * serving - so a small portion of a high-GI food can still be low-GL.
 *
 * This page reads today's logged meals from the shared store
 * (js/nutricalix-store.js), matches each meal to the built-in Indian GI
 * table by keyword, and shows its live GL with a one-tap low-GL swap
 * suggestion. A lookup tool checks any food in the table.
 *
 * GI values are typical published values (Indian food GI tables, e.g.
 * GOQii / DialFit / published GI lists) and vary by variety, ripeness and
 * cooking method. GL here is an estimate from the logged carbs - it is
 * informational only, not medical advice. If you have diabetes, consult a
 * doctor.
 */
(function () {
  'use strict';

  // GI per food, with the typical serving and its available carbs.
  // GL per serving = GI * carbs / 100. Bands: Low <= 10, Medium 11-19, High >= 20.
  var GI_TABLE = [
    { id: 'white-rice', name: 'White Rice (boiled)', serving: '1 cup', gi: 73, carbs: 45, swap: { name: 'Jowar Roti (2 pcs)', gi: 62, carbs: 35 } },
    { id: 'basmati', name: 'Basmati Rice (boiled)', serving: '1 cup', gi: 58, carbs: 45, swap: { name: 'Brown Rice (1 cup)', gi: 68, carbs: 45 } },
    { id: 'brown-rice', name: 'Brown Rice (boiled)', serving: '1 cup', gi: 68, carbs: 45, swap: { name: 'Jowar Roti (2 pcs)', gi: 62, carbs: 35 } },
    { id: 'roti', name: 'Whole Wheat Roti', serving: '2 pcs', gi: 62, carbs: 30, swap: { name: 'Bajra Roti (2 pcs)', gi: 54, carbs: 32 } },
    { id: 'jowar-roti', name: 'Jowar Roti', serving: '2 pcs', gi: 62, carbs: 35, swap: { name: 'Bajra Roti (2 pcs)', gi: 54, carbs: 32 } },
    { id: 'bajra-roti', name: 'Bajra Roti', serving: '2 pcs', gi: 54, carbs: 32, swap: null },
    { id: 'dal', name: 'Dal (any lentil, cooked)', serving: '1 bowl', gi: 29, carbs: 24, swap: null },
    { id: 'rajma', name: 'Rajma (kidney beans)', serving: '1 bowl', gi: 29, carbs: 32, swap: null },
    { id: 'chana', name: 'Chana (chickpeas)', serving: '1 bowl', gi: 28, carbs: 30, swap: null },
    { id: 'soya', name: 'Soya Chunks (dry)', serving: '50g', gi: 25, carbs: 17, swap: null },
    { id: 'poha', name: 'Poha', serving: '1 plate', gi: 56, carbs: 45, swap: { name: 'Oats (1 bowl)', gi: 55, carbs: 27 } },
    { id: 'upma', name: 'Upma', serving: '1 plate', gi: 60, carbs: 42, swap: { name: 'Oats Upma (1 bowl)', gi: 55, carbs: 27 } },
    { id: 'idli', name: 'Idli', serving: '3 pcs', gi: 64, carbs: 52, swap: { name: 'Moong Dal Cheela (2 pcs)', gi: 35, carbs: 22 } },
    { id: 'dosa', name: 'Plain Dosa', serving: '1 pc', gi: 60, carbs: 45, swap: { name: 'Rava Dosa with extra dal', gi: 55, carbs: 40 } },
    { id: 'white-bread', name: 'White Bread', serving: '2 slices', gi: 75, carbs: 30, swap: { name: 'Whole Wheat Roti (2 pcs)', gi: 62, carbs: 30 } },
    { id: 'oats', name: 'Oats', serving: '1 bowl', gi: 55, carbs: 27, swap: null },
    { id: 'banana', name: 'Banana', serving: '1 pc', gi: 51, carbs: 27, swap: { name: 'Apple (1 pc)', gi: 36, carbs: 25 } },
    { id: 'apple', name: 'Apple', serving: '1 pc', gi: 36, carbs: 25, swap: null },
    { id: 'potato', name: 'Potato (boiled)', serving: '1 pc', gi: 78, carbs: 37, swap: { name: 'Sweet Potato (1 pc)', gi: 61, carbs: 26 } },
    { id: 'sweet-potato', name: 'Sweet Potato (boiled)', serving: '1 pc', gi: 61, carbs: 26, swap: null },
    { id: 'curd', name: 'Curd', serving: '100g', gi: 35, carbs: 4.7, swap: null },
    { id: 'paneer', name: 'Paneer', serving: '100g', gi: 30, carbs: 4, swap: null },
    { id: 'chicken', name: 'Chicken (no carbs)', serving: '1 serving', gi: 0, carbs: 0, swap: null },
    { id: 'egg', name: 'Egg (no carbs)', serving: '1 pc', gi: 0, carbs: 0, swap: null },
    { id: 'salad', name: 'Salad (mixed veg)', serving: '1 bowl', gi: 25, carbs: 12, swap: null }
  ];

  // Keyword matching: logged meal name -> GI table entry.
  var KEYWORDS = [
    { keys: ['biryani', 'pulao', 'fried rice'], id: 'white-rice' },
    { keys: ['basmati'], id: 'basmati' },
    { keys: ['brown rice'], id: 'brown-rice' },
    { keys: ['rice', 'khichdi'], id: 'white-rice' },
    { keys: ['bajra'], id: 'bajra-roti' },
    { keys: ['jowar'], id: 'jowar-roti' },
    { keys: ['roti', 'paratha', 'bhatura', 'puri', 'bread'], id: 'roti' },
    { keys: ['dal', 'sambar', 'rasam'], id: 'dal' },
    { keys: ['rajma'], id: 'rajma' },
    { keys: ['chana', 'chole'], id: 'chana' },
    { keys: ['soya'], id: 'soya' },
    { keys: ['poha'], id: 'poha' },
    { keys: ['upma'], id: 'upma' },
    { keys: ['idli'], id: 'idli' },
    { keys: ['dosa'], id: 'dosa' },
    { keys: ['oats'], id: 'oats' },
    { keys: ['banana'], id: 'banana' },
    { keys: ['apple'], id: 'apple' },
    { keys: ['potato', 'aloo'], id: 'potato' },
    { keys: ['curd', 'yogurt', 'raita'], id: 'curd' },
    { keys: ['paneer'], id: 'paneer' },
    { keys: ['chicken'], id: 'chicken' },
    { keys: ['egg', 'omelette'], id: 'egg' },
    { keys: ['salad'], id: 'salad' }
  ];

  function glOf(gi, carbs) {
    return (gi * carbs) / 100;
  }

  function glBand(gl) {
    if (gl <= 10) return { label: 'Low', cls: 'nx-gl-low' };
    if (gl <= 19) return { label: 'Medium', cls: 'nx-gl-med' };
    return { label: 'High', cls: 'nx-gl-high' };
  }

  function findFood(id) {
    var found = null;
    GI_TABLE.forEach(function (f) {
      if (f.id === id) found = f;
    });
    return found;
  }

  function matchFood(mealName) {
    var name = (mealName || '').toLowerCase();
    var matched = null;
    KEYWORDS.forEach(function (rule) {
      if (matched) return;
      rule.keys.forEach(function (k) {
        if (!matched && name.indexOf(k) !== -1) matched = findFood(rule.id);
      });
    });
    return matched;
  }

  function fmt(n) {
    return (Math.round(n * 10) / 10).toString();
  }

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

  function renderLiveLog() {
    var wrap = document.getElementById('nxGlLive');
    var summary = document.getElementById('nxGlSummary');
    if (!wrap) return;

    var items = [];
    if (typeof NutriCalixStore !== 'undefined') {
      items = NutriCalixStore.loadLog();
    }
    wrap.innerHTML = '';

    if (items.length === 0) {
      wrap.innerHTML = '<p style="color: #94a3b8;">No meals logged today yet. Log a meal from the Food Scanner, Thali or Mess page and come back here.</p>';
      if (summary) summary.textContent = '';
      return;
    }

    var dayGl = 0;
    var highCount = 0;

    items.forEach(function (meal) {
      var food = matchFood(meal.name);
      var row = document.createElement('div');
      row.className = 'nx-thali-row nx-gl-row';

      var nameCell = document.createElement('span');
      nameCell.className = 'nx-thali-name';
      nameCell.textContent = meal.name;

      var carbsCell = document.createElement('span');
      carbsCell.className = 'nx-thali-portion';
      carbsCell.textContent = fmt(meal.carbs) + 'g carbs';

      var glCell = document.createElement('span');
      glCell.className = 'nx-thali-macros';

      if (!food) {
        glCell.textContent = 'GL: not in the table yet - no GI data matched for this meal.';
        row.appendChild(nameCell);
        row.appendChild(carbsCell);
        row.appendChild(glCell);
        wrap.appendChild(row);
        return;
      }

      var gl = glOf(food.gi, meal.carbs);
      dayGl += gl;
      var band = glBand(gl);
      if (band.label === 'High') highCount += 1;

      var badge = document.createElement('span');
      badge.className = 'nx-gl-badge ' + band.cls;
      badge.textContent = 'GL ' + fmt(gl) + ' · ' + band.label;

      var detail = document.createElement('span');
      detail.textContent = ' (GI ' + food.gi + ' · matched: ' + food.name + ')';
      glCell.appendChild(badge);
      glCell.appendChild(detail);

      row.appendChild(nameCell);
      row.appendChild(carbsCell);
      row.appendChild(glCell);

      if (band.label === 'High' && food.swap) {
        var swapBtn = document.createElement('button');
        swapBtn.type = 'button';
        swapBtn.className = 'btn btn-secondary btn-sm';
        swapBtn.textContent = 'Show low-GL swap';
        var swapBox = document.createElement('div');
        swapBox.className = 'nx-swap-box';
        swapBox.style.display = 'none';
        var swapGl = glOf(food.swap.gi, food.swap.carbs);
        swapBox.innerHTML = '<strong>Swap:</strong> ' + food.swap.name +
          ' (GI ' + food.swap.gi + ', GL ' + fmt(swapGl) + ') - saves about ' +
          fmt(gl - swapGl) + ' GL points on this meal. Same fullness, steadier blood sugar.';
        swapBtn.addEventListener('click', function () {
          var open = swapBox.style.display !== 'none';
          swapBox.style.display = open ? 'none' : 'block';
          swapBtn.textContent = open ? 'Show low-GL swap' : 'Hide swap';
        });
        row.appendChild(swapBtn);
        row.appendChild(swapBox);
      }

      wrap.appendChild(row);
    });

    if (summary) {
      summary.textContent = 'Today\'s total GL so far: ' + fmt(dayGl) + ' across ' + items.length +
        ' logged meal(s)' + (highCount > 0 ? ' - ' + highCount + ' high-GL meal(s) have a swap above.' : ' - no high-GL meals. Nice.');
    }
  }

  function renderTable() {
    var tbody = document.getElementById('nxGlTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    GI_TABLE.forEach(function (f) {
      var gl = glOf(f.gi, f.carbs);
      var band = glBand(gl);
      var tr = document.createElement('tr');
      var cells = [
        f.name,
        f.serving,
        String(f.gi),
        fmt(f.carbs) + 'g',
        ''
      ];
      cells.forEach(function (text, i) {
        var td = document.createElement('td');
        if (i === 4) {
          var badge = document.createElement('span');
          badge.className = 'nx-gl-badge ' + band.cls;
          badge.textContent = fmt(gl) + ' · ' + band.label;
          td.appendChild(badge);
        } else {
          td.textContent = text;
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  function initLookup() {
    var select = document.getElementById('nxGlLookup');
    var out = document.getElementById('nxGlLookupOut');
    if (!select || !out) return;
    GI_TABLE.forEach(function (f) {
      var opt = document.createElement('option');
      opt.value = f.id;
      opt.textContent = f.name + ' (' + f.serving + ')';
      select.appendChild(opt);
    });
    select.addEventListener('change', function () {
      var f = findFood(select.value);
      if (!f) return;
      var gl = glOf(f.gi, f.carbs);
      var band = glBand(gl);
      out.innerHTML = '';
      var line = document.createElement('p');
      line.style.margin = '0';
      var badge = document.createElement('span');
      badge.className = 'nx-gl-badge ' + band.cls;
      badge.textContent = 'GL ' + fmt(gl) + ' · ' + band.label;
      line.appendChild(document.createTextNode(f.name + ' (' + f.serving + ') - GI ' + f.gi + ', ' + fmt(f.carbs) + 'g carbs: '));
      line.appendChild(badge);
      out.appendChild(line);
      if (f.swap) {
        var swapGl = glOf(f.swap.gi, f.swap.carbs);
        var swapLine = document.createElement('p');
        swapLine.style.margin = '0.5rem 0 0 0';
        swapLine.textContent = 'Lower-GL swap: ' + f.swap.name + ' (GL ' + fmt(swapGl) + ') - saves about ' + fmt(gl - swapGl) + ' GL points.';
        out.appendChild(swapLine);
      } else if (band.label === 'Low') {
        var okLine = document.createElement('p');
        okLine.style.margin = '0.5rem 0 0 0';
        okLine.textContent = 'Already low-GL - no swap needed.';
        out.appendChild(okLine);
      }
    });
    select.dispatchEvent(new Event('change'));
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderLiveLog();
    renderTable();
    initLookup();
    var refreshBtn = document.getElementById('nxGlRefreshBtn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () {
        renderLiveLog();
        showToast('GL lens refreshed from today\'s log.');
      });
    }
  });
})();
