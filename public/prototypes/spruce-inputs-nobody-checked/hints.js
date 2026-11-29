/* Guided hints for the Spruce prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: heat loss as a range, open the wall input, add it to the site checks,
   the surveyor's phone, back in the office with the unit short, the unit changed. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [{ sel: '.in[data-to="s02"]', text: 'Click "Wall construction" to see its effect', place: 'below' }],
    s02: [{ sel: '.btn.mint[data-to="p01"]', text: 'Click "Add to site checks"' }],
    p01: [{ sel: '.foot .bigbtn[data-to="p02"]', text: 'Click "Start with wall construction"' }],
    p02: [{ sel: '.foot .bigbtn[data-to="s03"]', text: 'Click "Confirm wall construction"' }],
    s03: [{ sel: '.btn.mint[data-to="s04"]', text: 'Click "Use this unit"', place: 'below' }],
    s04: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only. The first two lead back into the main path
    r01: [{ sel: '.jc[data-to="r02"]', text: 'Click 14 Alder Road to open it' }],
    r02: [{ sel: '.pan[data-to="s01"]', text: 'Click the heat loss card' }],
    s05: [{ sel: '.btn.mint[data-to="p01"]', text: 'Click "Send the site checks first"' }],
    s06: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
};
