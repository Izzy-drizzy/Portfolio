/* Guided hints for the Monument prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the offer, what you can borrow, review, the loan, try a fall in steps
   (today, 20%, 28%), the notice, action needed, repaying from savings, repaid. One rule list per screen.
   s05d (down 42%) is reached by tapping its stop, not on the main path. Its button leads to the same "Action needed"
   screen as the notice does. s09 gets an end rule: its "Done" button only returns to the home screen where the story began. */
window.ConceptHints = {
  size: 'phone',
  start: 's01',
  screens: {
    s01: [{ sel: '.promo[data-act="borrow"]', text: 'Tap "Borrow against your investments"' }],
    s02: [{ sel: '.btn[data-act="review"]', text: 'Tap "Review"' }],
    s03: [{ sel: '.btn[data-act="confirm"]', text: 'Tap "Confirm and borrow £144,000"' }],
    s04: [{ sel: '.btn[data-act="try-fall"]', text: 'Tap "Try a fall"' }],
    // the four stops of the fall
    s05a: [{ sel: '.btn[data-act="next"]', text: 'Tap "Try a 20% fall"' }],
    s05b: [{ sel: '.btn[data-act="next"]', text: 'Tap "Try a 28% fall"' }],
    s05c: [{ sel: '.btn[data-act="next"]', text: 'Tap "See what we would send"', place: 'below' }],
    s05d: [{ sel: '.btn[data-act="next"]', text: 'Tap "See what we would ask"' }],
    s06: [{ sel: '.btn[data-act="example"]', text: 'Tap "Example: if it fell to £185,600"' }],
    s07: [{ sel: '.opt[data-act="pay-savings"]', text: 'Tap "From Easy Access Savings"' }],
    s08: [{ sel: '.btn[data-act="repay"]', text: 'Tap "Repay £32,640"' }],
    s09: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
};
