/* Guided hints for the Arva prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: open Business activities, look at one source, go back,
   decide on the check, save with a reason, open the failed screening, retry, confirm, audit log.
   s02 is visited twice, so its first rule (the source) stops once s03 has been seen. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [{ sel: '.rb[data-to="s02"]', text: 'Click "Business activities" to see the evidence' }],
    s02: [
      { seen: 's03', sel: '.act .btn[data-to="s04"]', text: 'Click "Decide on this check"' },
      { sel: '.cmp .src[data-to="s03"]', text: 'Click "Company website" to see the source' },
    ],
    s03: [{ sel: '.drawer .btn.p[data-to="s02"]', text: 'Click "Back to the check"' }],
    s04: [{ sel: '.dec .foot .btn.p[data-to="s04b"]', text: 'Click "Save decision"' }],
    s04b: [{ sel: '.dec .foot .btn.p[data-to="s05"]', text: 'Click "Save decision" once the reason is in' }],
    s05: [{ sel: '.rows > .crow:last-child .rb[data-to="s06"]', text: 'Click "Sanctions screening" to see why' }],
    s06: [{ sel: '.act .btn.p[data-to="s07"]', text: 'Click "Retry"' }],
    s07: [{ sel: '.status .btn.p[data-to="s08"]', text: 'Click "Confirm"' }],
    s08: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump or from a source panel. Each leads back into the story
    s03b: [{ sel: '.drawer .btn.p[data-to="s02"]', text: 'Click "Back to the check"' }],
    s03c: [{ sel: '.drawer .btn.p[data-to="s02"]', text: 'Click "Back to the check"' }],
    s09: [{ sel: '.tabs button[data-to="s01"]', text: 'Click "Profile" to go back to the checks' }],
  },
};
