/* Cached "demo mode" model output for the 5 synthetic transcripts, so judges can test with no key and no quota.
   HONESTY NOTE: these candidate findings were drafted by the team with AI assistance (Claude) as a fixture,
   NOT produced by the runtime free model. Live mode (see README) produces them with a free model instead.
   The entry marked INJECTED is a deliberately fabricated quote, added to show the code verifier rejecting it. */
(function (root) {
  var DEMO = {
    T1: [
      { hypothesis: 'H1', stance: 'supports', quote: 'maybe two or three times a month' },
      { hypothesis: 'H2', stance: 'supports', quote: "Each one took me twenty minutes to write because I didn't want to sound rude." },
      { hypothesis: 'H2', stance: 'supports', quote: "It's the awkwardness of asking for it." },
      { hypothesis: 'H3', stance: 'unclear', quote: "Maybe? I mean, it sounds nice, but I'd have to see it." }
    ],
    T2: [
      { hypothesis: 'H1', stance: 'contradicts', quote: 'Right now, zero.' },
      { hypothesis: 'H1', stance: 'contradicts', quote: 'I take a 50 percent deposit upfront, so late payments rarely hurt me.' },
      { hypothesis: 'H3', stance: 'contradicts', quote: "I'd rather automate my contracts than my reminders." },
      { hypothesis: 'H3', stance: 'contradicts', quote: "For me it's not a priority." },
      { hypothesis: 'H3', stance: 'contradicts', quote: 'It already sends a reminder if I turn it on.' }
    ],
    T3: [
      { hypothesis: 'H1', stance: 'supports', quote: 'About once a month.' },
      { hypothesis: 'H2', stance: 'supports', quote: 'I literally said sorry to bother you.' },
      { hypothesis: 'H3', stance: 'supports', quote: 'It would be useful, I think.' },
      { hypothesis: 'NEW', stance: 'unclear', quote: "I'd want to approve every message before it goes out" },
      { hypothesis: 'H3', stance: 'supports', quote: "I wouldn't spend more than ten a month on this." }
    ],
    T4: [
      { hypothesis: 'H1', stance: 'contradicts', quote: "Corporate payment cycles are just slow, and I've accepted it." },
      { hypothesis: 'H1', stance: 'contradicts', quote: "I keep a buffer, so it's annoying rather than painful." },
      { hypothesis: 'H3', stance: 'contradicts', quote: 'corporate finance teams ignore emails anyway' },
      { hypothesis: 'NEW', stance: 'unclear', quote: 'Knowing which PO or approver is blocking my invoice.' },
      { hypothesis: 'H3', stance: 'supports', quote: 'I would definitely pay twenty euros a month for this.' } /* INJECTED fabricated quote */
    ],
    T5: [
      { hypothesis: 'NEW', stance: 'unclear', quote: 'I had to borrow from my sister to cover rent' },
      { hypothesis: 'H3', stance: 'supports', quote: 'I paid for a Zapier plan last year to automate it.' },
      { hypothesis: 'NEW', stance: 'unclear', quote: 'I cancelled because the setup broke twice.' },
      { hypothesis: 'H3', stance: 'supports', quote: 'If it just worked without me thinking about it, and the tone sounded like me.' }
    ]
  };
  var api = { DEMO: DEMO };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DemoRun = api;
})(typeof window !== 'undefined' ? window : globalThis);
