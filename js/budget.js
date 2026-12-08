/**
 * NutriCalix Budget Day Planner.
 *
 * Your day's protein, costed in rupees. A cheapest-protein ranking, a
 * "100 g protein under Rs.150" plan built from cheap Indian protein
 * sources, a paneer-vs-soya swap that shows the rupees saved, and what
 * today's logged protein would cost at the cheapest vs the priciest source.
 *
 * Prices are typical Dec 2026 retail prices (Durgapur/Kolkata market
 * rates, e.g. KABO Indian Protein Cost Index 2026) and vary by city and
 * shop. Protein values are typical IFCT 2017 values. Nothing here is
 * medical advice.
 */
(function () {
  'use strict';

  // One "unit" of each food: its typical price and protein.
  var PRICE_DATA = [
    { id: 'soya', name: 'Soya Chunks', unit: '100g', price: 13, protein: 52 },
    { id: 'masoor', name: 'Masoor Dal (dry)', unit: '100g', price: 13, protein: 26 },
    { id: 'peanuts', name: 'Peanuts', unit: '100g', price: 14, protein: 26 },
    { id: 'sattu', name: 'Sattu', unit: '100g', price: 12, protein: 22 },
    { id: 'moong', name: 'Moong Dal (dry)', unit: '100g', price: 14, protein: 24 },
    { id: 'chana', name: 'Chana (dry)', unit: '100g', price: 12, protein: 20 },
    { id: 'rajma', name: 'Rajma (dry)', unit: '100g', price: 14, protein: 22 },
    { id: 'chicken', name: 'Chicken', unit: '100g', price: 24, protein: 27 },
    { id: 'egg', name: 'Egg', unit: '1 pc', price: 7, protein: 6 },
    { id: 'curd', name: 'Curd', unit: '200g', price: 12, protein: 7 },
    { id: 'milk', name: 'Milk', unit: '250ml', price: 15, protein: 8 },
    { id: 'paneer', name: 'Paneer', unit: '100g', price: 38, protein: 18 }
  ];

  // The "100 g protein under Rs.150" plan. Quantities are in units of the
  // food above. Totals are computed live below - the plan lands at about
  // 100 g protein for about Rs.60.
  var PLAN = [
    { id: 'soya', qty: 0.75, label: 'Soya Chunks (75g) - lunch sabzi', meal: 'Lunch' },
    { id: 'moong', qty: 1, label: 'Moong Dal (100g dry) - dal', meal: 'Lunch' },
    { id: 'egg', qty: 2, label: 'Boiled Eggs (2) - breakfast', meal: 'Breakfast' },
    { id: 'curd', qty: 1, label: 'Curd (200g) - with lunch', meal: 'Lunch' },
    { id: 'chana', qty: 0.5, label: 'Roasted Chana (50g) - evening snack', meal: 'Snack' },
    { id: 'peanuts', qty: 0.3, label: 'Peanuts (30g) - evening snack', meal: 'Snack' }
  ];

  // Swap demo: same ~18 g protein, very different price.
  var SWAP = {
    a: { id: 'paneer', qty: 1, label: 'Paneer (100g)' },
    b: { id: 'soya', qty: 0.35, label: 'Soya Chunks (35g)' }
  };

  function findFood(id) {
    var found = null;
    PRICE_DATA.forEach(function (f) {
      if (f.id === id) found = f;
    });
    return found;
  }

  function fmt(n) {
    return (Math.round(n * 10) / 10).toString();
  }

  function rupees(n) {
    return '₹' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
  }

  function renderRanking() {
    var tbody = document.getElementById('nxBudgetTableBody');
    if (!tbody) return;
    var sorted = PRICE_DATA.slice().sort(function (a, b) {
      return (a.price / a.protein) - (b.price / b.protein);
    });
    tbody.innerHTML = '';
    sorted.forEach(function (f, i) {
      var perGram = f.price / f.protein;
      var tr = document.createElement('tr');
      var rank = document.createElement('td');
      rank.textContent = '#' + (i + 1);
      var name = document.createElement('td');
      name.textContent = f.name;
      var unit = document.createElement('td');
      unit.textContent = f.unit;
      var price = document.createElement('td');
      price.textContent = rupees(f.price);
      var protein = document.createElement('td');
      protein.textContent = f.protein + 'g';
      var per = document.createElement('td');
      var badge = document.createElement('span');
      badge.className = 'nx-gl-badge ' + (perGram < 0.7 ? 'nx-gl-low' : (perGram < 1.5 ? 'nx-gl-med' : 'nx-gl-high'));
      badge.textContent = '₹' + perGram.toFixed(2) + ' / g';
      per.appendChild(badge);
      tr.appendChild(rank);
      tr.appendChild(name);
      tr.appendChild(unit);
      tr.appendChild(price);
      tr.appendChild(protein);
      tr.appendChild(per);
      tbody.appendChild(tr);
    });
  }

  function renderPlan() {
    var wrap = document.getElementById('nxBudgetPlan');
    var summary = document.getElementById('nxBudgetPlanSummary');
    if (!wrap) return;
    wrap.innerHTML = '';
    var totalProtein = 0;
    var totalCost = 0;
    PLAN.forEach(function (item) {
      var food = findFood(item.id);
      if (!food) return;
      var protein = food.protein * item.qty;
      var cost = food.price * item.qty;
      totalProtein += protein;
      totalCost += cost;

      var row = document.createElement('div');
      row.className = 'nx-thali-row nx-plan-row';
      var nameCell = document.createElement('span');
      nameCell.className = 'nx-thali-name';
      nameCell.textContent = item.label;
      var mealCell = document.createElement('span');
      mealCell.className = 'nx-thali-portion';
      mealCell.textContent = item.meal;
      var macrosCell = document.createElement('span');
      macrosCell.className = 'nx-thali-macros';
      macrosCell.textContent = fmt(protein) + 'g protein · ' + rupees(cost) +
        ' · ₹' + (food.price / food.protein).toFixed(2) + ' per gram of protein';
      row.appendChild(nameCell);
      row.appendChild(mealCell);
      row.appendChild(macrosCell);
      wrap.appendChild(row);
    });
    var shortfall = document.getElementById('nxBudgetShortfall');
    if (shortfall) {
      var PROTEIN_TARGET = 100; // the stated goal on this page: 100g protein
      if (totalProtein < PROTEIN_TARGET) {
        shortfall.hidden = false;
        shortfall.textContent = 'Heads up: this plan gives about ' + fmt(totalProtein) +
          'g protein, which is ' + fmt(PROTEIN_TARGET - totalProtein) +
          'g below the ' + PROTEIN_TARGET + 'g/day target. Add a boiled egg or a glass of milk to close the gap.';
      } else {
        shortfall.hidden = true;
        shortfall.textContent = '';
      }
    }
    if (summary) {
      var under = 150 - totalCost;
      summary.textContent = 'Plan total: about ' + fmt(totalProtein) + 'g protein for ' +
        rupees(totalCost) + ' - that is ' + rupees(under) + ' under the ₹150 budget. ' +
        'Same 100g of protein from paneer alone would cost about ₹211.';
    }
  }

  function renderSwap() {
    var out = document.getElementById('nxSwapOut');
    var btn = document.getElementById('nxSwapBtn');
    if (!out || !btn) return;
    var showingA = true;

    function draw() {
      var pick = showingA ? SWAP.a : SWAP.b;
      var food = findFood(pick.id);
      var protein = food.protein * pick.qty;
      var cost = food.price * pick.qty;
      var other = showingA ? SWAP.b : SWAP.a;
      var otherFood = findFood(other.id);
      var otherCost = otherFood.price * other.qty;
      var otherProtein = otherFood.protein * other.qty;
      out.innerHTML = '';
      var line = document.createElement('p');
      line.style.margin = '0';
      line.textContent = 'Dinner protein right now: ' + pick.label + ' - ' + fmt(protein) +
        'g protein for ' + rupees(cost) + '.';
      out.appendChild(line);
      var saveLine = document.createElement('p');
      saveLine.style.margin = '0.5rem 0 0 0';
      if (showingA) {
        saveLine.textContent = 'Swap it for ' + other.label + ' (' + fmt(otherProtein) +
          'g protein, ' + rupees(otherCost) + ') and save ' + rupees(cost - otherCost) + ' - same protein, one-third the price.';
      } else {
        saveLine.textContent = 'You swapped to soya and saved ' + rupees(otherCost - cost) +
          ' vs paneer. Tap again to switch back.';
      }
      out.appendChild(saveLine);
      btn.textContent = showingA ? 'Swap paneer → soya' : 'Swap back to paneer';
    }

    btn.addEventListener('click', function () {
      showingA = !showingA;
      draw();
    });
    draw();
  }

  function renderTodayCost() {
    var out = document.getElementById('nxBudgetToday');
    if (!out) return;
    var loggedProtein = 0;
    if (typeof NutriCalixStore !== 'undefined') {
      loggedProtein = NutriCalixStore.getTotals().protein;
    }
    if (loggedProtein <= 0) {
      out.textContent = 'No protein logged today yet - log a meal on the Food Scanner, Thali or Mess page and this line will cost it for you.';
      return;
    }
    var cheapest = 0.25; // soya chunks, Rs. per gram of protein
    var priciest = 2.11; // paneer, Rs. per gram of protein
    out.textContent = 'You have logged ' + fmt(loggedProtein) + 'g protein today. ' +
      'At the cheapest source (soya chunks, ₹0.25/g) that protein costs about ' +
      rupees(loggedProtein * cheapest) + '; at paneer prices (₹2.11/g) it would cost about ' +
      rupees(loggedProtein * priciest) + '. Picking cheap sources saves real money every day.';
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderRanking();
    renderPlan();
    renderSwap();
    renderTodayCost();
  });
})();
