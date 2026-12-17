# AI Disclosure Statement

## A. AI used at runtime (what judges run)
| Mode | Model / provider | Role | Plan | Calls per run (5 transcripts) | Tokens per run |
|---|---|---|---|---|---|
| Demo (default) | none | replays a cached result; verifier and audit are plain code | n/a | 0 | 0 |
| Live, option 1 | Google Gemini via AI Studio, default `gemini-3.5-flash-lite` (editable; if the model returns 404 the app lists the key's available Flash models, picks the lightest stable one and retries, which counts as one extra call) | proposes candidate findings as JSON: hypothesis, stance, quote | free tier, user's own key | 5 (1 per transcript) | about 2,500 (estimate) |
| Live, option 2 | Groq, default `openai/gpt-oss-20b` (editable) | same role, used if option 1 fails | free tier, user's own key | 5 | about 2,500 (estimate) |
| Live, option 3 | Ollama running `qwen3:8b` locally (editable) | same role, fully offline | free, open-weight | 5 | about 2,500 (estimate) |

- Worst case (every provider tried for every transcript): 15 calls. The in-app usage meter counts every attempt and every token the provider reports, and prints the numbers after each run.
- The runtime prompt also asks the model for a one-line "why" per finding. It is shown to the founder as unchecked model text and never affects verification or verdicts. This adds a few tokens per finding, so the estimate below is slightly low.
- Token estimate: the real prompts for the 5 sample transcripts are about 1,950 tokens in total, plus about 570 tokens of output in the cached demo result, so about 2,500 per run. Computed as characters divided by 4. It has **not** been measured against a live provider (the build environment cannot reach those hosts), so treat it as an estimate. The live meter shows the real number.
- No paid credits, no paid plans and no paid API are used at runtime. Defaults are editable, so if a provider renames or retires a model the user can type another free one.
- Free tiers may use inputs to improve provider models. The synthetic transcripts are invented, so nothing private is sent. Use Ollama for anything sensitive.

## B. Deterministic code (not AI)
Quote verification, the question audit (leading / hypothetical / pitching rules), weak-evidence tagging, verdict counting and report export are ordinary JavaScript in `src/core.js`. They are the part that decides what counts as evidence.

## C. AI used to build the project
| Tool | Role | Notes |
|---|---|---|
| Claude (Anthropic) via the team's Claude account | research on rules, free-tier limits and competitors; wrote the code, tests, synthetic transcripts and documents under the team's direction | build time only; not used at runtime. Team to confirm plan name before submitting: ____ |
| Cached demo fixture | candidate findings in `data/demo-run.js` were drafted with Claude, then every quote was checked by the verifier tests | disclosed in the file header. One entry is a deliberately fabricated quote, marked INJECTED, to show the verifier working |

## D. Data
All five transcripts are synthetic, written for this project. No real person's data is used.
