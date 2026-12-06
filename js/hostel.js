/**
 * NutriCalix Hostel No-Cook Recipes.
 *
 * Kettle / microwave-only recipes (or no equipment at all), each from
 * 5 ingredients or fewer, with macros + cost. Filter by equipment,
 * by budget, or to high-protein recipes only.
 *
 * All values are typical per-serving estimates, not lab measurements.
 * "Kettle" recipes use a basic electric kettle (boiling water / a hot
 * plate surface); nothing here needs a stove or a full kitchen.
 */
(function () {
  'use strict';

  var RECIPES = [
    { id: 'h1', name: 'Sattu Drink', equip: 'none', equipLabel: 'No equipment', time: '2 min', cost: 15, calories: 180, protein: 9, carbs: 26, fat: 2, ingredients: ['Sattu (4 tbsp)', 'Water (1 glass)', 'Lemon (half)', 'Salt (a pinch)', 'Roasted jeera (a pinch)'], steps: ['Mix sattu into the water, no lumps.', 'Squeeze in the lemon, add salt and jeera.', 'Stir and drink. Add ice in summer.'] },
    { id: 'h2', name: 'Peanut Chaat', equip: 'none', equipLabel: 'No equipment', time: '5 min', cost: 15, calories: 240, protein: 10, carbs: 14, fat: 15, ingredients: ['Roasted peanuts (50g)', 'Onion (1 small, chopped)', 'Tomato (1 small, chopped)', 'Lemon juice', 'Chaat masala'], steps: ['Mix peanuts, onion and tomato in a bowl.', 'Squeeze lemon over it, sprinkle chaat masala.', 'Eat within 15 minutes so it stays crunchy.'] },
    { id: 'h3', name: 'Curd Oats', equip: 'none', equipLabel: 'No equipment', time: '5 min', cost: 30, calories: 320, protein: 12, carbs: 48, fat: 7, ingredients: ['Oats (50g)', 'Curd (150g)', 'Banana (1)', 'Honey (1 tsp)', 'Chia seeds (1 tsp)'], steps: ['Mix oats into the curd.', 'Leave 5 minutes so the oats soften.', 'Top with sliced banana, honey and chia.'] },
    { id: 'h4', name: 'Kettle Egg Bhurji', equip: 'kettle', equipLabel: 'Kettle', time: '8 min', cost: 22, calories: 210, protein: 13, carbs: 5, fat: 14, ingredients: ['Eggs (2)', 'Onion (half, chopped)', 'Tomato (half, chopped)', 'Salt', 'Green chilli (1)'], steps: ['Heat a little water in the kettle, crack the eggs into a steel bowl.', 'Scramble the eggs in the hot kettle base with onion, tomato and chilli.', 'Cook 3-4 minutes till set, season with salt.'] },
    { id: 'h5', name: 'Microwave Mug Khichdi', equip: 'microwave', equipLabel: 'Microwave', time: '12 min', cost: 20, calories: 340, protein: 12, carbs: 55, fat: 7, ingredients: ['Rice (40g)', 'Moong dal (40g)', 'Salt', 'Turmeric (a pinch)', 'Ghee (1 tsp)'], steps: ['Wash rice and dal, put in a big mug with 1.5 cups water.', 'Microwave 8 minutes, stir, then 4 more minutes.', 'Rest 2 minutes, add ghee and salt.'] },
    { id: 'h6', name: 'Banana Peanut Butter Toast', equip: 'none', equipLabel: 'No equipment', time: '3 min', cost: 30, calories: 350, protein: 10, carbs: 52, fat: 11, ingredients: ['Bread (2 slices)', 'Peanut butter (2 tbsp)', 'Banana (1)', 'Honey (1 tsp)'], steps: ['Spread peanut butter on both slices.', 'Top with banana slices and a drizzle of honey.', 'Eat immediately - it goes soggy in 10 minutes.'] },
    { id: 'h7', name: 'Sprouts Bhel', equip: 'none', equipLabel: 'No equipment', time: '5 min', cost: 18, calories: 180, protein: 9, carbs: 24, fat: 4, ingredients: ['Moong sprouts (1 bowl)', 'Onion (half, chopped)', 'Tomato (half, chopped)', 'Lemon juice', 'Sev (small handful)'], steps: ['Mix sprouts, onion and tomato.', 'Squeeze lemon over it.', 'Top with sev just before eating.'] },
    { id: 'h8', name: 'Kettle Maggi + Egg', equip: 'kettle', equipLabel: 'Kettle', time: '8 min', cost: 30, calories: 380, protein: 12, carbs: 48, fat: 14, ingredients: ['Maggi (1 pack)', 'Egg (1)', 'Onion (half, chopped)', 'Green chilli (1)'], steps: ['Boil water in the kettle, cook Maggi with the tastemaker.', 'Beat the egg in and stir for 1 minute.', 'Top with onion and chilli.'] },
    { id: 'h9', name: 'Microwave Soya Chunks', equip: 'microwave', equipLabel: 'Microwave', time: '10 min', cost: 18, calories: 220, protein: 24, carbs: 16, fat: 5, ingredients: ['Soya chunks (50g)', 'Onion (half, chopped)', 'Tomato (half, chopped)', 'Garam masala (1 tsp)', 'Oil (1 tsp)'], steps: ['Soak soya chunks in hot water 5 minutes, squeeze dry.', 'Microwave with onion, tomato, masala and oil for 4 minutes.', 'Stir and microwave 2 more minutes.'] },
    { id: 'h10', name: 'Curd + Muesli Bowl', equip: 'none', equipLabel: 'No equipment', time: '2 min', cost: 35, calories: 300, protein: 11, carbs: 42, fat: 8, ingredients: ['Muesli (50g)', 'Curd (150g)', 'Banana (half)', 'Mixed nuts (small handful)'], steps: ['Pour curd over the muesli.', 'Top with banana and nuts.', 'Eat straight away.'] },
    { id: 'h11', name: 'Kettle Corn Chaat', equip: 'kettle', equipLabel: 'Kettle', time: '6 min', cost: 25, calories: 190, protein: 6, carbs: 30, fat: 5, ingredients: ['Sweet corn (1 cup)', 'Butter (1 tsp)', 'Lemon juice', 'Salt', 'Chaat masala'], steps: ['Boil corn in the kettle 4-5 minutes, drain.', 'Toss with butter, salt and chaat masala.', 'Finish with lemon juice.'] },
    { id: 'h12', name: 'Microwave Mug Omelette', equip: 'microwave', equipLabel: 'Microwave', time: '4 min', cost: 30, calories: 230, protein: 15, carbs: 4, fat: 16, ingredients: ['Eggs (2)', 'Cheese (1 slice, torn)', 'Tomato (half, chopped)', 'Salt'], steps: ['Beat eggs with salt in a mug.', 'Stir in cheese and tomato.', 'Microwave 2 minutes, stir, 1 more minute till set.'] }
  ];

  var equipFilter = 'all';
  var costFilter = 'any';
  var highProteinOnly = false;

  var listWrap = null;
  var countLine = null;

  function fmt(n) {
    return (Math.round(n * 10) / 10).toString();
  }

  function matches(r) {
    if (equipFilter !== 'all' && r.equip !== equipFilter) return false;
    if (costFilter !== 'any' && r.cost > parseInt(costFilter, 10)) return false;
    if (highProteinOnly && r.protein < 12) return false;
    return true;
  }

  function render() {
    var shown = RECIPES.filter(matches);
    listWrap.innerHTML = '';

    if (shown.length === 0) {
      countLine.textContent = 'No recipe matches these filters - try loosening the budget or the protein filter.';
      return;
    }
    countLine.textContent = 'Showing ' + shown.length + ' of ' + RECIPES.length + ' recipes.';

    shown.forEach(function (r) {
      var card = document.createElement('div');
      card.className = 'glass-card nx-recipe-card';

      var head = document.createElement('div');
      head.className = 'nx-recipe-head';
      var name = document.createElement('h3');
      name.style.margin = '0';
      name.style.fontSize = '1.1rem';
      name.textContent = r.name;
      head.appendChild(name);
      var equip = document.createElement('span');
      equip.className = 'nx-gl-badge nx-gl-low';
      equip.textContent = r.equipLabel;
      head.appendChild(equip);
      card.appendChild(head);

      var meta = document.createElement('p');
      meta.className = 'nx-recipe-meta';
      meta.textContent = r.time + ' · about ₹' + r.cost + ' · ' + r.ingredients.length +
        ' ingredients · ' + r.calories + ' kcal · ' + fmt(r.protein) + 'g P · ' +
        fmt(r.carbs) + 'g C · ' + fmt(r.fat) + 'g F';
      card.appendChild(meta);

      var ingTitle = document.createElement('p');
      ingTitle.className = 'nx-recipe-sub';
      ingTitle.textContent = 'Ingredients';
      card.appendChild(ingTitle);
      var ingList = document.createElement('ul');
      ingList.className = 'nx-ing-list';
      r.ingredients.forEach(function (ing) {
        var li = document.createElement('li');
        li.textContent = ing;
        ingList.appendChild(li);
      });
      card.appendChild(ingList);

      var stepTitle = document.createElement('p');
      stepTitle.className = 'nx-recipe-sub';
      stepTitle.textContent = 'How to make it';
      card.appendChild(stepTitle);
      var steps = document.createElement('ol');
      steps.className = 'nx-steps';
      r.steps.forEach(function (s) {
        var li = document.createElement('li');
        li.textContent = s;
        steps.appendChild(li);
      });
      card.appendChild(steps);

      listWrap.appendChild(card);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    listWrap = document.getElementById('nxHostelList');
    countLine = document.getElementById('nxHostelCount');
    if (!listWrap) return;

    var chips = Array.prototype.slice.call(document.querySelectorAll('.nx-hostel-chip'));
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        equipFilter = chip.getAttribute('data-equip');
        chips.forEach(function (c) {
          c.classList.toggle('active', c === chip);
        });
        render();
      });
    });

    var costSelect = document.getElementById('nxHostelCost');
    if (costSelect) {
      costSelect.addEventListener('change', function () {
        costFilter = costSelect.value;
        render();
      });
    }

    var proteinToggle = document.getElementById('nxHostelProtein');
    if (proteinToggle) {
      proteinToggle.addEventListener('change', function () {
        highProteinOnly = proteinToggle.checked;
        render();
      });
    }

    render();
  });
})();
