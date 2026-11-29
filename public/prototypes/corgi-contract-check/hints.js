/* Guided hints for the Corgi prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: home, add the clause, the checklist, fix the cyber limit,
   with a person, the reviewer's screen, certificate ready, home after the check. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [{ sel: '.cert [data-to="s02"]', text: 'Click "Check a contract"' }],
    s02: [{ sel: '.foot [data-to="s03"]', text: 'Click "Check requirements"' }],
    s03: [{ sel: '.fix[data-to="s04"]', text: 'Click "Fix this" on the cyber row' }],
    s04: [{ sel: '.dr [data-to="s05"]', text: 'Click "Raise the limit"' }],
    s05: [{ sel: '.proto [data-to="s07"]', text: 'Click "Open Rosa\'s screen"' }],
    s07: [{ sel: '.acts [data-to="s06"]', text: 'Click "Wording matches"' }],
    s06: [{ sel: '.foot [data-to="s09"]', text: 'Click "Back to home" to see it listed' }],
    s09: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only. Pasting the text leads back into the main path
    s08: [{ sel: '.btn.p[data-to="s03"]', text: 'Click "Check requirements"' }],
  },
};
