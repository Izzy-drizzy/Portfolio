/* Guided hints for the Sotheby's prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the watch on the list, check for updates, send the two photographs.
   s01 shows the watch's page for the current stage, so one rule covers all three. A stage with no drawn page
   (photos sent, reached by a jump) has a toast button there and no hint.
   s06 (the specialist's queue) and s07 (the review) are reached by a jump. s06 leads on to s07, s07 to s04. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [{ sel: '.vs[data-act="nav"]', text: 'Click "View submission" on the watch' }],
    s02: [{ sel: '.lnk[data-act="check"]', text: 'Click "Check for updates" to look for news' }],
    s03: [{ sel: '.btn[data-act="sendPhotos"]', text: 'Click "Send photographs" to answer Tobias', place: 'below' }],
    s04: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only. Each leads on or back into the story, or ends
    s05: [{ sel: '.back[data-to="s01"]', text: 'Click "Back to your submissions"', place: 'above' }],
    s06: [{ sel: 'tr.ours .rowbtn', text: 'Click the row marked "Seller replied"' }],
    s07: [{ sel: '.btn[data-act="sendEstimate"]', text: 'Click "Send to seller" to send the estimate', place: 'above' }],
    s08: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
  checkStates: ['screen=s01&stage=asked', 'screen=s01&stage=estimate'],
};
