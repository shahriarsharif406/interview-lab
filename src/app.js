(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var state = {
    hypotheses: SampleData.HYPOTHESES.slice(), locked: false,
    transcripts: SampleData.SAMPLES.map(function (s) { return { id: s.id, title: s.title, text: s.text }; }),
    findings: [], audit: { items: [], total: 0, risky: 0, good: 0 },
    usage: { mode: 'demo', calls: 0, tokens: 0, models: [] },
    runSeconds: 0, reviewStart: 0, baselineMin: 20,
    measured: null // { id, words, seconds } set by the founder's own stopwatch
  };
  function stage(n) { $('scene').setAttribute('data-stage', n); }

  // ---------- step 1: hypotheses ----------
  function renderHyps() {
    $('hyps').innerHTML = state.hypotheses.map(function (h, i) {
      return '<label>H' + (i + 1) + '<input data-h="' + i + '" value="' + esc(h) + '"' + (state.locked ? ' disabled' : '') + '></label>';
    }).join('');
    $('lock').disabled = state.locked;
    $('lockmsg').textContent = state.locked ? 'Locked. The agent cannot see a different version of what you believed.' : '';
  }
  function lockHyps() {
    var vals = Array.prototype.map.call(document.querySelectorAll('#hyps input'), function (i) { return i.value.trim(); });
    if (vals.some(function (v) { return !v; })) { $('lockmsg').textContent = 'Fill all three hypotheses first.'; return false; }
    state.hypotheses = vals; state.locked = true; renderHyps(); return true;
  }
  $('lock').onclick = lockHyps;

  // ---------- step 2: transcripts ----------
  function renderTranscripts() {
    $('tlist').innerHTML = state.transcripts.map(function (t) {
      return '<details class="t"><summary>' + esc(t.id) + ' - ' + esc(t.title) + '</summary><pre>' + esc(t.text) + '</pre></details>';
    }).join('');
  }
  $('addT').onclick = function () {
    var title = $('newTitle').value.trim() || 'Interview', text = $('newText').value.trim();
    if (!text) return;
    var nid = 'T' + (state.transcripts.length + 1);
    while (state.transcripts.some(function (t) { return t.id === nid; })) nid += 'x';
    state.transcripts.push({ id: nid, title: title, text: text });
    $('newTitle').value = ''; $('newText').value = ''; renderTranscripts(); fillSwSelect();
  };

  $('addFr').onclick = function () {
    var f = SampleData.FRENCH_SAMPLE;
    if (state.transcripts.some(function (t) { return t.id === f.id; })) return;
    state.transcripts.push({ id: f.id, title: f.title, text: f.text }); renderTranscripts(); fillSwSelect();
  };

  // ---------- step 3: run ----------
  function mode() { return document.querySelector('input[name=mode]:checked').value; }
  Array.prototype.forEach.call(document.querySelectorAll('input[name=mode]'), function (r) {
    r.onchange = function () { $('live').hidden = mode() !== 'live'; };
  });

  function liveConfigs() {
    var c = [];
    if ($('gKey').value.trim()) c.push({ provider: 'gemini', key: $('gKey').value.trim(), model: $('gModel').value.trim() });
    if ($('qKey').value.trim()) c.push({ provider: 'groq', key: $('qKey').value.trim(), model: $('qModel').value.trim() });
    if ($('oOn').checked) c.push({ provider: 'ollama', url: $('oUrl').value.trim(), model: $('oModel').value.trim() });
    return c;
  }

  async function runAnalysis() {
    if (!state.locked) { $('runmsg').textContent = 'Lock your hypotheses first (step 1).'; $('s1').scrollIntoView(); return; }
    var m = mode(), meter = { mode: m, calls: 0, tokens: 0, models: [] };
    var call = null, liveCfgs = [];
    if (m === 'live') {
      var cfgs = liveConfigs();
      if (!cfgs.length) { $('runmsg').textContent = 'Add at least one free key, or tick Ollama.'; return; }
      call = Providers.makeChain(cfgs, meter); liveCfgs = cfgs;
    }
    $('run').disabled = true; $('runmsg').textContent = 'Running...'; delete $('runmsg').dataset.note; stage(1);
    var t0 = performance.now(), findings = [], items = [], total = 0, risky = 0, good = 0, failed = [];
    for (var i = 0; i < state.transcripts.length; i++) {
      var t = state.transcripts[i];
      $('runmsg').textContent = 'Analysing ' + t.id + ' (' + (i + 1) + '/' + state.transcripts.length + ')...';
      try {
        var r;
        if (m === 'demo') {
          var turns = Core.parseTranscript(t.text);
          var cand = (DemoRun.DEMO[t.id] || []).map(function (x) { return { hypothesis: x.hypothesis, stance: x.stance, quote: x.quote, why: x.why }; });
          r = { findings: Core.verifyFindings(cand, turns, t.id), audit: Core.auditQuestions(turns) };
        } else {
          r = await Core.analyzeTranscript(t, state.hypotheses, call);
        }
        findings = findings.concat(r.findings);
        r.audit.items.forEach(function (x) { x.transcript = t.id; items.push(x); });
        total += r.audit.total; risky += r.audit.risky; good += r.audit.good;
        if (m === "demo" && !(DemoRun.DEMO[t.id])) failed.push(t.id + ' (no cached run: use Live mode for your own transcripts)');
      } catch (e) { failed.push(t.id + ': ' + e.message); }
    }
    findings.forEach(function (f) { if (!f.verified) f.decision = 'reject'; });
    state.findings = findings; state.audit = { items: items, total: total, risky: risky, good: good };
    liveCfgs.forEach(function (c) { if (c.switched && c.provider === 'gemini') { $('gModel').value = c.model; $('runmsg').dataset.note = 'Gemini model switched to ' + c.model + ' (the chosen one was not available for your key).'; } });
    state.usage = meter; state.runSeconds = m === 'live' ? (performance.now() - t0) / 1000 : 0;
    state.reviewStart = performance.now();
    $('run').disabled = false;
    $('runmsg').textContent = (failed.length ? 'Done with problems: ' + failed.join(' | ') : 'Done. Now review each finding below.') + ($('runmsg').dataset.note ? ' ' + $('runmsg').dataset.note : '');
    ['s4', 's5', 's6'].forEach(function (id) { $(id).hidden = false; });
    stage(2); renderAll(); $('s4').scrollIntoView();
  }
  $('run').onclick = runAnalysis;

  // one-click path for judges: lock + demo run, then the human decides everything
  $('guide').onclick = async function () {
    document.querySelector('input[name=mode][value=demo]').checked = true; $('live').hidden = true;
    if (!state.locked && !lockHyps()) return;
    await runAnalysis();
    $('guidemsg').textContent = 'Now your turn: reject the red NOT VERIFIED quote (it cannot be accepted), then accept or reject each finding. Export unlocks only when none is left.';
    if (!$('gbar')) { var d = document.createElement('div'); d.id = 'gbar'; d.className = 'guidebar'; d.textContent = 'Your checkpoint: decide every finding below. There is no accept-all.'; $('s4').insertBefore(d, $('findings')); }
  };

  // ---------- step 4: review ----------
  function renderFindings() {
    var html = '', by = {};
    state.findings.forEach(function (f) { (by[f.transcript] = by[f.transcript] || []).push(f); });
    state.transcripts.forEach(function (t) {
      if (!by[t.id]) return;
      html += '<div class="fgroup">' + esc(t.id) + ' - ' + esc(t.title) + ' <span class="hint">(contradicting findings first)</span></div>';
      var ord = { contradicts: 0, unclear: 1, supports: 2 };
      by[t.id].slice().sort(function (a, b) { return ord[a.stance] - ord[b.stance]; }).forEach(function (f) {
        html += '<div class="f' + (f.verified ? '' : ' bad') + '"><div><div class="q">&ldquo;' + esc(f.quote) + '&rdquo;</div><div class="meta">' +
          '<span class="b">' + esc(f.hypothesis) + '</span><span class="b ' + (f.stance === 'supports' ? 'sup' : f.stance === 'contradicts' ? 'con' : '') + '">' + esc(f.stance) + '</span>' +
          (f.verified ? '<span class="b ok">&#10003; verified verbatim (' + esc(f.speaker) + ')</span>' : '<span class="b no">&#10007; NOT VERIFIED: ' + esc(f.reason) + '</span>') +
          (f.weak ? '<span class="b weak" title="' + esc(f.weakWhy) + '">weak: ' + esc(f.weakWhy) + '</span>' : '') +
          '</div>' + (f.why ? '<div class="why">Model&#39;s reason (not checked by code): ' + esc(f.why) + '</div>' : '') + '</div><div class="acts">' +
          (f.verified ? '<button class="btn small acc' + (f.decision === 'accept' ? ' sel' : '') + '" data-d="accept" data-id="' + f.id + '">Accept</button>' : '') +
          '<button class="btn small rej' + (f.decision === 'reject' ? ' sel' : '') + '" data-d="reject" data-id="' + f.id + '">Reject</button></div></div>';
      });
    });
    $('findings').innerHTML = html || '<p>No findings.</p>';
  }
  $('findings').onclick = function (e) {
    var b = e.target.closest('button[data-id]'); if (!b) return;
    state.findings.forEach(function (f) { if (f.id === b.dataset.id) f.decision = b.dataset.d; });
    renderAll();
  };

  // ---------- step 5: audit ----------
  function renderAudit() {
    var a = state.audit, pct = a.total ? Math.round(100 * a.good / a.total) : 0;
    var h = '<p><b>' + a.total + '</b> founder questions: <b>' + a.good + '</b> past-behaviour (' + pct + '%), <b>' + a.risky + '</b> risky.</p>';
    a.items.filter(function (x) { return x.kind === 'risky'; }).forEach(function (x) {
      h += '<div class="risk"><b>' + esc(x.transcript) + '</b> &ldquo;' + esc(x.text) + '&rdquo; <span class="b weak">' + esc(x.flags.join(', ')) + '</span><div class="fix">Try: ' + esc(x.fix) + '</div></div>';
    });
    $('audit').innerHTML = h;
  }

  // ---------- step 6: verdicts, usage, saved time ----------
  function pendingCount() { return state.findings.filter(function (f) { return f.verified && !f.decision; }).length; }
  function plural(n) { return n + (n === 1 ? ' interview' : ' interviews'); }
  function fmt(sec) { return sec < 90 ? Math.round(sec) + ' s' : (sec / 60).toFixed(1) + ' min'; }
  function renderResults() {
    var v = Core.hypothesisVerdicts(state.hypotheses, state.findings);
    $('verdicts').innerHTML = '<div class="row head"><div>Hypothesis</div><div>Support</div><div>Contradict</div><div>Verdict</div></div>' +
      v.map(function (x) { return '<div class="row"><div><b>' + x.key + '</b> ' + esc(x.text) + '</div><div>' + plural(x.supportInterviews) + '</div><div>' + plural(x.contradictInterviews) + '</div><div><b>' + esc(x.label) + '</b></div></div>'; }).join('') +
      '<p class="hint">Counts use only findings you accepted, that code verified, and that are not answers to risky questions.</p>';
    var u = state.usage;
    $('usage').innerHTML = '<b>AI usage this run</b> (feeds the disclosure): mode <b>' + esc(u.mode) + '</b>, model calls <b>' + u.calls + '</b>, approx tokens <b>' + u.tokens + '</b>, models: ' + esc(u.models.join(', ') || (u.mode === 'live' ? 'none succeeded' : 'none (cached demo replay, no model called)')) + '.';
    var review = state.reviewStart ? (performance.now() - state.reviewStart) / 1000 : 0;
    var words = state.transcripts.reduce(function (n, t) { return n + wc(t.text); }, 0), base, baseLabel;
    if (state.measured) {
      base = state.measured.seconds / state.measured.words * words;
      baseLabel = 'manual baseline <b>measured by you</b> on ' + esc(state.measured.id) + ' (' + state.measured.words + ' words in ' + fmt(state.measured.seconds) + '), scaled by word count to ' + words + ' words = ' + fmt(base);
    } else {
      base = state.baselineMin * state.transcripts.length * 60;
      baseLabel = 'manual baseline <input id="base" type="number" min="1" value="' + state.baselineMin + '" style="width:70px;display:inline"> min per transcript (<b>an assumption you can edit</b>) = ' + fmt(base);
    }
    var mine = state.runSeconds + review;
    $('saved').innerHTML = '<b>Time-saved estimate</b>: ' + baseLabel +
      (u.mode === 'demo'
        ? '. Demo replay calls no model, so no saving is claimed here. Run Live mode to measure agent run time plus your review time.'
        : !u.models.length
        ? '. No model call succeeded in this run, so no saving is claimed.'
        : '. Measured here: agent run ' + fmt(state.runSeconds) + ' + your review so far ' + fmt(review) + ' = ' + fmt(mine) + '.' + (base > mine ? ' Estimated saving about <b>' + fmt(base - mine) + '</b>.' : ''));
    var nx = Core.nextSteps(v);
    $('nextsteps').innerHTML = '<b>What to do next</b><ul>' + nx.map(function (n) { return '<li><b>' + n.key + '</b>: ' + esc(n.text) + '</li>'; }).join('') + '</ul>';
    var bm = Core.biasMirror(state.findings);
    $('mirror').innerHTML = '<b>Your decisions (confirmation-bias check)</b><div' + (bm.flag ? ' class="mirror-flag"' : '') + '>' + esc(bm.message) + '</div>';
    var b = $('base'); if (b) b.onchange = function () { state.baselineMin = Math.max(1, +b.value || 20); renderResults(); };
    var p = pendingCount();
    $('export').disabled = p > 0;
    stage(state.findings.length && p === 0 ? 3 : (state.findings.length ? 2 : 0));
    $('expmsg').textContent = p > 0 ? p + ' finding(s) still need your decision.' : 'All findings decided. You can export.';
  }
  function wc(t) { return String(t).split(/\s+/).filter(Boolean).length; }
  function fillSwSelect() {
    $('swT').innerHTML = state.transcripts.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.id) + ' (' + wc(t.text) + ' words)</option>'; }).join('');
  }
  var swStart = 0;
  $('swBtn').onclick = function () {
    if (!swStart) { swStart = performance.now(); $('swBtn').textContent = 'Stop timer'; $('swMsg').textContent = 'Timing... code the transcript by hand now.'; }
    else { var m = (performance.now() - swStart) / 60000; swStart = 0; $('swBtn').textContent = 'Start timer'; $('swMin').value = m.toFixed(1); $('swMsg').textContent = 'Stopped. Press "Use my measurement".'; }
  };
  $('swSave').onclick = function () {
    var min = +$('swMin').value, t = state.transcripts.filter(function (x) { return x.id === $('swT').value; })[0];
    if (!(min > 0) || !t) { $('swMsg').textContent = 'Enter the minutes you measured.'; return; }
    state.measured = { id: t.id, words: wc(t.text), seconds: min * 60 }; $('swMsg').textContent = 'Saved.'; renderResults();
  };
  function renderAll() { renderFindings(); renderAudit(); renderResults(); }

  $('export').onclick = function () {
    var md = Core.exportMarkdown(state);
    var blob = new Blob([md], { type: 'text/markdown' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'interview-lab-report.md'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  };

  renderHyps(); renderTranscripts(); fillSwSelect();
  window.__state = state; // for tests
})();
