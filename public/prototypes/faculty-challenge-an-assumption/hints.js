/* Guided hints for the Faculty challenge prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: assumption 2's evidence, start a challenge, run again, wait for the run,
   the second recommendation, decide, record, the record on 30 September 2027. Each screen is visited once.
   s04 runs by itself for about 4 seconds. Its button is drawn disabled until the run is done, so the guide
   (which skips disabled targets) shows nothing until then, and the "when" flag keeps the rule off while it runs.
   r01 and r02 are reached by a jump only. Each leads back into the story. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  // read only by the checker: the run on s04 takes about 4 seconds
  waitMs: 9000,
  screens: {
    s01: [{ sel: '.acard .ghost[data-to="s02"]', text: 'Click "Evidence" on assumption 2' }],
    s02: [{ sel: '.go.lg[data-to="s03"]', text: 'Click "Challenge this assumption"' }],
    s03: [{ sel: '.go.lg[data-to="s04"]', text: 'Click "Run again"' }],
    s05: [{ sel: '.go.lg[data-to="s06"]', text: 'Click "Decide"' }],
    s06: [{ sel: '.go.lg[data-to="s07"]', text: 'Click "Record decision"' }],
    s07: [{ sel: '.ghost.sm[data-to="s08"]', text: 'Click "Show the record on 30 Sep 2027"' }],
    s08: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only
    r01: [{ sel: '.white[data-to="r02"]', text: 'Click "Review scenario"' }],
    r02: [{ sel: '.cbox .go[data-to="s01"]', text: 'Click "Go"' }],
  },
  // Not enumerable on purpose: walk-hints.mjs opens every listed screen and waits only 3 seconds for a hint, and this
  // screen shows none for about 4.5 seconds by design (the run). Its rule is still read by guide.js and is checked
  // on the main path (which waits waitMs) and through checkStates below.
  // read only by the checker: the finished run
  checkStates: ['screen=s04&ran=1'],
};
Object.defineProperty(window.ConceptHints.screens, 's04', {
  enumerable: false, configurable: true, writable: true,
  value: [{ when: '.go.lg[data-ready="1"]', sel: '.go.lg[data-to="s05"]', text: 'Click "Show the second recommendation"' }],
});
