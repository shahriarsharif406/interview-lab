# Human Judgment by Design

The agent never decides what is true. The founder does, at the points the interface forces.

1. **Hypotheses first.** The founder writes and locks three hypotheses before the agent runs, so the agent cannot shape what the founder believed. Run is refused until they are locked.
2. **Every finding is a decision.** Each finding is shown with its quote, hypothesis and stance. The founder presses Accept or Reject. There is no "accept all".
3. **Code gates the evidence.** A quote the code cannot find verbatim in an interviewee's turn is marked NOT VERIFIED and has no Accept button. The model cannot talk its way past this.
4. **Weak evidence is visible.** An answer to a leading or hypothetical founder question is tagged weak with the question shown. The founder may accept it, but it does not count toward a verdict.
5. **Export is locked** until every verifiable finding has a decision. The report lists what was rejected and why, so the audit trail survives.

6. **The tool checks the human too.** Contradicting findings are listed first. After the founder decides, a confirmation-bias check compares acceptance of supporting vs contradicting findings and warns when the gap is 30 points or more (needs at least 2 of each). It only informs; the founder can ignore it.
7. **The model's reason is labelled as unchecked.** Each finding may show a one-line model reason. Only the quote is verified by code, and the interface says so.

## Language that avoids false certainty
Verdicts are "Not enough evidence yet", "Leaning supported", "Leaning contradicted" or "Mixed evidence". They count distinct interviews, need at least two supporting or contradicting interviews, and never say "proven".

## Where the human can still disagree with the tool
Stance labels come from a model and can be wrong; the founder can reject any of them. The question audit is rule-based and can misjudge a sentence; it shows the exact line so the founder can overrule it.
