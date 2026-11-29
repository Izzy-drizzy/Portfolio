/* Guided hints for the AlphaSense prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: a run in progress, answer the one question, open the report,
   open the assumptions, change the period, re-run two sections, updated. s07 moves on by itself after
   about four seconds, so its hint is the banner, which does the same thing sooner. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [{ sel: '.acard.ask .btn-p[data-to="s02"]', text: 'Click "Answer" on assumption 4' }],
    s02: [{ sel: '.opt[data-to="s03"]', text: 'Click "Leave both out"' }],
    s03: [{ sel: '.float .btn-p[data-to="s04"]', text: 'Click "Open report"' }],
    s04: [{ sel: '.main button[data-to="s05"]', text: 'Click "5 assumptions"' }],
    s05: [{ sel: '.rail .btn[data-to="s06"]', text: 'Click "Change" on the period' }],
    s06: [{ sel: '.rail .btn-p[data-to="s07"]', text: 'Click "Re-run 2 sections"' }],
    s07: [{ sel: '.banner[data-to="s08"]', text: 'Click the banner to see the result' }],
    s08: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only. Asking a new question leads back to the search box, then into the run
    s09: [{ sel: 'button[data-to="r01"]', text: 'Click "Ask a new question"' }],
    r01: [{ sel: '.gs-tools .gs-chip[data-to="s01"]', text: 'Click "Deep Research"' }],
  },
};
