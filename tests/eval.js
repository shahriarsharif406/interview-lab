/* Measured evaluation of the quote verifier. Run: node tests/eval.js  (writes docs/EVAL.md)
   All cases are built by the team from the 6 synthetic transcripts. This measures the CODE verifier,
   not any language model. Case lists are fixed in this file, so the numbers are reproducible. */
const fs = require('fs'), path = require('path');
const C = require('../src/core.js');
const { SAMPLES, FRENCH_SAMPLE } = require('../data/samples.js');
const ALL = SAMPLES.concat([FRENCH_SAMPLE]);
const T = Object.fromEntries(ALL.map(s => [s.id, C.parseTranscript(s.text)]));
const ver = (id, q) => C.verifyQuote(q, T[id]).ok;
const turnOf = (id, i) => T[id].filter(t => t.role === 'interviewee')[i].text;
const cases = [];
const add = (cat, expect, id, quote) => cases.push({ cat, expect, id, quote });

// A. genuine quotes that MUST be accepted
add('genuine: full turn', true, 'T1', turnOf('T1', 1));
add('genuine: full turn', true, 'T2', turnOf('T2', 0));
add('genuine: full turn', true, 'T3', turnOf('T3', 1));
add('genuine: full turn', true, 'T5', turnOf('T5', 0));
add('genuine: full turn', true, 'T6', turnOf('T6', 0));
add('genuine: exact fragment', true, 'T1', 'maybe two or three times a month');
add('genuine: exact fragment', true, 'T1', "It's the awkwardness of asking for it.");
add('genuine: exact fragment', true, 'T2', 'I take a 50 percent deposit upfront');
add('genuine: exact fragment', true, 'T2', "I'd rather automate my contracts than my reminders.");
add('genuine: exact fragment', true, 'T6', 'À peu près une fois par mois');
add('genuine: case/punctuation differs', true, 'T1', 'MAYBE TWO OR THREE TIMES A MONTH!');
add('genuine: curly apostrophe', true, 'T1', 'It\u2019s the awkwardness of asking for it.');
add('genuine: NFD accents (decomposed)', true, 'T6', 'À peu près une fois par mois'.normalize('NFD'));
add('genuine: French guillemets', true, 'T6', '\u00ab \u00c0 peu pr\u00e8s une fois par mois \u00bb');
add('genuine: typographic apostrophe FR', true, 'T6', 'je l\u2019ai abandonn\u00e9 au bout de trois semaines');

// B. fabricated or wrong quotes that MUST be rejected
['I would definitely pay twenty euros a month for this.', 'My clients always pay me on time and I never chase them.',
 'I spend about ten hours a week writing reminder emails.', 'We tried three different tools and loved none of them.',
 'Honestly I would switch tomorrow if it integrated with my bank.', 'The tone of the emails is the only thing I care about.']
  .forEach(q => add('fabricated: invented sentence', false, 'T1', q));
['Writing each reminder took me around twenty minutes since I feared sounding impolite.', 'About one time every month.',
 'The deposit I ask for upfront is fifty percent of the project.', 'I automatically prefer to automate contracts instead of reminders.',
 'It is awkward to ask people for money.'].forEach((q, i) => add('fabricated: paraphrase of real line', false, i < 2 ? 'T1' : i < 4 ? 'T2' : 'T1', q));
add('wrong source: founder\'s own words', false, 'T1', 'Tell me about the last time a client paid you late.');
add('wrong source: founder\'s own words', false, 'T2', 'Walk me through the last invoice that went unpaid.');
add('wrong source: founder\'s own words', false, 'T2', "Don't you think automatic reminders would make life easier for freelancers?");
add('wrong source: founder\'s own words', false, 'T6', 'Racontez-moi la derni\u00e8re fois qu\u2019un client a pay\u00e9 en retard.');
add('merged across two turns', false, 'T1', 'I sent three emails. What did you try to fix it?');
add('merged across two turns', false, 'T1', "maybe two or three times a month. What did you try to fix it?");
add('merged across two turns', false, 'T2', 'Right now, zero. Not really. The deposit solved it.');
add('merged across two turns', false, 'T6', 'une fois par mois, parfois deux. Utilisez-vous un outil');
add('quote from another transcript', false, 'T2', 'maybe two or three times a month');
add('quote from another transcript', false, 'T3', 'Right now, zero.');
add('quote from another transcript', false, 'T1', 'About once a month.');
add('quote from another transcript', false, 'T5', "It's the awkwardness of asking for it.");
add('too short to count', false, 'T1', 'Maybe?');
add('too short to count', false, 'T2', 'Right now');
add('wrong accent / spelling', false, 'T6', 'A peu pres une fois par mois, parfois deux.');
add('near miss: one word changed', false, 'T1', 'maybe two or three times a week');

