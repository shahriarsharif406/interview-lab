/* Interview Lab core: pure functions, no network, no DOM. Runs in the browser and in Node tests. */
(function (root) {
  'use strict';

  var FOUNDER_LABELS = /^(founder|founders|interviewer|me|q|host|fondateur|fondatrice|intervieweur|intervieweuse)$/i;

  // ---------- transcript parsing ----------
  function parseTranscript(text) {
    var turns = [];
    String(text || '').split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim();
      if (!line) return;
      var m = line.match(/^(\p{L}[\p{L} .'-]{0,30}):\s*(.*)$/u);
      if (m) {
        turns.push({ speaker: m[1].trim(), role: FOUNDER_LABELS.test(m[1].trim()) ? 'founder' : 'interviewee', text: m[2].trim() });
      } else if (turns.length) {
        turns[turns.length - 1].text += ' ' + line;
      }
    });
    return turns;
  }

  // ---------- quote verification (the core trust mechanism) ----------
  function normalize(s) {
    return String(s || '')
      .normalize('NFC')
      .replace(/[\u00ab\u00bb]/g, '"')
      .replace(/[\u2018\u2019\u02bc]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/^[\s"'.,;:!?-]+|[\s"'.,;:!?-]+$/g, '')
      .trim();
  }

  // A quote is verified only if it appears verbatim inside ONE interviewee turn
  // (so it can neither be invented nor taken from the founder's own words).
  function verifyQuote(quote, turns) {
    var q = normalize(quote);
    if (q.split(' ').filter(Boolean).length < 3) return { ok: false, reason: 'too short to count as evidence' };
    var foundInFounder = false;
    for (var i = 0; i < turns.length; i++) {
      if (normalize(turns[i].text).indexOf(q) !== -1) {
        if (turns[i].role === 'interviewee') return { ok: true, turn: i, speaker: turns[i].speaker };
        foundInFounder = true;
      }
    }
    return { ok: false, reason: foundInFounder ? 'text is the founder\'s own words, not the interviewee\'s' : 'not found verbatim in the transcript' };
  }

  // ---------- question audit (deterministic rules, no model call) ----------
  var RULES = [
    { id: 'hypothetical', label: 'Hypothetical', re: /\b(would|will|could) (you|an?|the|it|this|that|they)\b|\bimagine\b|\bsuppose\b|\bwhat if\b|\bif (we|i) (built|made|offered|had)\b/i,
      fix: 'Ask about the last real time instead: "Tell me about the last time this happened. What did you do?"' },
    { id: 'leading', label: 'Leading', re: /\b(don't you|doesn't it|wouldn't (you|that|it)|isn't it|aren't you|you'd agree|great (fit|idea)|amazing|awesome|love)\b|, right\?$/i,
      fix: 'Remove the opinion from the question and ask neutrally: "How do you handle this today?"' },
    { id: 'pitch', label: 'Pitching', re: /\b(our|my) (app|tool|product|startup|solution)\b|\bwe('re| are) building\b/i,
      fix: 'Hold the pitch until the end; ask about their current workaround first.' }
  ];
  var PAST = /\b(last time|walk me through|tell me about|what did you|how did you|how often|how many|how much do you|when did you|what have you|what happened|what's your process|what do you do)\b|^did you\b|^do you (use|pay|have)\b/i;

  function classifyQuestion(text) {
    var flags = [];
    RULES.forEach(function (r) { if (r.re.test(text)) flags.push(r.id); });
    if (flags.length) return { kind: 'risky', flags: flags };
    if (PAST.test(text)) return { kind: 'good', flags: [] };
    return { kind: 'neutral', flags: [] };
  }

  function auditQuestions(turns) {
    var items = [];
    turns.forEach(function (t, i) {
      if (t.role !== 'founder' || t.text.indexOf('?') === -1) return;
      var c = classifyQuestion(t.text);
      var fix = '';
      if (c.kind === 'risky') fix = RULES.filter(function (r) { return r.id === c.flags[0]; })[0].fix;
      items.push({ turn: i, text: t.text, kind: c.kind, flags: c.flags, fix: fix });
    });
    var risky = items.filter(function (x) { return x.kind === 'risky'; }).length;
    var good = items.filter(function (x) { return x.kind === 'good'; }).length;
    return { items: items, total: items.length, risky: risky, good: good };
  }

  // The founder question right before an interviewee turn; weak evidence if that question was risky.
  function precedingQuestion(turns, idx) {
    for (var i = idx - 1; i >= 0; i--) if (turns[i].role === 'founder') return turns[i];
    return null;
  }

  // ---------- model I/O ----------
  function buildPrompt(transcriptText, hypotheses) {
    var hs = hypotheses.map(function (h, i) { return 'H' + (i + 1) + ': ' + h; }).join('\n');
    return [
      'You analyse ONE customer-discovery interview transcript.',
      'Hypotheses the founder wants to test:',
      hs,
      '',
      'Return ONLY a JSON array (max 6 items). Each item: {"hypothesis":"H1|H2|H3|NEW","stance":"supports|contradicts|unclear","quote":"...","why":"one short sentence: why this quote bears on the hypothesis"}.',
      'Rules: "quote" must be copied EXACTLY, character for character, from a single line spoken by the interviewee (never the founder).',
      'Do not paraphrase. Do not merge lines. If nothing fits, return [].',
      '',
      'TRANSCRIPT:',
      transcriptText
    ].join('\n');
  }

  function parseModelJson(raw) {
    var s = String(raw || '').trim();
    s = s.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    var a = s.indexOf('['), b = s.lastIndexOf(']');
    if (a === -1 || b === -1 || b < a) return [];
    try {
      var arr = JSON.parse(s.slice(a, b + 1));
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (x) { return x && typeof x.quote === 'string'; }).map(function (x) {
        var h = String(x.hypothesis || 'NEW').toUpperCase();
        var st = String(x.stance || 'unclear').toLowerCase();
        return { hypothesis: /^H\d$/.test(h) ? h : 'NEW', stance: ['supports', 'contradicts', 'unclear'].indexOf(st) !== -1 ? st : 'unclear', quote: x.quote, why: typeof x.why === 'string' ? x.why.slice(0, 240) : '' };
      });
    } catch (e) { return []; }
  }

  // Verify every candidate finding in code. Unverified ones are kept but flagged, never silently dropped.
  function verifyFindings(candidates, turns, transcriptId) {
    return candidates.map(function (c, n) {
      var v = verifyQuote(c.quote, turns);
      var weak = false, weakWhy = '';
      if (v.ok) {
        var pq = precedingQuestion(turns, v.turn);
        if (pq && classifyQuestion(pq.text).kind === 'risky') { weak = true; weakWhy = 'answer to a risky question: "' + pq.text + '"'; }
      }
      return {
        id: transcriptId + '-' + (n + 1), transcript: transcriptId,
        hypothesis: c.hypothesis, stance: c.stance, quote: c.quote, why: c.why || '',
        verified: v.ok, reason: v.ok ? '' : v.reason, speaker: v.ok ? v.speaker : '',
        weak: weak, weakWhy: weakWhy, decision: null
      };
    });
  }

  // Run one transcript through any model function: callModel(prompt) -> Promise<{text, usage}>
  async function analyzeTranscript(t, hypotheses, callModel) {
    var turns = parseTranscript(t.text);
    var res = await callModel(buildPrompt(t.text, hypotheses));
    var findings = verifyFindings(parseModelJson(res.text), turns, t.id);
    return { findings: findings, usage: res.usage || null, audit: auditQuestions(turns) };
  }

  // ---------- verdicts (only accepted, verified, non-weak evidence counts) ----------
  function hypothesisVerdicts(hypotheses, findings) {
    return hypotheses.map(function (h, i) {
      var key = 'H' + (i + 1);
      var counted = findings.filter(function (f) { return f.hypothesis === key && f.decision === 'accept' && f.verified && !f.weak; });
      var sup = {}, con = {};
      counted.forEach(function (f) { if (f.stance === 'supports') sup[f.transcript] = 1; if (f.stance === 'contradicts') con[f.transcript] = 1; });
      var s = Object.keys(sup).length, c = Object.keys(con).length, label;
      if (s + c < 2) label = 'Not enough evidence yet';
      else if (s > c) label = 'Leaning supported';
      else if (c > s) label = 'Leaning contradicted';
      else label = 'Mixed evidence';
      return { key: key, text: h, supportInterviews: s, contradictInterviews: c, label: label };
    });
  }

  // ---------- confirmation-bias mirror (rule-based) ----------
  // Compares how often the founder accepted supporting vs contradicting findings (verified ones only).
  function biasMirror(findings) {
    var d = findings.filter(function (f) { return f.verified && f.decision && f.stance !== 'unclear'; });
    function rate(st) {
      var xs = d.filter(function (f) { return f.stance === st; });
      var acc = xs.filter(function (f) { return f.decision === 'accept'; }).length;
      return { n: xs.length, accepted: acc, rate: xs.length ? acc / xs.length : null };
    }
    var sup = rate('supports'), con = rate('contradicts'), flag = false, msg;
    if (sup.n < 2 || con.n < 2) msg = 'Too few decided findings on one side to compare (needs at least 2 supporting and 2 contradicting).';
    else {
      var gap = Math.round(100 * (sup.rate - con.rate));
      flag = gap >= 30;
      msg = 'You accepted ' + sup.accepted + ' of ' + sup.n + ' supporting and ' + con.accepted + ' of ' + con.n + ' contradicting findings.' +
        (flag ? ' You rejected contradicting evidence noticeably more often (gap ' + gap + ' points). Re-read the rejected contradicting quotes once more.' : ' No large gap between the two sides.');
    }
    return { supports: sup, contradicts: con, flag: flag, message: msg };
  }

  // What to do next, per hypothesis, from the verdict label (rule-based, no model call).
  function nextSteps(verdicts) {
    return verdicts.map(function (v) {
      var t;
      if (v.label === 'Not enough evidence yet') t = 'Run at least ' + Math.max(1, 2 - (v.supportInterviews + v.contradictInterviews)) + ' more interview(s) that ask about past behaviour on this topic.';
      else if (v.label === 'Mixed evidence') t = 'Split the interviews by customer type; the two sides may be two different segments.';
      else if (v.label === 'Leaning contradicted') t = 'Look for the strongest contradicting quote, then rewrite or drop this hypothesis before building.';
      else t = 'Test it once more with a different customer segment before you rely on it.';
      return { key: v.key, text: t };
    });
  }

  // ---------- export ----------
  function exportMarkdown(state) {
    var L = [];
    L.push('# Interview Lab report');
    L.push('');
    L.push('Only findings the founder accepted AND the code verified verbatim are included.');
    L.push('');
    L.push('## Hypotheses (written before analysis)');
    state.hypotheses.forEach(function (h, i) { L.push('- H' + (i + 1) + ': ' + h); });
    L.push('');
    L.push('## Verdicts');
    L.push('| Hypothesis | Supporting interviews | Contradicting interviews | Verdict |');
    L.push('|---|---|---|---|');
    hypothesisVerdicts(state.hypotheses, state.findings).forEach(function (v) {
      L.push('| ' + v.key + ' | ' + v.supportInterviews + ' | ' + v.contradictInterviews + ' | ' + v.label + ' |');
    });
    L.push('');
    L.push('## Next steps');
    nextSteps(hypothesisVerdicts(state.hypotheses, state.findings)).forEach(function (n) { L.push('- ' + n.key + ': ' + n.text); });
    L.push('');
    L.push('## Your decisions (confirmation-bias check)');
    L.push(biasMirror(state.findings).message);
    L.push('');
    L.push('## Accepted evidence');
    var acc = state.findings.filter(function (f) { return f.decision === 'accept' && f.verified; });
    if (!acc.length) L.push('_None accepted._');
    acc.forEach(function (f) {
      L.push('- **' + f.hypothesis + ' / ' + f.stance + '** (' + f.transcript + ', ' + f.speaker + ')' + (f.weak ? ' - WEAK: ' + f.weakWhy : '') + ': "' + f.quote + '"' + (f.why ? ' (model\'s reason, unchecked: ' + f.why + ')' : ''));
    });
    L.push('');
    L.push('## Rejected or unverified (kept for the audit trail)');
    state.findings.filter(function (f) { return !(f.decision === 'accept' && f.verified); }).forEach(function (f) {
      L.push('- ' + f.transcript + ': "' + f.quote + '" - ' + (f.verified ? 'rejected by founder' : 'NOT VERIFIED (' + f.reason + ')'));
    });
    L.push('');
    L.push('## Question audit');
    L.push('Founder questions: ' + state.audit.total + ' | risky: ' + state.audit.risky + ' | past-behaviour: ' + state.audit.good);
    state.audit.items.filter(function (x) { return x.kind === 'risky'; }).forEach(function (x) {
      L.push('- "' + x.text + '" [' + x.flags.join(', ') + '] -> ' + x.fix);
    });
    L.push('');
    L.push('## Run usage');
    var u = state.usage;
    L.push('Mode: ' + u.mode + ' | model calls: ' + u.calls + ' | approx tokens: ' + u.tokens + ' | models: ' + (u.models.join(', ') || 'none (demo replay)'));
    return L.join('\n');
  }

  var api = {
    parseTranscript: parseTranscript, normalize: normalize, verifyQuote: verifyQuote,
    classifyQuestion: classifyQuestion, auditQuestions: auditQuestions, precedingQuestion: precedingQuestion,
    buildPrompt: buildPrompt, parseModelJson: parseModelJson, verifyFindings: verifyFindings,
    analyzeTranscript: analyzeTranscript, hypothesisVerdicts: hypothesisVerdicts, biasMirror: biasMirror, nextSteps: nextSteps, exportMarkdown: exportMarkdown
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Core = api;
})(typeof window !== 'undefined' ? window : globalThis);
