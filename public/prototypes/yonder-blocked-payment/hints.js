/* Guided hints for the Yonder prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path: Home with the stopped payment (s01), the stopped payment (s02), slide to confirm, the card is working
   again (s03), "Done", Home with the payment made (s04), the end. No screen is visited twice on it.
   The second path (s02 "This wasn't me", s05, s05h) and the top-up case (s06, s07) are reached by a jump or by choice. */
window.ConceptHints = {
  size: 'phone',
  start: 's01',
  screens: {
    s01: [{ sel: '.notice .btn[data-act="review"]', text: 'Tap "Review this payment"' }],
    s02: [{ sel: '.sl .hd', text: 'Tap and slide to confirm it was you', place: 'below' }],
    s03: [{ sel: '.btn[data-act="done"]', text: 'Tap "Done" to go back to Home' }],
    s04: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // the other choice on s02. "Back to home" opens Home with the payment marked as not yours
    s05: [{ sel: '.btn[data-act="home"]', text: 'Tap "Back to home"' }],
    s05h: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // the top-up case, reached by a jump only
    s06: [{ sel: '.btn[data-act="start"]', text: 'Tap "Start" on step 1' }],
    s07: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
};
