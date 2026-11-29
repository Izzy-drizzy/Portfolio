/* Guided hints for the Viber Pay prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the waiting payment in the chat, why it is waiting, what is left, a photo
   that is not accepted, a retake, the selfie, the details, checking, received. The ID photo screen (s04) is visited
   twice, so its second rule waits for the "not accepted" screen (s05) to have been seen.
   One rule list per screen, most specific rule first. s07 ends the main path. */
window.ConceptHints = {
  size: 'phone',
  start: 's01',
  screens: {
    s01: [{ sel: '.btn[data-act="finish"]', text: 'Tap "Finish verification"' }],
    s02: [{ sel: '.sheet .btn[data-act="see-left"]', text: 'Tap "See what is left"' }],
    s03: [{ sel: '.btn[data-act="start-id"]', text: 'Tap "Start with your ID"' }],
    // the ID photo. First visit: the photo is not accepted. After the retake it is accepted
    s04: [
      { sel: '.shutter[data-act="shutter"]', seen: 's05', text: 'Tap the shutter to try the photo again' },
      { sel: '.shutter[data-act="shutter"]', text: 'Tap the shutter to photograph your ID' },
    ],
    s05: [{ sel: '.btn[data-act="retake"]', text: 'Tap "Retake"' }],
    s03b: [{ sel: '.btn[data-act="selfie"]', text: 'Tap "Take a selfie"' }],
    s05b: [{ sel: '.shutter[data-act="shutter"]', text: 'Tap the shutter to take the selfie' }],
    s05c: [{ sel: '.btn[data-act="send"]', text: 'Tap "Send for checking"' }],
    s06: [{ sel: '.foot .btn[data-act="back-to-chat"]', text: 'Tap "Back to chat" to see the result' }],
    s07: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only. Eleni's side, the back arrow goes to the checking screen
    s08: [{ sel: '.hd .back[data-act="back"]', text: 'Tap the back arrow to return to the check' }],
    // reached by a jump only. Nikos is told the money went back, and can start again
    s09a: [{ sel: '.btn[data-act="finish"]', text: 'Tap "Finish verification"' }],
    // reached by a jump only. Eleni has the money back, and its buttons only show a toast
    s09b: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only. Use another document goes back to the ID photo
    s10: [{ sel: '.btn[data-act="another-doc"]', text: 'Tap "Use another document"' }],
  },
};
