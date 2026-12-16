/* DOL Worker Classification Checker — FLSA 2026 final rule (effective 2027-01-22)
 * Pure calculation, no DOM. Browser: window.DOLWorkerEngine; tests: see tests/.
 *
 * Primary sources verified 2026-12-16:
 *  - U.S. DOL, Wage and Hour Division, "Employee or Independent Contractor Status Under the
 *    Fair Labor Standards Act, Family and Medical Leave Act, and Migrant and Seasonal
 *    Agricultural Worker Protection Act", final rule, 91 FR 75646 (Nov. 23, 2026),
 *    RIN 1235-AA46, Docket WHD-2026-0001; announced Nov. 19, 2026; effective Jan. 22, 2027.
 *    Rescinds the 2024 rule (89 FR 1638) that the Department stopped applying May 1, 2025.
 *  - Economic reality test — five non-exhaustive factors (two "core" + three other):
 *      1. The nature and degree of control over the work (core)
 *      2. The worker's opportunity for profit or loss based on initiative and/or investment (core)
 *      3. The amount of skill required for the work
 *      4. The degree of permanence of the working relationship
 *      5. Whether the work is part of an integrated unit of production
 *    Plus the rule-wide principle: "the actual practice of the parties involved is more relevant
 *    than what may be contractually or theoretically possible" (29 CFR 795.105).
 *    If both core factors point the same way, there is a substantial likelihood that is the
 *    classification; the three other factors rarely outweigh them.
 *  - Facts that do NOT help decide (Fact Sheet 13, Nov. 2026): absence of a formal employment
 *    agreement, a state/local license, portable benefits, where the work is performed, and
 *    the time or mode of pay. Requiring compliance with legal obligations, safety standards,
 *    insurance, contract deadlines or quality-control terms is not control in either direction
 *    (but detailed instructions on how, when or where the work is done can be).
 *  - State ABC tests (stricter, not preempted — 29 U.S.C. §218; DOL FAQ):
 *      California: Cal. Lab. Code §2775(b)(1) (AB 5 / AB 2257) — Labor Code, Unemployment
 *        Insurance Code, IWC wage orders.
 *      Massachusetts: G.L. c. 149 §148B — c. 149 and c. 151.
 *      New Jersey: N.J.S.A. 43:21-19(i)(6)(A)–(C); Hargrove v. Sleepy's, 220 N.J. 289 (2015)
 *        (also wage-hour and wage-payment laws); N.J.A.C. 12:11 (operative Oct. 1, 2026).
 *    Under an ABC test the hiring business must prove all three prongs; failing any one makes
 *    the worker an employee.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DOLWorkerEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ANSWERS = ['yes', 'no', 'unsure'];

  /* Each question: id, text, emp = the answer ('yes' | 'no') that leans toward EMPLOYEE status. */
  var FACTORS = [
    {
      id: 'control', core: true, weight: 25,
      title: 'Nature and degree of control over the work',
      sub: 'Core factor · weighs toward contractor status where the worker controls key aspects such as scheduling, selecting projects or working for others; toward employee status where the company controls the schedule or workload or requires exclusivity.',
      note: 'Requiring compliance with legal obligations, safety standards, insurance, contract deadlines or quality-control terms is NOT control that weighs either way — unless in practice it dictates how, when or where the work is done.',
      questions: [
        { id: 'c1', text: 'The company controls the worker’s schedule or workload.', emp: 'yes' },
        { id: 'c2', text: 'The company controls how, when or where the work is done — detailed instructions count even if they are labelled safety or quality control.', emp: 'yes' },
        { id: 'c3', text: 'The worker is required, directly or indirectly, to work exclusively for this company.', emp: 'yes' },
        { id: 'c4', text: 'The worker sets their own schedule or can choose which projects to take.', emp: 'no' },
        { id: 'c5', text: 'The worker is free to work for other companies or competitors.', emp: 'no' }
      ]
    },
    {
      id: 'profit', core: true, weight: 25,
      title: 'Opportunity for profit or loss (initiative or investment)',
      sub: 'Core factor · weighs toward contractor status where the worker can earn profits or suffer losses through initiative or management of investment (equipment, helpers, materials); toward employee status where the worker cannot affect earnings except by working more hours or faster.',
      note: 'The company’s own large investment in its app, brand or platform does not count against the worker — only the worker’s opportunity for profit or loss matters.',
      questions: [
        { id: 'p1', text: 'Pay is essentially fixed (hourly or a set rate) — the worker can earn more only by working more hours or faster.', emp: 'yes' },
        { id: 'p2', text: 'The worker cannot negotiate the rate or see the pay before committing to the job.', emp: 'yes' },
        { id: 'p3', text: 'The worker can make or lose money through their own initiative — business judgment, managing costs, or finding extra work such as a backhaul.', emp: 'no' },
        { id: 'p4', text: 'The worker has a real investment in the business (equipment, vehicle, materials, helpers) that affects profit or loss.', emp: 'no' }
      ]
    },
    {
      id: 'skill', core: false, weight: 10,
      title: 'Amount of skill required for the work',
      sub: 'Other factor · weighs toward contractor status where the work needs specialized training or skill the company does not provide; toward employee status where the job needs no specialized skill or the company trains the worker.',
      note: '',
      questions: [
        { id: 's1', text: 'The work requires specialized training or skill that the company does not provide.', emp: 'no' },
        { id: 's2', text: 'The company trains the worker, or the job needs no specialized skill.', emp: 'yes' }
      ]
    },
    {
      id: 'permanence', core: false, weight: 10,
      title: 'Degree of permanence of the working relationship',
      sub: 'Other factor · weighs toward contractor status where the relationship has a fixed ending date or is sporadic; toward employee status where it is indefinite by design or continuous.',
      note: 'Exclusivity is not part of this factor (it sits under control) and seasonal work by itself does not make a worker a contractor.',
      questions: [
        { id: 'm1', text: 'The working relationship has no fixed end date, or is continuous and indefinite by design.', emp: 'yes' },
        { id: 'm2', text: 'The work is project-based or sporadic, with a fixed ending date.', emp: 'no' }
      ]
    },
    {
      id: 'integrated', core: false, weight: 10,
      title: 'Whether the work is part of an integrated unit of production',
      sub: 'Other factor · weighs toward employee status where the work is part of the company’s integrated production process for a good or service; toward contractor status where the work is separate from that process.',
      note: 'This is not about how important or central the work is to the business.',
      questions: [
        { id: 'i1', text: 'The work is part of the company’s integrated production process for the goods or services it sells.', emp: 'yes' },
        { id: 'i2', text: 'The work is a separate service the company buys — outside its own production process.', emp: 'no' }
      ]
    },
    {
      id: 'reality', core: false, weight: 20, ruleWide: true,
      title: 'Reality check — actual practice vs. the contract',
      sub: 'Rule-wide principle · the Department says “the actual practice of the parties involved is more relevant than what may be contractually or theoretically possible.” A written IC agreement does not control if the facts show employee status.',
      note: 'The absence of a formal employment agreement, a 1099, a state or local license, portable benefits, the place of work and the time or mode of pay do not by themselves decide status.',
      questions: [
        { id: 'r1', text: 'In practice, the company directs the work much like it would for an employee, even if the contract says “independent contractor.”', emp: 'yes' },
        { id: 'r2', text: 'The company’s main reason for contractor status is the contract label, the 1099, or the absence of a formal employment agreement.', emp: 'yes' },
        { id: 'r3', text: 'What actually happens day to day matches what the contract says.', emp: 'no' }
      ]
    }
  ];

  var STATES = {
    CA: {
      code: 'CA', name: 'California', test: 'ABC test',
      cite: 'Cal. Lab. Code §2775(b)(1) (AB 5, as amended by AB 2257)',
      scope: 'Applies to the Labor Code, the Unemployment Insurance Code and the IWC wage orders (with the statutory exemptions listed in §2775–§2787).',
      prongs: [
        { key: 'a', text: 'The worker is free from the control and direction of the hiring entity in connection with the performance of the work, both under the contract and in fact.' },
        { key: 'b', text: 'The worker performs work that is outside the usual course of the hiring entity’s business.' },
        { key: 'c', text: 'The worker is customarily engaged in an independently established trade, occupation, or business of the same nature as the work performed.' }
      ]
    },
    MA: {
      code: 'MA', name: 'Massachusetts', test: 'ABC test',
      cite: 'G.L. c. 149 §148B',
      scope: 'Applies to c. 149 (minimum wage, overtime and more) and c. 151 (payment of wages); failure to comply carries criminal and civil remedies, including debarment.',
      prongs: [
        { key: 'a', text: 'The individual is free from control and direction in connection with the performance of the service, both under the contract and in fact.' },
        { key: 'b', text: 'The service is performed outside the usual course of the business of the employer.' },
        { key: 'c', text: 'The individual is customarily engaged in an independently established trade, occupation, profession or business of the same nature as the service performed.' }
      ]
    },
    NJ: {
      code: 'NJ', name: 'New Jersey', test: 'ABC test',
      cite: 'N.J.S.A. 43:21-19(i)(6)(A)–(C); Hargrove v. Sleepy’s, 220 N.J. 289 (2015); N.J.A.C. 12:11 (operative Oct. 1, 2026)',
      scope: 'Applies to the Unemployment Compensation Law and, under Hargrove, to the Wage and Hour Law and the Wage Payment Law; the hiring business bears the burden of proof.',
      prongs: [
        { key: 'a', text: 'The individual has been and will continue to be free from control or direction over the performance of the service, both under the contract of service and in fact.' },
        { key: 'b', text: 'The service is either outside the usual course of the business for which it is performed, or the service is performed outside all the places of business of the enterprise.' },
        { key: 'c', text: 'The individual is customarily engaged in an independently established trade, occupation, profession or business.' }
      ]
    },
    OTHER: {
      code: 'OTHER', name: 'Another state (or no state selected)', test: 'Federal FLSA test only',
      cite: 'FLSA economic reality test, 29 CFR 795.105 (effective Jan. 22, 2027)',
      scope: 'State tests vary widely — many use a multi-factor test similar to the federal one, and some (for example California, Massachusetts and New Jersey) use the stricter ABC test. The FLSA does not preempt state laws that give workers greater protection (29 U.S.C. §218).',
      prongs: []
    }
  };

  /* ------------------------------------------------------------ helpers */
  function isAns(a) { return ANSWERS.indexOf(a) >= 0; }
  function clamp01(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }

  function defaults() {
    return {
      state: 'CA',
      answers: {
        c1: 'no', c2: 'no', c3: 'no', c4: 'yes', c5: 'yes',
        p1: 'no', p2: 'no', p3: 'yes', p4: 'yes',
        s1: 'yes', s2: 'no',
        m1: 'no', m2: 'yes',
        i1: 'yes', i2: 'no',
        r1: 'no', r2: 'yes', r3: 'no'
      },
      abc: { a: 'yes', b: 'no', c: 'yes' }
    };
  }

  function finalize(raw) {
    var d = defaults();
    var o = { state: raw && STATES[raw.state] ? raw.state : d.state, answers: {}, abc: {} };
    for (var i = 0; i < FACTORS.length; i++) {
      var qs = FACTORS[i].questions;
      for (var j = 0; j < qs.length; j++) {
        var id = qs[j].id;
        var v = raw && raw.answers ? raw.answers[id] : undefined;
        o.answers[id] = isAns(v) ? v : d.answers[id];
      }
    }
    ['a', 'b', 'c'].forEach(function (k) {
      var v = raw && raw.abc ? raw.abc[k] : undefined;
      o.abc[k] = isAns(v) ? v : d.abc[k];
    });
    return o;
  }

  function questionScore(q, ans) {
    if (ans === 'unsure') return 0.5;
    return ans === q.emp ? 1 : 0;
  }

  function leanOf(score) {
    if (score >= 0.6) return 'employee';
    if (score <= 0.4) return 'ic';
    return 'mixed';
  }

  /* ------------------------------------------------------------ analysis */
  function analyze(inp) {
    var o = inp && inp.answers ? inp : finalize(inp);
    var total = 0;
    var factors = FACTORS.map(function (f) {
      var sum = 0;
      f.questions.forEach(function (q) { sum += questionScore(q, o.answers[q.id]); });
      var score = sum / f.questions.length;
      var w = f.weight * score;
      total += w;
      return {
        id: f.id, title: f.title, core: !!f.core, ruleWide: !!f.ruleWide, weight: f.weight,
        score: score, weighted: w, lean: leanOf(score)
      };
    });
    var risk = Math.round(total);

    var control = factors[0], profit = factors[1];
    var key;
    if (control.lean === 'employee' && profit.lean === 'employee') key = 'likely-employee';
    else if (control.lean === 'ic' && profit.lean === 'ic') key = 'likely-ic';
    else if (risk >= 60) key = 'leaning-employee';
    else if (risk <= 40) key = 'leaning-ic';
    else key = 'close';

    var VERDICTS = {
      'likely-employee': {
        title: 'Likely an employee under the FLSA — high misclassification risk',
        sub: 'Both core factors point toward employee status. The Department says when both core factors point the same way there is a substantial likelihood that is the correct classification, and the three other factors are highly unlikely to outweigh them.'
      },
      'likely-ic': {
        title: 'Likely an independent contractor under the FLSA — low risk',
        sub: 'Both core factors point toward independent contractor status. The Department says when both core factors point the same way there is a substantial likelihood that is the correct classification, and the three other factors rarely outweigh them.'
      },
      'leaning-employee': {
        title: 'Leaning employee — the core factors are split and the other factors tip toward employee status',
        sub: 'The two core factors do not agree, so the three other factors and the actual practice matter more. On these facts the overall picture weighs toward employee status.'
      },
      'leaning-ic': {
        title: 'Leaning independent contractor — the core factors are split, other factors tip toward contractor status',
        sub: 'The two core factors do not agree, so the three other factors and the actual practice matter more. On these facts the overall picture leans toward independent contractor status.'
      },
      'close': {
        title: 'Genuinely close call — the core factors split and the other factors balance out',
        sub: 'When the core factors conflict the outcome turns on the specific facts of the relationship. Document each factor carefully and get advice before relying on contractor status.'
      }
    };

    /* ---- state ABC test ------------------------------------------------ */
    var st = STATES[o.state];
    var stateRes = { code: st.code, name: st.name, test: st.test, cite: st.cite, scope: st.scope, prongs: [], verdict: 'info', failed: [], unsure: [] };
    if (st.prongs.length) {
      st.prongs.forEach(function (p) {
        var ans = o.abc[p.key];
        stateRes.prongs.push({ key: p.key, text: p.text, answer: ans });
        if (ans === 'no') stateRes.failed.push(p.key);
        else if (ans === 'unsure') stateRes.unsure.push(p.key);
      });
      if (stateRes.failed.length) stateRes.verdict = 'employee';
      else if (stateRes.unsure.length) stateRes.verdict = 'unclear';
      else stateRes.verdict = 'ic';
    }

    /* ---- remediation checklist ---------------------------------------- */
    var checklist = [];
    var byId = {};
    factors.forEach(function (f) { byId[f.id] = f; });
    if (byId.control.score > 0.5) checklist.push({ id: 'control', text: 'Control (core): give the worker real control over key aspects — let them set their own schedule, accept or decline projects without penalty, and work for other clients. Put it in practice, not just in the contract.' });
    if (byId.profit.score > 0.5) checklist.push({ id: 'profit', text: 'Profit or loss (core): pay per project or outcome, let the worker negotiate rates, manage costs and invest in equipment or helpers — a fixed hourly wage with assigned work weighs toward employee status.' });
    if (byId.skill.score > 0.5) checklist.push({ id: 'skill', text: 'Skill: document the specialized skill or training the worker brings, and avoid providing the training that defines the trade.' });
    if (byId.permanence.score > 0.5) checklist.push({ id: 'permanence', text: 'Permanence: use project-based or fixed-term contracts with an end date; an indefinite continuous relationship weighs toward employee status.' });
    if (byId.integrated.score > 0.5) checklist.push({ id: 'integrated', text: 'Integrated unit: buy a separate service with its own deliverable that sits outside your own production process — where the facts allow. Centrality or importance of the work is not the test.' });
    if (byId.reality.score > 0.5) checklist.push({ id: 'reality', text: 'Actual practice: bring the written contract in line with what really happens — or change the practice. The Department weighs actual practice over contract language and labels like “1099.”' });
    if (stateRes.verdict === 'employee' || stateRes.verdict === 'unclear') {
      stateRes.unsure.concat(stateRes.failed).forEach(function (k) {
        var t = k === 'a' ? 'Prong A (control): the worker must be free from the company’s control and direction both in the contract and in fact — remove reserved control, fixed schedules, assigned jobs and set rates.'
          : k === 'b' ? 'Prong B (outside your usual course of business): the service must be outside what your business normally does' + (o.state === 'NJ' ? ', or performed outside all of your places of business' : '') + '.'
          : 'Prong C (independently established business): the worker must be customarily engaged in an independent trade, occupation or business of the same nature — other clients, own marketing, own business expenses, ability to operate apart from you.';
        checklist.push({ id: 'abc-' + k, text: t });
      });
    }
    if (!checklist.length) checklist.push({ id: 'keep', text: 'Keep the facts clean and documented: invoices, the worker’s own equipment, other clients, business insurance and licenses. Re-check the facts whenever the arrangement changes.' });

    var strengths = [];
    if (byId.control.lean === 'ic') strengths.push('Control (core): the worker holds the key decisions (schedule, projects, other clients).');
    if (byId.profit.lean === 'ic') strengths.push('Profit or loss (core): earnings depend on initiative or investment, not just hours.');
    if (byId.skill.lean === 'ic') strengths.push('Skill: the work needs specialized skill the company does not provide.');
    if (byId.permanence.lean === 'ic') strengths.push('Permanence: project-based or fixed-end work.');
    if (byId.integrated.lean === 'ic') strengths.push('Integrated unit: the work is separate from the company’s production process.');
    if (byId.reality.lean === 'ic') strengths.push('Reality check: practice matches the contract and the company isn’t relying on a 1099 label.');

    return {
      state: o.state,
      factors: factors,
      risk: risk,
      coreControl: control.lean,
      coreProfit: profit.lean,
      verdict: { key: key, title: VERDICTS[key].title, sub: VERDICTS[key].sub },
      stateResult: stateRes,
      checklist: checklist,
      strengths: strengths
    };
  }

  return {
    FACTORS: FACTORS,
    STATES: STATES,
    ANSWERS: ANSWERS,
    defaults: defaults,
    finalize: finalize,
    analyze: analyze,
    questionScore: questionScore,
    leanOf: leanOf
  };
});
