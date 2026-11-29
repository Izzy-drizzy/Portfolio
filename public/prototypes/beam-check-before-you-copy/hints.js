/* Guided hints for the Beam prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the draft, start checking, change the one that differs,
   remove the one not found, keep the one that was hard to hear, checked, copied.
   s06 (a statement and the moment it came from) is reached by a jump or from the checked note. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [{ sel: '.bar .btn.pk[data-act="start"]', text: 'Click "Start checking"' }],
    s02: [{ sel: '.hit[data-act="choose"][data-key="falls"][data-val="changed"]', text: 'Click "Change the note to match"', place: 'above' }],
    s03: [{ sel: '.hit[data-act="choose"][data-key="medication"][data-val="removed"]', text: 'Click "Remove"' }],
    s04: [{ sel: '.hit[data-act="choose"][data-key="shopping"][data-val="kept"]', text: 'Click "I listened and it is right"' }],
    s05: [{ sel: '.bar .btn.p[data-to="s07"]', text: 'Click "Copy note to the case record"', place: 'above' }],
    s07: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only, or from the checked note. Each leads back into the story
    s06: [
      { sel: '.bar .btn.pk[data-act="start"]', text: 'Click "Start checking"' },
      { sel: '.stk .link[data-act="note"]', text: 'Click "Back to the note"' },
    ],
    s08: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    s09: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
  checkStates: ['screen=s06&falls=changed&medication=removed&shopping=kept'],
};
