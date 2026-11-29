/* Guided hints for the ASOS Stylist prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the outfit, the pieces, swap the sold out trousers, why this size
   (the polo, with S shown and M kept), after the swap, the bag. The pieces sheet after the swap (s05) is visited twice,
   so its add-to-bag rule waits for the size sheet with S open (s04b) to have been seen.
   One rule list per screen. s07 and s08 are reached by a jump: s07 leads on to s08, which only shows a toast. */
window.ConceptHints = {
  size: 'phone',
  start: 's01',
  screens: {
    s01: [{ sel: '.look [data-act="pieces"]', text: 'Tap "See the pieces"' }],
    s02: [{ sel: '.row .mini[data-act="swap"]', text: 'Tap "Swap"' }],
    s03: [{ sel: '.row[data-act="choose"] .mini', text: 'Tap "Choose" on the closest match' }],
    // the pieces sheet after the swap. First visit: open the polo's size. Second visit: add the outfit
    s05: [
      { sel: '.btn[data-act="add-outfit"]', seen: 's04b', text: 'Tap "Add outfit to bag"' },
      { sel: '.szs[data-act="size-polo"]', text: 'Tap "M" on the polo to see why that size' },
    ],
    s04: [{ sel: '.szo[data-act="pick-s"]', text: 'Tap S to see what it costs' }],
    s04b: [{ sel: '.btn[data-act="keep"]', text: 'Tap "Keep M, £28.00" to go back' }],
    s06: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only
    s07: [{ sel: '.btn[data-act="tell-me"]', text: 'Tap "Tell me when W32 L32 is back"' }],
    // reached by a jump or from s07. Its buttons only show a toast
    s08: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
};
