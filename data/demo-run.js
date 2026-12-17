/* Cached "demo mode" model output for the 5 synthetic transcripts, so judges can test with no key and no quota.
   HONESTY NOTE: these candidate findings were drafted by the team with AI assistance (Claude) as a fixture,
   NOT produced by the runtime free model. Live mode (see README) produces them with a free model instead.
   The entry marked INJECTED is a deliberately fabricated quote, added to show the code verifier rejecting it. */
(function (root) {
  var DEMO = {
    T1: [
      { hypothesis: 'H1', stance: 'supports', quote: 'maybe two or three times a month', why: "Reports chasing late payments several times a month." },
      { hypothesis: 'H2', stance: 'supports', quote: "Each one took me twenty minutes to write because I didn't want to sound rude.", why: "Shows writing reminders is slow and uncomfortable." },
      { hypothesis: 'H2', stance: 'supports', quote: "It's the awkwardness of asking for it.", why: "Names the discomfort directly." },
      { hypothesis: 'H3', stance: 'unclear', quote: "Maybe? I mean, it sounds nice, but I'd have to see it.", why: "Lukewarm answer, no commitment to pay." }
    ],
    T2: [
      { hypothesis: 'H1', stance: 'contradicts', quote: 'Right now, zero.', why: "No unpaid invoices at the moment, so little chasing." },
      { hypothesis: 'H1', stance: 'contradicts', quote: 'I take a 50 percent deposit upfront, so late payments rarely hurt me.', why: "A deposit already solves the problem for this person." },
      { hypothesis: 'H3', stance: 'contradicts', quote: "I'd rather automate my contracts than my reminders.", why: "Prefers other automation over paid reminders." },
      { hypothesis: 'H3', stance: 'contradicts', quote: "For me it's not a priority.", why: "Says reminders are not a priority." },
      { hypothesis: 'H3', stance: 'contradicts', quote: 'It already sends a reminder if I turn it on.', why: "Existing tool already covers reminders." }
    ],
    T3: [
      { hypothesis: 'H1', stance: 'supports', quote: 'About once a month.', why: "States how often late payments happen." },
      { hypothesis: 'H2', stance: 'supports', quote: 'I literally said sorry to bother you.', why: "Shows discomfort when chasing." },
      { hypothesis: 'H3', stance: 'supports', quote: 'It would be useful, I think.', why: "Mild interest, hedged." },
      { hypothesis: 'NEW', stance: 'unclear', quote: "I'd want to approve every message before it goes out", why: "New need: approval before sending." },
      { hypothesis: 'H3', stance: 'supports', quote: "I wouldn't spend more than ten a month on this.", why: "Gives a price ceiling, so some willingness to pay." }
    ],
    T4: [
      { hypothesis: 'H1', stance: 'contradicts', quote: "Corporate payment cycles are just slow, and I've accepted it.", why: "Accepts delays as normal, not a pain." },
      { hypothesis: 'H1', stance: 'contradicts', quote: "I keep a buffer, so it's annoying rather than painful.", why: "Problem is tolerable thanks to a buffer." },
      { hypothesis: 'H3', stance: 'contradicts', quote: 'corporate finance teams ignore emails anyway', why: "Doubts reminders would work on corporate clients." },
      { hypothesis: 'NEW', stance: 'unclear', quote: 'Knowing which PO or approver is blocking my invoice.', why: "New need: visibility on who blocks payment." },
      { hypothesis: 'H3', stance: 'supports', quote: 'I would definitely pay twenty euros a month for this.', why: "Strong willingness to pay (fabricated on purpose)." } /* INJECTED fabricated quote */
    ],
    T5: [
      { hypothesis: 'NEW', stance: 'unclear', quote: 'I had to borrow from my sister to cover rent', why: "Late payments caused real money stress." },
      { hypothesis: 'H3', stance: 'supports', quote: 'I paid for a Zapier plan last year to automate it.', why: "Has already paid for a workaround." },
      { hypothesis: 'NEW', stance: 'unclear', quote: 'I cancelled because the setup broke twice.', why: "Shows why existing workaround failed." },
      { hypothesis: 'H3', stance: 'supports', quote: 'If it just worked without me thinking about it, and the tone sounded like me.', why: "Conditions for paying: zero effort and personal tone." }
    ],
    T6: [
      { hypothesis: 'H1', stance: 'supports', quote: 'À peu près une fois par mois, parfois deux.', why: 'Gives the frequency of late payments.' },
      { hypothesis: 'H2', stance: 'supports', quote: 'chaque mail m\u2019a pris un quart d\u2019heure parce que je n\u2019ose pas être trop directe', why: 'Shows discomfort when writing reminders.' },
      { hypothesis: 'NEW', stance: 'unclear', quote: 'Je l\u2019ai abandonné au bout de trois semaines.', why: 'Workaround abandoned.' }
    ]
  };
  var api = { DEMO: DEMO };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DemoRun = api;
})(typeof window !== 'undefined' ? window : globalThis);
