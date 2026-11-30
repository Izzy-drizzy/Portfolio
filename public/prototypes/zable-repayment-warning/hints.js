/* Guided hints for the Zable prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the warning on Home (s01), what is wrong (s02), the bank consent (s03),
   the waiting card (s03b, which moves on by itself, so it has no hint), the repayment ready (s04), Home when all is
   well (s05), Payments (s05p), the date sheet (s06), and Payments again with the date changed (s05p, the end).
   s05p is visited twice, so its end rule comes first and waits for the changed date.
   One rule list per screen, most specific rule first. */
window.ConceptHints = {
  size: 'phone',
  start: 's01',
  screens: {
    s01: [{ sel: '.pill[data-act="fix"]', text: 'Tap "Put it right"' }],
    s02: [{ sel: '.opt[data-act="reconnect"]', text: 'Tap "Reconnect your bank"' }],
    s03: [{ sel: '.pill[data-act="continue"]', text: 'Tap "Continue to Elmwood Bank"' }],
    // the waiting card moves on by itself after about three seconds, so no hint
    s03b: [],
    s04: [{ sel: '.pill[data-act="home"]', text: 'Tap "Back to Home"' }],
    s05: [{ sel: '.ready[data-act="ready"]', text: 'Tap the "Repayment ready" line' }],
    s05p: [
      { end: true, when: '.flow[data-changed]', text: 'End of this flow. Press "Start again" to replay it.' },
      { sel: '.pill[data-act="change"]', text: 'Tap "Change the date"' },
    ],
    s06: [{ sel: '.pill[data-act="confirm"]', text: 'Tap "Confirm"', place: 'below' }],
    // reached by a jump only. Its buttons show the toast, so it is an end
    s07: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
};
