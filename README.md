# DOL Worker Classification Checker — FLSA 2026 Final Rule (91 FR 75646, effective Jan 22, 2027)

Free interactive checker for whether a worker is an employee or an independent contractor under the U.S. Department of Labor's 2026 final rule: the economic reality test with two core factors (the nature and degree of control over the work; the worker's opportunity for profit or loss based on initiative and/or investment) and three other factors (skill required, degree of permanence, integrated unit of production), plus the rule-wide actual-practice principle. 18 questions → misclassification risk score (0–100), factor-by-factor result, remediation checklist, and a warning for the stricter ABC tests in California (Lab. Code §2775, AB 5), Massachusetts (G.L. c. 149 §148B) and New Jersey (N.J.S.A. 43:21-19(i)(6)). Shareable URL and PNG result card. No sign-up; nothing leaves the browser.

Live: https://looda0608-art.github.io/dol-worker-classification/

- `index.html` — page, SEO meta, FAQ JSON-LD, GA4 (G-T49T0RE5WC), Kmong EN banner
- `engine.js` — scoring engine, factor definitions, state ABC tests (browser + tests)
- `app.js` — UI, share URL, PNG result card
- `style.css` — styles
- `tests/test_engine.js` — 102 engine assertions (run in headless Chromium via `tests/run_engine_tests.py`)
- `tests/crosscheck.py` — independent Python recomputation (15 scenarios, 270 checks)
- `tests/verify_browser.py` — headless Chromium desktop + mobile verification
- `tests/make_og.py` — 1200×675 OG image render

Not legal advice.

Sources: DOL WHD final rule 91 FR 75646 (Nov. 23, 2026), RIN 1235-AA46, Docket WHD-2026-0001, effective Jan. 22, 2027; DOL 2026 rulemaking page & FAQs; Fact Sheet #13 (revised Nov. 2026); Examples Analyzing the Economic Reality Factors in 29 CFR 795.105(d); Cal. Lab. Code §2775; G.L. c. 149 §148B; N.J.S.A. 43:21-19(i)(6); Hargrove v. Sleepy's, 220 N.J. 289 (2015); N.J.A.C. 12:11; 29 U.S.C. §218.
