# Time-Saved Report

**Task automated:** turning a batch of customer-discovery interview transcripts into evidence-backed findings, plus a check of the founder's own questions.

## What was measured, and what is assumed
| Item | Value | Status |
|---|---|---|
| Quote verification + question audit for 5 transcripts | 0.74 ms per pass in Node (average of 200 passes) | **Measured** |
| Manual baseline: read, highlight and tag one interview against 3 hypotheses | 20 min per transcript, 100 min for 5 | **Assumption** (editable in the app) |
| Agent run in Live mode | about 20 s for 5 transcripts (app timer) | **Measured once**, same live run; varies with provider and queue |
| Founder review of every finding | about 1 min per transcript, 5 min for 5 | **Estimate** |
| Model calls and tokens per run | 5 calls, 3,235 tokens (app meter, approximate) | **Measured once**, live Gemini run, Dec 17, 2026 (see AI Disclosure) |

## Worked estimate (5 interviews)
Manual: 5 x 20 = **100 min**. With Interview Lab: about 1 min run + about 5-10 min review = **6-11 min**. Estimated saving **about 90 min**, roughly 90%.

This is an estimate built on an assumed baseline. We do not present it as a measurement. The app shows the same arithmetic live: in Live mode it times the agent run and the founder's review, and in Demo mode it claims no saving because no model runs.

## How to replace the assumptions with measurements (30 minutes)
0. The app has a stopwatch box in step 6: time yourself coding one transcript by hand, enter the minutes, and the baseline switches from our assumption to your measurement (scaled by word count).
1. One person codes the 5 synthetic transcripts by hand against the 3 hypotheses with a stopwatch.
2. Another person runs Live mode and reads the on-screen times.
3. Put both numbers in the table above.

## What the time saving does not include
Time to write good interview questions, and the value of the human judgment the tool deliberately keeps: the founder still decides every finding. The goal is less reading and coding, not less thinking.
