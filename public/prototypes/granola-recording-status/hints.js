/* Guided hints for the Granola recording status prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the notes list, recording, End, uploading, ready, the small tick, the notes list.
   Two screens move on by themselves and get no hint while they do: s04 (the upload fills, then Writing notes works,
   about 7 seconds in all) and s07 (Ready, which folds to the small tick after about 2 seconds). Their rule lists are empty.
   One rule list per screen, most specific rule first. */
window.ConceptHints = {
  size: 'phone',
  // read only by the checker: this phone is drawn 800 tall, and the upload screen takes about 7 seconds to move on
  frameHeight: 800,
  waitMs: 15000,
  start: 'r01',
  screens: {
    // the notes list today
    r01: [{ sel: '.nrow[data-act="open-harbor"]', text: 'Tap "Harbor Dental onsite" to start recording' }],
    // a finished note today. Reached by a jump or from the list
    r02: [{ sel: '.topbar .rb[data-act="back"]', text: 'Tap the back arrow to see "My notes"' }],
    // recording
    s01: [{ sel: '.recdock .end', text: 'Tap "End" to finish the recording' }],
    // nothing heard. Reached by a jump only
    s02: [{ sel: '.recdock .end', text: 'Tap "End" to finish the recording' }],
    // paused by a call. Reached by a jump only
    s03: [{ sel: '.pill[data-act="resume"]', text: 'Tap "Resume" to carry on recording' }],
    // uploading. Moves on by itself to Ready
    s04: [],
    // no connection. Reached by a jump only
    s05: [{ sel: '.pill[data-act="try-now"]', text: 'Tap "Try now"' }],
    // notes could not be written. Reached by a jump only
    s06: [{ sel: '.pill[data-act="try-again"]', text: 'Tap "Try again"' }],
    // ready, the line open. Folds by itself to the small tick
    s07: [],
    // ready, folded to the small tick
    s07b: [{ sel: '.topbar .rb[data-act="back"]', text: 'Tap the back arrow to see the notes list' }],
    // the notes list with a status on each note. After the small tick the story is over
    s08: [
      { end: true, seen: 's07b', text: 'End of this flow. Press "Start again" to replay it.' },
      { sel: '.nrow[data-act="open-note"]', text: 'Tap "Harbor Dental onsite" to see its status' },
    ],
  },
};
