/* Guided hints for the Fresha prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the calendar, Daniel's fee (s02), back to the calendar, Ravi with no fee (s03),
   back to the calendar, Omar's fee (s02b), "This client was already mine" (s04), being checked (s05), the answer with
   the fee removed (s06a), the month (s07). The calendar (s01) is visited three times, so its rules use seen.
   One rule list per screen, most specific rule first. */
window.ConceptHints = {
  size: 'phone',
  start: 's01',
  screens: {
    s01: [
      { sel: '.ap[data-act="omar"]', seen: 's03', text: 'Tap Omar to ask for a check on his fee' },
      { sel: '.ap[data-act="ravi"]', seen: 's02', text: 'Tap Ravi to see a client with no fee' },
      { sel: '.ap[data-act="daniel"]', text: 'Tap Daniel to see his new client fee' },
    ],
    s02: [{ sel: '.xb[data-act="close"]', text: 'Tap the X to go back to the calendar' }],
    s03: [{ sel: '.xb[data-act="close"]', text: 'Tap the X to go back to the calendar' }],
    s02b: [{ sel: '.lnk[data-act="ask"]', text: 'Tap "This client was already mine"', place: 'below' }],
    s04: [{ sel: '.btnrow [data-act="send"]', text: 'Tap "Send for checking"' }],
    s05: [{ sel: '.lnk[data-act="answer"]', text: 'Tap "See the answer"' }],
    s06a: [{ sel: '.lnk[data-act="fees"]', text: 'Tap "See fees this month"' }],
    // reached by a jump only. The fee stays, and the X leaves the appointment
    s06b: [{ sel: '.xb[data-act="close"]', text: 'Tap the X to leave the appointment' }],
    // the month. After a jump the fee is still open, so Omar's row offers the check. After the answer it is the end
    s07: [
      { sel: '.frow .q[data-act="ask"]', text: 'Tap "Ask for a check" on Omar\'s fee' },
      { end: true, text: 'End of this flow. Press "Start again" to replay it.' },
    ],
    // reached by a jump only
    s08: [{ sel: '.btn[data-act="december"]', text: 'Tap "See December" to see the fees' }],
  },
};
