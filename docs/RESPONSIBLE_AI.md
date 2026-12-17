# Responsible AI

**Data.** All transcripts are synthetic. The app has no server and no database; transcript text goes only to the provider the user chooses (or stays on their machine with Ollama). Keys live in page memory and are never stored or logged. Real interviews contain personal data, so people must give consent first and should be anonymised; use Ollama for sensitive material because free hosted tiers may use inputs to improve their models.

**Hallucination.** Language models invent quotes. We do not try to prompt this away. A deterministic verifier rejects any quote not found verbatim in one interviewee turn, and the report lists unverified quotes separately.

**What the verifier cannot do.** It proves a quote exists, not that it was understood in context or that the stance is right. The founder reviews each finding for that reason.

**Bias.** Founders hear what they hope to hear. The hypothesis lock, the weak-evidence tag and the question audit exist to push against confirmation bias. The audit's rules are simple and English-only, and will miss some leading questions and flag some fair ones.

**No external actions.** The agent sends nothing, emails nobody and posts nowhere. Its only output is a local report the founder downloads.

**Frugality and access.** Demo mode needs no key and no quota. Live mode runs on free tiers or fully offline with an open-weight model. One run is about five short calls.

**Limits.** English transcripts only. Free-tier limits and model names change; defaults are editable. Not a substitute for talking to customers or for statistical evidence: five interviews can suggest, not prove.

## Measured limits of the verifier
See [EVAL.md](EVAL.md). On our own small test the verifier behaved as designed. Its known weakness is a real but out-of-context fragment: it is verbatim, so it passes. The weak-evidence flag covers some of these, the rest rely on the human checkpoint. The question audit is English-only, so French transcripts get verification but no audit.
