/**
 * NutriCalix Mess / Canteen Mode.
 *
 * "Aaj mess me kya hai?" - shows today's BCET mess menu (a weekly cycle)
 * with per-item macros, the meal and day totals, the protein gap vs the
 * 120g daily target, and cheap add-ons from outside the mess to close the
 * gap. One-tap logging writes into the shared daily log
 * (js/nutricalix-store.js), so the dashboard on scan.html picks it up.
 *
 * IMPORTANT: the real BCET mess menu is NOT available to the app - the
 * weekly menu below is clearly-labelled DEMO data for the viva. To use the
 * real menu, replace the MESS_WEEK data in this file with the hostel's
 * actual weekly menu (same shape, same macro fields).
 *
 * All values are typical per-serving estimates, not lab measurements.
 */
(function () {
  'use strict';

  var DAILY_TARGETS = { calories: 2200, protein: 120, carbs: 250, fat: 70 };

  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  var MESS_WEEK = [
    { // Sunday
      day: 'Sunday',
      meals: [
        { id: 'breakfast', name: 'Breakfast', time: '7:30 - 9:00 AM', items: [
          { name: 'Puri Sabzi', portion: '4 puri + sabzi', calories: 380, protein: 7, carbs: 58, fat: 12 },
          { name: 'Tea', portion: '1 cup', calories: 40, protein: 1, carbs: 8, fat: 0.5 }
        ] },
        { id: 'lunch', name: 'Lunch', time: '12:30 - 2:00 PM', items: [
          { name: 'Paneer Butter Masala', portion: '1 serving', calories: 380, protein: 16, carbs: 12, fat: 28 },
          { name: 'Dal Tadka', portion: '1 bowl', calories: 180, protein: 9, carbs: 24, fat: 6 },
          { name: 'Jeera Rice', portion: '1 cup', calories: 220, protein: 4, carbs: 46, fat: 2 },
          { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8 },
          { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3 },
          { name: 'Gulab Jamun', portion: '1 pc', calories: 150, protein: 2, carbs: 24, fat: 5 }
        ] },
        { id: 'snacks', name: 'Evening Snacks', time: '5:00 - 6:00 PM', items: [
          { name: 'Seasonal Fruit', portion: '1 serving', calories: 120, protein: 1, carbs: 30, fat: 0.4 },
          { name: 'Tea', portion: '1 cup', calories: 40, protein: 1, carbs: 8, fat: 0.5 }
        ] },
        { id: 'dinner', name: 'Dinner', time: '7:30 - 9:00 PM', items: [
          { name: 'Moong Dal Khichdi', portion: '1 plate', calories: 320, protein: 12, carbs: 52, fat: 6 },
          { name: 'Curd', portion: '100g', calories: 60, protein: 3.5, carbs: 4.7, fat: 3.3 },
          { name: 'Papad (roasted)', portion: '1 pc', calories: 40, protein: 1, carbs: 7, fat: 0.5 }
        ] }
      ]
    },
    { // Monday
      day: 'Monday',
      meals: [
        { id: 'breakfast', name: 'Breakfast', time: '7:30 - 9:00 AM', items: [
          { name: 'Aloo Paratha', portion: '2 pcs', calories: 320, protein: 7, carbs: 52, fat: 9 },
          { name: 'Curd', portion: '100g', calories: 60, protein: 3.5, carbs: 4.7, fat: 3.3 }
        ] },
        { id: 'lunch', name: 'Lunch', time: '12:30 - 2:00 PM', items: [
          { name: 'Dal Tadka', portion: '1 bowl', calories: 180, protein: 9, carbs: 24, fat: 6 },
          { name: 'Jeera Rice', portion: '1 cup', calories: 220, protein: 4, carbs: 46, fat: 2 },
          { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8 },
          { name: 'Mixed Veg Sabzi', portion: '1 bowl', calories: 140, protein: 4, carbs: 16, fat: 7 },
          { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3 }
        ] },
        { id: 'snacks', name: 'Evening Snacks', time: '5:00 - 6:00 PM', items: [
          { name: 'Samosa', portion: '1 pc', calories: 200, protein: 4, carbs: 26, fat: 9 },
          { name: 'Tea', portion: '1 cup', calories: 40, protein: 1, carbs: 8, fat: 0.5 }
        ] },
        { id: 'dinner', name: 'Dinner', time: '7:30 - 9:00 PM', items: [
          { name: 'Rajma', portion: '1 bowl', calories: 220, protein: 11, carbs: 32, fat: 5 },
          { name: 'Steamed Rice', portion: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0.4 },
          { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8 },
          { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3 }
        ] }
      ]
    },
    { // Tuesday
      day: 'Tuesday',
      meals: [
        { id: 'breakfast', name: 'Breakfast', time: '7:30 - 9:00 AM', items: [
          { name: 'Poha', portion: '1 plate', calories: 250, protein: 5, carbs: 45, fat: 5 },
          { name: 'Boiled Egg', portion: '1 pc', calories: 70, protein: 6, carbs: 0.5, fat: 5 }
        ] },
        { id: 'lunch', name: 'Lunch', time: '12:30 - 2:00 PM', items: [
          { name: 'Chana Masala', portion: '1 bowl', calories: 240, protein: 12, carbs: 30, fat: 7 },
          { name: 'Steamed Rice', portion: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0.4 },
          { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8 },
          { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3 }
        ] },
        { id: 'snacks', name: 'Evening Snacks', time: '5:00 - 6:00 PM', items: [
          { name: 'Bread Pakora', portion: '1 pc', calories: 220, protein: 5, carbs: 28, fat: 10 },
          { name: 'Tea', portion: '1 cup', calories: 40, protein: 1, carbs: 8, fat: 0.5 }
        ] },
        { id: 'dinner', name: 'Dinner', time: '7:30 - 9:00 PM', items: [
          { name: 'Egg Curry', portion: '1 serving', calories: 220, protein: 14, carbs: 6, fat: 14 },
          { name: 'Steamed Rice', portion: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0.4 },
          { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8 }
        ] }
      ]
    },
    { // Wednesday
      day: 'Wednesday',
      meals: [
        { id: 'breakfast', name: 'Breakfast', time: '7:30 - 9:00 AM', items: [
          { name: 'Idli (3) + Sambar', portion: '1 plate', calories: 280, protein: 8, carbs: 52, fat: 3 }
        ] },
        { id: 'lunch', name: 'Lunch', time: '12:30 - 2:00 PM', items: [
          { name: 'Veg Biryani', portion: '1 plate', calories: 380, protein: 8, carbs: 62, fat: 10 },
          { name: 'Onion Raita', portion: '1 small bowl', calories: 70, protein: 3, carbs: 7, fat: 3 },
          { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3 }
        ] },
        { id: 'snacks', name: 'Evening Snacks', time: '5:00 - 6:00 PM', items: [
          { name: 'Masala Maggi', portion: '1 plate', calories: 320, protein: 7, carbs: 46, fat: 12 },
          { name: 'Tea', portion: '1 cup', calories: 40, protein: 1, carbs: 8, fat: 0.5 }
        ] },
        { id: 'dinner', name: 'Dinner', time: '7:30 - 9:00 PM', items: [
          { name: 'Dal Fry', portion: '1 bowl', calories: 170, protein: 8, carbs: 22, fat: 5 },
          { name: 'Steamed Rice', portion: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0.4 },
          { name: 'Aloo Gobi', portion: '1 bowl', calories: 150, protein: 3, carbs: 20, fat: 6 },
          { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8 }
        ] }
      ]
    },
    { // Thursday
      day: 'Thursday',
      meals: [
        { id: 'breakfast', name: 'Breakfast', time: '7:30 - 9:00 AM', items: [
          { name: 'Upma', portion: '1 plate', calories: 240, protein: 6, carbs: 42, fat: 6 },
          { name: 'Banana', portion: '1 pc', calories: 105, protein: 1.3, carbs: 27, fat: 0.4 }
        ] },
        { id: 'lunch', name: 'Lunch', time: '12:30 - 2:00 PM', items: [
          { name: 'Paneer Butter Masala', portion: '1 serving', calories: 380, protein: 16, carbs: 12, fat: 28 },
          { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8 },
          { name: 'Jeera Rice', portion: '1 cup', calories: 220, protein: 4, carbs: 46, fat: 2 },
          { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3 }
        ] },
        { id: 'snacks', name: 'Evening Snacks', time: '5:00 - 6:00 PM', items: [
          { name: 'Veg Cutlet', portion: '2 pcs', calories: 240, protein: 6, carbs: 30, fat: 11 },
          { name: 'Tea', portion: '1 cup', calories: 40, protein: 1, carbs: 8, fat: 0.5 }
        ] },
        { id: 'dinner', name: 'Dinner', time: '7:30 - 9:00 PM', items: [
          { name: 'Moong Dal Khichdi', portion: '1 plate', calories: 320, protein: 12, carbs: 52, fat: 6 },
          { name: 'Curd', portion: '100g', calories: 60, protein: 3.5, carbs: 4.7, fat: 3.3 },
          { name: 'Papad (roasted)', portion: '1 pc', calories: 40, protein: 1, carbs: 7, fat: 0.5 }
        ] }
      ]
    },
    { // Friday
      day: 'Friday',
      meals: [
        { id: 'breakfast', name: 'Breakfast', time: '7:30 - 9:00 AM', items: [
          { name: 'Bread Omelette', portion: '1 serving', calories: 280, protein: 13, carbs: 22, fat: 14 },
          { name: 'Tea', portion: '1 cup', calories: 40, protein: 1, carbs: 8, fat: 0.5 }
        ] },
        { id: 'lunch', name: 'Lunch', time: '12:30 - 2:00 PM', items: [
          { name: 'Chicken Curry', portion: '1 serving', calories: 290, protein: 28, carbs: 8, fat: 16 },
          { name: 'Steamed Rice', portion: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0.4 },
          { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8 },
          { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3 }
        ] },
        { id: 'snacks', name: 'Evening Snacks', time: '5:00 - 6:00 PM', items: [
          { name: 'Poha', portion: '1 plate', calories: 250, protein: 5, carbs: 45, fat: 5 },
          { name: 'Tea', portion: '1 cup', calories: 40, protein: 1, carbs: 8, fat: 0.5 }
        ] },
        { id: 'dinner', name: 'Dinner', time: '7:30 - 9:00 PM', items: [
          { name: 'Veg Pulao', portion: '1 plate', calories: 340, protein: 7, carbs: 58, fat: 9 },
          { name: 'Dal Tadka', portion: '1 bowl', calories: 150, protein: 7, carbs: 20, fat: 5 },
          { name: 'Onion Raita', portion: '1 small bowl', calories: 70, protein: 3, carbs: 7, fat: 3 }
        ] }
      ]
    },
    { // Saturday
      day: 'Saturday',
      meals: [
        { id: 'breakfast', name: 'Breakfast', time: '7:30 - 9:00 AM', items: [
          { name: 'Chole', portion: '1 bowl', calories: 280, protein: 13, carbs: 34, fat: 8 },
          { name: 'Bhatura', portion: '1 pc', calories: 280, protein: 6, carbs: 46, fat: 8 }
        ] },
        { id: 'lunch', name: 'Lunch', time: '12:30 - 2:00 PM', items: [
          { name: 'Dal Makhani', portion: '1 bowl', calories: 240, protein: 10, carbs: 24, fat: 11 },
          { name: 'Steamed Rice', portion: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0.4 },
          { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8 },
          { name: 'Salad', portion: '1 bowl', calories: 80, protein: 2, carbs: 12, fat: 3 }
        ] },
        { id: 'snacks', name: 'Evening Snacks', time: '5:00 - 6:00 PM', items: [
          { name: 'Biscuits + Tea', portion: '1 serving', calories: 180, protein: 3, carbs: 26, fat: 6 }
        ] },
        { id: 'dinner', name: 'Dinner', time: '7:30 - 9:00 PM', items: [
          { name: 'Aloo Matar', portion: '1 bowl', calories: 180, protein: 5, carbs: 26, fat: 6 },
          { name: 'Steamed Rice', portion: '1 cup', calories: 205, protein: 4, carbs: 45, fat: 0.4 },
          { name: 'Roti', portion: '2 pcs', calories: 140, protein: 6, carbs: 30, fat: 0.8 },
          { name: 'Curd', portion: '100g', calories: 60, protein: 3.5, carbs: 4.7, fat: 3.3 }
        ] }
      ]
    }
  ];

  // Cheap add-ons from outside the mess, ranked by protein per rupee.
  var ADDONS = [
    { name: 'Soya Chunks (50g dry)', protein: 26, calories: 170, carbs: 17, fat: 1, cost: 6.5 },
    { name: 'Boiled Eggs (2)', protein: 12, calories: 140, carbs: 1, fat: 10, cost: 14 },
    { name: 'Roasted Chana (50g)', protein: 10, calories: 180, carbs: 28, fat: 3, cost: 6 },
    { name: 'Paneer (100g)', protein: 18, calories: 260, carbs: 4, fat: 20, cost: 38 },
    { name: 'Curd (200g)', protein: 7, calories: 120, carbs: 9.4, fat: 6.6, cost: 12 },
    { name: 'Peanuts (30g)', protein: 8, calories: 170, carbs: 6, fat: 14, cost: 4.2 },
    { name: 'Milk (250ml)', protein: 8, calories: 150, carbs: 12, fat: 8, cost: 15 }
  ];

  var currentDayIndex = new Date().getDay();

  var dayChips = null;
  var dayTitle = null;
  var mealsWrap = null;
  var totalsGrid = null;
  var calProgress = null;
  var proProgress = null;
  var gapBox = null;
  var gapText = null;
  var gapPick = null;
  var addonsList = null;
  var logDayBtn = null;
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

  function mealTotals(meal) {
    var t = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    meal.items.forEach(function (it) {
      t.calories += it.calories;
      t.protein += it.protein;
      t.carbs += it.carbs;
      t.fat += it.fat;
    });
    return t;
  }

  function dayTotals(day) {
    var t = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    day.meals.forEach(function (meal) {
      var m = mealTotals(meal);
      t.calories += m.calories;
      t.protein += m.protein;
      t.carbs += m.carbs;
      t.fat += m.fat;
    });
    return t;
  }

  // Greedy gap closer: cheapest add-ons first (by protein per rupee) until
  // the remaining protein gap is covered. Returns the picked add-ons.
  function pickGapClosers(gap) {
    var sorted = ADDONS.slice().sort(function (a, b) {
      return (b.protein / b.cost) - (a.protein / a.cost);
    });
    var picked = [];
    var covered = 0;
    var i = 0;
    while (covered < gap && i < sorted.length) {
      picked.push(sorted[i]);
      covered += sorted[i].protein;
      i += 1;
    }
    return { picked: picked, covered: covered };
  }

  function renderMeals(day) {
    mealsWrap.innerHTML = '';
    day.meals.forEach(function (meal) {
      var card = document.createElement('div');
      card.className = 'glass-card nx-meal-card';

      var head = document.createElement('div');
      head.className = 'nx-meal-head';
      var titleWrap = document.createElement('div');
      var h3 = document.createElement('h3');
      h3.textContent = meal.name;
      var time = document.createElement('span');
      time.className = 'nx-meal-time';
      time.textContent = meal.time;
      titleWrap.appendChild(h3);
      titleWrap.appendChild(time);
      head.appendChild(titleWrap);

      var logBtn = document.createElement('button');
      logBtn.type = 'button';
      logBtn.className = 'btn btn-secondary btn-sm';
      logBtn.textContent = 'Log this meal';
      logBtn.addEventListener('click', function () {
        logMeal(meal);
      });
      head.appendChild(logBtn);
      card.appendChild(head);

      var items = document.createElement('div');
      items.className = 'nx-thali-items';
      meal.items.forEach(function (it) {
        var row = document.createElement('div');
        row.className = 'nx-thali-row nx-mess-row';
        var nameCell = document.createElement('span');
        nameCell.className = 'nx-thali-name';
        nameCell.textContent = it.name;
        var portionCell = document.createElement('span');
        portionCell.className = 'nx-thali-portion';
        portionCell.textContent = it.portion;
        var macrosCell = document.createElement('span');
        macrosCell.className = 'nx-thali-macros';
        macrosCell.textContent = it.calories + ' kcal · ' + fmt(it.protein) + 'g P · ' +
          fmt(it.carbs) + 'g C · ' + fmt(it.fat) + 'g F';
        row.appendChild(nameCell);
        row.appendChild(portionCell);
        row.appendChild(macrosCell);
        items.appendChild(row);
      });
      card.appendChild(items);

      var t = mealTotals(meal);
      var totalLine = document.createElement('p');
      totalLine.className = 'nx-meal-total';
      totalLine.textContent = 'Meal total: ' + Math.round(t.calories) + ' kcal · ' +
        fmt(t.protein) + 'g protein · ' + fmt(t.carbs) + 'g carbs · ' + fmt(t.fat) + 'g fat';
      card.appendChild(totalLine);

      mealsWrap.appendChild(card);
    });
  }

  function renderTotals(day) {
    var t = dayTotals(day);
    var cards = [
      { label: 'Calories', val: Math.round(t.calories), unit: 'kcal', cls: 'cal' },
      { label: 'Protein', val: fmt(t.protein), unit: 'g', cls: 'pro' },
      { label: 'Carbs', val: fmt(t.carbs), unit: 'g', cls: 'carb' },
      { label: 'Fat', val: fmt(t.fat), unit: 'g', cls: 'fat' }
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

    var loggedToday = 0;
    if (typeof NutriCalixStore !== 'undefined') {
      loggedToday = NutriCalixStore.getTotals().protein;
    }
    var gap = Math.max(0, Math.round(DAILY_TARGETS.protein - t.protein));
    if (gapBox) {
      if (gap <= 0) {
        gapText.textContent = 'This mess day already covers your 120g protein target - no add-on needed.';
        gapPick.textContent = '';
      } else {
        gapText.textContent = 'Mess day protein: ' + fmt(t.protein) + 'g of 120g target - ' +
          'a gap of ' + gap + 'g. You have logged ' + fmt(loggedToday) + 'g protein today so far.';
        var pick = pickGapClosers(gap);
        var names = pick.picked.map(function (a) { return a.name + ' (+' + a.protein + 'g)'; }).join(' + ');
        var cost = pick.picked.reduce(function (s, a) { return s + a.cost; }, 0);
        gapPick.textContent = 'Cheapest way to close it: ' + names + ' = +' +
          fmt(pick.covered) + 'g protein for about ₹' + cost.toFixed(0) + '. Tap any add-on below to log it.';
      }
    }
  }

  function renderAddons() {
    addonsList.innerHTML = '';
    ADDONS.forEach(function (a) {
      var row = document.createElement('div');
      row.className = 'nx-thali-row nx-addon-row';

      var nameCell = document.createElement('span');
      nameCell.className = 'nx-thali-name';
      nameCell.textContent = a.name;

      var costCell = document.createElement('span');
      costCell.className = 'nx-thali-portion';
      costCell.textContent = 'about ₹' + a.cost;

      var macrosCell = document.createElement('span');
      macrosCell.className = 'nx-thali-macros';
      macrosCell.textContent = '+' + a.protein + 'g protein · ' + a.calories + ' kcal · ₹' +
        (a.cost / a.protein).toFixed(2) + ' per gram of protein';

      var logBtn = document.createElement('button');
      logBtn.type = 'button';
      logBtn.className = 'btn btn-primary btn-sm';
      logBtn.textContent = 'Log it';
      logBtn.addEventListener('click', function () {
        if (typeof NutriCalixStore === 'undefined') {
          showToast('Daily log is unavailable on this page.');
          return;
        }
        NutriCalixStore.addMeal({
          name: 'Add-on: ' + a.name,
          calories: a.calories,
          protein: a.protein,
          carbs: a.carbs,
          fat: a.fat
        });
        showToast('Logged "' + a.name + '" (+' + a.protein + 'g protein) to today\'s dashboard!');
        renderTotals(MESS_WEEK[currentDayIndex]);
      });

      row.appendChild(nameCell);
      row.appendChild(costCell);
      row.appendChild(macrosCell);
      row.appendChild(logBtn);
      addonsList.appendChild(row);
    });
  }

  function logMeal(meal) {
    if (typeof NutriCalixStore === 'undefined') {
      showToast('Daily log is unavailable on this page - please open the Food Scanner dashboard.');
      return;
    }
    var t = mealTotals(meal);
    NutriCalixStore.addMeal({
      name: 'Mess ' + meal.name + ' (' + MESS_WEEK[currentDayIndex].day + ')',
      calories: Math.round(t.calories),
      protein: Math.round(t.protein * 10) / 10,
      carbs: Math.round(t.carbs * 10) / 10,
      fat: Math.round(t.fat * 10) / 10
    });
    showToast('Logged mess ' + meal.name.toLowerCase() + ' (' + Math.round(t.calories) + ' kcal) to today\'s dashboard!');
    if (loggedNote) loggedNote.style.display = 'block';
    renderTotals(MESS_WEEK[currentDayIndex]);
  }

  function logFullDay() {
    if (typeof NutriCalixStore === 'undefined') {
      showToast('Daily log is unavailable on this page.');
      return;
    }
    var day = MESS_WEEK[currentDayIndex];
    day.meals.forEach(function (meal) {
      var t = mealTotals(meal);
      NutriCalixStore.addMeal({
        name: 'Mess ' + meal.name + ' (' + day.day + ')',
        calories: Math.round(t.calories),
        protein: Math.round(t.protein * 10) / 10,
        carbs: Math.round(t.carbs * 10) / 10,
        fat: Math.round(t.fat * 10) / 10
      });
    });
    var t = dayTotals(day);
    showToast('Logged the full ' + day.day + ' mess day (' + Math.round(t.calories) + ' kcal) to today\'s dashboard!');
    if (loggedNote) loggedNote.style.display = 'block';
    renderTotals(day);
  }

  function selectDay(index) {
    currentDayIndex = index;
    dayChips.forEach(function (chip, i) {
      chip.classList.toggle('active', i === index);
    });
    renderAll();
  }

  function renderAll() {
    var day = MESS_WEEK[currentDayIndex];
    dayTitle.textContent = day.day + ' Mess Menu';
    renderMeals(day);
    renderTotals(day);
    if (loggedNote) loggedNote.style.display = 'none';
  }

  document.addEventListener('DOMContentLoaded', function () {
    dayChips = Array.prototype.slice.call(document.querySelectorAll('.nx-mess-chip'));
    dayTitle = document.getElementById('nxMessDayTitle');
    mealsWrap = document.getElementById('nxMessMeals');
    totalsGrid = document.getElementById('nxMessTotals');
    calProgress = document.getElementById('nxMessCalProgress');
    proProgress = document.getElementById('nxMessProProgress');
    gapBox = document.getElementById('nxMessGap');
    gapText = document.getElementById('nxMessGapText');
    gapPick = document.getElementById('nxMessGapPick');
    addonsList = document.getElementById('nxMessAddons');
    logDayBtn = document.getElementById('nxLogDayBtn');
    loggedNote = document.getElementById('nxLoggedNote');
    if (!mealsWrap || !totalsGrid) return;

    dayChips.forEach(function (chip, i) {
      chip.addEventListener('click', function () {
        selectDay(i);
      });
    });
    if (logDayBtn) logDayBtn.addEventListener('click', logFullDay);

    renderAddons();
    selectDay(currentDayIndex);
  });
})();
