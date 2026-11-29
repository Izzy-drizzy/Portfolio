/* Guided hints for the Engine ID photo prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: photograph the card (glare), another document, "I don't have one with me",
   finish later, welcome back, the card fails a second time, the passport, document checked, the end.
   One rule list per screen, most specific rule first. The camera takes its own photo after a moment, so the shutter
   hint only matters if the visitor is quicker. */
window.ConceptHints = {
  size: 'phone',
  // read only by the checker: this phone is drawn 800 tall
  frameHeight: 800,
  start: 's01',
  screens: {
    // before the camera. The second time is after Welcome back
    s01: [
      { sel: '.btn[data-act="take"]', seen: 's10', text: 'Tap "Take photo" to try again' },
      { sel: '.btn[data-act="take"]', text: 'Tap "Take photo"' },
    ],
    // the camera. First the card, then the card again after Welcome back, then the passport
    s02: [
      { sel: '.shutter', seen: 's05', text: 'Tap the shutter to photograph the passport' },
      { sel: '.shutter', seen: 's10', text: 'Tap the shutter to photograph the card again' },
      { sel: '.shutter', text: 'Tap the shutter to take the photo' },
    ],
    // glare. Reached again by a jump
    s03: [{ sel: '.btn[data-act="sheet"]', text: 'Tap "Use a different document"' }],
    // reached by a jump only
    s04: [{ sel: '.btn[data-act="retry"]', text: 'Tap "Try again"' }],
    // second failed card photo. The passport is the main button
    s05: [{ sel: '.btn[data-act="passport"]', text: 'Tap "Use my passport instead"' }],
    // reached by a jump only
    s06: [{ sel: '.btn[data-act="retry"]', text: 'Tap "Restart camera"' }],
    // the sheet with the passport chosen
    s07: [{ sel: '.row[data-act="sheet-pick"][data-doc="none"]', text: 'Tap "I don’t have one with me" to save progress' }],
    // the sheet with "I don't have one with me" chosen
    s07b: [{ sel: '.btn[data-act="sheet-save"]', text: 'Tap "Save and finish later"' }],
    s08: [{ sel: '.btn[data-act="continue"]', text: 'Tap "Continue"' }],
    s09: [{ sel: '.btn[data-act="done"]', text: 'Tap "Done"' }],
    s10: [{ sel: '.btn[data-act="resume"]', text: 'Tap "Pick up where I left off"' }],
    end: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
  // extra states for walk-hints.mjs to open, as query strings. guide.js ignores this
  checkStates: ['screen=s07b', 'brand=moon&screen=s07'],
};
