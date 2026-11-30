/* Guided hints for the Foundry access check prototype. Read by ../guide/guide.js, checked by walk-hints.mjs.
   The main path follows the page's story: choose Dev Marlow, open the details of the failed step,
   go to the Redirect URLs, save, check again, all checks pass.
   s04 is one screen with two hints in turn: Save first, then Check again once it is saved.
   s06, r02, s07 and s07b are reached by a jump only. Marta Voss's path ends on s04 after saving. */
window.ConceptHints = {
  size: 'desktop',
  start: 's01',
  screens: {
    s01: [{ sel: '.ddr[data-person="dev"]', text: 'Click "Dev Marlow" to run the check' }],
    s02: [{ sel: '.k-a .vd[data-to="s03"]', text: 'Click "View details" on step 3' }],
    s03: [{ sel: '.dact .bp6-button[data-to="s04"]', text: 'Click "Go to Redirect URLs"' }],
    s04: [
      { sel: '.co-act .bp6-button[data-act="check"]', when: '.savebar.is-saved', text: 'Click "Check again" now that it is saved' },
      // Marta Voss, saved: her result after the fix is not drawn, so the story stops here
      { end: true, when: '.savebar.is-saved', text: 'End of this flow. Press "Start again" to replay it.' },
      { sel: '.savebar .save[data-act="save"]', unless: '.savebar.is-saved', text: 'Click "Save" to keep the new address' },
    ],
    s05: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    // reached by a jump only
    s06: [{ end: true, text: 'End of this flow. Press "Start again" to replay it.' }],
    s07: [{ sel: '.k-a .vd[data-to="s07b"]', text: 'Click "View details" on step 3' }],
    s07b: [{ sel: '.dact .bp6-button[data-to="s04"]', text: 'Click "Go to Redirect URLs"' }],
    r02: [{ sel: '.appnav .ni[data-to="s06"]', text: 'Click "Metrics" to see blocked sign-ins' }],
  },
  checkStates: ['screen=s04&saved=1', 'screen=s04&saved=1&person=marta', 'screen=s07'],
};
