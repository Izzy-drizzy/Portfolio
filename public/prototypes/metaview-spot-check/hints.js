/* Guided hints for the Metaview prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: offer a sample, judge without the reasons, compare, see the result,
   confirm the ICP changes, the role re-evaluated. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [{ sel: '.banner .btn-dark[data-act="check"]', text: 'Click "Check a sample"' }],
    s02: [{ sel: '.pill-prog[data-ans="progress"]', text: 'Click "Progress" to give your answer' }],
    s03: [{ sel: '.sfoot .btn-dark[data-act="next"]', text: 'Click "Next applicant"' }],
    s04: [{ sel: '.mf .btn-dark[data-act="icp"]', text: 'Click "Review ICP suggestions"' }],
    s05: [{ sel: '.mf .btn-dark[data-act="confirm"]', text: 'Click "Confirm"' }],
    s06: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only. Its one button is not part of the prototype
    s07: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
};
