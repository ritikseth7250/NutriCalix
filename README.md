# NutriCalix

A web application for food recognition and nutrition tracking. It estimates calories and macronutrients (protein, carbs, fat, fiber) from meal photos and helps track daily food intake.

This is an ongoing project currently in development (final submission planned after December).

## Features

- **Food Scanner**: Upload or drop a photo of a meal to analyze its nutritional content.
- **Nutritional Breakdown**: Estimates calories and macronutrients along with simple dietary tips.
- **Daily Dashboard**: Log scanned meals to track total daily calories and macros with progress bars.
- **AI Voice Nutritionist** (`nutritionist.html`): Chat with a nutritionist by voice (Web Speech API) or text. Health and nutrition questions are answered by Google Gemini through NutriCalix's own server endpoint (`api/nutritionist.js`), restricted to health and nutrition topics - anything else is declined with "You can only ask nutrients-related questions here." If the live service is unavailable, clearly labelled predefined answers from NutriCalix's own food data are shown instead. It can answer "calories in X?", "is X healthy?", "what should I eat for protein?", "suggest a low-carb dinner", and "what have I eaten today?" (reads today's log from the dashboard). If the browser has no speech recognition, text chat still works.
- **Thali Breakdown** (`thali.html`): Four Indian thali presets (North Indian Veg, South Indian, Paneer, Chicken) broken into per-item calories and macros. Tick items on/off to build your own thali; totals auto-sum against the daily target (2,200 kcal / 120g protein), and "Log thali to dashboard" adds it to today's log on the dashboard.
- **Mess / Canteen Mode** (`mess.html`): A weekly hostel mess menu (breakfast, lunch, snacks, dinner) with per-item macros, whole-day totals, the protein gap vs the 120g daily target, and a cheapest-first "what to add from outside the mess" list (soya chunks, eggs, chana...) that closes the gap. One-tap logging of a single meal or the full day into the dashboard. **The menu is clearly-labelled demo data** - the real BCET mess menu was not available, so replace the data in `js/mess.js` with the hostel's actual weekly menu to use it for real. No competitor app has a student mess mode.
- **Glycemic Load Lens** (`gl.html`): Live glycemic load (GL = GI × carbs ÷ 100) for every meal logged today, matched against a built-in Indian GI table, with a one-tap low-GL swap suggestion (e.g. white rice → jowar roti) and the GL saved. Also a "check any food" lookup and the full GI/GL table. GI values are typical published values, not lab measurements; informational only, not medical advice.
- **Budget Day Planner** (`budget.html`): Your day's protein costed in rupees - a cheapest-protein ranking (₹ per gram of protein), a "100 g protein under ₹150" plan that actually lands at about 100 g for about ₹60, a paneer → soya swap that shows the rupees saved, and what today's logged protein would cost at the cheapest vs the priciest source. Prices are typical Dec 2026 retail prices and vary by city and shop.
- **Tiffin Planner** (`tiffin.html`): Plan tomorrow's dabba - tick 3-4 items from 16 tiffin foods, see live totals (macros + cost), which items survive 4 hours without a fridge (and which to eat first, within 2 hours), three one-tap preset dabbas, and "Log tiffin to dashboard" into today's log. All values are typical per-serving estimates.
- **Canteen Dashboard** (`canteen.html`): The canteen's own page - today's canteen menu ranked by a health score computed in the app from each item's macros (formula shown on the page), the cheapest high-protein pick highlighted (boiled eggs win), sort by health score / price / protein / rating, and student star ratings per item saved in localStorage. **The menu is clearly-labelled demo data** - the real BCET canteen menu was not available; a live version would need the canteen's daily menu feed.
- **Exam Mode** (`exam.html`): Pick an exam date and a 7/14-day plan length - the app generates a day-by-day plan rotating through build, taper and day-before phases, with brain-food timing for a 3-hour paper, sleep windows, stress-eating guardrails, and three exam-day breakfast presets (eat 2-2.5 hours before the paper). The plan and the chosen breakfast are saved in localStorage. General guidance only, not medical advice.
- **Hostel No-Cook Recipes** (`hostel.html`): 12 kettle / microwave-only recipes (or no equipment at all), each from 5 ingredients or fewer, with macros + cost + time. Filter by equipment (kettle / microwave / none), by budget (under ₹20 / ₹30), or to high-protein recipes only. All values are typical per-serving estimates.
- **Transparent Calculation Breakdown — "Show Your Work"** (`calc.html`): Every macro number expands to its source — IFCT 2017 table value × portion = result, worked out line by line, with the table cited. Pick any of 12 Indian foods, set the portion in grams, see the maths live, and log the result to the dashboard. Same table feeds the Scanner, Thali, Mess, Tiffin and Budget pages, so numbers agree across the app.
- **On-Device Privacy** (`privacy.html`): No account, no server, no upload — the page lists exactly what is stored in this browser (localStorage keys + sizes, live), what never leaves the device (meal photos, voice), and the honest trade-off (no sync, no backup). One-tap "erase all my data" clears every NutriCalix entry from the browser.
- **Fasting Mode** (`fasting.html`): One tap — "Fasting today" — switches the whole diary to fasting foods only (12 common fasting foods with macros, tap to log), runs a fast timer, protects the streak on a fasting day, and offers Navratri / Ekadashi / Ramzan / Monday presets plus a slow fast-breaking plate. Food customs vary by family; health warning included for diabetes, low BP, pregnancy and medicine-with-food.
- **Health Profiles** (`medical.html`): Switchable free profiles — Diabetes, PCOS, Thyroid, Anaemia (+ General) — that change daily targets, list foods to favour and watch, give swaps, and flag today's logged meals by name under the active profile. General food-level pointers only; **not medical advice, no dosage guidance, see a doctor** — stated on the page.
- **Measured Accuracy Report** (`accuracy.html`): The honest claim the app can make about itself — a 50-dish measurement log (breakfast, mains, thalis, snacks, sweets/drinks). Each dish is weighed on a kitchen scale, the app estimate is checked against the IFCT-based reference, and error % is computed live. **No accuracy figure is claimed yet — dishes show "Pending" until actually measured** (needs 2–3 days of real data collection).
- **Open-Source, Self-Hostable Academic Build** (`opensource.html`): Public repo (github.com/ritikseth7250/NutriCalix), released under the MIT License (`LICENSE`, copyright Ritik Kumar, 2026) — no build step, no dependencies, the whole app runs with one command (`python -m http.server 3000`, then open `http://localhost:3000`). The page explains what open source means for the project, the plain-HTML/CSS/JS architecture, the IFCT 2017 data sources, and how to contribute (fork, change, open a pull request). Built as a teaching artefact, not a commercial product.

### Honest scope note

Food recognition is still a demo using fixed dish presets. The nutritionist calls Google Gemini through a small serverless endpoint (`api/nutritionist.js`); the Gemini API key is read from the `GEMINI_API_KEY` environment variable on the server and never appears in this repository or in the browser, so visitors never enter a key. Until that environment variable is set, the page shows clearly labelled predefined answers instead. All calorie/macro values are typical per-serving estimates, not lab measurements, and nothing here is medical advice. The daily log is stored in the browser (localStorage, scoped to today) so the scanner, thali page and nutritionist share one log; there is no sign-in and no cloud sync.

## Project Structure

The live site is served from the repository root (Vercel serves the root files):

```
nutricalix/
├── index.html            # Landing page
├── scan.html             # Food Scanner + Daily Dashboard
├── nutritionist.html     # AI Voice Nutritionist
├── api/
│   └── nutritionist.js        # Serverless Gemini proxy (key from GEMINI_API_KEY env var)
├── thali.html            # Thali Breakdown
├── mess.html             # Mess / Canteen Mode (demo weekly menu)
├── gl.html               # Glycemic Load Lens
├── budget.html           # Budget Day Planner (Rs.-per-protein)
├── tiffin.html           # Tiffin Planner (dabba builder, 4-hour fridge check)
├── canteen.html          # Canteen Dashboard (health-score ranking, ratings)
├── exam.html             # Exam Mode (7/14-day plan, paper-day timing)
├── hostel.html           # Hostel No-Cook Recipes (kettle / microwave, ≤5 ingredients)
├── calc.html             # Transparent Calculation Breakdown (IFCT 2017 × portion, show-your-work)
├── privacy.html          # On-Device Privacy (what is stored, live sizes, one-tap erase)
├── fasting.html          # Fasting Mode (fasting foods, fast timer, presets)
├── medical.html          # Health Profiles (Diabetes / PCOS / Thyroid / Anaemia, switchable)
├── accuracy.html         # Measured Accuracy Report (50-dish measurement log, error %)
├── opensource.html       # Open Source (MIT License, self-hosting, architecture, data sources)
├── LICENSE               # MIT License (copyright Ritik Kumar, 2026)
├── css/
│   └── style.css
├── js/
│   ├── app.js                  # Scanner + dashboard logic
│   ├── nutricalix-store.js     # Shared daily log (localStorage, used by all pages)
│   ├── nutritionist.js         # Voice nutritionist chat, topic guard, predefined fallback
│   ├── nav.js                  # Features + Modes dropdowns, mobile menu
│   ├── theme.js                # Dark / light mode toggle (saved in localStorage)
│   ├── thali.js                # Thali presets, item toggles, totals, logging
│   ├── mess.js                 # Mess weekly menu (demo data), protein gap, add-ons
│   ├── gl.js                   # Indian GI table, live GL from today's log, swaps
│   ├── budget.js               # Protein price table, 100g-under-Rs.150 plan, swaps
│   ├── tiffin.js               # Tiffin items, presets, fridge-survival, logging
│   ├── canteen.js              # Canteen menu (demo data), health scores, ratings
│   ├── exam.js                 # Exam plan generator (build/taper/day-before phases)
│   ├── hostel.js               # No-cook recipes, equipment / budget / protein filters
│   ├── calc.js                 # IFCT per-100 g table, live portion maths, logging
│   ├── privacy.js              # Live localStorage inventory + one-tap erase
│   ├── fasting.js              # Fasting foods, fast timer, streak, presets
│   ├── medical.js              # Health profiles, targets, flags on today's log
│   └── accuracy.js             # 50-dish table, measurement log, live error %
├── frontend/             # Stale duplicate copy - NOT served, kept untouched
└── README.md
```

## Architecture

The app is deliberately simple: plain HTML5, CSS3 and JavaScript (ES6), no framework, no bundler, no database, no login - plus one small serverless endpoint (`api/nutritionist.js`) that proxies the AI Nutritionist to Google Gemini.

- **Pages** — `index.html` is the home page and `scan.html` is the Food Scanner + Daily Dashboard. Every other page is one feature (Thali, Mess, GL Lens, Budget, Tiffin, Canteen, Exam, Hostel, Calculation, Privacy, Fasting, Medical, Accuracy, Open Source), so each feature can be read, tested and graded on its own.
- **Shared store** — all pages log into the same daily food log through `js/nutricalix-store.js`, which keeps today's log in the browser's localStorage. There is no server, so nothing leaves the device; the trade-off is no sync and no backup.
- **One JS file per feature** — each feature page has its own script (`js/thali.js`, `js/mess.js`, `js/budget.js` …) holding that feature's data and maths, next to the page that uses it.
- **One shared food table** — the IFCT 2017 per-100 g values in `js/calc.js` feed the Scanner, Thali, Mess, Tiffin and Budget pages, so the numbers agree across the app. The Calculation page (`calc.html`) shows the working for any number: IFCT value × portion = result.
- **Styling** — a single shared stylesheet, `css/style.css`, gives every page the same theme, with a dark / light toggle in the header (choice saved in localStorage).

### Self-hosting (one command)

```bash
python -m http.server 3000
```

Then open `http://localhost:3000`. No installation or dependencies — see "Running Locally" below. The live site is served the same way from the repository root (Vercel serves the root files).

## Data sources

- **Indian Food Composition Tables (IFCT) 2017**, National Institute of Nutrition (ICMR), Hyderabad — the standard reference for Indian foods. Per-100 g values from IFCT are the base for the shared food table in `js/calc.js`.
- **Typical per-serving estimates** — where an IFCT value was not available for a dish, the app uses a typical per-serving estimate, labelled as an estimate on the page. All calorie and macro figures in this app are typical per-serving estimates, not lab measurements of the food on your plate.
- **Glycemic index values** — typical published GI values, used by the GL Lens; informational only.
- **Mess and canteen menus** — clearly-labelled demo data until the real BCET mess and canteen menus replace them (replace the data in `js/mess.js` / `js/canteen.js`).
- **Nothing here is medical advice** — for a health condition, an allergy, or a diet plan, see a doctor or a qualified dietitian. The Accuracy Report page (`accuracy.html`) only claims an accuracy figure once dishes have actually been weighed and measured.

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