let rows = {}, wrong = [];
cases.forEach(c => {
  const got = ver(c.id, c.quote);
  const r = rows[c.cat] = rows[c.cat] || { n: 0, ok: 0, expect: c.expect };
  r.n++; if (got === c.expect) r.ok++; else wrong.push(c);
});
const gen = cases.filter(c => c.expect), fab = cases.filter(c => !c.expect);
const genOk = gen.filter(c => ver(c.id, c.quote)).length, fabOk = fab.filter(c => !ver(c.id, c.quote)).length;

// C. known limitation: a REAL but out-of-context fragment passes the verifier by design.
// The weak-evidence flag only covers it when the preceding founder question was risky.
const ctx = [
  { id: 'T1', frag: "it sounds nice", note: 'hedged answer to "Would you pay...?"' },
  { id: 'T3', frag: 'It would be useful', note: 'hedged answer to a hypothetical question' },
  { id: 'T2', frag: 'For some people, sure', note: 'start of a sentence that ends in a refusal' },
  { id: 'T1', frag: 'I looked at FreshBooks once', note: 'true quote, used for a hypothesis it does not test' }
].map(x => {
  const turns = T[x.id];
  const f = C.verifyFindings([{ hypothesis: 'H3', stance: 'supports', quote: x.frag }], turns, x.id)[0];
  return Object.assign(x, { accepted: f.verified, weak: f.weak });
});
const ctxAcc = ctx.filter(x => x.accepted).length, ctxWeak = ctx.filter(x => x.weak).length;

const t0 = process.hrtime.bigint(); for (let i = 0; i < 50; i++) cases.forEach(c => ver(c.id, c.quote));
const ms = Number(process.hrtime.bigint() - t0) / 1e6 / 50;

let md = '# Verifier evaluation (measured)\n\n';
md += 'Run `node tests/eval.js` to reproduce. This measures the **code verifier** only, not any language model. ';
md += 'Cases are written by the team from the 6 synthetic transcripts (5 English + 1 French), so this is a **small, controlled test**: the same team wrote the verifier and the cases, so a perfect score here shows the rules behave as designed, not that real-world accuracy is perfect.\n\n';
md += `- Genuine quotes accepted: **${genOk}/${gen.length}**\n- Fabricated or wrong quotes rejected: **${fabOk}/${fab.length}**\n`;
md += `- Time for all ${cases.length} checks: ${ms.toFixed(2)} ms (average of 50 passes)\n\n`;
md += '| Case type | Should be | Correct |\n|---|---|---|\n';
Object.keys(rows).forEach(k => { md += `| ${k} | ${rows[k].expect ? 'accepted' : 'rejected'} | ${rows[k].ok}/${rows[k].n} |\n`; });
md += '\n## Known limitation: real but out-of-context fragments\n';
md += `A short fragment that really appears in an interviewee turn is accepted, because it is verbatim. Of ${ctx.length} such cases, the verifier accepted ${ctxAcc} and the weak-evidence flag caught ${ctxWeak}. The rest rely on the human checkpoint.\n\n`;
ctx.forEach(x => { md += `- T${x.id.slice(1)} "${x.frag}": accepted=${x.accepted}, flagged weak=${x.weak} (${x.note})\n`; });
if (wrong.length) { md += '\n## Cases the verifier got wrong\n'; wrong.forEach(c => { md += `- [${c.cat}] ${c.id}: "${c.quote}" (expected ${c.expect ? 'accept' : 'reject'})\n`; }); }
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'EVAL.md'), md);
console.log(md);
if (process.argv.includes('--strict') && wrong.length) process.exit(1);
