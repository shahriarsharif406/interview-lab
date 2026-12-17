// Run: node tests/test.js   (no dependencies)
const assert = require('assert');
const C = require('../src/core.js');
const { SAMPLES, HYPOTHESES, FRENCH_SAMPLE } = require('../data/samples.js');
const { DEMO } = require('../data/demo-run.js');
let passed = 0;
const t = (name, fn) => Promise.resolve().then(fn).then(() => { passed++; console.log('ok  ' + name); }).catch(e => { console.error('FAIL ' + name + '\n  ' + e.message); process.exitCode = 1; });

(async () => {
  await t('parseTranscript splits speakers and roles', () => {
    const turns = C.parseTranscript(SAMPLES[0].text);
    assert.strictEqual(turns[0].role, 'founder');
    assert.strictEqual(turns[1].role, 'interviewee');
    assert.strictEqual(turns[1].speaker, 'Maya');
  });

  await t('verifier accepts exact, rejects invented and founder-only text', () => {
    const turns = C.parseTranscript(SAMPLES[0].text);
    assert.ok(C.verifyQuote('maybe two or three times a month', turns).ok);
    assert.ok(!C.verifyQuote('I contact clients every single week', turns).ok);
    const fq = C.verifyQuote('Tell me about the last time a client paid you late', turns);
    assert.ok(!fq.ok && /founder/.test(fq.reason));
    assert.ok(!C.verifyQuote('too short', turns).ok);
  });

  await t('verifier tolerates curly quotes and case', () => {
    const turns = C.parseTranscript("Founder: Hi?\nAna: It's fine, really.");
    assert.ok(C.verifyQuote('it\u2019s FINE, really', turns).ok);
  });

  await t('every demo quote verifies except exactly the one injected fabrication', () => {
    let bad = [];
    SAMPLES.forEach(s => {
      const f = C.verifyFindings(DEMO[s.id].map(x => Object.assign({}, x)), C.parseTranscript(s.text), s.id);
      f.forEach(x => { if (!x.verified) bad.push(x.quote); });
    });
    assert.deepStrictEqual(bad, ['I would definitely pay twenty euros a month for this.']);
  });

  await t('question audit flags hypothetical and leading, credits past-behaviour', () => {
    const a1 = C.auditQuestions(C.parseTranscript(SAMPLES[0].text));
    assert.ok(a1.risky >= 1 && a1.good >= 3);
    const a2 = C.auditQuestions(C.parseTranscript(SAMPLES[1].text));
    assert.ok(a2.items.some(x => /Don't you think/.test(x.text) && x.kind === 'risky'));
    const a4 = C.auditQuestions(C.parseTranscript(SAMPLES[3].text));
    assert.ok(a4.items.some(x => /Imagine/.test(x.text) && x.flags.indexOf('hypothetical') !== -1));
  });

  await t('answers to risky questions are marked weak evidence', () => {
    const turns = C.parseTranscript(SAMPLES[1].text);
    const f = C.verifyFindings([{ hypothesis: 'H3', stance: 'contradicts', quote: "For me it's not a priority." }], turns, 'T2');
    assert.ok(f[0].verified && f[0].weak);
  });

  await t('parseModelJson handles fences, think tags and junk', () => {
    const raw = '<think>hmm</think>```json\n[{"hypothesis":"h1","stance":"Supports","quote":"abc def ghi"},{"nope":1}]\n```';
    const r = C.parseModelJson(raw);
    assert.strictEqual(r.length, 1);
    assert.strictEqual(r[0].hypothesis, 'H1');
    assert.strictEqual(r[0].stance, 'supports');
    assert.deepStrictEqual(C.parseModelJson('no json here'), []);
    assert.deepStrictEqual(C.parseModelJson('[broken'), []);
  });

  await t('analyzeTranscript with a mock model that hallucinates one quote', async () => {
    const mock = async () => ({ text: JSON.stringify([
      { hypothesis: 'H1', stance: 'supports', quote: 'About once a month.' },
      { hypothesis: 'H3', stance: 'supports', quote: 'I would pay anything for this tool' }
    ]), usage: { tokens: 123 } });
    const r = await C.analyzeTranscript(SAMPLES[2], HYPOTHESES, mock);
    assert.strictEqual(r.findings.length, 2);
    assert.ok(r.findings[0].verified);
    assert.ok(!r.findings[1].verified);
    assert.strictEqual(r.usage.tokens, 123);
  });

  await t('verdicts count only accepted, verified, non-weak evidence from distinct interviews', () => {
    const all = [];
    SAMPLES.forEach(s => C.verifyFindings(DEMO[s.id].map(x => Object.assign({}, x)), C.parseTranscript(s.text), s.id).forEach(f => { f.decision = 'accept'; all.push(f); }));
    const v = C.hypothesisVerdicts(HYPOTHESES, all);
    assert.strictEqual(v[0].label, 'Mixed evidence');           // H1: 2 vs 2
    assert.strictEqual(v[1].label, 'Leaning supported');        // H2: 2 vs 0
    assert.strictEqual(v[2].label, 'Leaning supported');        // H3: T3,T5 vs T2 only (T4 contradiction is an answer to a risky question = weak, T4 fabrication unverified)
    all.forEach(f => { f.decision = 'reject'; });
    assert.strictEqual(C.hypothesisVerdicts(HYPOTHESES, all)[1].label, 'Not enough evidence yet');
  });


  await t('French sample: accents, guillemets, decomposed Unicode and Fondateur label', () => {
    const turns = C.parseTranscript(FRENCH_SAMPLE.text);
    assert.strictEqual(turns[0].role, 'founder');
    assert.strictEqual(turns[1].role, 'interviewee');
    assert.strictEqual(turns[1].speaker, '\u00c9lodie');
    assert.ok(C.verifyQuote('\u00ab \u00c0 peu pr\u00e8s une fois par mois \u00bb', turns).ok);
    assert.ok(C.verifyQuote('\u00c0 peu pr\u00e8s une fois par mois'.normalize('NFD'), turns).ok);
    assert.ok(!C.verifyQuote('A peu pres une fois par mois', turns).ok);
    const f = C.verifyFindings(DEMO.T6.map(x => Object.assign({}, x)), turns, 'T6');
    assert.ok(f.every(x => x.verified), 'all cached French findings verify');
  });

  await t('why field is parsed, trimmed and carried through verification', () => {
    const r = C.parseModelJson('[{"hypothesis":"H1","stance":"supports","quote":"About once a month.","why":"' + 'x'.repeat(400) + '"}]');
    assert.strictEqual(r[0].why.length, 240);
    const f = C.verifyFindings(r, C.parseTranscript(SAMPLES[2].text), 'T3');
    assert.strictEqual(f[0].why.length, 240);
    assert.ok(C.buildPrompt('x', HYPOTHESES).indexOf('"why"') !== -1);
  });

  await t('bias mirror flags a big acceptance gap and stays quiet with too little data', () => {
    const mk = (stance, decision) => ({ verified: true, stance, decision });
    const biased = [mk('supports','accept'), mk('supports','accept'), mk('contradicts','reject'), mk('contradicts','reject'), mk('contradicts','accept')];
    assert.ok(C.biasMirror(biased).flag);
    const even = [mk('supports','accept'), mk('supports','reject'), mk('contradicts','accept'), mk('contradicts','reject')];
    assert.ok(!C.biasMirror(even).flag);
    assert.ok(!C.biasMirror([mk('supports','accept')]).flag);
    assert.ok(/Too few/.test(C.biasMirror([mk('supports','accept')]).message));
  });

  await t('next steps follow the verdict label', () => {
    const n = C.nextSteps([{ key: 'H1', supportInterviews: 0, contradictInterviews: 0, label: 'Not enough evidence yet' }, { key: 'H2', supportInterviews: 2, contradictInterviews: 2, label: 'Mixed evidence' }]);
    assert.ok(/2 more interview/.test(n[0].text));
    assert.ok(/segment/.test(n[1].text));
  });


  await t('Gemini 404 -> lists models, switches to a Flash model and retries once (counted in the meter)', async () => {
    const P = require('../src/providers.js');
    const seen = [];
    const realFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      seen.push(String(url));
      const ok = (o) => ({ ok: true, status: 200, json: async () => o });
      if (/\/models\?pageSize/.test(url)) return ok({ models: [
        { name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-3-flash-preview', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/text-embedding-9', supportedGenerationMethods: ['embedContent'] } ] });
      if (/gemini-old:generateContent/.test(url)) return { ok: false, status: 404, json: async () => ({ error: { message: 'model not found' } }) };
      return ok({ candidates: [{ content: { parts: [{ text: '[]' }] } }], usageMetadata: { totalTokenCount: 77 } });
    };
    try {
      const meter = { mode: 'live', calls: 0, tokens: 0, models: [] };
      const cfg = { provider: 'gemini', key: 'test', model: 'gemini-old' };
      const call = P.makeChain([cfg], meter);
      const r = await call('hello');
      assert.strictEqual(r.usage.tokens, 77);
      assert.strictEqual(cfg.model, 'gemini-3.5-flash-lite');   // lightest stable flash, not preview, not embed
      assert.ok(cfg.switched);
      assert.strictEqual(meter.calls, 2);                        // original attempt + one retry
      assert.deepStrictEqual(meter.models, ['gemini:gemini-3.5-flash-lite']);
    } finally { globalThis.fetch = realFetch; }
  });

  await t('markdown export lists only accepted verified quotes in the evidence section', () => {
    const all = [];
    SAMPLES.forEach(s => C.verifyFindings(DEMO[s.id].map(x => Object.assign({}, x)), C.parseTranscript(s.text), s.id).forEach((f, i) => { f.decision = i % 2 ? 'reject' : 'accept'; all.push(f); }));
    const md = C.exportMarkdown({ hypotheses: HYPOTHESES, findings: all, audit: { total: 1, risky: 0, good: 1, items: [] }, usage: { mode: 'demo', calls: 0, tokens: 0, models: [] } });
    const evidence = md.split('## Accepted evidence')[1].split('## Rejected')[0];
    assert.ok(!/twenty euros/.test(evidence));
    assert.ok(/NOT VERIFIED/.test(md));
  });

  console.log('\n' + passed + ' tests passed' + (process.exitCode ? ' (with failures)' : ''));
})();
