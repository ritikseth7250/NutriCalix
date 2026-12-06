/**
 * NutriCalix shared daily-log store.
 *
 * The dashboard on scan.html, the Thali Breakdown page and the AI Voice
 * Nutritionist all read and write the SAME daily log through this file, so a
 * meal logged on one page shows up on the others.
 *
 * Storage shape (localStorage key NUTRICALIX_LOG_KEY):
 *   { date: 'YYYY-MM-DD', items: [ { time, name, calories, protein, carbs, fat } ] }
 * The log is scoped to today: if the stored date is not today, the log is
 * re-seeded with the default demo meals. This keeps "today's totals" honest
 * across days. If localStorage is unavailable, everything falls back to an
 * in-memory log for the current page session.
 */
(function (global) {
  'use strict';

  var LOG_KEY = 'nutricalix_daily_log_v1';

  var DAILY_TARGETS = {
    calories: 2200,
    protein: 120,
    carbs: 250,
    fat: 70
  };

  var DEFAULT_LOG = [
    {
      time: '08:30 AM',
      name: 'Avocado Toast with Poached Egg',
      calories: 410,
      protein: 18,
      carbs: 34,
      fat: 22
    },
    {
      time: '11:15 AM',
      name: 'Greek Yogurt & Almonds',
      calories: 220,
      protein: 16,
      carbs: 12,
      fat: 10
    }
  ];

  // In-memory fallback when localStorage is unavailable (private mode, etc.)
  var memoryLog = null;

  function todayString() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function cloneItems(items) {
    return items.map(function (it) {
      return {
        time: it.time,
        name: it.name,
        calories: Number(it.calories) || 0,
        protein: Number(it.protein) || 0,
        carbs: Number(it.carbs) || 0,
        fat: Number(it.fat) || 0
      };
    });
  }

  function isValidEntry(it) {
    return it && typeof it.name === 'string' && typeof it.calories === 'number';
  }

  function loadLog() {
    var today = todayString();
    try {
      var raw = global.localStorage.getItem(LOG_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.date === today && Array.isArray(parsed.items)) {
          var items = parsed.items.filter(isValidEntry);
          return cloneItems(items);
        }
      }
    } catch (e) {
      // localStorage unavailable or corrupt - fall through to defaults.
    }
    if (memoryLog && memoryLog.date === today) {
      return cloneItems(memoryLog.items);
    }
    var seeded = cloneItems(DEFAULT_LOG);
    saveLog(seeded);
    return seeded;
  }

  function saveLog(items) {
    var payload = { date: todayString(), items: cloneItems(items) };
    try {
      global.localStorage.setItem(LOG_KEY, JSON.stringify(payload));
    } catch (e) {
      // Keep the in-memory copy so the current page still works.
    }
    memoryLog = payload;
  }

  // Add one meal entry (same shape app.js uses) to the top of today's log.
  function addMeal(entry) {
    var items = loadLog();
    var timeString = entry.time;
    if (!timeString) {
      timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    items.unshift({
      time: timeString,
      name: String(entry.name || 'Logged meal'),
      calories: Number(entry.calories) || 0,
      protein: Number(entry.protein) || 0,
      carbs: Number(entry.carbs) || 0,
      fat: Number(entry.fat) || 0
    });
    saveLog(items);
    return items;
  }

  function removeMeal(index) {
    var items = loadLog();
    if (index >= 0 && index < items.length) {
      items.splice(index, 1);
      saveLog(items);
    }
    return items;
  }

  function getTotals() {
    var totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    loadLog().forEach(function (it) {
      totals.calories += it.calories;
      totals.protein += it.protein;
      totals.carbs += it.carbs;
      totals.fat += it.fat;
    });
    return totals;
  }

  global.NutriCalixStore = {
    LOG_KEY: LOG_KEY,
    DAILY_TARGETS: DAILY_TARGETS,
    loadLog: loadLog,
    saveLog: saveLog,
    addMeal: addMeal,
    removeMeal: removeMeal,
    getTotals: getTotals
  };
})(window);
