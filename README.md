# DOL Worker Classification Checker — FLSA 2026 Final Rule (91 FR 75646, effective Jan 22, 2027)

Free interactive checker for whether a worker is an employee or an independent contractor under the U.S. Department of Labor's 2026 final rule: the economic reality test with two core factors (the nature and degree of control over the work; the worker's opportunity for profit or loss based on initiative and/or investment) and three other factors (skill required, degree of permanence, integrated unit of production), plus the rule-wide actual-practice principle. 18 questions → misclassification risk score (0–100), factor-by-factor result, remediation checklist, and a warning for the stricter ABC tests in California (Lab. Code §2775, AB 5), Massachusetts (G.L. c. 149 §148B) and New Jersey (N.J.S.A. 43:21-19(i)(6)). Shareable URL and PNG result card. No sign-up; nothing leaves the browser.

Live: https://loodatools.com/dol-worker-classification/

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

---

## Live tool & hubs

**https://loodatools.com/dol-worker-classification/** — free, no sign-up. Every answer is scored in your browser: nothing you enter about a worker or a business leaves the page.

Part of [LoodaTools](https://loodatools.com/) — free, browser-local calculators and file tools. [English hub](https://loodatools.com/en/) · [한국어 허브](https://loodatools.com/) · [About](https://loodatools.com/about.html) · [Privacy](https://loodatools.com/privacy.html)

## Related calculators

| Calculator | Live | What it pairs with |
|---|---|---|
| W-2 vs 1099 true cost | https://loodatools.com/w2-vs-1099-cost/ | what the classification costs once it is decided |
| LLC vs S-Corp (SCorpSwitch) | https://loodatools.com/scorpswitch/ | the entity question that follows classification |
| Invoice generator + quarterly tax reserve | https://loodatools.com/invoice-tax-reserve/ | billing a contractor properly, with the tax held back |
| STR loophole checker | https://loodatools.com/str-loophole/ | material participation, from the real-estate side |

## Keywords

**English:** DOL worker classification checker, employee or independent contractor 2026, FLSA economic reality test, 91 FR 75646, 29 CFR 795.105, AB 5 ABC test California, Massachusetts ABC test, New Jersey ABC test, misclassification risk score, independent contractor compliance, no sign-up checker

**한국어:** 미국 근로자 분류 체커, 직원 계약직 판정, FLSA 경제적 실질 테스트, 1099 오분류 리스크, AB5 ABC 테스트, 무가입 체커
