/**
 * NutriCalix — Medical-Condition Profiles (free, switchable lenses).
 *
 * Four profiles + General. Each profile changes daily targets, lists
 * foods to favour and foods to watch, and gives a swap. The page also
 * flags today's logged meals against the active profile's watch-list
 * (matched by food name — a hint, never a verdict).
 *
 * This is general food-level information only. It is NOT medical
 * advice, NOT a diagnosis and NOT a treatment plan. No dosage guidance
 * is given anywhere in the app.
 */
(function () {
  'use strict';

  var KEY = 'nutricalix_profile_v1';

  var PROFILES = {
    general: {
      label: 'General',
      targets: '2,200 kcal · 120 g protein · 250 g carbs · 70 g fat (app default)',
      favour: ['Balanced plate: half vegetables, quarter protein, quarter carbs', 'Water through the day', 'A protein source at every meal'],
      watch: [],
      watchNote: 'No profile-specific watch-list. General healthy-eating pointers apply.',
      swaps: [{ from: 'Sugary drink', to: 'Water / buttermilk (chaas)' }],
      keywords: []
    },
    diabetes: {
      label: 'Diabetes',
      targets: 'Carbs target lowered to ~180 g/day · protein 120 g · prefer low-GI foods · spread carbs across meals, don\u2019t load them in one meal',
      favour: ['Whole grains and millets (jowar, bajra, ragi)', 'Dal, chana, soya — protein + fibre slows sugar rise', 'Non-starchy vegetables', 'Curd (unsweetened)'],
      watch: ['White rice in large portions', 'White bread, maida items', 'Sugary drinks, sweets, jaggery (it is still sugar)', 'Fruit juice (whole fruit is better)'],
      watchNote: 'High-GI / sugary foods are flagged so you can see them — portion and timing matter as much as the food itself.',
      swaps: [
        { from: 'White rice (large katori)', to: 'Brown rice / jowar roti, smaller portion' },
        { from: 'Fruit juice', to: 'Whole fruit + a handful of peanuts' },
        { from: 'Sweetened tea', to: 'Tea without sugar' }
      ],
      keywords: ['rice', 'biryani', 'bread', 'sweet', 'juice', 'sugar', 'jaggery', 'gulab', 'rasgulla', 'cake', 'maida', 'naan']
    },
    pcos: {
      label: 'PCOS',
      targets: 'Protein raised to ~130 g/day · carbs ~200 g, mostly whole-grain · fibre-first plate',
      favour: ['High-protein breakfast (eggs / paneer / soya / dal)', 'Fibre-rich foods: vegetables, whole dal, chana', 'Nuts and seeds in small portions', 'Regular meal timings'],
      watch: ['Sugary drinks and sweets', 'Refined maida snacks', 'Very large single meals', 'Skipping meals then overeating'],
      watchNote: 'General pointers only — PCOS care is individual; a doctor or dietitian should set your actual plan.',
      swaps: [
        { from: 'Maida snack + sugary tea', to: 'Roasted chana + unsweetened tea' },
        { from: 'White bread sandwich', to: 'Whole-wheat roti roll with paneer' }
      ],
      keywords: ['sweet', 'sugar', 'cake', 'maida', 'bread', 'juice', 'fried', 'samosa', 'chips']
    },
    thyroid: {
      label: 'Thyroid',
      targets: 'Balanced plate (app default) · iodine- and selenium-containing foods included · take thyroid medicine as your doctor prescribed — food never replaces it',
      favour: ['Eggs, dairy, fish (iodine / selenium sources)', 'Cooked cruciferous vegetables (cabbage, cauliflower — cooked, in normal portions)', 'Whole grains, dal', 'Regular meals — don\u2019t skip breakfast'],
      watch: ['Very large amounts of raw cabbage / cauliflower / soya every day', 'Crash diets and long fasts', 'Skipping medicine (food cannot replace it)'],
      watchNote: 'Cooked cruciferous vegetables in normal portions are fine for most people; the flag is about very large raw amounts. Ask your doctor — this page cannot judge your case.',
      swaps: [
        { from: 'Skipped breakfast', to: 'Egg + toast / curd + fruit' },
        { from: 'Soya at every meal', to: 'Rotate protein: dal, egg, paneer, chana' }
      ],
      keywords: ['soya', 'cabbage', 'cauliflower']
    },
    anaemia: {
      label: 'Anaemia',
      targets: 'Iron-rich foods at 2 meals/day · vitamin C with iron-rich meals (helps absorption) · protein 120 g',
      favour: ['Dal, chana, rajma, soya (plant iron)', 'Green leafy vegetables (palak, methi)', 'Eggs', 'Vitamin C with meals: lemon, amla, orange, tomato'],
      watch: ['Tea / coffee right with meals (tannins reduce iron absorption — keep a 1-hour gap)', 'Meals with almost no iron source'],
      watchNote: 'Food helps, but anaemia often needs medical treatment (iron supplements are a doctor\u2019s call, never this app\u2019s). Get your levels checked.',
      swaps: [
        { from: 'Tea with lunch', to: 'Lemon water with lunch, tea an hour later' },
        { from: 'Plain rice + potato', to: 'Rice + dal + palak (iron + vitamin C together)' }
      ],
      keywords: ['tea', 'coffee', 'rice', 'potato']
    }
  };

  function loadProfile() {
    try {
      var v = window.localStorage.getItem(KEY);
      if (v && PROFILES[v]) return v;
    } catch (e) { /* fall through */ }
    return 'general';
  }

  function saveProfile(id) {
    try { window.localStorage.setItem(KEY, id); } catch (e) { /* ignore */ }
  }

  function render(activeId) {
    var p = PROFILES[activeId];
    var activeEl = document.getElementById('nxMedActive');
    if (activeEl) activeEl.textContent = p.label;

    var btns = document.getElementById('nxMedProfiles');
    if (btns) {
      btns.innerHTML = Object.keys(PROFILES).map(function (id) {
        var cls = id === activeId ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm';
        return '<button type="button" class="' + cls + '" data-profile="' + id + '">' + PROFILES[id].label + '</button>';
      }).join('');
      btns.querySelectorAll('[data-profile]').forEach(function (b) {
        b.addEventListener('click', function () {
          saveProfile(b.getAttribute('data-profile'));
          render(b.getAttribute('data-profile'));
        });
      });
    }

    var detail = document.getElementById('nxMedDetail');
    if (detail) {
      detail.innerHTML =
        '<p style="font-size: 0.95rem; margin-bottom: 0.75rem;"><strong style="color: #f8fafc;">Targets — </strong>' + p.targets + '</p>' +
        '<p style="font-size: 0.95rem; margin-bottom: 0.25rem;"><strong style="color: #f8fafc;">Favour:</strong></p>' +
        '<ul style="font-size: 0.9rem; color: #94a3b8; margin: 0 0 0.75rem 1.25rem;">' +
        p.favour.map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul>' +
        '<p style="font-size: 0.95rem; margin-bottom: 0.25rem;"><strong style="color: #f8fafc;">Watch out for:</strong></p>' +
        (p.watch.length
          ? '<ul style="font-size: 0.9rem; color: #94a3b8; margin: 0 0 0.75rem 1.25rem;">' +
            p.watch.map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul>'
          : '<p style="font-size: 0.9rem; color: #94a3b8; margin-bottom: 0.75rem;">' + p.watchNote + '</p>') +
        (p.watch.length ? '<p style="font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.75rem;">' + p.watchNote + '</p>' : '') +
        '<p style="font-size: 0.95rem; margin-bottom: 0.25rem;"><strong style="color: #f8fafc;">Swaps:</strong></p>' +
        '<ul style="font-size: 0.9rem; color: #94a3b8; margin: 0 0 0 1.25rem;">' +
        p.swaps.map(function (s) { return '<li>' + s.from + ' &rarr; ' + s.to + '</li>'; }).join('') + '</ul>';
    }

    var today = document.getElementById('nxMedToday');
    if (today) {
      if (!window.NutriCalixStore) {
        today.innerHTML = '<p style="font-size: 0.9rem; color: #94a3b8;">Dashboard store not available — refresh and try again.</p>';
        return;
      }
      var items = window.NutriCalixStore.loadLog();
      if (!items.length) {
        today.innerHTML = '<p style="font-size: 0.9rem; color: #94a3b8;">No meals logged today yet.</p>';
        return;
      }
      var rows = items.map(function (it) {
        var name = (it.name || '').toLowerCase();
        var flagged = p.keywords.some(function (k) { return name.indexOf(k) !== -1; });
        return '<div class="nx-thali-row' + (flagged ? '' : '') + '"><div><div class="nx-thali-name">' + it.name + '</div>' +
          '<div class="nx-thali-portion">' + (it.time || '') + '</div></div>' +
          '<div class="nx-thali-macros">' + it.calories + ' kcal &middot; P ' + it.protein + 'g</div>' +
          '<span class="badge-pill ' + (flagged ? 'badge-warn' : 'badge-ok') + '">' + (flagged ? 'Watch — ' + p.label : 'OK') + '</span></div>';
      }).join('');
      today.innerHTML = rows;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    render(loadProfile());
  });
})();
