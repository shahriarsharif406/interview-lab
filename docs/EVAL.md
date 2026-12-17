# Verifier evaluation (measured)

Run `node tests/eval.js` to reproduce. This measures the **code verifier** only, not any language model. Cases are written by the team from the 6 synthetic transcripts (5 English + 1 French), so this is a **small, controlled test**, not a claim about real-world accuracy.

- Genuine quotes accepted: **15/15**
- Fabricated or wrong quotes rejected: **27/27**
- Time for all 42 checks: 0.72 ms (average of 50 passes)

| Case type | Should be | Correct |
|---|---|---|
| genuine: full turn | accepted | 5/5 |
| genuine: exact fragment | accepted | 5/5 |
| genuine: case/punctuation differs | accepted | 1/1 |
| genuine: curly apostrophe | accepted | 1/1 |
| genuine: NFD accents (decomposed) | accepted | 1/1 |
| genuine: French guillemets | accepted | 1/1 |
| genuine: typographic apostrophe FR | accepted | 1/1 |
| fabricated: invented sentence | rejected | 6/6 |
| fabricated: paraphrase of real line | rejected | 5/5 |
| wrong source: founder's own words | rejected | 4/4 |
| merged across two turns | rejected | 4/4 |
| quote from another transcript | rejected | 4/4 |
| too short to count | rejected | 2/2 |
| wrong accent / spelling | rejected | 1/1 |
| near miss: one word changed | rejected | 1/1 |

## Known limitation: real but out-of-context fragments
A short fragment that really appears in an interviewee turn is accepted, because it is verbatim. Of 4 such cases, the verifier accepted 4 and the weak-evidence flag caught 3. The rest rely on the human checkpoint.

- T1 "it sounds nice": accepted=true, flagged weak=true (hedged answer to "Would you pay...?")
- T3 "It would be useful": accepted=true, flagged weak=true (hedged answer to a hypothetical question)
- T2 "For some people, sure": accepted=true, flagged weak=true (start of a sentence that ends in a refusal)
- T1 "I looked at FreshBooks once": accepted=true, flagged weak=false (true quote, used for a hypothesis it does not test)
