/* Guided hints for the Gearset prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the feature's menu, where it is, what will be removed, tell the team,
   follow it through, finished, then the end card. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  checkStates: ['screen=s01&menu=0'],
  screens: {
    s01: [
      { sel: '.menu .mi.new', text: 'Click "Abandon feature"' },
      { sel: '[data-act="menu"]', text: 'Click the three dots to open the menu' },
    ],
    s02: [{ sel: '.foot .btn-p[data-to="s03"]', text: 'Click "Review what will be removed"' }],
    s03: [{ sel: '.foot .btn-p[data-to="s04"]', text: 'Click "Continue"' }],
    s04: [{ sel: '.foot .btn-p[data-to="s05"]', text: 'Click "Create removal"' }],
    s05: [{ sel: '.pban .go[data-to="s06"]', text: 'Click "Promote changes" to send it into UAT' }],
    s06: [{ sel: '.foot .btn-p[data-to="end"]', text: 'Click "Back to open features"' }],
    end: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only
    s07: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    s08: [{ sel: '.foot .btn-p[data-to="end"]', text: 'Click "Close the PR"' }],
    s09: [{ sel: '.foot .btn-g[data-to="s01"]', text: 'Click "Cancel" to go back to the feature' }],
    r01: [{ sel: '.stab[data-to="s01"]', text: 'Click "Features" to go back' }],
  },
};
