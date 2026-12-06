# NutriCalix

A web application for food recognition and nutrition tracking. It estimates calories and macronutrients (protein, carbs, fat, fiber) from meal photos and helps track daily food intake.

This is an ongoing project currently in development (final submission planned after December).

## Features

- **Food Scanner**: Upload or drop a photo of a meal to analyze its nutritional content.
- **Nutritional Breakdown**: Estimates calories and macronutrients along with simple dietary tips.
- **Daily Dashboard**: Log scanned meals to track total daily calories and macros with progress bars.
- **AI Voice Nutritionist** (`nutritionist.html`): Chat with a nutritionist by voice (Web Speech API) or text. Answers come only from NutriCalix's own food data - the scanner's dish presets plus a small list of common Indian foods. It can answer "calories in X?", "is X healthy?", "what should I eat for protein?", "suggest a low-carb dinner", and "what have I eaten today?" (reads today's log from the dashboard). If the browser has no speech recognition, text chat still works.
- **Thali Breakdown** (`thali.html`): Four Indian thali presets (North Indian Veg, South Indian, Paneer, Chicken) broken into per-item calories and macros. Tick items on/off to build your own thali; totals auto-sum against the daily target (2,200 kcal / 120g protein), and "Log thali to dashboard" adds it to today's log on the dashboard.
- **Mess / Canteen Mode** (`mess.html`): A weekly hostel mess menu (breakfast, lunch, snacks, dinner) with per-item macros, whole-day totals, the protein gap vs the 120g daily target, and a cheapest-first "what to add from outside the mess" list (soya chunks, eggs, chana...) that closes the gap. One-tap logging of a single meal or the full day into the dashboard. **The menu is clearly-labelled demo data** - the real BCET mess menu was not available, so replace the data in `js/mess.js` with the hostel's actual weekly menu to use it for real. No competitor app has a student mess mode.
- **Glycemic Load Lens** (`gl.html`): Live glycemic load (GL = GI × carbs ÷ 100) for every meal logged today, matched against a built-in Indian GI table, with a one-tap low-GL swap suggestion (e.g. white rice → jowar roti) and the GL saved. Also a "check any food" lookup and the full GI/GL table. GI values are typical published values, not lab measurements; informational only, not medical advice.
- **Budget Day Planner** (`budget.html`): Your day's protein costed in rupees - a cheapest-protein ranking (₹ per gram of protein), a "100 g protein under ₹150" plan that actually lands at about 100 g for about ₹60, a paneer → soya swap that shows the rupees saved, and what today's logged protein would cost at the cheapest vs the priciest source. Prices are typical Dec 2026 retail prices and vary by city and shop.
- **Tiffin Planner** (`tiffin.html`): Plan tomorrow's dabba - tick 3-4 items from 16 tiffin foods, see live totals (macros + cost), which items survive 4 hours without a fridge (and which to eat first, within 2 hours), three one-tap preset dabbas, and "Log tiffin to dashboard" into today's log. All values are typical per-serving estimates.
- **Canteen Dashboard** (`canteen.html`): The canteen's own page - today's canteen menu ranked by a health score computed in the app from each item's macros (formula shown on the page), the cheapest high-protein pick highlighted (boiled eggs win), sort by health score / price / protein / rating, and student star ratings per item saved in localStorage. **The menu is clearly-labelled demo data** - the real BCET canteen menu was not available; a live version would need the canteen's daily menu feed.
- **Exam Mode** (`exam.html`): Pick an exam date and a 7/14-day plan length - the app generates a day-by-day plan rotating through build, taper and day-before phases, with brain-food timing for a 3-hour paper, sleep windows, stress-eating guardrails, and three exam-day breakfast presets (eat 2-2.5 hours before the paper). The plan and the chosen breakfast are saved in localStorage. General guidance only, not medical advice.
- **Hostel No-Cook Recipes** (`hostel.html`): 12 kettle / microwave-only recipes (or no equipment at all), each from 5 ingredients or fewer, with macros + cost + time. Filter by equipment (kettle / microwave / none), by budget (under ₹20 / ₹30), or to high-protein recipes only. All values are typical per-serving estimates.

### Honest scope note

The "AI" in this project is a demo, not a real model: food recognition uses fixed dish presets, and the nutritionist is a rule-based answerer over a small built-in food list - there is no backend, no API key, and no paid service. All calorie/macro values are typical per-serving estimates, not lab measurements, and nothing here is medical advice. The daily log is stored in the browser (localStorage, scoped to today) so the scanner, thali page and nutritionist share one log; there is no sign-in and no cloud sync.

## Project Structure

The live site is served from the repository root (Vercel serves the root files):

```
nutricalix/
├── index.html            # Landing page
├── scan.html             # Food Scanner + Daily Dashboard
├── nutritionist.html     # AI Voice Nutritionist
├── thali.html            # Thali Breakdown
├── mess.html             # Mess / Canteen Mode (demo weekly menu)
├── gl.html               # Glycemic Load Lens
├── budget.html           # Budget Day Planner (Rs.-per-protein)
├── tiffin.html           # Tiffin Planner (dabba builder, 4-hour fridge check)
├── canteen.html          # Canteen Dashboard (health-score ranking, ratings)
├── exam.html             # Exam Mode (7/14-day plan, paper-day timing)
├── hostel.html           # Hostel No-Cook Recipes (kettle / microwave, ≤5 ingredients)
├── css/
│   └── style.css
├── js/
│   ├── app.js                  # Scanner + dashboard logic
│   ├── nutricalix-store.js     # Shared daily log (localStorage, used by all pages)
│   ├── nutritionist.js         # Voice nutritionist chat + rule-based brain
│   ├── thali.js                # Thali presets, item toggles, totals, logging
│   ├── mess.js                 # Mess weekly menu (demo data), protein gap, add-ons
│   ├── gl.js                   # Indian GI table, live GL from today's log, swaps
│   ├── budget.js               # Protein price table, 100g-under-Rs.150 plan, swaps
│   ├── tiffin.js               # Tiffin items, presets, fridge-survival, logging
│   ├── canteen.js              # Canteen menu (demo data), health scores, ratings
│   ├── exam.js                 # Exam plan generator (build/taper/day-before phases)
│   └── hostel.js               # No-cook recipes, equipment / budget / protein filters
├── frontend/             # Stale duplicate copy - NOT served, kept untouched
└── README.md
```

## Running Locally

No installation or dependencies required.

**Option 1: Python simple server**
```bash
python -m http.server 3000
```
Then open `http://localhost:3000` in your browser.

**Option 2: Direct file open**
Open `index.html` directly in any browser.

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES6)

## Future Work

- Backend integration for real-time model inference
- Export daily food intake reports
- Multi-dish plate support
