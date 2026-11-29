/* Guided hints for the Letly prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: home, December, 3 January (late), January, 7 January (paid),
   withdraw, on its way, home after the withdrawal, the year. One rule list per screen, most specific rule first. */
window.ConceptHints = {
  size: 'phone',
  start: 's01',
  screens: {
    // home, 2 December. December first, then move time on once December has been seen
    s01: [
      { sel: '.timectl', seen: 's02', text: 'Tap "Go to 3 January"' },
      { sel: '.note[data-open="s02"]', text: 'Tap the December card to see the month' },
    ],
    s02: [{ sel: '.top .back', text: 'Tap the back arrow to go home' }],
    // home, 3 January
    s01b: [{ sel: '.note[data-open="s03"]', text: 'Tap the late January card' }],
    s03: [{ sel: '.timectl', text: 'Tap "Go to 7 January" to see it paid' }],
    // January paid. Before the withdrawal the balance card has a live Withdraw button. After it, go home
    s04: [
      { sel: '.bal [data-open="s05"]', text: 'Tap "Withdraw"' },
      { sel: '.top .back', when: '.bal .btn.off', text: 'Tap the back arrow to go home' },
    ],
    // home, 7 January, nothing withdrawn yet. Reached from January with the back arrow
    s01d: [{ sel: '.bal [data-open="s05"]', text: 'Tap "Withdraw"' }],
    s05: [{ sel: '[data-act="withdraw"]', text: 'Tap "Withdraw £4,224.00"' }],
    s06a: [{ sel: '.btn[data-act="home"]', text: 'Tap "Back to home" to see the balance' }],
    // reached by a jump only
    s06b: [{ sel: '.btn[data-act="home"]', text: 'Tap "Back to home" to see the balance' }],
    // home after the withdrawal
    s01c: [{ sel: '.tab[data-open="s07"]', text: 'Tap "Year" to see the fees for the year' }],
    s07: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only. Its controls only show a toast
    s08: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
  // extra states for walk-hints.mjs to open, as query strings. guide.js ignores this
  checkStates: ['screen=s04&withdrawn=1'],
};
