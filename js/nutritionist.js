/**
 * NutriCalix AI Voice Nutritionist.
 *
 * Health and nutrition questions are sent to NutriCalix's own server
 * endpoint (POST /api/nutritionist), which calls Google Gemini with a
 * nutrition-only system prompt. The API key lives only in the server's
 * environment variables - visitors never enter anything.
 *
 * Anything that is not a health or nutrition question is not answered
 * at all: the page shows exactly "You can only ask nutrients-related
 * questions here."
 *
 * If the live service is unavailable, the built-in rule-based answers
 * below (NutriCalix's own food data) are shown as a clearly labelled
 * predefined fallback. Nothing here is medical advice.
 *
 * Voice input uses the browser Web Speech API (SpeechRecognition, with the
 * webkit prefix). If the browser has no speech recognition, the mic button
 * explains that and text chat keeps working. Spoken replies use
 * speechSynthesis and can be switched off with the toggle.
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Knowledge base.
  // Preset dishes mirror FOOD_DATABASE in js/app.js exactly (same macros and
  // assessments). Indian foods are typical per-serving values for a home
  // portion; they are estimates, not lab measurements.
  // verdict: 'healthy' | 'moderate' | 'occasional'
  // ---------------------------------------------------------------------------
  var KNOWLEDGE = [
    // --- NutriCalix scanner presets (from js/app.js) ---
    { name: 'Grilled Chicken Rice', aliases: ['chicken rice', 'grilled chicken rice'], calories: 620, protein: 32, carbs: 72, fat: 20, fiber: 4, verdict: 'moderate', note: 'Good protein but relatively high in calories and simple carbohydrates.' },
    { name: 'Avocado Toast with Poached Egg', aliases: ['avocado toast', 'avocado'], calories: 410, protein: 18, carbs: 34, fat: 22, fiber: 7, verdict: 'healthy', note: 'Rich in heart-healthy monounsaturated fats, dietary fiber, and choline.' },
    { name: 'Paneer Tikka Protein Bowl', aliases: ['paneer tikka', 'paneer tikka bowl'], calories: 540, protein: 28, carbs: 42, fat: 26, fiber: 6, verdict: 'healthy', note: 'Excellent vegetarian protein, calcium, and antioxidant-rich bell peppers.' },
    { name: 'Grilled Salmon & Quinoa', aliases: ['salmon', 'salmon quinoa', 'quinoa'], calories: 580, protein: 42, carbs: 38, fat: 24, fiber: 5, verdict: 'healthy', note: 'Superior lean protein and high concentration of Omega-3 fatty acids.' },
    { name: 'Mediterranean Chickpea Salad', aliases: ['chickpea salad', 'green salad', 'salad bowl'], calories: 320, protein: 14, carbs: 45, fat: 9, fiber: 11, verdict: 'healthy', note: 'Low calorie density with exceptional gut-friendly fiber.' },
    // --- Common Indian foods (typical home serving) ---
    { name: 'Dal Tadka (1 bowl)', aliases: ['dal', 'dal tadka', 'lentil'], calories: 180, protein: 9, carbs: 24, fat: 6, fiber: 7, verdict: 'healthy', note: 'Lentils give high fibre and good plant protein for very few calories.' },
    { name: 'Steamed Rice (1 cup)', aliases: ['rice', 'steamed rice', 'white rice'], calories: 205, protein: 4, carbs: 45, fat: 0.4, fiber: 1, verdict: 'moderate', note: 'Mostly carbs - fine in a measured portion, better with dal and sabzi.' },
    { name: 'Jeera Rice (1 cup)', aliases: ['jeera rice'], calories: 220, protein: 4, carbs: 46, fat: 2, fiber: 1, verdict: 'moderate', note: 'Similar to plain rice; watch the portion if calories matter.' },
    { name: 'Roti / Chapati (1 pc)', aliases: ['roti', 'chapati', 'chapatti'], calories: 70, protein: 3, carbs: 15, fat: 0.4, fiber: 2, verdict: 'healthy', note: 'Whole-wheat roti is one of the best everyday carb choices.' },
    { name: 'Paneer (100g)', aliases: ['paneer'], calories: 265, protein: 18, carbs: 3.6, fat: 20, fiber: 0, verdict: 'moderate', note: 'Protein-rich but high in saturated fat - enjoy in moderation.' },
    { name: 'Chicken Curry (1 serving)', aliases: ['chicken curry', 'chicken'], calories: 290, protein: 28, carbs: 8, fat: 16, fiber: 1, verdict: 'healthy', note: 'High-protein and filling; keep the oil and gravy in check.' },
    { name: 'Boiled Egg (1)', aliases: ['egg', 'boiled egg', 'anda'], calories: 78, protein: 6, carbs: 0.6, fat: 5, fiber: 0, verdict: 'healthy', note: 'Complete protein in a small package - great for breakfast.' },
    { name: 'Curd / Dahi (100g)', aliases: ['curd', 'dahi', 'yogurt', 'yoghurt'], calories: 60, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0, verdict: 'healthy', note: 'Probiotics plus protein - good with almost any Indian meal.' },
    { name: 'Mixed Veg Salad (1 bowl)', aliases: ['salad', 'mixed salad', 'veg salad'], calories: 80, protein: 2, carbs: 12, fat: 3, fiber: 4, verdict: 'healthy', note: 'High volume, low calories - eat a bowl before the main course.' },
    { name: 'Rajma (1 bowl)', aliases: ['rajma', 'kidney beans'], calories: 230, protein: 11, carbs: 36, fat: 3, fiber: 8, verdict: 'healthy', note: 'Beans plus rice make a complete protein - a classic for a reason.' },
    { name: 'Chole (1 bowl)', aliases: ['chole', 'chickpeas', 'chana'], calories: 260, protein: 11, carbs: 38, fat: 6, fiber: 8, verdict: 'healthy', note: 'Fibre-rich and filling; go easy on the extra oil and bhature.' },
    { name: 'Idli (2 pcs)', aliases: ['idli'], calories: 120, protein: 3, carbs: 26, fat: 0.5, fiber: 1, verdict: 'healthy', note: 'Steamed and light - one of the best breakfast options.' },
    { name: 'Plain Dosa (1)', aliases: ['dosa'], calories: 170, protein: 4, carbs: 30, fat: 3, fiber: 1, verdict: 'moderate', note: 'Light on its own; masala dosa with potato and butter adds up fast.' },
    { name: 'Samosa (1)', aliases: ['samosa'], calories: 260, protein: 4, carbs: 32, fat: 13, fiber: 1, verdict: 'occasional', note: 'Deep-fried and salty - tasty, but an occasional treat, not a daily food.' },
    { name: 'Poha (1 plate)', aliases: ['poha'], calories: 240, protein: 5, carbs: 44, fat: 4, fiber: 2, verdict: 'healthy', note: 'Light, easy to digest, and good with peanuts and curry leaves.' },
    { name: 'Upma (1 plate)', aliases: ['upma'], calories: 250, protein: 5, carbs: 42, fat: 5, fiber: 2, verdict: 'healthy', note: 'Add vegetables and peanuts to lift the fibre and protein.' },
    { name: 'Butter Chicken (1 serving)', aliases: ['butter chicken'], calories: 490, protein: 30, carbs: 14, fat: 36, fiber: 1, verdict: 'occasional', note: 'High protein, but the butter and cream make it very calorie-dense.' },
    { name: 'Chicken Biryani (1 plate)', aliases: ['biryani', 'chicken biryani'], calories: 550, protein: 26, carbs: 68, fat: 20, fiber: 2, verdict: 'moderate', note: 'Filling and protein-rich, but a full plate is a big share of the day.' },
    { name: 'Greek Yogurt (100g)', aliases: ['greek yogurt', 'greek yoghurt'], calories: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0, verdict: 'healthy', note: 'One of the best protein-per-calorie foods in the list.' },
    { name: 'Almonds (30g)', aliases: ['almond', 'almonds', 'badam'], calories: 170, protein: 6, carbs: 6, fat: 15, fiber: 3.5, verdict: 'healthy', note: 'Healthy fats and crunch - a small handful is enough.' },
    { name: 'Banana (1)', aliases: ['banana', 'kela'], calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3, verdict: 'healthy', note: 'Quick energy and potassium - great pre-workout.' },
    { name: 'Apple (1)', aliases: ['apple', 'seb'], calories: 95, protein: 0.5, carbs: 25, fat: 0.3, fiber: 4, verdict: 'healthy', note: 'Fibre-rich and filling for under 100 calories.' },
    { name: 'Milk (1 glass, 200ml)', aliases: ['milk', 'doodh'], calories: 120, protein: 6, carbs: 9, fat: 5, fiber: 0, verdict: 'healthy', note: 'Simple protein and calcium - full-cream adds more fat.' },
    { name: 'Oats (1 bowl, cooked)', aliases: ['oats', 'oatmeal'], calories: 150, protein: 5, carbs: 27, fat: 3, fiber: 4, verdict: 'healthy', note: 'Slow-release carbs that keep you full till lunch.' },
    { name: 'Sambar (1 bowl)', aliases: ['sambar'], calories: 150, protein: 7, carbs: 22, fat: 4, fiber: 5, verdict: 'healthy', note: 'Dal and vegetables in one bowl - a South Indian staple for a reason.' },
    { name: 'Rasam (1 bowl)', aliases: ['rasam'], calories: 60, protein: 2, carbs: 10, fat: 1, fiber: 1, verdict: 'healthy', note: 'Light, peppery and easy on the stomach.' }
  ];

  var VERDICT_LABEL = {
    healthy: 'Healthy',
    moderate: 'Moderate',
    occasional: 'Occasional treat'
  };

  // ---------------------------------------------------------------------------
  // Matching and formatting helpers
  // ---------------------------------------------------------------------------
  function findFood(text) {
    var lower = ' ' + text.toLowerCase() + ' ';
    var best = null;
    var bestLen = 0;
    KNOWLEDGE.forEach(function (food) {
      var names = [food.name.toLowerCase()].concat(food.aliases);
      names.forEach(function (alias) {
        if (lower.indexOf(alias) !== -1 && alias.length > bestLen) {
          best = food;
          bestLen = alias.length;
        }
      });
    });
    return best;
  }

  function formatMacros(food) {
    return food.calories + ' kcal, ' + food.protein + 'g protein, ' +
      food.carbs + 'g carbs, ' + food.fat + 'g fat, ' + food.fiber + 'g fiber';
  }

  function foodReply(food) {
    return food.name + ' - ' + formatMacros(food) + '.\n' +
      'Verdict: ' + VERDICT_LABEL[food.verdict] + ' - ' + food.note;
  }

  function topProtein(count) {
    return KNOWLEDGE.slice().sort(function (a, b) {
      return b.protein - a.protein;
    }).slice(0, count);
  }

  function lowCarbPicks(count) {
    return KNOWLEDGE.filter(function (f) {
      return f.carbs <= 15 && f.verdict === 'healthy';
    }).sort(function (a, b) {
      return a.carbs - b.carbs;
    }).slice(0, count);
  }

  function getTodayTotals() {
    if (typeof NutriCalixStore !== 'undefined') {
      return NutriCalixStore.getTotals();
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // Rule-based brain
  // ---------------------------------------------------------------------------
  function answerQuestion(rawText) {
    var q = (rawText || '').trim();
    var text = q.toLowerCase();
    if (!q) return 'Please type or say a food question - for example, "calories in chicken rice?"';

    // Greetings
    if (/\b(hi|hii+|hello|hey|namaste|good (morning|afternoon|evening)|yo)\b/.test(text)) {
      return 'Hello! I am your NutriCalix nutritionist. Ask me about a food - ' +
        'for example "Is paneer healthy?", "Calories in biryani?" - or say ' +
        '"what have I eaten today?" to hear your totals so far.';
    }

    // Thanks
    if (/\b(thank|thanks|shukriya|dhanyavad)\b/.test(text)) {
      return 'You are welcome! Anything else about your food today?';
    }

    // Help / what can you do
    if (/\b(help|what can you|how do you work|options)\b/.test(text)) {
      return 'Here is what I can do:\n' +
        '- Calories and macros in a food: "calories in dosa?"\n' +
        '- Is a food healthy: "is samosa healthy?"\n' +
        '- High-protein foods: "what should I eat for protein?"\n' +
        '- Low-carb dinner ideas: "suggest a low-carb dinner"\n' +
        '- Your day so far: "what have I eaten today?"';
    }

    // Today's totals (from the shared daily log)
    if (/\b(today|eaten|ate|my (day|total|totals|intake|diet|food)|dashboard|how much.*(eaten|ate|calories.*today))\b/.test(text)) {
      var totals = getTodayTotals();
      if (!totals) {
        return 'I cannot read today\'s log on this page. Open the Food Scanner dashboard ' +
          'to see your logged meals - then come back and ask me again.';
      }
      var remainingCal = Math.max(0, 2200 - totals.calories);
      var remainingPro = Math.max(0, 120 - totals.protein);
      var reply = 'So far today you have logged ' + totals.calories + ' kcal, ' +
        totals.protein + 'g protein, ' + totals.carbs + 'g carbs and ' +
        totals.fat + 'g fat.\n' +
        'Daily target is 2200 kcal and 120g protein, so you have about ' +
        remainingCal + ' kcal and ' + remainingPro + 'g protein left.';
      if (remainingPro > 40) {
        reply += '\nProtein is still low - a paneer tikka bowl or chicken curry would help close the gap.';
      } else if (remainingCal < 300) {
        reply += '\nYou are nearly at your calorie target - keep dinner light, like a salad or rasam with vegetables.';
      }
      return reply;
    }

    // Low-carb dinner
    if (/low[- ]?carb/.test(text)) {
      var picks = lowCarbPicks(4);
      var lines = picks.map(function (f) {
        return '- ' + f.name + ' (' + formatMacros(f) + ')';
      }).join('\n');
      return 'Low-carb dinner ideas from my food data:\n' + lines +
        '\nA simple plate: grilled chicken curry with a big salad and curd - ' +
        'high protein, low carbs, and it keeps you full.';
    }

    // High protein
    if (/\bprotein\b/.test(text)) {
      var top = topProtein(5);
      var list = top.map(function (f) {
        return '- ' + f.name + ': ' + f.protein + 'g protein (' + f.calories + ' kcal)';
      }).join('\n');
      return 'Top protein foods in my data:\n' + list +
        '\nFor vegetarians, paneer tikka, Greek yogurt and dal with rajma are the best bets.';
    }

    // "Is X healthy?" / "should I eat X?"
    var food = findFood(text);
    if (/\b(healthy|good for me|should i eat|is .* good|bad for me|unhealthy)\b/.test(text) && food) {
      return food.name + ' - Verdict: ' + VERDICT_LABEL[food.verdict] + '.\n' +
        food.note + '\nMacros: ' + formatMacros(food) + '.';
    }

    // "Calories in X?" / "how many calories"
    if (/\b(calor|kcal|macros|nutrition)\b/.test(text) && food) {
      return foodReply(food);
    }

    // Suggest a meal (breakfast / lunch / dinner / general)
    if (/\b(suggest|recommend|what should i (eat|have)|idea for|dinner|lunch|breakfast|meal)\b/.test(text)) {
      var totalsNow = getTodayTotals();
      var needProtein = totalsNow ? (120 - totalsNow.protein) : 60;
      if (/dinner/.test(text)) {
        return 'For dinner tonight, try grilled salmon with quinoa (580 kcal, 42g protein) ' +
          'if you want something light and high-protein, or dal tadka with 2 rotis and salad ' +
          '(about 400 kcal) for a lighter vegetarian plate.';
      }
      if (/breakfast/.test(text)) {
        return 'For breakfast: idli with sambar (light, about 270 kcal for 2 idlis with a bowl of sambar), ' +
          'or oats with banana, or a boiled egg with roti if you want more protein.';
      }
      if (needProtein > 40) {
        return 'You still need a good amount of protein today. Try the paneer tikka protein bowl ' +
          '(540 kcal, 28g protein) or grilled chicken rice (620 kcal, 32g protein) - ' +
          'both are already in the Food Scanner if you want to log them.';
      }
      return 'A balanced plate: grilled chicken curry with rice and salad, or paneer tikka with ' +
        'roti and curd. Tell me "low-carb" if you want a lighter option.';
    }

    // Bare food name (or "what is X?")
    if (food) {
      return foodReply(food);
    }

    // Fallback
    return 'I only know the foods in NutriCalix\'s own data, so I could not find that one. ' +
      'Try one of these:\n' +
      '- "Calories in chicken biryani?"\n' +
      '- "Is dosa healthy?"\n' +
      '- "What should I eat for protein?"\n' +
      '- "Suggest a low-carb dinner"\n' +
      '- "What have I eaten today?"';
  }

  // ---------------------------------------------------------------------------
  // Chat UI
  // ---------------------------------------------------------------------------
  var chatLog = null;
  var chatInput = null;
  var sendBtn = null;
  var micBtn = null;
  var micHint = null;
  var voiceToggle = null;
  var recognition = null;
  var listening = false;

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

  function addMessage(text, who) {
    var bubble = document.createElement('div');
    bubble.className = 'nx-msg nx-msg-' + who;
    bubble.textContent = text; // textContent, never innerHTML: user input stays inert.
    chatLog.appendChild(bubble);
    chatLog.scrollTop = chatLog.scrollHeight;
    return bubble;
  }

  function speak(text) {
    if (!voiceToggle || !voiceToggle.checked) return;
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.95;
      utter.lang = 'en-IN';
      var voices = window.speechSynthesis.getVoices() || [];
      var preferred = null;
      voices.forEach(function (v) {
        if (!preferred && v.lang && v.lang.toLowerCase().indexOf('en-in') === 0) preferred = v;
      });
      if (!preferred) {
        voices.forEach(function (v) {
          if (!preferred && v.lang && v.lang.toLowerCase().indexOf('en') === 0) preferred = v;
        });
      }
      if (preferred) utter.voice = preferred;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      // Speaking is a bonus - chat still works without it.
    }
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
  }

  var DECLINE_MESSAGE = 'You can only ask nutrients-related questions here.';

  // Client-side guard: only health / nutrition questions are sent to the
  // API at all. Anything else gets the exact decline message and no
  // answer. The server's system prompt enforces the same rule, so an
  // off-topic question is declined even if it slips past this list.
  var NUTRITION_KEYWORDS = [
    'calorie', 'calories', 'kcal', 'protein', 'carb', 'carbs', 'fat', 'fats',
    'fiber', 'fibre', 'nutrient', 'nutrients', 'nutrition', 'vitamin',
    'mineral', 'diet', 'meal', 'meals', 'breakfast', 'lunch', 'dinner',
    'snack', 'eat', 'eaten', 'eating', 'food', 'foods', 'healthy', 'health',
    'weight', 'bmi', 'fasting', 'fast', 'hungry', 'hunger', 'recipe',
    'cook', 'cooking', 'ingredient', 'ingredients', 'sugar', 'salt',
    'sodium', 'cholesterol', 'hydration', 'water', 'macro', 'macros',
    'glycemic', 'glycaemic', 'diabetes', 'blood pressure', 'allergy',
    'allergic', 'pregnant', 'pregnancy', 'fever', 'pain', 'stomach',
    'digestion', 'muscle', 'energy', 'thirsty', 'vegetarian', 'vegan',
    'keto', 'portion', 'serving', 'plate', 'thali', 'mess', 'canteen',
    'hostel food', 'good for me', 'bad for me', 'should i eat',
    'what have i eaten', 'my totals', 'my intake'
  ];

  function isNutritionQuestion(text) {
    var lower = ' ' + text.toLowerCase() + ' ';
    for (var i = 0; i < NUTRITION_KEYWORDS.length; i++) {
      if (lower.indexOf(NUTRITION_KEYWORDS[i]) !== -1) return true;
    }
    // Any food NutriCalix already knows about counts as nutrition.
    return !!findFood(text);
  }

  function isTodayTotalsQuestion(text) {
    return /\b(today|eaten|ate|my (day|total|totals|intake|diet|food)|dashboard)\b/i.test(text);
  }

  function askServer(question) {
    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = controller
      ? setTimeout(function () { controller.abort(); }, 30000)
      : null;
    return Promise.resolve().then(function () {
      return fetch('/api/nutritionist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question }),
        signal: controller ? controller.signal : undefined
      });
    }).then(function (response) {
      if (timer) clearTimeout(timer);
      if (!response.ok) throw new Error('AI service unavailable');
      return response.json();
    }).then(function (data) {
      if (!data || typeof data.answer !== 'string' || !data.answer.trim()) {
        throw new Error('Empty answer');
      }
      return data.answer.trim();
    });
  }

  function sendQuestion(text) {
    var question = (text !== undefined ? text : chatInput.value).trim();
    if (!question) return;
    stopSpeaking();
    addMessage(question, 'user');
    chatInput.value = '';

    // Off-topic: no answer at all, only the exact decline message.
    if (!isNutritionQuestion(question)) {
      setTimeout(function () {
        addMessage(DECLINE_MESSAGE, 'bot');
        speak(DECLINE_MESSAGE);
      }, 250);
      return;
    }

    // "What have I eaten today?" is answered from this device's own log,
    // which the server cannot see.
    if (isTodayTotalsQuestion(question)) {
      var localReply = answerQuestion(question);
      setTimeout(function () {
        addMessage(localReply, 'bot');
        speak(localReply);
      }, 350);
      return;
    }

    var thinking = addMessage('Thinking...', 'bot');
    sendBtn.disabled = true;

    askServer(question).then(function (answer) {
      thinking.textContent = answer;
      chatLog.scrollTop = chatLog.scrollHeight;
      speak(answer);
    }).catch(function () {
      // Live service unavailable (for example the server key is not set
      // up yet): show the predefined answers, clearly labelled.
      var fallback = answerQuestion(question);
      thinking.textContent =
        '[Predefined fallback - live AI is unavailable right now]\n' + fallback;
      chatLog.scrollTop = chatLog.scrollHeight;
      speak(fallback);
    }).then(function () {
      sendBtn.disabled = false;
    });
  }

  function setupVoice() {
    var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      micBtn.classList.add('nx-mic-unavailable');
      micBtn.title = 'Voice input is not supported in this browser - type your question instead.';
      if (micHint) {
        micHint.textContent = 'Voice input is not supported in this browser (try Chrome or Edge on desktop/Android) - typing works fine.';
      }
      micBtn.addEventListener('click', function () {
        showToast('Voice input is not supported in this browser - please type your question instead.');
      });
      return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = function (event) {
      var transcript = '';
      var isFinal = false;
      for (var i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      chatInput.value = transcript;
      if (isFinal && transcript.trim()) {
        stopListening();
        sendQuestion(transcript);
      }
    };

    recognition.onerror = function (event) {
      stopListening();
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        showToast('Microphone permission was denied - you can type your question instead.');
      } else if (event.error === 'no-speech') {
        showToast('I did not hear anything - please try again or type your question.');
      } else {
        showToast('Voice input had a problem (' + event.error + ') - typing works fine.');
      }
    };

    recognition.onend = function () {
      stopListening();
    };

    micBtn.addEventListener('click', function () {
      if (listening) {
        stopListening();
      } else {
        startListening();
      }
    });
  }

  function startListening() {
    try {
      recognition.start();
      listening = true;
      micBtn.classList.add('nx-mic-listening');
      micBtn.title = 'Listening... tap to stop';
      if (micHint) micHint.textContent = 'Listening... speak now, or tap the mic again to stop.';
    } catch (e) {
      showToast('Could not start voice input - please type your question instead.');
    }
  }

  function stopListening() {
    listening = false;
    micBtn.classList.remove('nx-mic-listening');
    micBtn.title = 'Tap to speak your question';
    if (micHint) micHint.textContent = 'Tap the mic and ask, or type below. Voice replies can be switched off above.';
    try {
      if (recognition) recognition.stop();
    } catch (e) { /* already stopped */ }
  }

  document.addEventListener('DOMContentLoaded', function () {
    chatLog = document.getElementById('nxChatLog');
    chatInput = document.getElementById('nxChatInput');
    sendBtn = document.getElementById('nxSendBtn');
    micBtn = document.getElementById('nxMicBtn');
    micHint = document.getElementById('nxMicHint');
    voiceToggle = document.getElementById('nxVoiceToggle');
    if (!chatLog || !chatInput || !sendBtn || !micBtn) return;

    sendBtn.addEventListener('click', function () { sendQuestion(); });
    chatInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') sendQuestion();
    });

    document.querySelectorAll('.nx-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        sendQuestion(chip.getAttribute('data-q') || chip.textContent);
      });
    });

    setupVoice();

    // Opening message.
    addMessage('Hello! I am your AI Voice Nutritionist. Ask me only health and ' +
      'nutrition questions - tap the mic or type below. Try "Is paneer healthy?" ' +
      'or "What have I eaten today?"', 'bot');
  });
})();
