/* Guided hints for the Duffel prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the list, the finished record, back to the list, the waiting
   one, approve, the rule that stopped it, back to the finished record, mark step 5 wrong, the rule changed.
   s01, s02 and s05 are visited more than once, so their rules use seen, most specific first. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [
      { seen: 's05', sel: '.tr .rb[data-to="s02"]', text: 'Click "Daniel Okoye" to mark a step wrong' },
      { seen: 's02', sel: '.tr .rb[data-to="s03"]', text: 'Click "Amara Lewis" to see what is waiting' },
      { sel: '.tr .rb[data-to="s02"]', text: 'Click "Daniel Okoye" to open a finished record' },
      // the list after a step was marked wrong, reached by a jump only
      { sel: '.tr .rb[data-to="s07"]', text: 'Click "Daniel Okoye" to see the marked step' },
    ],
    s02: [
      { seen: 's05', sel: '.st .pill.sm[data-to="s06"]', text: 'Click "Mark as wrong" on step 5', place: 'above' },
      { sel: '.cr .t[data-to="s01"]', text: 'Click "Assistant" to go back to the list' },
    ],
    s03: [{ sel: '.btns .pill.dark[data-act="approve"]', text: 'Click "Approve cancellation"' }],
    s04: [{ sel: '.qlink[data-to="s05"]', text: 'Click "See the rule that stopped this"' }],
    s05: [
      { seen: 's07', end: true, text: 'End of this flow. Press "Start again" to replay it.' },
      { sel: '.cr .t[data-to="s01"]', text: 'Click "Assistant" to go back to the list' },
    ],
    s06: [{ sel: '.dlg .pill.dark[data-act="mark"]', text: 'Click "Mark as wrong" to confirm' }],
    s07: [{ sel: '.banner.bn[data-to="s05"]', text: 'Click "Rule changed" to see the new rule' }],
    // reached by a jump only. Each leads back into the story
    s08: [{ sel: '.lnk[data-to="s05"]', text: 'Click "Set what the Assistant can do on its own"' }],
    r02: [{ sel: '.cr .t[data-to="s01"]', text: 'Click "Assistant" to see its conversations' }],
  },
  checkStates: ['screen=s01&marked=1'],
};
