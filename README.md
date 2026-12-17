# Interview Lab

**One task:** turn customer-discovery interview transcripts into findings a founder can trust.
Every finding carries a verbatim quote. **Code** checks that the quote really exists in an interviewee's words, and **you** accept or reject each finding before anything is exported.

Built for the *AI Agents for Founders Challenge (HETIC 2026)*. Free models only. No paid credits at runtime.

![architecture](docs/architecture.png)

## Try it in 30 seconds (no key, no install)
Open the live page (GitHub Pages link in the Devpost submission) or open `index.html` locally.
1. Click **Lock hypotheses** (3 hypotheses about a fictional product are pre-filled).
2. Click **Run analysis** in *Demo* mode: a cached run on 5 synthetic interviews.
3. Accept or reject each finding. One quote is deliberately fabricated: the verifier marks it **NOT VERIFIED** and it cannot be accepted.
4. Read the verdicts and question audit, then download the report.

## Run with a real free model (Live mode)
Pick one or more. They are tried in order if one fails (quota, network, bad key).
| Provider | What you need | Notes |
|---|---|---|
| Gemini (Google AI Studio free tier) | a free API key | default model `gemini-3.5-flash-lite`, editable. If Google retires a model (HTTP 404), the app asks the API which Flash models your key can use and retries once |
| Groq (free tier) | a free API key | default model `openai/gpt-oss-20b`, editable |
| Ollama (local, offline) | `ollama pull qwen3:8b`, then start Ollama with `OLLAMA_ORIGINS=*` so the page may call it | runs on 8 GB RAM class machines per Ollama's model pages |

Keys are held in page memory only. Nothing is stored or sent anywhere except to the provider you choose. Free-tier limits change often, so check your provider's console.

## What is different
Related tools exist (for example FaultLine on Devpost, `npow/elicit` on GitHub, Unpitched, Validar). We do not claim to be first. Our choices:
- **Quotes are verified by code, not by a model.** A quote must appear verbatim inside one interviewee turn. Invented quotes and the founder's own words are rejected.
- **You write your hypotheses first and lock them.** Verdicts then count only evidence you accepted.
- **Answers to leading or hypothetical questions are tagged weak** and do not count toward a verdict.
- **Small free models are enough**, because the judging step is deterministic code. Measured on a small controlled test: see [docs/EVAL.md](docs/EVAL.md).
- **It checks you too.** After you decide, a confirmation-bias check compares how often you accepted supporting vs contradicting findings. Contradicting findings are shown first.
- **Time saved is measurable.** A built-in stopwatch lets you replace our assumed baseline with your own measured one.
- **Not English-only.** The verifier handles accents and guillemets (French sample included). The question audit is English-only.

## Tests
```
node tests/test.js            # 14 unit tests, no dependencies
node tests/eval.js            # measured verifier evaluation, rewrites docs/EVAL.md
python3 tests/e2e.py          # headless browser run of demo mode (needs playwright + Chrome)
python3 tests/e2e_live.py     # live mode with the network mocked: Gemini 429 -> Groq fallback, fabricated quote rejected
```
Live mode has been tested only against mocked providers in the build environment (its network is allow-listed). Please run it once with your own free key.

## Project layout
`src/core.js` verifier, audit, prompts, verdicts, export | `src/providers.js` free-model providers and fallback | `src/app.js` UI | `data/` synthetic transcripts and the cached demo run | `docs/` submission documents.

## Documents
[AI Disclosure](docs/AI_DISCLOSURE.md) | [Time-Saved Report](docs/TIME_SAVED.md) | [Human Judgment](docs/HUMAN_JUDGMENT.md) | [Responsible AI](docs/RESPONSIBLE_AI.md) | [Architecture](docs/architecture.svg)

## Limits
The verifier proves a quote **exists**, not that it was understood in context. Stance labels (supports, contradicts) come from a model and can be wrong, which is why you review every one. Synthetic data only: do not paste real people's personal data.

MIT license.
