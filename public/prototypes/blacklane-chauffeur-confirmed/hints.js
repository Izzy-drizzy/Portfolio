/* Guided hints for the Blacklane prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path: the home screen (r01), the confirm screen (r02), the ride before a chauffeur is confirmed (s02),
   the ride with the chauffeur confirmed (s01), the day of the ride (s03, the end).
   The chauffeur-drops-out path is reached by tapping the 4:10 pm chip on s01 and is not hinted, but its screens
   (s04, s05) carry the rule that leads back into the story. s06 and s07 are end screens.
   The chips keep their visible wording after "Prototype: ", which does not fit in 48 characters. */
window.ConceptHints = {
  size: 'phone',
  start: 'r01',
  screens: {
    r01: [{ sel: '.dest[data-act="enter"]', text: 'Tap "Enter your destination"' }],
    r02: [{ sel: '.btn[data-act="book"]', text: 'Tap "Book now"' }],
    s02: [{ sel: '.pchip[data-act="tos01"]', text: 'Tap "skip to Friday 11 December 2:20 pm"' }],
    s01: [{ sel: '.pchip[data-act="tos03"]', text: 'Tap "skip to Saturday 6:52 pm"' }],
    s03: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    s04: [{ sel: '.btn[data-act="keep"]', text: 'Tap "Keep my ride and wait"' }],
    s05: [{ sel: '.btn[data-act="ride"]', text: 'Tap "Back to your ride"' }],
    s06: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    s07: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
};
