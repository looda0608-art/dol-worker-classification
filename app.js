/* DOL Worker Classification Checker — UI layer */
(function () {
  'use strict';
  var E = window.DOLWorkerEngine;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var DIGIT = { yes: '1', no: '0', unsure: '2' };
  var UNDIGIT = { '1': 'yes', '0': 'no', '2': 'unsure' };
  var ALL_Q = [];
  E.FACTORS.forEach(function (f) { f.questions.forEach(function (q) { ALL_Q.push(q.id); }); });
  var ANSWER_LABEL = { yes: 'Yes', no: 'No', unsure: 'Not sure' };
  var LEAN_WORD = { employee: 'Employee', ic: 'Contractor', mixed: 'Mixed' };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function pct(x) { return Math.round(x * 100) + '%'; }

  /* ----------------------------------------------------------- build form */
  function buildFactors() {
    var host = $('#factorCards');
    var html = '';
    E.FACTORS.forEach(function (f, fi) {
      var isCore = !!f.core;
      var badge = isCore
        ? '<span class="badge core">Core factor ' + (fi + 1) + '</span>'
        : (f.ruleWide ? '<span class="badge rule">Rule-wide principle</span>' : '<span class="badge other">Other factor</span>');
      html += '<div class="card factor" id="fcard-' + f.id + '">';
      html += '<div class="card-head"><div>' + badge + '<span class="badge other" style="text-transform:none">weight ' + f.weight + '%</span></div>' +
        '<span class="badge other" id="fstat-' + f.id + '">—</span></div>';
      html += '<h3>' + esc(f.title) + '</h3>';
      html += '<p class="fsub">' + esc(f.sub) + '</p>';
      f.questions.forEach(function (q) {
        html += '<div class="q"><p>' + esc(q.text) + '</p><div class="qline">' +
          '<div class="seg" role="radiogroup" aria-label="' + esc(q.text) + '">' +
          '<label><input type="radio" name="' + q.id + '" value="yes"><span>Yes</span></label>' +
          '<label><input type="radio" name="' + q.id + '" value="no"><span>No</span></label>' +
          '<label><input type="radio" name="' + q.id + '" value="unsure"><span>Not sure</span></label>' +
          '</div><span class="qlean" id="lean-' + q.id + '"></span></div></div>';
      });
      if (f.note) html += '<p class="fnote">' + esc(f.note) + '</p>';
      html += '</div>';
    });
    host.innerHTML = html;
  }

  function buildAbc(state) {
    var st = E.STATES[state];
    $('#abcTitle').textContent = st.code === 'OTHER' ? 'State test' : st.name + ' — ' + st.test + ' (' + st.cite + ')';
    $('#abcScope').textContent = st.scope;
    var badge = $('#abcBadge');
    if (st.code === 'OTHER') { badge.textContent = 'federal test only'; badge.className = 'badge other'; }
    else { badge.textContent = 'stricter than the FLSA'; badge.className = 'badge warn'; }
    var host = $('#abcProngs');
    if (!st.prongs.length) {
      host.innerHTML = '<p class="hint">No ABC test is applied here. Many states use their own classification tests — some stricter, some similar to the federal multi-factor test — and the FLSA does not preempt them (29 U.S.C. §218). Choose California, Massachusetts or New Jersey to see their ABC test, or check your state’s law.</p>';
      return;
    }
    var html = '<p class="hint" style="margin-bottom:10px"><strong>The hiring business must prove all three prongs — failing any one makes the worker an employee.</strong> Answer for your facts:</p>';
    st.prongs.forEach(function (p) {
      html += '<div class="q"><p><span class="pk" style="font-weight:800;color:var(--acc)">Prong ' + p.key.toUpperCase() + '.</span> <span>' + esc(p.text) + '</span></p>' +
        '<div class="qline"><div class="seg" role="radiogroup" aria-label="Prong ' + p.key.toUpperCase() + '">' +
        '<label><input type="radio" name="abc-' + p.key + '" value="yes"><span>Yes</span></label>' +
        '<label><input type="radio" name="abc-' + p.key + '" value="no"><span>No</span></label>' +
        '<label><input type="radio" name="abc-' + p.key + '" value="unsure"><span>Not sure</span></label>' +
        '</div></div></div>';
    });
    host.innerHTML = html;
  }

  /* ----------------------------------------------------------- input */
  function readInput() {
    var answers = {}, abc = {};
    ALL_Q.forEach(function (id) {
      var el = document.querySelector('input[name="' + id + '"]:checked');
      answers[id] = el ? el.value : 'unsure';
    });
    ['a', 'b', 'c'].forEach(function (k) {
      var el = document.querySelector('input[name="abc-' + k + '"]:checked');
      abc[k] = el ? el.value : 'unsure';
    });
    return { state: $('#state').value, answers: answers, abc: abc };
  }

  function applyInput(o) {
    $('#state').value = o.state;
    buildAbc(o.state);
    ALL_Q.forEach(function (id) {
      var els = document.querySelectorAll('input[name="' + id + '"]');
      Array.prototype.forEach.call(els, function (el) { el.checked = (el.value === o.answers[id]); });
    });
    ['a', 'b', 'c'].forEach(function (k) {
      var els = document.querySelectorAll('input[name="abc-' + k + '"]');
      Array.prototype.forEach.call(els, function (el) { el.checked = (el.value === o.abc[k]); });
    });
  }

  function toQuery(o) {
    var p = new URLSearchParams();
    p.set('st', o.state);
    p.set('q', ALL_Q.map(function (id) { return DIGIT[o.answers[id]] || '2'; }).join(''));
    p.set('abc', ['a', 'b', 'c'].map(function (k) { return DIGIT[o.abc[k]] || '2'; }).join(''));
    return p.toString();
  }

  function fromQuery() {
    var q = new URLSearchParams(location.search);
    var o = E.defaults();
    if (!q.get('st')) return o;
    if (E.STATES[q.get('st')]) o.state = q.get('st');
    var qs = q.get('q') || '';
    ALL_Q.forEach(function (id, i) { if (UNDIGIT[qs.charAt(i)]) o.answers[id] = UNDIGIT[qs.charAt(i)]; });
    var ab = q.get('abc') || '';
    ['a', 'b', 'c'].forEach(function (k, i) { if (UNDIGIT[ab.charAt(i)]) o.abc[k] = UNDIGIT[ab.charAt(i)]; });
    return o;
  }

  function syncUrl(o) {
    try { history.replaceState(null, '', location.pathname + '?' + toQuery(o)); } catch (e) { /* ignore */ }
  }

  /* ----------------------------------------------------------- render */
  function riskBand(risk) {
    if (risk < 30) return { word: 'Low risk', cls: 'pos', color: '#34d399' };
    if (risk < 60) return { word: 'Mixed — needs attention', cls: 'warn', color: '#fbbf24' };
    return { word: 'High risk', cls: 'neg', color: '#f87171' };
  }

  function stateVerdictText(sr) {
    if (sr.verdict === 'employee') {
      var pl = sr.failed.map(function (k) { return k.toUpperCase(); }).join(', ');
      return 'Employee — Prong' + (sr.failed.length > 1 ? 's ' : ' ') + pl + ' not satisfied. Under ' + sr.name + '’s ABC test the hiring business must prove all three prongs; failing any one makes the worker an employee. (' + sr.cite + ')';
    }
    if (sr.verdict === 'unclear') {
      return 'Unclear — the hiring business must prove all three prongs of the ABC test and you marked Prong ' + sr.unsure.map(function (k) { return k.toUpperCase(); }).join(', ') + ' as “not sure.” Gather the facts for those prongs before relying on contractor status.';
    }
    if (sr.verdict === 'ic') {
      return 'Independent contractor possible — all three ABC prongs are met on these answers, but the hiring business bears the burden of proof. Document each prong (contract, actual practice, the worker’s own business).';
    }
    return 'Federal FLSA test only — state law may apply a stricter or different test, and the FLSA does not preempt it (29 U.S.C. §218).';
  }

  function render(r, inp) {
    var v = $('#verdict');
    v.classList.remove('bad', 'warn', 'good');
    var sr = r.stateResult;
    var band = riskBand(r.risk);
    var federalBad = r.verdict.key === 'likely-employee' || r.verdict.key === 'leaning-employee';
    if (federalBad || sr.verdict === 'employee') v.classList.add('bad');
    else if (r.verdict.key === 'close' || sr.verdict === 'unclear') v.classList.add('warn');
    else v.classList.add('good');

    $('#verdictBig').textContent = r.verdict.title;
    var sub = r.verdict.sub + ' Risk score ' + r.risk + '/100 (' + band.word.toLowerCase() + ').';
    if (sr.code !== 'OTHER') {
      if (sr.verdict === 'employee') sub += ' State check — ' + sr.name + ' ABC test: employee (Prong ' + sr.failed.map(function (k) { return k.toUpperCase(); }).join(', ') + ' not satisfied).';
      else if (sr.verdict === 'unclear') sub += ' State check — ' + sr.name + ' ABC test: unclear (Prong ' + sr.unsure.map(function (k) { return k.toUpperCase(); }).join(', ') + ' not sure).';
      else sub += ' State check — ' + sr.name + ' ABC test: all three prongs can be met (document each).';
    } else {
      sub += ' State check — federal test only; state law may be stricter.';
    }
    $('#verdictSub').textContent = sub;

    /* stats */
    var s4Label, s4Val, s4Sub, s4Cls = '';
    if (sr.code === 'OTHER') { s4Label = 'State test'; s4Val = 'Federal only'; s4Sub = 'state law may be stricter'; }
    else {
      s4Label = sr.name + ' ABC test';
      if (sr.verdict === 'employee') { s4Val = 'Employee'; s4Sub = 'Prong ' + sr.failed.map(function (k) { return k.toUpperCase(); }).join(', ') + ' not satisfied'; s4Cls = 'neg'; }
      else if (sr.verdict === 'unclear') { s4Val = 'Unclear'; s4Sub = 'prongs ' + sr.unsure.map(function (k) { return k.toUpperCase(); }).join(', ') + ' not sure'; s4Cls = 'warn'; }
      else { s4Val = 'Possible IC'; s4Sub = 'all three prongs met'; s4Cls = 'pos'; }
    }
    var stats = [
      { k: 'Misclassification risk (0–100)', v: r.risk + ' / 100', s: band.word, c: band.cls },
      { k: 'Core factor 1 · Control', v: LEAN_WORD[r.factors[0].lean], s: 'employee-leaning ' + pct(r.factors[0].score), c: r.factors[0].lean === 'employee' ? 'neg' : (r.factors[0].lean === 'ic' ? 'pos' : 'warn') },
      { k: 'Core factor 2 · Profit / loss', v: LEAN_WORD[r.factors[1].lean], s: 'employee-leaning ' + pct(r.factors[1].score), c: r.factors[1].lean === 'employee' ? 'neg' : (r.factors[1].lean === 'ic' ? 'pos' : 'warn') },
      { k: s4Label, v: s4Val, s: s4Sub, c: s4Cls }
    ];
    $('#statGrid').innerHTML = stats.map(function (s) {
      return '<div class="stat ' + s.c + '"><div class="k">' + esc(s.k) + '</div><div class="v">' + esc(s.v) + '</div><div class="s">' + esc(s.s) + '</div></div>';
    }).join('');

    /* meter */
    $('#meter').innerHTML = '<div class="meter-label">Employee-leaning score: ' + r.risk + ' / 100 — ' + esc(band.word) + '</div>' +
      '<div class="meter"><i style="width:' + r.risk + '%;background:' + band.color + '"></i></div>' +
      '<div class="meter-scale"><span>0 · contractor-leaning</span><span>30</span><span>60</span><span>100 · employee-leaning</span></div>';

    /* factor table */
    var rows = r.factors.map(function (f) {
      var type = f.core ? 'Core' : (f.ruleWide ? 'Rule-wide' : 'Other');
      return '<tr class="' + (f.lean === 'employee' ? 'hl' : '') + '"><td>' + esc(f.title) + '</td><td>' + type + '</td><td>' + f.weight + '%</td><td>' + pct(f.score) + '</td><td>' + LEAN_WORD[f.lean] + '</td></tr>';
    });
    $('#factorBody').innerHTML = rows.join('');

    /* per-factor badges + per-question lean label */
    r.factors.forEach(function (f) {
      var el = $('#fstat-' + f.id);
      if (el) {
        el.textContent = LEAN_WORD[f.lean] + ' · ' + pct(f.score);
        el.className = 'badge ' + (f.lean === 'employee' ? 'core' : (f.lean === 'ic' ? 'other' : 'rule'));
      }
    });
    E.FACTORS.forEach(function (f) {
      f.questions.forEach(function (q) {
        var ans = inp.answers[q.id];
        var el = $('#lean-' + q.id);
        if (!el) return;
        if (ans === 'unsure') { el.textContent = 'not sure · 50/50'; el.className = 'qlean mix'; return; }
        var emp = ans === q.emp;
        el.textContent = emp ? '→ leans employee' : '→ leans contractor';
        el.className = 'qlean ' + (emp ? 'emp' : 'ic');
      });
    });

    /* state card */
    $('#stateVerdictTitle').textContent = sr.code === 'OTHER' ? 'State test' : sr.name + ' ' + sr.test + ' result';
    var stEl = $('#stateVerdictText');
    stEl.textContent = stateVerdictText(sr);
    stEl.className = 'state-verdict ' + (sr.verdict === 'employee' ? 'bad' : sr.verdict === 'unclear' ? 'warn' : sr.verdict === 'ic' ? 'good' : '');
    $('#stateProngs').innerHTML = sr.prongs.map(function (p) {
      var cls = p.answer === 'yes' ? 'ok' : (p.answer === 'no' ? 'fail' : 'unsure');
      var lab = p.answer === 'yes' ? '✓ Satisfied' : (p.answer === 'no' ? '✗ Not satisfied' : '? Not sure');
      return '<div class="prong ' + cls + '"><span class="pk">' + p.key.toUpperCase() + '</span><span>' + esc(p.text) + '<span class="ps">' + lab + '</span></span></div>';
    }).join('');

    /* checklist + strengths */
    $('#checklist').innerHTML = r.checklist.map(function (c) { return '<li>' + esc(c.text) + '</li>'; }).join('');
    $('#strengthsBox').innerHTML = r.strengths.length
      ? '<h3 class="mt">What helps keep contractor status</h3><ul>' + r.strengths.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>'
      : '';
  }

  /* ----------------------------------------------------------- summary */
  function summaryText(r, inp) {
    var L = [];
    L.push('DOL Worker Classification Checker — FLSA 2026 final rule (91 FR 75646 · effective Jan 22, 2027)');
    L.push('State: ' + E.STATES[inp.state].name);
    L.push('Verdict: ' + r.verdict.title);
    L.push('Misclassification risk score: ' + r.risk + '/100 (' + riskBand(r.risk).word + ')');
    L.push('Core factor — Control: ' + LEAN_WORD[r.factors[0].lean] + ' (' + pct(r.factors[0].score) + ' employee-leaning)');
    L.push('Core factor — Opportunity for profit or loss: ' + LEAN_WORD[r.factors[1].lean] + ' (' + pct(r.factors[1].score) + ' employee-leaning)');
    r.factors.slice(2).forEach(function (f) { L.push(f.title + ': ' + LEAN_WORD[f.lean] + ' (' + pct(f.score) + ')'); });
    var sr = r.stateResult;
    if (sr.prongs.length) {
      L.push(sr.name + ' ABC test: ' + (sr.verdict === 'employee' ? 'EMPLOYEE — Prong ' + sr.failed.map(function (k) { return k.toUpperCase(); }).join(', ') + ' not satisfied' : sr.verdict === 'unclear' ? 'unclear — prongs ' + sr.unsure.map(function (k) { return k.toUpperCase(); }).join(', ') + ' not sure' : 'all three prongs can be met (document each)'));
    } else {
      L.push('State test: federal FLSA test only — state law may be stricter.');
    }
    L.push('Top fixes:');
    r.checklist.slice(0, 4).forEach(function (c) { L.push('- ' + c.text); });
    L.push('Illustration only, not legal advice · ' + location.origin + '/dol-worker-classification/');
    return L.join('\n');
  }

  function copyText(text, msgEl, label) {
    function done() { if (msgEl) { msgEl.textContent = label || 'Copied!'; setTimeout(function () { msgEl.textContent = ''; }, 2200); } }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
  }

  /* ----------------------------------------------------------- canvas card */
  function fitText(ctx, text, maxWidth, size, weight) {
    var s = size, w = weight || 700;
    ctx.font = w + ' ' + s + 'px Arial, sans-serif';
    while (s > 12 && ctx.measureText(text).width > maxWidth) { s -= 1; ctx.font = w + ' ' + s + 'px Arial, sans-serif'; }
    return s;
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y + r, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrapLines(ctx, text, x, y, maxW, lh) {
    var words = text.split(' '), line = '', yy = y;
    for (var i = 0; i < words.length; i++) {
      var t = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, yy); line = words[i]; yy += lh; }
      else line = t;
    }
    if (line) ctx.fillText(line, x, yy);
  }
  function drawCard(r, inp) {
    var cv = document.createElement('canvas'); cv.width = 1200; cv.height = 675;
    var ctx = cv.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 1200, 675); g.addColorStop(0, '#071322'); g.addColorStop(1, '#0c2233');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 675);
    ctx.fillStyle = '#60a5fa'; ctx.font = '700 21px Arial, sans-serif';
    ctx.fillText('DOL WORKER CLASSIFICATION CHECKER · FLSA 2026 FINAL RULE · 91 FR 75646 · EFF. JAN 22, 2027', 56, 58);
    ctx.fillStyle = '#e7eef8'; ctx.font = '800 38px Arial, sans-serif';
    var title = r.verdict.title;
    fitText(ctx, title, 1088, 38, 800); ctx.fillText(title, 56, 112);
    ctx.fillStyle = '#93a4bd'; ctx.font = '400 18px Arial, sans-serif';
    ctx.fillText('State selected: ' + E.STATES[inp.state].name + ' · 18 answers across 2 core factors, 3 other factors and the actual-practice check', 56, 148);

    function panel(x, k, v, sub, accent) {
      roundRect(ctx, x, 182, 348, 226, 22); ctx.fillStyle = '#0f1c2f'; ctx.fill();
      ctx.strokeStyle = '#22344f'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = accent; ctx.font = '700 17px Arial, sans-serif';
      fitText(ctx, k, 300, 17, 700); ctx.fillText(k, x + 24, 222);
      ctx.fillStyle = '#e7eef8'; ctx.font = '800 42px Arial, sans-serif'; ctx.fillText(v, x + 24, 288);
      ctx.fillStyle = '#93a4bd'; ctx.font = '400 16px Arial, sans-serif';
      wrapLines(ctx, sub, x + 24, 328, 300, 24);
    }
    var band = riskBand(r.risk);
    panel(56, 'MISCLASSIFICATION RISK (0–100)', r.risk + ' / 100', band.word + ' — weighted illustration of the factor indicators, not a legal standard', band.color);
    panel(426, 'CORE FACTOR · CONTROL', LEAN_WORD[r.factors[0].lean], 'Employee-leaning share ' + pct(r.factors[0].score) + ' — schedule, workload, exclusivity vs. worker control over projects and other clients', r.factors[0].lean === 'employee' ? '#f87171' : r.factors[0].lean === 'ic' ? '#34d399' : '#fbbf24');
    panel(796, 'CORE FACTOR · PROFIT OR LOSS', LEAN_WORD[r.factors[1].lean], 'Employee-leaning share ' + pct(r.factors[1].score) + ' — initiative, negotiated rates, investment in equipment, helpers or materials', r.factors[1].lean === 'employee' ? '#f87171' : r.factors[1].lean === 'ic' ? '#34d399' : '#fbbf24');

    function line(text, y, size, weight, color) {
      ctx.fillStyle = color;
      var s = fitText(ctx, text, 1088, size, weight || 400);
      ctx.font = (weight || 400) + ' ' + s + 'px Arial, sans-serif';
      ctx.fillText(text, 56, y);
    }
    var f = r.factors;
    line('Other factors: skill ' + LEAN_WORD[f[2].lean] + ' · permanence ' + LEAN_WORD[f[3].lean] + ' · integrated unit ' + LEAN_WORD[f[4].lean] + '  |  Actual practice vs. contract: ' + LEAN_WORD[f[5].lean], 448, 20, 700, '#e7eef8');
    var sr = r.stateResult;
    var stLine;
    if (sr.prongs.length) {
      stLine = sr.name + ' ABC test: ' + (sr.verdict === 'employee' ? 'EMPLOYEE — Prong ' + sr.failed.map(function (k) { return k.toUpperCase(); }).join(', ') + ' not satisfied (the hiring business must prove all three prongs)' : sr.verdict === 'unclear' ? 'UNCLEAR — Prong ' + sr.unsure.map(function (k) { return k.toUpperCase(); }).join(', ') + ' not sure (the hiring business must prove all three prongs)' : 'all three prongs can be met — document each (the hiring business bears the burden)');
      line(stLine, 486, 20, 700, sr.verdict === 'employee' ? '#f87171' : sr.verdict === 'ic' ? '#34d399' : '#fbbf24');
    } else {
      line('State test: federal FLSA test only — state law may apply a stricter or different test (29 U.S.C. §218).', 486, 20, 700, '#fbbf24');
    }
    line('DOL 2026 final rule: two core factors (control; opportunity for profit or loss) + three other factors (skill, permanence, integrated unit) + actual practice. If both core factors point the same way, that is substantially likely the classification.', 528, 17, 400, '#93a4bd');
    line('Sources: DOL final rule 91 FR 75646 (Nov. 23, 2026; effective Jan 22, 2027); DOL Fact Sheet 13 (Nov. 2026); 29 CFR 795.105; CA Lab. Code §2775; MA G.L. c. 149 §148B; NJ N.J.S.A. 43:21-19(i)(6). Not legal advice.', 558, 17, 400, '#93a4bd');
    ctx.fillStyle = '#60a5fa'; ctx.font = '700 19px Arial, sans-serif';
    ctx.fillText('looda0608-art.github.io/dol-worker-classification/', 56, 636);
    return cv;
  }

  function downloadUrl(url, revoke, name) {
    var a = document.createElement('a'); a.href = url; a.download = name || 'dol-worker-classification-result.png';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    if (revoke) setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
    if (window.gtag) { try { window.gtag('event', 'card_download', { source: 'dol_worker_classification' }); } catch (e) { /* ignore */ } }
  }

  /* ----------------------------------------------------------- main */
  var current = null;

  function recalc(sync) {
    var raw = readInput();
    var inp = E.finalize(raw);
    var r = E.analyze(inp);
    current = { r: r, inp: inp, raw: raw };
    render(r, inp);
    if (sync !== false) syncUrl(raw);
  }

  function init() {
    buildFactors();
    applyInput(fromQuery());
    recalc(false);
    document.addEventListener('change', function (ev) {
      if (ev.target && (ev.target.name || ev.target.id === 'state')) recalc();
    });
    $('#state').addEventListener('change', function () {
      var prev = readInput();
      buildAbc($('#state').value);
      /* re-apply ABC answers (kept from the previous state / defaults) */
      ['a', 'b', 'c'].forEach(function (k) {
        var els = document.querySelectorAll('input[name="abc-' + k + '"]');
        Array.prototype.forEach.call(els, function (el) { el.checked = (el.value === (prev.abc[k] || 'unsure')); });
      });
      recalc();
    });
    $('#resetBtn').addEventListener('click', function () { applyInput(E.defaults()); recalc(); });
    var presets = {
      presetA: E.defaults(),
      presetB: {
        state: 'CA',
        answers: { c1: 'yes', c2: 'yes', c3: 'yes', c4: 'no', c5: 'no', p1: 'yes', p2: 'yes', p3: 'no', p4: 'no', s1: 'no', s2: 'yes', m1: 'yes', m2: 'no', i1: 'yes', i2: 'no', r1: 'yes', r2: 'yes', r3: 'no' },
        abc: { a: 'no', b: 'no', c: 'no' }
      },
      presetC: {
        state: 'OTHER',
        answers: { c1: 'no', c2: 'no', c3: 'no', c4: 'yes', c5: 'yes', p1: 'no', p2: 'no', p3: 'yes', p4: 'yes', s1: 'yes', s2: 'no', m1: 'no', m2: 'yes', i1: 'no', i2: 'yes', r1: 'no', r2: 'no', r3: 'yes' },
        abc: { a: 'yes', b: 'yes', c: 'yes' }
      },
      presetD: {
        state: 'CA',
        answers: { c1: 'no', c2: 'no', c3: 'yes', c4: 'yes', c5: 'no', p1: 'yes', p2: 'yes', p3: 'no', p4: 'yes', s1: 'yes', s2: 'no', m1: 'yes', m2: 'no', i1: 'yes', i2: 'no', r1: 'no', r2: 'no', r3: 'yes' },
        abc: { a: 'yes', b: 'yes', c: 'yes' }
      }
    };
    Object.keys(presets).forEach(function (id) {
      var el = $('#' + id);
      if (el) el.addEventListener('click', function () { applyInput(presets[id]); recalc(); });
    });
    $('#copyBtn').addEventListener('click', function () {
      if (current) copyText(summaryText(current.r, current.inp), $('#copyMsg'), 'Summary copied!');
    });
    $('#linkBtn').addEventListener('click', function () {
      var url = location.origin + location.pathname + '?' + toQuery(current.raw);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { $('#copyMsg').textContent = 'Link copied!'; setTimeout(function () { $('#copyMsg').textContent = ''; }, 2200); })
          .catch(function () { prompt('Copy this link', url); });
      } else prompt('Copy this link', url);
    });
    $('#pngBtn').addEventListener('click', function () {
      if (!current) return;
      var cv = drawCard(current.r, current.inp);
      if (cv.toBlob) {
        cv.toBlob(function (blob) { if (blob) downloadUrl(URL.createObjectURL(blob), true); else downloadUrl(cv.toDataURL('image/png'), false); }, 'image/png');
      } else downloadUrl(cv.toDataURL('image/png'), false);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
