/**
 * NutriCalix Exam Mode.
 *
 * A 7/14-day exam plan, generated from the exam date: brain-food timing
 * (what to eat before a 3-hour paper), sleep windows, stress-eating
 * guardrails, and exam-day breakfast presets.
 *
 * Rule-based only: the plan rotates through three phases (build, taper,
 * day-before) and finishes with the exam-day plan. Nothing here is
 * medical advice - it is general food and sleep guidance for students.
 */
(function () {
  'use strict';

  var STORE_KEY = 'nutricalix_exam_v1';

  var BREAKFAST_PRESETS = [
    { id: 'b1', name: 'Idli + Egg', detail: '3 idli + sambar + 1 boiled egg', calories: 350, protein: 13, carbs: 55, fat: 6, note: 'Light, familiar, steady energy for 3 hours.' },
    { id: 'b2', name: 'Poha + Curd + Banana', detail: '1 plate poha + 100g curd + 1 banana', calories: 300, protein: 10, carbs: 52, fat: 6, note: 'Easy on the stomach, quick to eat.' },
    { id: 'b3', name: 'Bread Omelette + Fruit', detail: '2-slice bread omelette + 1 seasonal fruit', calories: 380, protein: 15, carbs: 34, fat: 16, note: 'Protein-heavy - stays full through the paper.' }
  ];

  var PHASES = {
    build: {
      label: 'Build phase',
      focus: 'Steady energy for long study hours - protein at every meal, no sugar crash.',
      breakfast: 'Poha + boiled egg + banana',
      lunch: 'Dal + rice + roti + sabzi (mess lunch)',
      dinner: 'Khichdi + curd + salad',
      sleep: '10:30 PM - 6:30 AM (8 hrs)',
      tip: 'Keep a water bottle on the desk - 3 litres a day. One chai is fine; three is not.'
    },
    taper: {
      label: 'Taper phase',
      focus: 'Revision only - no new topics, no new foods. Keep every meal familiar.',
      breakfast: 'Idli + sambar + egg',
      lunch: 'Light thali - dal, rice, roti, curd',
      dinner: 'Khichdi + curd (light, early)',
      sleep: '10:00 PM - 6:00 AM (8 hrs)',
      tip: 'No Maggi or fried snacks after 8 PM - they wreck sleep the night before a paper.'
    },
    dayBefore: {
      label: 'Day before the paper',
      focus: 'Light food, early dinner, bag packed, admit card ready.',
      breakfast: 'Upma + banana + curd',
      lunch: 'Simple dal-rice + curd',
      dinner: 'Khichdi + curd by 7:30 PM - nothing heavy, nothing new',
      sleep: '9:30 PM - 6:00 AM (8.5 hrs)',
      tip: 'No caffeine after 4 PM. Phone on silent after 9 PM. Revise only your short notes.'
    }
  };

  var GUARDRAILS = [
    { title: '11 PM sugar craving?', text: 'Fruit + peanuts, not Maggi. Sugar at midnight = a crash at 9 AM in the exam hall.' },
    { title: 'One treat a day is fine', text: 'Plan it (one samosa, one cold drink) instead of binging it at 1 AM. A planned treat is not a failure.' },
    { title: 'Never skip breakfast on paper day', text: 'An empty stomach drops focus by the second hour. Eat 2-2.5 hours before the paper starts.' },
    { title: 'Water, not energy drinks', text: 'Carry a water bottle into the hall. Energy drinks spike you, then drop you mid-paper.' }
  ];

  var dateInput = null;
  var lengthSelect = null;
  var timeSelect = null;
  var presetWrap = null;
  var planWrap = null;
  var planNote = null;
  var generateBtn = null;

  var selectedPreset = 'b1';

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

  function dateOnly(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function formatDate(d) {
    var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return days[d.getDay()] + ', ' + d.getDate() + ' ' + months[d.getMonth()];
  }

  function phaseFor(daysLeft) {
    if (daysLeft === 0) return 'exam';
    if (daysLeft === 1) return 'dayBefore';
    if (daysLeft <= 3) return 'taper';
    return 'build';
  }

  function loadSaved() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.date) return parsed;
      }
    } catch (e) {
      // Saved plan is a nice-to-have; the page still works without it.
    }
    return null;
  }

  function savePlan(dateStr, length, time, preset) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({
        date: dateStr, length: length, time: time, preset: preset
      }));
    } catch (e) {
      // Ignore storage failures.
    }
  }

  function renderPresets() {
    presetWrap.innerHTML = '';
    BREAKFAST_PRESETS.forEach(function (p) {
      var card = document.createElement('label');
      card.className = 'glass-card nx-preset-card' + (selectedPreset === p.id ? ' nx-preset-selected' : '');

      var radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'nx-exam-breakfast';
      radio.className = 'nx-thali-check';
      radio.checked = selectedPreset === p.id;
      radio.addEventListener('change', function () {
        selectedPreset = p.id;
        renderPresets();
        renderPlan();
      });
      card.appendChild(radio);

      var name = document.createElement('strong');
      name.style.color = '#f8fafc';
      name.textContent = p.name;
      card.appendChild(name);

      var detail = document.createElement('p');
      detail.style.margin = '0.35rem 0 0 0';
      detail.style.fontSize = '0.88rem';
      detail.style.color = '#94a3b8';
      detail.textContent = p.detail + ' — ' + p.calories + ' kcal · ' + fmt(p.protein) + 'g protein · ' +
        fmt(p.carbs) + 'g carbs · ' + fmt(p.fat) + 'g fat';
      card.appendChild(detail);

      var note = document.createElement('p');
      note.style.margin = '0.35rem 0 0 0';
      note.style.fontSize = '0.85rem';
      note.style.color = '#6ee7b7';
      note.textContent = p.note;
      card.appendChild(note);

      presetWrap.appendChild(card);
    });
  }

  function presetById(id) {
    for (var i = 0; i < BREAKFAST_PRESETS.length; i++) {
      if (BREAKFAST_PRESETS[i].id === id) return BREAKFAST_PRESETS[i];
    }
    return BREAKFAST_PRESETS[0];
  }

  function dayCard(date, daysLeft, examTime) {
    var phase = phaseFor(daysLeft);
    var card = document.createElement('div');
    card.className = 'glass-card nx-exam-day';

    var head = document.createElement('div');
    head.className = 'nx-exam-day-head';
    var dateEl = document.createElement('strong');
    dateEl.style.color = '#f8fafc';
    dateEl.textContent = formatDate(date);
    head.appendChild(dateEl);
    var tag = document.createElement('span');
    if (phase === 'exam') {
      tag.className = 'nx-gl-badge nx-gl-high';
      tag.textContent = 'EXAM DAY';
    } else {
      tag.className = 'nx-gl-badge nx-gl-low';
      tag.textContent = daysLeft === 1 ? 'T-1' : 'T-' + daysLeft;
    }
    head.appendChild(tag);
    card.appendChild(head);

    var lines = document.createElement('div');
    lines.className = 'nx-exam-lines';

    function addLine(label, text) {
      var p = document.createElement('p');
      p.className = 'nx-exam-line';
      var b = document.createElement('strong');
      b.textContent = label + ': ';
      p.appendChild(b);
      p.appendChild(document.createTextNode(text));
      lines.appendChild(p);
    }

    if (phase === 'exam') {
      var preset = presetById(selectedPreset);
      addLine('Focus', 'Paper day — eat ' + preset.name + ' (' + preset.detail + ') ' +
        '2-2.5 hours before the ' + examTime + ' paper. Carry a water bottle + a banana for after the paper.');
      addLine('Breakfast', preset.name + ' — ' + preset.calories + ' kcal · ' + fmt(preset.protein) +
        'g protein. ' + preset.note);
      addLine('Lunch (after the paper)', 'Proper thali — dal, rice, roti, paneer or chicken. You earned it.');
      addLine('Dinner', 'Normal dinner, early sleep — tomorrow is another paper, probably.');
      addLine('Sleep', '9:30 PM - 6:00 AM (8.5 hrs)');
      addLine('Guardrail', 'No new food today. No energy drinks. Reach the hall 30 minutes early.');
    } else {
      var ph = PHASES[phase];
      addLine('Phase', ph.label + ' — ' + ph.focus);
      addLine('Breakfast', ph.breakfast);
      addLine('Lunch', ph.lunch);
      addLine('Dinner', ph.dinner);
      addLine('Sleep', ph.sleep);
      addLine('Guardrail', ph.tip);
    }

    card.appendChild(lines);
    return card;
  }

  function renderPlan() {
    if (!dateInput || !dateInput.value) return;
    var examDate = dateOnly(new Date(dateInput.value + 'T00:00:00'));
    var today = dateOnly(new Date());
    var daysLeft = Math.round((examDate - today) / 86400000);
    var length = parseInt(lengthSelect.value, 10) || 7;

    planWrap.innerHTML = '';

    if (daysLeft < 0) {
      planNote.textContent = 'That exam date is in the past - pick a future date.';
      return;
    }

    var planDays = Math.min(daysLeft + 1, length);
    if (daysLeft + 1 > length) {
      planNote.textContent = 'Your exam is ' + (daysLeft + 1) + ' days away, but you picked a ' + length +
        '-day plan - showing the last ' + length + ' days before the paper (the days that matter most).';
    } else {
      planNote.textContent = 'Plan from today (' + formatDate(today) + ') to exam day (' +
        formatDate(examDate) + ') — ' + planDays + ' days, ' + timeSelect.value + ' paper.';
    }

    var startOffset = (daysLeft + 1) - planDays;
    for (var i = 0; i < planDays; i++) {
      var d = new Date(today);
      d.setDate(d.getDate() + startOffset + i);
      var left = daysLeft - (startOffset + i);
      planWrap.appendChild(dayCard(d, left, timeSelect.value));
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    dateInput = document.getElementById('nxExamDate');
    lengthSelect = document.getElementById('nxExamLength');
    timeSelect = document.getElementById('nxExamTime');
    presetWrap = document.getElementById('nxExamPresets');
    planWrap = document.getElementById('nxExamPlan');
    planNote = document.getElementById('nxExamNote');
    generateBtn = document.getElementById('nxGeneratePlanBtn');
    if (!dateInput || !planWrap) return;

    var saved = loadSaved();
    var defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 7);
    var iso = function (d) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
    };

    if (saved) {
      dateInput.value = saved.date;
      if (saved.length) lengthSelect.value = String(saved.length);
      if (saved.time) timeSelect.value = saved.time;
      if (saved.preset) selectedPreset = saved.preset;
    } else {
      dateInput.value = iso(defaultDate);
    }

    if (generateBtn) {
      generateBtn.addEventListener('click', function () {
        savePlan(dateInput.value, lengthSelect.value, timeSelect.value, selectedPreset);
        renderPlan();
        showToast('Exam plan generated!');
      });
    }
    if (lengthSelect) lengthSelect.addEventListener('change', renderPlan);
    if (timeSelect) timeSelect.addEventListener('change', renderPlan);
    if (dateInput) dateInput.addEventListener('change', renderPlan);

    renderPresets();
    renderPlan();
  });
})();
