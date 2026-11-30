/* Guided hints for the Humaans prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: ask the question, open the people behind Engineering's figure, close,
   change the rule, pick voluntary leavers only, apply it, keep the report on Home.
   s02 is visited twice, so its rules use seen, most specific first. The panels and the manager's view are reached by a jump
   or from the report, and each leads back into the story or ends. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [{ sel: '.askrow .btn.pri[data-act="ask"]', unless: '.inp.typing', text: 'Click "Show answer" to ask the question' }],
    s02: [
      { seen: 's03', sel: '.ruleln .lnk[data-to="s04"]', text: 'Click "Change" to try another rule' },
      { sel: '.tblc tbody tr:first-child td:last-child .lnk[data-to="s03"]', text: 'Click "9.4%" for the people behind it' },
    ],
    s03: [{ sel: '.panel .closeb', text: 'Click "Close" to go back to the report' }],
    s03b: [{ sel: '.panel .closeb', text: 'Click "Close" to go back to the report' }],
    s03c: [{ sel: '.panel .closeb', text: 'Click "Close" to go back to the report' }],
    s03d: [{ sel: '.panel .closeb', text: 'Click "Close" to go back to the report' }],
    s04: [
      { when: '.rad.on[data-val="voluntary"]', sel: '.mact .btn.pri[data-act="apply"]', text: 'Click "Apply rule" to use it' },
      { sel: '.rad[data-val="voluntary"]', text: 'Click "Voluntary only" to see the effect' },
    ],
    s05: [{ sel: '.btn.pri[data-act="keep"]', text: 'Click "Keep on Home" to keep this report' }],
    s05a: [{ sel: '.panel .closeb', text: 'Click "Close" to go back to the report' }],
    s05b: [{ sel: '.panel .closeb', text: 'Click "Close" to go back to the report' }],
    s05c: [{ sel: '.panel .closeb', text: 'Click "Close" to go back to the report' }],
    s06: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only. Each leads back into the story, or ends
    r01: [
      { sel: '.nv[data-item="reports"][data-to="s01"]', text: 'Click "Reports" to ask a question' },
      { sel: '.nv[data-item="reports"]', text: 'Click "Reports" to open your report' },
    ],
    r02: [
      { sel: '.nv[data-item="reports"][data-to="s01"]', text: 'Click "Reports" to ask a question' },
      { sel: '.nv[data-item="reports"]', text: 'Click "Reports" to open your report' },
    ],
    s07: [
      { when: '.pg[data-peeked]', end: true, text: 'End of this flow. Press "Start again" to replay it.' },
      { sel: '.tblc tbody tr:first-child td:last-child .lnk[data-to="s07a"]', text: 'Click "12.5%" for the people behind it' },
    ],
    s07a: [{ sel: '.panel .closeb', text: 'Click "Close" to go back to the report' }],
  },
  checkStates: ['screen=s06&rule=all', 'screen=r01&asked=1', 'screen=r02&asked=1', 'screen=s07&peeked=1'],
};
