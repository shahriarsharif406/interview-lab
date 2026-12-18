# AI Disclosure Statement

## A. AI used at runtime (what judges run)
| Mode | Model / provider | Role | Plan | Calls per run (5 transcripts) | Tokens per run |
|---|---|---|---|---|---|
| Demo (default) | none | replays a cached result; verifier and audit are plain code | n/a | 0 | 0 |
| Live, option 1 | Google Gemini via AI Studio, default `gemini-3.5-flash-lite` (editable; if the model returns 404 the app lists the key's available Flash models, picks the lightest stable one and retries, which counts as one extra call) | proposes candidate findings as JSON: hypothesis, stance, quote | free tier, user's own key | 5 (1 per transcript) | **3,235 measured in one live run** (Dec 17, 2026; see below) |
| Live, option 2 | Groq, default `openai/gpt-oss-20b` (editable) | same role, used if option 1 fails | free tier, user's own key | 5 | same order as option 1, not measured |
| Live, option 3 | Ollama running `qwen3:8b` locally (editable) | same role, fully offline | free, open-weight | 5 | same order as option 1, not measured |

- Worst case (every provider tried for every transcript): 15 calls. The in-app usage meter counts every attempt and every token the provider reports, and prints the numbers after each run.
- The runtime prompt also asks the model for a one-line "why" per finding. It is shown to the founder as unchecked model text and never affects verification or verdicts. This adds a few tokens per finding, so the estimate below is slightly low.
- **Measured live run (Dec 17, 2026):** Gemini free tier, model `gemini-3.5-flash-lite`, 5 transcripts, mode live, **5 model calls, 3,235 tokens**, no fallback needed. The token figure is the app's own meter (characters divided by 4 for prompt and reply), not a provider invoice, so read it as approximate. It is one run, not an average. A second live run on Dec 18, 2026 (screen-recorded and shown in the demo video) measured 5 calls and 3,180 tokens with the same model, which suggests the order of magnitude but is still only two samples. Groq and Ollama have not been measured; their figures stay unmeasured estimates of the same order.
- Earlier pre-launch estimate (about 2,500 tokens, from the cached demo) was low, mainly because the model also writes a one-line reason per finding.
- No paid credits, no paid plans and no paid API are used at runtime. Defaults are editable, so if a provider renames or retires a model the user can type another free one.
- Free tiers may use inputs to improve provider models. The synthetic transcripts are invented, so nothing private is sent. Use Ollama for anything sensitive.

## B. Deterministic code (not AI)
Quote verification, the question audit (leading / hypothetical / pitching rules), weak-evidence tagging, verdict counting and report export are ordinary JavaScript in `src/core.js`. They are the part that decides what counts as evidence.

## C. AI used to build the project
| Tool | Role | Notes |
|---|---|---|
| Claude (Anthropic) via the team's Claude account | research on rules, free-tier limits and competitors; wrote the code, tests, synthetic transcripts and documents under the team's direction | build time only; not used at runtime. Claude Pro plan (paid subscription) |
| Cached demo fixture | candidate findings in `data/demo-run.js` were drafted with Claude, then every quote was checked by the verifier tests | disclosed in the file header. One entry is a deliberately fabricated quote, marked INJECTED, to show the verifier working |

## D. Data
All five transcripts are synthetic, written for this project. No real person's data is used.
