/* SYNTHETIC transcripts written by the team for this project. No real people, no personal data.
   Scenario: a founder validating "NudgePay", automatic polite payment reminders for freelancers. */
(function (root) {
  var HYPOTHESES = [
    'Freelancers chase late payments at least once a month.',
    'Writing payment-reminder emails feels uncomfortable to freelancers.',
    'Freelancers would pay for a tool that automates payment reminders.'
  ];

  var SAMPLES = [
    { id: 'T1', title: 'Maya, illustrator', text: [
      'Founder: Thanks for making time. Tell me about the last time a client paid you late.',
      'Maya: Oh, last month. A magazine client owed me 1,800 euros and the invoice was 45 days overdue.',
      'Founder: What did you do about it?',
      "Maya: I sent three emails. Each one took me twenty minutes to write because I didn't want to sound rude.",
      'Founder: How often does this happen?',
      'Maya: Honestly, maybe two or three times a month. I have about a dozen active clients.',
      'Founder: What did you try to fix it?',
      'Maya: I made a spreadsheet to track due dates, but I stopped updating it after two weeks.',
      'Founder: Did you look at any tools?',
      'Maya: I looked at FreshBooks once. It felt like way too much for what I need, and the reminder emails sound robotic.',
      'Founder: Would you pay for a tool that sends polite reminders for you?',
      "Maya: Maybe? I mean, it sounds nice, but I'd have to see it.",
      'Founder: How much do you spend on software now?',
      'Maya: Around forty euros a month, mostly Adobe and a project tracker.',
      'Founder: Anything else about getting paid?',
      "Maya: The worst part isn't the money. It's the awkwardness of asking for it."
    ].join('\n') },
    { id: 'T2', title: 'Tomas, freelance developer', text: [
      'Founder: Walk me through the last invoice that went unpaid.',
      'Tomas: A startup client, 3,200 dollars. They went quiet for two months.',
      'Founder: How did you follow up?',
      'Tomas: I pinged their finance contact on LinkedIn. Eventually it was paid but I lost a lot of sleep.',
      'Founder: How many unpaid invoices do you have right now?',
      'Tomas: Right now, zero. I take a 50 percent deposit upfront, so late payments rarely hurt me.',
      "Founder: So reminders aren't a big deal for you?",
      "Tomas: Not really. The deposit solved it. I'd rather automate my contracts than my reminders.",
      "Founder: Don't you think automatic reminders would make life easier for freelancers?",
      "Tomas: For some people, sure. For me it's not a priority.",
      'Founder: Do you use anything for invoicing?',
      'Tomas: Stripe invoices. It already sends a reminder if I turn it on.',
      'Founder: Did you turn that on?',
      'Tomas: Yes, and it works fine for the clients who use cards.',
      'Founder: Is there anything you wish existed?',
      'Tomas: Something that tells me which clients are risky before I take the job.'
    ].join('\n') },
    { id: 'T3', title: 'Priya, brand consultant', text: [
      'Founder: Tell me about how you handle invoices.',
      'Priya: I send them from Google Docs templates, then I forget about them until my bank balance looks low.',
      'Founder: When did you last chase a payment?',
      'Priya: Two weeks ago. A client was twenty days late and I wrote a very apologetic email.',
      'Founder: Apologetic?',
      'Priya: Yes, I literally said sorry to bother you. I hate that I do that.',
      'Founder: How often do you chase payments?',
      "Priya: About once a month. More in December, when everyone's budgets reset.",
      'Founder: Would an automatic reminder tool be a great fit for you?',
      "Priya: It would be useful, I think. I'd want to approve every message before it goes out, though.",
      'Founder: Why is that?',
      'Priya: Because some clients are friends. A robotic email could damage the relationship.',
      'Founder: What do you pay for tools today?',
      "Priya: Notion and Zoom, about thirty euros total. I wouldn't spend more than ten a month on this."
    ].join('\n') },
    { id: 'T4', title: 'Jonas, photographer', text: [
      "Founder: What's your process after a shoot?",
      'Jonas: I edit, deliver the gallery, and send the invoice the same day.',
      'Founder: Do clients usually pay on time?',
      'Jonas: Weddings pay before the shoot. Corporate clients are the problem, sixty days is normal there.',
      "Founder: What do you do when they're late?",
      "Jonas: Nothing, honestly. Corporate payment cycles are just slow, and I've accepted it.",
      'Founder: Is that a problem for your cash flow?',
      "Jonas: Sometimes. I keep a buffer, so it's annoying rather than painful.",
      "Founder: Imagine we built a tool that nudges them automatically. Wouldn't that be amazing?",
      'Jonas: I guess. But corporate finance teams ignore emails anyway. They want a purchase order number.',
      'Founder: What would actually help?',
      'Jonas: Knowing which PO or approver is blocking my invoice.'
    ].join('\n') },
    { id: 'T5', title: 'Lena, UX writer', text: [
      'Founder: Tell me about the last time money was tight because of a late invoice.',
      'Lena: Last autumn I had to borrow from my sister to cover rent because a client paid sixty days late.',
      'Founder: What happened after that?',
      'Lena: I now send a reminder a week before the due date. I wrote a template and I paste it in every time.',
      'Founder: How long does that take?',
      'Lena: Five minutes per invoice, but I forget about half the time.',
      'Founder: What have you paid for to solve this?',
      'Lena: I paid for a Zapier plan last year to automate it. I cancelled because the setup broke twice.',
      'Founder: What would make you pay again?',
      'Lena: If it just worked without me thinking about it, and the tone sounded like me.',
      'Founder: How many invoices a month?',
      'Lena: Around eight.'
    ].join('\n') }
  ];


  /* Optional French sample (synthetic, invented). Shows the verifier is not English-only (accents, guillemets, narrow spaces). */
  var FRENCH_SAMPLE = { id: 'T6', title: 'Élodie, graphiste (français)', text: [
    'Fondateur : Racontez-moi la dernière fois qu\u2019un client a payé en retard.',
    'Élodie : Le mois dernier, une agence me devait 2\u202f400 euros. La facture avait 38 jours de retard.',
    'Fondateur : Qu\u2019avez-vous fait ?',
    'Élodie : J\u2019ai envoyé deux relances, mais chaque mail m\u2019a pris un quart d\u2019heure parce que je n\u2019ose pas être trop directe.',
    'Fondateur : À quelle fréquence cela arrive-t-il ?',
    'Élodie : À peu près une fois par mois, parfois deux.',
    'Fondateur : Utilisez-vous un outil pour ça ?',
    'Élodie : J\u2019ai testé un tableur, mais je l\u2019ai abandonné au bout de trois semaines.'
  ].join('\n') };

  var api = { HYPOTHESES: HYPOTHESES, SAMPLES: SAMPLES, FRENCH_SAMPLE: FRENCH_SAMPLE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SampleData = api;
})(typeof window !== 'undefined' ? window : globalThis);
