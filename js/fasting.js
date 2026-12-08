/**
 * NutriCalix — Fasting Mode (full diary integration).
 *
 * One tap "Fasting today": only fasting foods are shown, a fast timer runs
 * from the moment the mode is switched on, and the day still counts
 * (streak protected) even though normal food is hidden. Presets cover
 * the common observances; food customs vary by family, so the list is
 * the widely-shared set, not a religious ruling.
 *
 * State lives on-device only (localStorage key nutricalix_vrat_v1).
 * Macros are typical per-serving estimates (IFCT-style).
 */
(function () {
  'use strict';

  var KEY = 'nutricalix_vrat_v1';

  // name, serving, kcal, protein, carbs, fat
  var FOODS = [
    { name: 'Sabudana khichdi', serving: '1 katori (200 g)', kcal: 300, protein: 4, carbs: 62, fat: 5 },
    { name: 'Kuttu ki roti', serving: '2 roti', kcal: 220, protein: 6, carbs: 40, fat: 5 },
    { name: 'Samak rice (barnyard millet)', serving: '1 katori cooked', kcal: 150, protein: 3, carbs: 32, fat: 1 },
    { name: 'Paneer (fasting)', serving: '100 g', kcal: 265, protein: 18, carbs: 4, fat: 20 },
    { name: 'Curd (dahi)', serving: '1 katori (150 g)', kcal: 92, protein: 5, carbs: 7, fat: 5 },
    { name: 'Banana', serving: '1 medium', kcal: 105, protein: 1, carbs: 27, fat: 0 },
    { name: 'Apple', serving: '1 medium', kcal: 95, protein: 1, carbs: 25, fat: 0 },
    { name: 'Makhana (roasted)', serving: '1 bowl (30 g)', kcal: 110, protein: 3, carbs: 20, fat: 1 },
    { name: 'Peanuts (roasted)', serving: '1 small bowl (30 g)', kcal: 170, protein: 8, carbs: 5, fat: 14 },
    { name: 'Milk (toned)', serving: '1 glass (200 ml)', kcal: 100, protein: 7, carbs: 10, fat: 3 },
    { name: 'Sweet potato (boiled)', serving: '1 medium (150 g)', kcal: 130, protein: 2, carbs: 30, fat: 0 },
    { name: 'Coconut water', serving: '1 glass (200 ml)', kcal: 40, protein: 1, carbs: 9, fat: 0 }
  ];

  var PRESETS = {
    navratri: 'Navratri — 9 days, no grains: sabudana, kuttu, samak, fruits, milk and curd. Keep salt sendha namak; avoid onion, garlic and regular wheat/rice.',
    ekadashi: 'Ekadashi — one day, no grains or beans: fruits, milk, curd, makhana, sabudana and peanuts. Many families eat once, in the evening.',
    ramzan: 'Ramzan — Sehri before dawn (dates + milk + banana + a light meal), Iftar at sunset (dates + water first, then a light meal; avoid heavy fried food right after the fast).',
    monday: 'Monday / Somvar — commonly a one-meal fast: fruits and milk during the day, one simple fasting meal in the evening.'
  };

  function loadState() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* fall through */ }
    return { on: false, startedAt: null, vratDays: 0, lastVratDate: null };
  }

  function saveState(s) {
    try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
  }

  function todayString() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function fmtElapsed(ms) {
    var h = Math.floor(ms / 3600000);
    var m = Math.floor((ms % 3600000) / 60000);
    return h + 'h ' + m + 'm';
  }

  function render() {
    var s = loadState();
    var status = document.getElementById('nxFastingStatus');
    var timer = document.getElementById('nxFastingTimer');
    var streak = document.getElementById('nxFastingStreak');
    if (status) status.textContent = s.on ? 'Fasting ON — fasting today' : 'Fasting off';
    if (timer) {
      timer.textContent = s.on && s.startedAt
        ? 'Fasting for ' + fmtElapsed(Date.now() - s.startedAt) + ' (since ' + new Date(s.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ')'
        : '';
    }
    if (streak) {
      streak.textContent = s.vratDays > 0
        ? 'Fasting days logged on this device: ' + s.vratDays + '. A fasting day still counts — your streak is protected.'
        : 'Switch Fasting Mode on and your fasting day counts — the streak is never broken by a fast.';
    }
  }

  function renderFoods() {
    var wrap = document.getElementById('nxFastingFoods');
    if (!wrap) return;
    wrap.innerHTML = FOODS.map(function (f, i) {
      return '<div class="nx-thali-row"><div><div class="nx-thali-name">' + f.name + '</div>' +
        '<div class="nx-thali-portion">' + f.serving + '</div></div>' +
        '<div class="nx-thali-macros">' + f.kcal + ' kcal &middot; P ' + f.protein + 'g &middot; C ' + f.carbs + 'g &middot; F ' + f.fat + 'g</div>' +
        '<button type="button" class="btn btn-primary btn-sm" data-log="' + i + '">Log</button></div>';
    }).join('');
    wrap.querySelectorAll('[data-log]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = FOODS[Number(btn.getAttribute('data-log'))];
        var note = document.getElementById('nxFastingLogged');
        if (window.NutriCalixStore) {
          window.NutriCalixStore.addMeal({
            name: f.name + ' (fasting) — ' + f.serving,
            calories: f.kcal, protein: f.protein, carbs: f.carbs, fat: f.fat
          });
          if (note) note.textContent = 'Logged to today\u2019s dashboard: ' + f.name + ' — ' + f.kcal + ' kcal.';
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();
    renderFoods();
    setInterval(render, 60000); // refresh the fast timer every minute

    var onBtn = document.getElementById('nxFastingOnBtn');
    if (onBtn) {
      onBtn.addEventListener('click', function () {
        var s = loadState();
        if (!s.on) {
          s.on = true;
          s.startedAt = Date.now();
          if (s.lastVratDate !== todayString()) {
            s.vratDays += 1;
            s.lastVratDate = todayString();
          }
          saveState(s);
        }
        render();
      });
    }
    var offBtn = document.getElementById('nxFastingOffBtn');
    if (offBtn) {
      offBtn.addEventListener('click', function () {
        var s = loadState();
        s.on = false;
        s.startedAt = null;
        saveState(s);
        render();
      });
    }
    var presets = document.getElementById('nxFastingPresets');
    var presetOut = document.getElementById('nxFastingPresetOut');
    if (presets && presetOut) {
      presets.querySelectorAll('[data-preset]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          presetOut.textContent = PRESETS[btn.getAttribute('data-preset')] || '';
        });
      });
    }
  });
})();
