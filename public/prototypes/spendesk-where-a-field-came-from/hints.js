/* Guided hints for the Spendesk prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: the list, one invoice, where the value came from, change it, save,
   the dark bar to what the agent has learned, the record. Every screen is visited once on it.
   s05 comes back without its dark bar when the visitor closes the record, so its second rule is an end. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [{ sel: '.tr.lk .btn[data-to="s02"]', text: 'Click "Review" on the Tarnbrook Print Ltd row' }],
    s02: [{ sel: '.src .lnk[data-to="s03"]', text: 'Click "See the 6" under Cost center' }],
    s03: [{ sel: '.df .btn.p[data-to="s04"]', text: 'Click "Change cost center"' }],
    s04: [{ sel: '.df .btn.p[data-act="save"]', text: 'Click "Save" to apply the correction' }],
    s05: [
      { when: '.dbar', sel: '.dbar [data-to="s06"]', text: 'Click "What the agent has learned"' },
      { end: true, text: 'End of this flow. Press "Start again" to replay it.' },
    ],
    // with the correction saved for this invoice only, the list has no Tarnbrook line to open
    s06: [
      { sel: '.lnk[data-to="s07"]', text: 'Click "See the record for TP-20418"' },
      { end: true, text: 'End of this flow. Press "Start again" to replay it.' },
    ],
    s07: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
  },
  checkStates: ['screen=s06&scope=one', 'screen=s07&scope=one', 'screen=s05&bar=0'],
};
