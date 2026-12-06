/**
 * NutriCalix Canteen Dashboard.
 *
 * The canteen's own page: today's canteen menu ranked by health score,
 * the cheapest high-protein pick highlighted, and student star ratings
 * per item (stored in localStorage).
 *
 * Health score is computed in the app from the item's macros, not a lab
 * value: it starts at 55, adds for protein share of calories, subtracts
 * for fat share, +8 for whole/minimally-processed items, -8 for fried
 * items, clamped to 5-98. The formula is shown on the page so the
 * examiner can check it.
 *
 * The menu is clearly-labelled DEMO data (a sample BCET canteen menu).
 * A live version would need the canteen's daily menu feed.
 * All values are typical per-serving estimates, not lab measurements.
 */
(function () {
  'use strict';

  var RATINGS_KEY = 'nutricalix_canteen_ratings_v1';

  var ITEMS = [
    { id: 'c1', name: 'Idli Sambar (3 pc)', price: 30, calories: 280, protein: 8, carbs: 52, fat: 3, whole: true, fried: false, seedAvg: 4.6, seedCount: 42 },
    { id: 'c2', name: 'Masala Dosa', price: 50, calories: 450, protein: 8, carbs: 68, fat: 15, whole: false, fried: true, seedAvg: 4.4, seedCount: 58 },
    { id: 'c3', name: 'Veg Biryani', price: 70, calories: 380, protein: 8, carbs: 62, fat: 10, whole: false, fried: false, seedAvg: 4.2, seedCount: 35 },
    { id: 'c4', name: 'Chole Bhature', price: 70, calories: 560, protein: 12, carbs: 68, fat: 22, whole: false, fried: true, seedAvg: 4.5, seedCount: 47 },
    { id: 'c5', name: 'Paneer Sandwich', price: 60, calories: 320, protein: 14, carbs: 30, fat: 16, whole: true, fried: false, seedAvg: 4.1, seedCount: 22 },
    { id: 'c6', name: 'Boiled Egg (2)', price: 20, calories: 140, protein: 12, carbs: 1, fat: 10, whole: true, fried: false, seedAvg: 4.3, seedCount: 30 },
    { id: 'c7', name: 'Samosa', price: 15, calories: 200, protein: 4, carbs: 26, fat: 9, whole: false, fried: true, seedAvg: 4.0, seedCount: 51 },
    { id: 'c8', name: 'Masala Maggi', price: 40, calories: 320, protein: 7, carbs: 46, fat: 12, whole: false, fried: false, seedAvg: 4.4, seedCount: 63 },
    { id: 'c9', name: 'Fruit Bowl', price: 40, calories: 120, protein: 1, carbs: 30, fat: 0.4, whole: true, fried: false, seedAvg: 3.9, seedCount: 18 },
    { id: 'c10', name: 'Tea', price: 10, calories: 40, protein: 1, carbs: 8, fat: 0.5, whole: false, fried: false, seedAvg: 4.2, seedCount: 40 },
    { id: 'c11', name: 'Veg Fried Rice', price: 60, calories: 380, protein: 7, carbs: 60, fat: 11, whole: false, fried: false, seedAvg: 3.8, seedCount: 25 },
    { id: 'c12', name: 'Curd Rice', price: 40, calories: 260, protein: 8, carbs: 40, fat: 6, whole: true, fried: false, seedAvg: 4.0, seedCount: 20 }
  ];

  var currentSort = 'score';
  var userRatings = {};

  var menuWrap = null;
  var bestPickBox = null;
  var sortSelect = null;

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

  // Health score: 55 + protein-share-of-calories x 35 - fat-share x 15,
  // +8 whole food, -8 fried, clamped to 5-98.
  function healthScore(it) {
    if (!it.calories) return 50;
    var pShare = (it.protein * 4) / it.calories;
    var fShare = (it.fat * 9) / it.calories;
    var s = 55 + pShare * 35 - fShare * 15;
    if (it.whole) s += 8;
    if (it.fried) s -= 8;
    return Math.max(5, Math.min(98, Math.round(s)));
  }

  function scoreClass(s) {
    if (s >= 60) return 'nx-gl-low';
    if (s >= 50) return 'nx-gl-med';
    return 'nx-gl-high';
  }

  function loadRatings() {
    try {
      var raw = window.localStorage.getItem(RATINGS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') userRatings = parsed;
      }
    } catch (e) {
      userRatings = {};
    }
  }

  function saveRatings() {
    try {
      window.localStorage.setItem(RATINGS_KEY, JSON.stringify(userRatings));
    } catch (e) {
      // Ratings are a nice-to-have; the page still works without storage.
    }
  }

  // Displayed average: seeded average blended with this student's rating.
  function displayRating(it) {
    var user = userRatings[it.id];
    if (user) {
      var avg = (it.seedAvg * it.seedCount + user) / (it.seedCount + 1);
      return { avg: avg, count: it.seedCount + 1, user: user };
    }
    return { avg: it.seedAvg, count: it.seedCount, user: 0 };
  }

  function cheapestHighProtein() {
    var best = null;
    var bestPerGram = Infinity;
    ITEMS.forEach(function (it) {
      if (it.protein < 8) return;
      var perGram = it.price / it.protein;
      if (perGram < bestPerGram) {
        bestPerGram = perGram;
        best = it;
      }
    });
    return { item: best, perGram: bestPerGram };
  }

  function sortedItems() {
    var list = ITEMS.slice();
    if (currentSort === 'price') {
      list.sort(function (a, b) { return a.price - b.price; });
    } else if (currentSort === 'protein') {
      list.sort(function (a, b) { return b.protein - a.protein; });
    } else if (currentSort === 'rating') {
      list.sort(function (a, b) { return displayRating(b).avg - displayRating(a).avg; });
    } else {
      list.sort(function (a, b) { return healthScore(b) - healthScore(a); });
    }
    return list;
  }

  function renderBestPick() {
    var pick = cheapestHighProtein();
    if (!pick.item || !bestPickBox) return;
    bestPickBox.innerHTML = '';
    var title = document.createElement('p');
    title.style.margin = '0';
    title.style.fontSize = '0.95rem';
    title.innerHTML = '';
    var strong = document.createElement('strong');
    strong.style.color = '#f8fafc';
    strong.textContent = 'Cheapest high-protein pick: ' + pick.item.name;
    title.appendChild(strong);
    bestPickBox.appendChild(title);

    var detail = document.createElement('p');
    detail.style.fontSize = '0.9rem';
    detail.style.color = '#6ee7b7';
    detail.style.margin = '0.5rem 0 0 0';
    detail.textContent = '₹' + pick.item.price + ' for ' + fmt(pick.item.protein) + 'g protein — ₹' +
      pick.perGram.toFixed(2) + ' per gram of protein, health score ' + healthScore(pick.item) +
      '/100. Cheaper per gram than any other item with 8g+ protein on today\'s menu.';
    bestPickBox.appendChild(detail);
  }

  function renderMenu() {
    menuWrap.innerHTML = '';
    var ranked = sortedItems();
    ranked.forEach(function (it, index) {
      var card = document.createElement('div');
      card.className = 'glass-card nx-canteen-card';

      var head = document.createElement('div');
      head.className = 'nx-canteen-head';

      var rank = document.createElement('span');
      rank.className = 'nx-canteen-rank';
      rank.textContent = currentSort === 'score' ? '#' + (index + 1) : '•';
      head.appendChild(rank);

      var nameWrap = document.createElement('div');
      var name = document.createElement('h3');
      name.style.margin = '0';
      name.style.fontSize = '1.05rem';
      name.textContent = it.name;
      nameWrap.appendChild(name);
      var macros = document.createElement('p');
      macros.style.margin = '0.25rem 0 0 0';
      macros.style.fontSize = '0.85rem';
      macros.style.color = '#94a3b8';
      macros.textContent = it.calories + ' kcal · ' + fmt(it.protein) + 'g P · ' +
        fmt(it.carbs) + 'g C · ' + fmt(it.fat) + 'g F · ₹' + it.price;
      nameWrap.appendChild(macros);
      head.appendChild(nameWrap);

      var score = document.createElement('span');
      score.className = 'nx-gl-badge ' + scoreClass(healthScore(it));
      score.textContent = 'Health ' + healthScore(it) + '/100';
      head.appendChild(score);
      card.appendChild(head);

      var rating = displayRating(it);
      var rateRow = document.createElement('div');
      rateRow.className = 'nx-rating-row';

      var avgText = document.createElement('span');
      avgText.className = 'nx-rating-avg';
      avgText.textContent = '★ ' + rating.avg.toFixed(1) + ' (' + rating.count + ' ratings)';
      rateRow.appendChild(avgText);

      var stars = document.createElement('span');
      stars.className = 'nx-stars';
      for (var s = 1; s <= 5; s++) {
        (function (starValue) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'nx-star-btn' + (rating.user === starValue ? ' nx-star-active' : '');
          btn.textContent = '★';
          btn.title = 'Rate ' + starValue + ' star' + (starValue > 1 ? 's' : '');
          btn.setAttribute('aria-label', 'Rate ' + it.name + ' ' + starValue + ' stars');
          btn.addEventListener('click', function () {
            userRatings[it.id] = starValue;
            saveRatings();
            renderMenu();
            showToast('Rated "' + it.name + '" ' + starValue + ' stars. Thanks!');
          });
          stars.appendChild(btn);
        })(s);
      }
      rateRow.appendChild(stars);
      card.appendChild(rateRow);

      menuWrap.appendChild(card);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    menuWrap = document.getElementById('nxCanteenMenu');
    bestPickBox = document.getElementById('nxBestPick');
    sortSelect = document.getElementById('nxCanteenSort');
    if (!menuWrap) return;

    loadRatings();
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        currentSort = sortSelect.value;
        renderMenu();
      });
    }

    renderBestPick();
    renderMenu();
  });
})();
