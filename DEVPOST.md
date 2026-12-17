# Devpost text, ready to paste

**Project name:** Interview Lab

**Tagline (one line):** Every finding is tied to a quote that code verified. You make the call.

## Inspiration
Founders are told to talk to customers, then asked to turn hours of conversation into a decision. Language models make that fast, but they also invent quotes and agree with whatever the founder hoped to hear. We wanted the speed without the invented evidence.

## What it does
You write three hypotheses and lock them. You give the agent interview transcripts (5 synthetic ones are built in). It proposes findings, each with a quote. **Code then checks that the quote appears word for word in an interviewee's turn**, and marks anything else NOT VERIFIED. You accept or reject every finding. The report counts only what you accepted and the code verified, and it never says "proven". A rule-based audit also flags your own leading and hypothetical questions, and answers to those are tagged weak. Each finding also shows the model's one-line reason (labelled as unchecked), contradicting findings are listed first, and after you decide a confirmation-bias check shows whether you rejected contradicting evidence more often than supporting evidence.

## Human checkpoint (shown in the demo)
Accept or reject on every finding, no accept-all. Export stays locked until every verifiable finding has a decision.

## How we built it
Plain HTML and JavaScript, no server. Free models only: Gemini free tier, Groq free tier, or Ollama running locally, tried in order. A cached demo mode needs no key at all. The verifier, question audit and verdicts are deterministic code, so small free models are enough. A usage meter counts calls and tokens for the AI Disclosure.

## Challenges
Free-tier limits change often, so we made demo mode and an offline path first-class. Models paraphrase when told to quote, so we stopped trusting them to judge and moved the judging into code.

## Accomplishments
15 unit tests, a measured evaluation of the verifier (see docs/EVAL.md: a small test the team wrote itself, so it shows the rules behave as designed, not real-world accuracy), plus browser tests for demo mode and for live mode with a mocked network (a provider fails with 429, the fallback answers, a fabricated quote is rejected).

## What we learned
The valuable part is not the summary. It is a clear line between what the model proposed and what a human accepted.

## What is next
More languages, audio transcription with a free local model, and a shared question bank.

## Related work (we are not the first)
FaultLine (Devpost), npow/elicit (GitHub), Unpitched and Validar also analyse interviews or Mom Test questions. Our difference is code-verified quotes, a locked-hypotheses step and a human decision on every finding.

## Built with
JavaScript, HTML, CSS, Gemini API (free tier), Groq API (free tier), Ollama, GitHub Pages

## Try it
Live demo: https://shahriarsharif406.github.io/interview-lab/ (works with no key; Demo mode)
Repo: https://github.com/shahriarsharif406/interview-lab

## Submission checklist
- [ ] Video of 3 minutes or less showing a full run with the checkpoint (YouTube or Vimeo). Draft is made; upload and paste the link.
- [ ] Public repo with install steps (README)
- [ ] Architecture diagram: docs/architecture.png
- [ ] AI Disclosure: docs/AI_DISCLOSURE.md (fill the plan name in section C)
- [ ] Time-Saved Report: docs/TIME_SAVED.md
- [ ] Human Judgment: docs/HUMAN_JUDGMENT.md
- [ ] Responsible AI: docs/RESPONSIBLE_AI.md
