/* Concept prototype: Foundry access check in Palantir Foundry's Developer Console. Unsolicited concept, not affiliated with Palantir.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data (one place, all made up) ----------
  const D = {
    today: '30 Nov 2026',
    enrol: 'halvern',
    app: { name: 'Maintenance planner', sub: 'maintenance-planner', oldSub: 'mplan', project: 'Halvern maintenance' },
    org: { name: 'Halvern Components' },
    dev: { name: 'Imogen Hale', role: 'Owner' },
    sharedOrgs: ['Halvern Components', 'Brindle Field Services'],
    people: {
      dev: { name: 'Dev Marlow', email: 'dev.marlow@brindle-field.example', org: 'Brindle Field Services', orgVisible: true, group: 'Brindle planners', role: 'Viewer' },
      marta: { name: 'Marta Voss', email: 'marta.voss@larkfield.example', org: 'Larkfield Tooling', orgVisible: false, group: 'Larkfield contractors', role: 'Viewer' },
    },
    scopesRequested: ['api:use-ontologies-read', 'api:use-ontologies-write'],
    scopesAllowed: ['api:use-ontologies-read', 'api:use-ontologies-write'],
    objectTypes: [
      { name: 'Asset', project: 'Halvern maintenance' },
      { name: 'Work order', project: 'Halvern maintenance' },
      { name: 'Maintenance plan', project: 'Halvern maintenance' },
      { name: 'Inspection record', project: 'Plant inspections' },
    ],
    before: {
      redirects: ['http://localhost:8080/auth/callback', 'https://mplan.halvern.palantirfoundry.com/auth/callback'],
      projectOrgs: { 'Halvern maintenance': ['Halvern Components', 'Brindle Field Services', 'Larkfield Tooling'], 'Plant inspections': ['Halvern Components'] },
    },
    checkedAt: { before: '10:21', marta: '10:26', after: '11:14' },
    changes: { redirectAt: '11:09', redirectBy: 'Imogen Hale', orgAt: '11:12', orgBy: 'Tariq Osei', project: 'Plant inspections' },
    attempts: [
      { date: '2026-11-27', time: '08:47', person: 'dev', step: 3 },
      { date: '2026-11-26', time: '14:03', person: 'dev', step: 3 },
      { date: '2026-11-25', time: '09:18', person: 'dev', step: 3 },
      { date: '2026-11-24', time: '16:42', person: 'dev', step: 5 },
    ],
  };
  const callback = (sub) => `https://${sub}.${D.enrol}.palantirfoundry.com/auth/callback`;
  const siteHost = `${D.app.sub}.${D.enrol}.palantirfoundry.com`;
  const newCallback = callback(D.app.sub);
  D.after = { redirects: [...D.before.redirects, newCallback], projectOrgs: { ...D.before.projectOrgs, 'Plant inspections': [...D.before.projectOrgs['Plant inspections'], 'Brindle Field Services'] } };

  // the five checks, evaluated from the data
  const CHECKS = [
    { n: 1, name: 'Organisation', q: 'The person belongs to an organisation this application is shared with' },
    { n: 2, name: 'Role on the application', q: 'The person has at least the Viewer role' },
    { n: 3, name: 'Redirect URL', q: 'The hosted site address is a registered redirect URL' },
    { n: 4, name: 'Requested scopes', q: 'Every scope the application requests is allowed by its restrictions' },
    { n: 5, name: 'Ontology data', q: 'The person can read the object types the application uses' },
  ];
  function run(personKey, state) {
    const p = D.people[personKey], cfg = D[state];
    const hidden = !p.orgVisible;
    const r = {};
    r[1] = hidden ? { res: 'unchecked', why: `You cannot see ${p.name}'s organisation.` }
      : D.sharedOrgs.includes(p.org) ? { res: 'pass', why: `${p.org} is listed under Share application with organizations.` } : { res: 'fail', why: `${p.org} is not listed.` };
    r[2] = p.role ? { res: 'pass', why: `${p.name} is in the group ${p.group}, which has the ${p.role} role.` } : { res: 'fail', why: 'No role.' };
    r[3] = cfg.redirects.includes(newCallback) ? { res: 'pass', why: `${newCallback} is in the Redirect URLs list.` }
      : { res: 'fail', why: `${newCallback} is not in the Redirect URLs list.` };
    const missing = D.scopesRequested.filter((s) => !D.scopesAllowed.includes(s));
    r[4] = missing.length ? { res: 'fail', why: `${missing.join(', ')} not allowed.` } : { res: 'pass', why: `${D.scopesRequested.join(' and ')} are both allowed.` };
    const ot = D.objectTypes.map((o) => ({ ...o, ok: !hidden && cfg.projectOrgs[o.project].includes(p.org) }));
    const okN = ot.filter((o) => o.ok).length;
    r[5] = hidden ? { res: 'unchecked', why: `You cannot see ${p.name}'s organisation.`, ot }
      : { res: okN === ot.length ? 'pass' : 'fail', why: `${okN} of ${ot.length} object types pass.`, ot };
    const firstFail = [1, 2, 3, 4, 5].find((n) => r[n].res === 'fail');
    return { p, r, firstFail, fails: [1, 2, 3, 4, 5].filter((n) => r[n].res === 'fail'), unchecked: [1, 2, 3, 4, 5].filter((n) => r[n].res === 'unchecked'), okN, total: ot.length };
  }
  const before = run('dev', 'before'), after = run('dev', 'after'), marta = run('marta', 'before');

  // design height of each screen in px (the stage is 900 tall, taller screens scroll inside it)
  const HEIGHTS = { s01: 900, s02: 1060, s03: 1420, s04: 900, s05: 1500, s06: 900, s07: 1210, s07b: 1540, r02: 1050 };

  // ---------- icons: Blueprint icon paths ----------
  const ICONS = {"tick-circle":["M8 16c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8m4-11c-.28 0-.53.11-.71.29L7 9.59l-2.29-2.3a1.003 1.003 0 0 0-1.42 1.42l3 3c.18.18.43.29.71.29s.53-.11.71-.29l5-5A1.003 1.003 0 0 0 12 5"],"cross-circle":["M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m3.7-10.29L9.41 8l2.3 2.29A1.003 1.003 0 0 1 11 12c-.28 0-.53-.11-.71-.3L8 9.41l-2.29 2.3A1.003 1.003 0 0 1 4 11c0-.28.11-.53.3-.71L6.59 8l-2.3-2.29a1.003 1.003 0 0 1 1.42-1.42L8 6.59l2.29-2.3A1.003 1.003 0 0 1 12 5c0 .28-.11.53-.3.71"],"ban-circle":["M8 0C3.58 0 0 3.58 0 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8m3 9H5c-.55 0-1-.45-1-1s.45-1 1-1h6c.55 0 1 .45 1 1s-.45 1-1 1"],"menu-closed":["M14.99 6.99h-9c-.55 0-1 .45-1 1s.45 1 1 1h9c.55 0 1-.45 1-1s-.45-1-1-1m-12-2c-.28 0-.53.11-.71.29l-2 2a1.014 1.014 0 0 0 0 1.42l2 2a1.003 1.003 0 0 0 1.71-.71v-4c0-.55-.45-1-1-1m3-1h9c.55 0 1-.45 1-1s-.45-1-1-1h-9c-.55 0-1 .45-1 1s.45 1 1 1m9 8h-9c-.55 0-1 .45-1 1s.45 1 1 1h9c.55 0 1-.45 1-1s-.45-1-1-1"],"help":["M8 0C3.58 0 0 3.58 0 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8m1 13H7v-2h2zm1.93-6.52c-.14.32-.35.64-.62.97L9.25 8.83c-.12.15-.24.29-.28.42s-.09.3-.09.52V10H7.12V8.88s.05-.51.21-.71L8.4 6.73c.22-.26.35-.49.44-.68s.12-.38.12-.58c0-.3-.1-.55-.28-.75-.18-.19-.44-.28-.76-.28-.33 0-.59.1-.78.29s-.33.46-.4.81c-.03.11-.1.15-.2.14l-1.7-.25c-.12-.01-.16-.08-.14-.19.12-.82.46-1.47 1.03-1.94q.855-.72 2.25-.72c.47 0 .9.07 1.29.22s.72.34 1 .59.49.55.65.89c.15.35.22.72.22 1.12s-.07.75-.21 1.08"],"tick":["M14 3c-.28 0-.53.11-.71.29L6 10.59l-3.29-3.3a1.003 1.003 0 0 0-1.42 1.42l4 4c.18.18.43.29.71.29s.53-.11.71-.29l8-8A1.003 1.003 0 0 0 14 3"],"arrow-left":["M13.99 6.99H4.41L7.7 3.7a1.003 1.003 0 0 0-1.42-1.42l-5 5a1.014 1.014 0 0 0 0 1.42l5 5a1.003 1.003 0 0 0 1.42-1.42L4.41 8.99H14c.55 0 1-.45 1-1s-.46-1-1.01-1"],"double-chevron-left":["M4.41 8 7.7 4.71c.19-.18.3-.43.3-.71a1.003 1.003 0 0 0-1.71-.71l-4 4C2.11 7.47 2 7.72 2 8s.11.53.29.71l4 4a1.003 1.003 0 0 0 1.42-1.42zm5 0 3.29-3.29c.19-.18.3-.43.3-.71a1.003 1.003 0 0 0-1.71-.71l-4 4C7.11 7.47 7 7.72 7 8s.11.53.29.71l4 4a1.003 1.003 0 0 0 1.42-1.42z"],"edit":["m3.25 10.26 2.47 2.47 6.69-6.69-2.46-2.48zM.99 14.99l3.86-1.39-2.46-2.44zm12.25-14c-.48 0-.92.2-1.24.51l-1.44 1.44 2.47 2.47 1.44-1.44c.32-.32.51-.75.51-1.24.01-.95-.77-1.74-1.74-1.74"],"log-in":["M11 8c0-.28-.11-.53-.29-.71l-3-3a1.003 1.003 0 0 0-1.42 1.42L7.59 7H1c-.55 0-1 .45-1 1s.45 1 1 1h6.59L6.3 10.29c-.19.18-.3.43-.3.71a1.003 1.003 0 0 0 1.71.71l3-3c.18-.18.29-.43.29-.71m4-8H9c-.55 0-1 .45-1 1s.45 1 1 1h5v12H9c-.55 0-1 .45-1 1s.45 1 1 1h6c.55 0 1-.45 1-1V1c0-.55-.45-1-1-1"],"shield":["M8 16q7-4.572 7-12.571-2.334 0-7-3.429-4.666 3.429-7 3.429 0 8 7 12.571M8 2.121c2.005 1.388 3.715 2.304 5.186 2.735-.342 3.702-2.05 6.683-5.186 9.038z"],"key":["M11 0C8.24 0 6 2.24 6 5c0 1.02.31 1.96.83 2.75L.29 14.29a1.003 1.003 0 0 0 1.42 1.42L3 14.41l1.29 1.29c.18.19.43.3.71.3s.53-.11.71-.29l2-2c.18-.18.29-.43.29-.71s-.11-.53-.29-.71L6.41 11l1.83-1.83c.8.52 1.74.83 2.76.83 2.76 0 5-2.24 5-5s-2.24-5-5-5m0 8c-.23 0-.45-.03-.66-.08-.01 0-.02-.01-.03-.01q-.315-.075-.6-.21a3.01 3.01 0 0 1-1.62-2c0-.01-.01-.02-.01-.03C8.03 5.45 8 5.23 8 5c0-1.66 1.34-3 3-3s3 1.34 3 3-1.34 3-3 3"],"take-action":["M9 11a1.003 1.003 0 0 0 1.71.71l4-4a1.003 1.003 0 0 0-1.42-1.42l-4 4c-.18.18-.29.43-.29.71M4 6c.28 0 .53-.11.71-.29l4-4A1.003 1.003 0 0 0 7.29.29l-4 4A1.003 1.003 0 0 0 4 6m4 4 5-5-.79-.79.5-.5a1.003 1.003 0 0 0-1.42-1.42l-.5.5L10 2 5 7l.79.79-5.5 5.5a1.003 1.003 0 0 0 1.42 1.42l5.5-5.5zm7 4H7c-.55 0-1 .45-1 1s.45 1 1 1h8c.55 0 1-.45 1-1s-.45-1-1-1"],"caret-down":["M12 6.5c0-.28-.22-.5-.5-.5h-7a.495.495 0 0 0-.37.83l3.5 4c.09.1.22.17.37.17s.28-.07.37-.17l3.5-4c.08-.09.13-.2.13-.33"],"cross":["m9.41 8 3.29-3.29c.19-.18.3-.43.3-.71a1.003 1.003 0 0 0-1.71-.71L8 6.59l-3.29-3.3a1.003 1.003 0 0 0-1.42 1.42L6.59 8 3.3 11.29c-.19.18-.3.43-.3.71a1.003 1.003 0 0 0 1.71.71L8 9.41l3.29 3.29c.18.19.43.3.71.3a1.003 1.003 0 0 0 .71-1.71z"],"search":["m15.55 13.43-2.67-2.68a6.94 6.94 0 0 0 1.11-3.76c0-3.87-3.13-7-7-7s-7 3.13-7 7 3.13 7 7 7c1.39 0 2.68-.42 3.76-1.11l2.68 2.67a1.498 1.498 0 1 0 2.12-2.12m-8.56-1.44c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5"],"office":["M15 5h-3V1c0-.55-.45-1-1-1H1C.45 0 0 .45 0 1v14c0 .55.45 1 1 1h3v-4h4v4h7c.55 0 1-.45 1-1V6c0-.55-.45-1-1-1M5 10H2V7h3zm0-5H2V2h3zm5 5H7V7h3zm0-5H7V2h3zm4 9h-2v-2h2zm0-4h-2V7h2z"],"plus":["M13 7H9V3c0-.55-.45-1-1-1s-1 .45-1 1v4H3c-.55 0-1 .45-1 1s.45 1 1 1h4v4c0 .55.45 1 1 1s1-.45 1-1V9h4c.55 0 1-.45 1-1s-.45-1-1-1"],"manual":["M15.99 1.13c-.02-.41-.33-.77-.78-.87C12.26-.36 9.84.13 8 1.7 6.16.13 3.74-.36.78.26.33.35.03.72.01 1.13H0v12c0 .08 0 .17.02.26.12.51.65.82 1.19.71 2.63-.55 4.59-.04 6.01 1.57.02.03.06.04.08.06s.03.04.05.06c.04.03.09.04.13.07.05.03.09.05.14.07.11.04.23.07.35.07h.04c.12 0 .24-.03.35-.07.05-.02.09-.05.14-.07.04-.02.09-.04.13-.07.02-.02.03-.04.05-.06.03-.02.06-.03.08-.06 1.42-1.6 3.39-2.12 6.01-1.57.54.11 1.07-.21 1.19-.71.04-.09.04-.18.04-.26zM7 12.99c-1.4-.83-3.07-1.14-5-.93V1.96c2.11-.28 3.75.2 5 1.46zm7-.92c-1.93-.21-3.6.1-5 .93V3.42c1.25-1.26 2.89-1.74 5-1.46z"],"double-caret-vertical":["M5 7h6a1.003 1.003 0 0 0 .71-1.71l-3-3C8.53 2.11 8.28 2 8 2s-.53.11-.71.29l-3 3A1.003 1.003 0 0 0 5 7m6 2H5a1.003 1.003 0 0 0-.71 1.71l3 3c.18.18.43.29.71.29s.53-.11.71-.29l3-3A1.003 1.003 0 0 0 11 9"],"small-tick":["M12 5c-.28 0-.53.11-.71.29L7 9.59l-2.29-2.3a1.003 1.003 0 0 0-1.42 1.42l3 3c.18.18.43.29.71.29s.53-.11.71-.29l5-5A1.003 1.003 0 0 0 12 5"],"person":["M15.68 14.32c-.46-1.05-2.68-1.75-4.16-2.4s-1.28-1.05-1.33-1.59c-.01-.07-.01-.15-.01-.23.51-.45.92-1.07 1.19-1.78 0 0 .01-.04.02-.05.06-.15.11-.32.15-.48.34-.07.54-.44.61-.78.08-.14.23-.48.2-.87-.05-.5-.25-.73-.47-.82v-.09c0-.63-.06-1.55-.17-2.15A3.67 3.67 0 0 0 10.32.72C9.68.25 8.79-.01 8-.01S6.32.24 5.69.72c-.61.47-1.06 1.13-1.28 1.86-.05.17-.09.33-.11.5-.12.6-.17 1.51-.17 2.15v.08c-.24.09-.45.32-.5.83-.03.38.13.72.2.86.08.35.28.72.63.78.04.17.09.33.15.49 0 .01.01.02.01.03l.01.01c.27.72.7 1.35 1.22 1.8 0 .07-.01.14-.01.21-.05.54.1.94-1.37 1.59-1.48.65-3.7 1.35-4.16 2.4s-.27 1.67-.27 1.67h15.92c-.01.01.18-.61-.28-1.66"],"lock":["M13.96 7H12V3.95C12 1.77 10.21 0 8 0S4 1.77 4 3.95V7H1.96c-.55 0-.96.35-.96.9v6.91c0 .54.41 1.19.96 1.19h12c.55 0 1.04-.65 1.04-1.19V7.9c0-.55-.49-.9-1.04-.9M6 7V3.95c0-1.09.9-1.97 2-1.97s2 .88 2 1.97V7z"],"time":["M8 0C3.58 0 0 3.58 0 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8m0 14c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6m1-6.41V4c0-.55-.45-1-1-1s-1 .45-1 1v4c0 .28.11.53.29.71l2 2a1.003 1.003 0 0 0 1.42-1.42z"],"updated":["M8 0a7.95 7.95 0 0 0-6 2.74V1c0-.55-.45-1-1-1S0 .45 0 1v4c0 .55.45 1 1 1h4c.55 0 1-.45 1-1s-.45-1-1-1H3.54C4.64 2.78 6.22 2 8 2c3.31 0 6 2.69 6 6 0 2.61-1.67 4.81-4 5.63-.63.22-1.29.37-2 .37-3.31 0-6-2.69-6-6 0-.55-.45-1-1-1s-1 .45-1 1c0 4.42 3.58 8 8 8 .34 0 .67-.03 1-.07.02 0 .04-.01.06-.01C12.98 15.4 16 12.06 16 8c0-4.42-3.58-8-8-8m3 5c-.28 0-.53.11-.71.29L7 8.58 5.71 7.29a1.003 1.003 0 0 0-1.42 1.42l2 2c.18.18.43.29.71.29s.53-.11.71-.29l4-4A1.003 1.003 0 0 0 11 5"],"arrow-right":["m14.7 7.29-5-5a.97.97 0 0 0-.71-.3 1.003 1.003 0 0 0-.71 1.71l3.29 3.29H1.99c-.55 0-1 .45-1 1s.45 1 1 1h9.59l-3.29 3.29a1.003 1.003 0 0 0 1.42 1.42l5-5c.18-.18.29-.43.29-.71s-.12-.52-.3-.7"],"refresh":["M8 3a5 5 0 0 0-5 5 1 1 0 0 1-2 0 7 7 0 0 1 7-7c1.72 0 3.62.416 5 1.567V2a1 1 0 1 1 2 0v3a1 1 0 0 1-1 1h-3a1 1 0 1 1 0-2h.586C10.702 3.334 9.417 3 8 3m0 10a5 5 0 0 0 5-5 1 1 0 1 1 2 0 7 7 0 0 1-7 7c-1.72 0-3.62-.416-5-1.568V14a1 1 0 1 1-2 0v-3a1 1 0 0 1 1-1h3a1 1 0 1 1 0 2h-.586c.884.666 2.169 1 3.586 1"],"document-share":["M10 14H2V2h4v4h1c0-.83.36-1.55.91-2.09l-.03-.03.9-.9C8.3 2.45 8 1.77 8 1L7 0H1C.45 0 0 .45 0 1v14c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V8.22c-.53.48-1.23.78-2 .78zm5-14h-4c-.55 0-1 .45-1 1s.45 1 1 1h1.59l-3.3 3.29a1.003 1.003 0 0 0 1.42 1.42L14 3.41V5c0 .55.45 1 1 1s1-.45 1-1V1c0-.55-.45-1-1-1"],"duplicate":["M15 0H5c-.55 0-1 .45-1 1v2h2V2h8v7h-1v2h2c.55 0 1-.45 1-1V1c0-.55-.45-1-1-1m-4 4H1c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V5c0-.55-.45-1-1-1m-1 10H2V6h8z"],"home":["M2 10v5c0 .55.45 1 1 1h3v-5h4v5h3c.55 0 1-.45 1-1v-5L8 4zm13.71-2.71L14 5.59V2c0-.55-.45-1-1-1s-1 .45-1 1v1.59L8.71.29C8.53.11 8.28 0 8 0s-.53.11-.71.29l-7 7a1.003 1.003 0 0 0 1.42 1.42L8 2.41l6.29 6.29c.18.19.43.3.71.3a1.003 1.003 0 0 0 .71-1.71"],"notifications":["M8 16c1.1 0 2-.9 2-2H6c0 1.1.9 2 2 2m6-5c-.55 0-1-.45-1-1V6c0-2.43-1.73-4.45-4.02-4.9 0-.04.02-.06.02-.1 0-.55-.45-1-1-1S7 .45 7 1c0 .04.02.06.02.1A4.99 4.99 0 0 0 3 6v4c0 .55-.45 1-1 1s-1 .45-1 1 .45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1"],"history":["M8 3c-.55 0-1 .45-1 1v4c0 .28.11.53.29.71l2 2a1.003 1.003 0 0 0 1.42-1.42L9 7.59V4c0-.55-.45-1-1-1m0-3a7.95 7.95 0 0 0-6 2.74V1c0-.55-.45-1-1-1S0 .45 0 1v4c0 .55.45 1 1 1h4c.55 0 1-.45 1-1s-.45-1-1-1H3.54C4.64 2.78 6.23 2 8 2c3.31 0 6 2.69 6 6 0 2.61-1.67 4.81-4 5.63v-.01c-.63.23-1.29.38-2 .38-3.31 0-6-2.69-6-6 0-.55-.45-1-1-1s-1 .45-1 1c0 4.42 3.58 8 8 8 .34 0 .67-.03 1-.07.02 0 .04-.01.06-.01C12.98 15.4 16 12.06 16 8c0-4.42-3.58-8-8-8"],"folder-open":["M2.06 6.69c.14-.4.5-.69.94-.69h11V5c0-.55-.45-1-1-1H6.41l-1.7-1.71A1 1 0 0 0 4 2H1c-.55 0-1 .45-1 1v9.84l2.05-6.15zM16 8c0-.55-.45-1-1-1H4a.99.99 0 0 0-.94.69l-2 6c-.04.09-.06.2-.06.31 0 .55.45 1 1 1h11c.44 0 .81-.29.94-.69l2-6c.04-.09.06-.2.06-.31"],"grid-view":["M0 1v6h7V0H1C.45 0 0 .45 0 1m0 14c0 .55.45 1 1 1h6V9H0zM15 0H9v7h7V1c0-.55-.45-1-1-1M9 16h6c.55 0 1-.45 1-1V9H9z"],"console":["M15 15H1c-.55 0-1-.45-1-1V2c0-.55.45-1 1-1h14c.55 0 1 .45 1 1v12c0 .55-.45 1-1 1M14 5H2v8h12zM4 6c.28 0 .53.11.71.29l2 2c.18.18.29.43.29.71s-.11.53-.29.71l-2 2a1.003 1.003 0 0 1-1.42-1.42L4.59 9l-1.3-1.29A1.003 1.003 0 0 1 4 6m5 4h3c.55 0 1 .45 1 1s-.45 1-1 1H9c-.55 0-1-.45-1-1s.45-1 1-1"],"cube":["M14.194 3.54 8 7.41 1.806 3.54 7.504.283a1 1 0 0 1 .992 0zm.75.71a1 1 0 0 1 .056.33v6.84a1 1 0 0 1-.504.868L8.5 15.714V8.277zm-13.888 0L7.5 8.277v7.437l-5.996-3.426A1 1 0 0 1 1 11.42V4.58a1 1 0 0 1 .056-.33"],"globe-network":["M8 0C3.58 0 0 3.58 0 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8m5.17 5h-2.44c-.21-1.11-.51-2.03-.91-2.69 1.43.46 2.61 1.43 3.35 2.69M10 8c0 .73-.05 1.39-.12 2H6.12C6.05 9.39 6 8.73 6 8s.05-1.39.12-2h3.76c.07.61.12 1.27.12 2M8 2c.67 0 1.36 1.1 1.73 3H6.27C6.64 3.1 7.33 2 8 2m-1.82.31c-.4.66-.71 1.58-.91 2.69H2.83a6.03 6.03 0 0 1 3.35-2.69M2 8c0-.7.13-1.37.35-2h2.76C5.04 6.62 5 7.28 5 8s.04 1.38.11 2H2.35C2.13 9.37 2 8.7 2 8m.83 3h2.44c.21 1.11.51 2.03.91 2.69A6.03 6.03 0 0 1 2.83 11M8 14c-.67 0-1.36-1.1-1.73-3h3.46c-.37 1.9-1.06 3-1.73 3m1.82-.31c.4-.66.7-1.58.91-2.69h2.44a6.03 6.03 0 0 1-3.35 2.69M13.65 10h-2.76c.07-.62.11-1.28.11-2s-.04-1.38-.11-2h2.76c.22.63.35 1.3.35 2s-.13 1.37-.35 2"],"git-repo":["M5 9H4v1h1zm10-9H1C.45 0 0 .45 0 1v13c0 .55.45 1 1 1h3v1l2-1 2 1v-1h7c.55 0 1-.45 1-1V1c0-.55-.45-1-1-1M4 13H2v-1h2zm10 0H8v-1h6zm0-2H3V2h11zM5 3H4v1h1zm0 4H4v1h1zm0-2H4v1h1z"],"cloud-upload":["M8.71 7.29C8.53 7.11 8.28 7 8 7s-.53.11-.71.29l-3 3a1.003 1.003 0 0 0 1.42 1.42L7 10.41V15c0 .55.45 1 1 1s1-.45 1-1v-4.59l1.29 1.29c.18.19.43.3.71.3a1.003 1.003 0 0 0 .71-1.71zM12 4c-.03 0-.07 0-.1.01A5 5 0 0 0 2 5c0 .11.01.22.02.33a3.495 3.495 0 0 0 .07 6.37c-.05-.23-.09-.46-.09-.7 0-.83.34-1.58.88-2.12l3-3a2.993 2.993 0 0 1 4.24 0l3 3c.54.54.88 1.29.88 2.12 0 .16-.02.32-.05.47C15.17 10.78 16 9.5 16 8c0-2.21-1.79-4-4-4"],"people":["M13.69 13.98c-.05-.24-.14-.5-.25-.76-.36-.86-1.12-1.33-2.69-2-.14-.06-.59-.25-.6-.25-.21-.09-.36-.15-.5-.22.02-.1.02-.2.03-.31 0-.04.01-.08.01-.13-.07-.06-.13-.12-.19-.19q.33-.48.54-1.05c.02-.06.02-.06.03-.1.29-.23.48-.57.59-.96.16-.33.25-.73.21-1.16-.03-.4-.16-.76-.37-1.03-.02-.53-.07-1.13-.15-1.54-.01-.06-.02-.12-.03-.19.23-.06.48-.09.72-.09.49 0 1.05.16 1.44.46.38.29.67.7.8 1.17.03.1.05.21.07.31.07.37.11.94.11 1.33v.05c.14.06.27.21.29.51.02.25-.07.45-.13.54-.05.21-.16.44-.38.48q-.03.15-.09.3c0 .01-.01.03-.01.03-.17.44-.43.83-.75 1.11v.14c.03.35-.09.59.83 1 .93.41 2.32.84 2.6 1.5.29.66.17 1.04.17 1.04h-2.3zm-1.17-.38c.37.86.22 1.36.22 1.36H.06s-.14-.5.22-1.36 2.13-1.43 3.31-1.96c1.17-.54 1.05-.86 1.09-1.3 0-.05.01-.11.01-.17-.41-.35-.75-.86-.97-1.45v-.01s-.01-.01-.01-.02c-.04-.12-.09-.26-.12-.39-.28-.05-.44-.36-.5-.64-.06-.12-.19-.39-.16-.71.04-.41.21-.6.39-.68v-.06c0-.51.05-1.26.14-1.74.02-.13.05-.27.09-.4.17-.6.54-1.13 1.02-1.51.5-.39 1.21-.6 1.84-.6s1.34.21 1.84.6c.48.38.85.91 1.02 1.52.04.13.07.27.09.4.09.48.14 1.22.14 1.73v.07c.18.08.34.27.37.67.03.32-.09.59-.16.71-.06.28-.21.58-.48.63q-.045.195-.12.39c0 .01-.01.04-.01.04-.22.58-.55 1.08-.95 1.45v.18c.04.45-.12.77 1.06 1.3s2.95 1.09 3.31 1.95"],"info-sign":["M8 0C3.58 0 0 3.58 0 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8M7 3h2v2H7zm3 10H6v-1h1V7H6V6h3v6h1z"],"error":["M7.99-.01c-4.42 0-8 3.58-8 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8m1 13h-2v-2h2zm0-3h-2v-7h2z"],"chevron-down":["M12 5c-.28 0-.53.11-.71.29L8 8.59l-3.29-3.3a1.003 1.003 0 0 0-1.42 1.42l4 4c.18.18.43.29.71.29s.53-.11.71-.29l4-4A1.003 1.003 0 0 0 12 5"],"chevron-up":["m12.71 9.29-4-4C8.53 5.11 8.28 5 8 5s-.53.11-.71.29l-4 4a1.003 1.003 0 0 0 1.42 1.42L8 7.41l3.29 3.29c.18.19.43.3.71.3a1.003 1.003 0 0 0 .71-1.71"]};
  const ic = (name, size = 16, cls = '') => {
    const paths = ICONS[name] || [];
    return `<span class="bp6-icon ${cls}" aria-hidden="true"><svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="currentColor">${paths.map((d) => `<path fill-rule="evenodd" clip-rule="evenodd" d="${d}"/>`).join('')}</svg></span>`;
  };
  const sq = (c = '#dce6f5', s = 36, r = 4) => `<span class="sq" style="width:${s}px;height:${s}px;border-radius:${r}px;background:${c}"></span>`;

  // ---------- parts. Every clickable thing says what it does with data-act ----------
  const kv = (o) => Object.keys(o || {}).map((k) => ` data-${k}="${o[k]}"`).join('');
  // for elements that are not real buttons: role and tab stop are added
  const A = (act, o) => ` data-act="${act}"${kv(o)} role="button" tabindex="0"`;
  const T = A('toast');
  const NAVTO = (to) => A('nav', { to });

  const tagRes = (res) => ({
    pass: `<span class="bp6-tag bp6-minimal bp6-intent-success">${ic('tick-circle')}<span class="bp6-text-overflow-ellipsis bp6-fill">Passes</span></span>`,
    fail: `<span class="bp6-tag bp6-minimal bp6-intent-danger">${ic('cross-circle')}<span class="bp6-text-overflow-ellipsis bp6-fill">Fails</span></span>`,
    unchecked: `<span class="bp6-tag bp6-minimal">${ic('ban-circle')}<span class="bp6-text-overflow-ellipsis bp6-fill">Not checked</span></span>`,
  })[res];
  // act: { act, kv } or null for a drawn, disabled button
  const btn = (label, { icon, intent, rIcon, act = { act: 'toast' }, cls = '', minimal = false, ariaLabel } = {}) =>
    `<button type="button" class="bp6-button ${intent ? 'bp6-intent-' + intent : ''} ${minimal ? 'bp6-minimal' : ''} ${cls}"${act ? ` data-act="${act.act}"${kv(act.kv)}` : ' aria-disabled="true" tabindex="-1"'}${ariaLabel ? ` aria-label="${ariaLabel}"` : ''}>${icon ? ic(icon) : ''}<span class="bp6-button-text">${label}</span>${rIcon ? ic(rIcon) : ''}</button>`;
  const callout = (intent, icon, title, body, extra = '') =>
    `<div class="bp6-callout bp6-intent-${intent} bp6-callout-icon">${ic(icon, 20)}<h4 class="bp6-heading">${title}</h4><div class="cobody">${body}</div>${extra}</div>`;
  const card = (title, body, { sub, right } = {}) =>
    `<div class="card"><div class="card-h"><div><div class="card-t">${title}</div>${sub ? `<div class="card-s">${sub}</div>` : ''}</div>${right ? `<div class="card-r">${right}</div>` : ''}</div><div class="card-b">${body}</div></div>`;
  const fmt = (iso) => { const d = new Date(iso + 'T12:00:00Z'); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); };
  const dow = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' });

  // ---------- application shell ----------
  const topbar = () => `<header class="topbar">
  <div class="tb-ico">${sq('#32a467', 26, 4)}</div><div class="tb-t">Developer Console</div>
  <div class="tb-sep"></div><div class="tb-app">${sq('#c5cbd3', 30, 4)}<span>${D.app.name}</span></div>
  <div class="tb-r"><span class="enabled">${ic('tick')}Application enabled</span><button type="button" class="bp6-button tb-help" data-act="toast"><span class="bp6-button-text">Help</span>${ic('help')}</button></div></header>`;
  const NAV = [
    ['Overview', 'home'], ['g', 'SDK'], ['Platform SDK', 'console'], ['Ontology SDK', 'cube'], ['MCP', 'globe-network'],
    ['g', 'Development'], ['Start developing', 'manual'], ['Platform SDK documentation', 'manual'], ['Ontology SDK documentation', 'manual'], ['Code repository', 'git-repo'],
    ['g', 'Deployment'], ['Deploy applications', 'manual'], ['Website hosting', 'cloud-upload'],
    ['g', 'Permissions'], ['OAuth & restrictions', 'key'], ['Sharing & tokens', 'people'],
    ['g', 'Analytics'], ['Metrics', 'info-sign'],
  ];
  const GO = { 'Sharing & tokens': 's01', 'OAuth & restrictions': 's04', 'Metrics': 's06' };
  const GO_R = { 'Metrics': 's06' };
  const appnav = (active, goMap = {}) => `<nav class="appnav"><div class="an-h"${T}>${ic('arrow-left')}<span>Back home</span><i class="an-v"></i>${ic('double-chevron-left')}</div>
  ${NAV.map(([t, i]) => (t === 'g' ? `<div class="an-g"><span>${i}</span><i></i></div>` : `<div class="ni ${t === active ? 'on' : ''}"${goMap[t] ? NAVTO(goMap[t]) : T}>${ic(i)}<span>${t}</span></div>`)).join('')}</nav>`;
  const appShell = (active, main, goMap) => `${topbar()}<div class="sc"><div class="pg"><div class="body">${appnav(active, goMap)}<main class="main">${main}</main></div></div></div><div class="sbar" aria-hidden="true"><i></i></div>`;

  const subnav = (active, withCheck) => `<div class="subnav"><h1>Sharing & tokens</h1><hr>
  <div class="sn-g">Sharing options</div>
  <div class="sn ${active === 'edit' ? 'on' : ''}"${T}>${ic('edit')}<span>View and edit application</span></div>
  <div class="sn"${T}>${ic('log-in')}<span>Login to hosted website</span></div>
  <div class="sn"${T}>${ic('shield')}<span>Manage OAuth client</span></div><hr>
  <div class="sn-g">Tokens</div>
  <div class="sn"${T}>${ic('key')}<span>Generate long-lived scoped token</span></div>
  ${withCheck ? `<hr><div class="sn-g">Access checks</div><div class="sn ${active === 'check' ? 'on' : ''}"${NAVTO('s01')}>${ic('take-action')}<span>Check a person's access</span></div>` : ''}</div>`;
  const pageHead = (icon, title) => `<div class="ph"><span class="phic">${ic(icon)}</span><span>${title}</span></div>`;
  const personRow = (name, tagYou, role, kind = 'people') => `<div class="prow"><span class="prow-l">${ic(kind, 16)}<span class="pname">${name}</span>${tagYou ? '<span class="you">You</span>' : ''}</span><span class="prow-r"><span class="sel">${role}${ic('caret-down')}</span><span class="xb">${ic('cross')}</span></span></div>`;
  const searchBox = (ph, rows = '', h = 0) => `<div class="sbox"><div class="sbox-in">${ic('search', 16)}<span>${ph}</span></div><div class="sbox-list" style="${h ? 'height:' + h + 'px' : ''}">${rows}</div></div>`;

  // ---------- r02: Sharing & tokens (today) ----------
  function r02() {
    const users = personRow(D.dev.name, true, 'Owner') + personRow('Maintenance planner developers', false, 'Editor') + personRow(D.people.dev.group, false, 'Viewer') + personRow(D.people.marta.group, false, 'Viewer');
    const orgs = D.sharedOrgs.map((o) => `<div class="orow"><span class="cb on">${ic('small-tick')}</span><span>${o}</span></div>`).join('');
    const main = `<div class="two">${subnav('edit', false)}<div class="col">${pageHead('edit', 'View and edit application')}
    ${card('Share application with users and groups', `<p class="muted">Users and groups listed below will be able to view or edit this application's configuration.</p>${searchBox('Add a user or group…', users, 235)}`)}
    ${card('Share application with organizations', `<p class="muted dk">In order to view or edit this Developer Console application, users must be a member or guest of one of the organizations below, alongside being granted a role in the card above.</p>${searchBox('Search for organizations…', orgs, 175)}<p class="foot">The search results are filtered down to organizations for which you have the <b>Apply organization</b> permission.</p>`)}
  </div></div>`;
    return appShell('Sharing & tokens', main, GO_R);
  }

  // ---------- s01: pick a person ----------
  function s01(f) {
    const d = D.people.dev, m = D.people.marta;
    const dd = `<div class="dd"><div class="ddr"${A('pick', { person: 'dev' })}><span class="avt">${ic('person')}</span><div><b>${d.name}</b><span>${d.email}</span></div><span class="ddo">${d.org}</span></div>
    <div class="ddr"${A('pick', { person: 'marta' })}><span class="avt">${ic('person')}</span><div><b>${m.name}</b><span>${m.email}</span></div><span class="ddo hid">${ic('lock', 12)}Organisation not visible to you</span></div></div>`;
    const main = `<div class="two">${subnav('check', true)}<div class="col">${pageHead('take-action', 'Check a person\'s access')}
    ${card('Check a person\'s access', `<p class="muted dk">Run the checks a person passes to open this application, in the order they meet them.</p>
      <label class="lbl">Person</label><div class="field"><div class="inp">${ic('search')}<span class="typed">Mar</span><i class="caret"></i></div>${dd}</div>
      <div class="hint" style="margin-top:0">You can check anyone who has an account on this enrolment. Details about other organisations show only if you have the Apply organization permission for them.</div>
      <div class="actions">${btn('Check access', { intent: 'primary', cls: 'bp6-disabled', act: null })}</div>`)}
    ${f && f.checked ? '' : `<div style="height:24px"></div>${card('Recent checks', `<div class="empty">${ic('time', 16)}<span>No checks have been run on this application yet.</span></div>`)}`}
  </div></div>`;
    return appShell('Sharing & tokens', main, GO);
  }

  // ---------- result blocks ----------
  const headerRow = (personKey, at, recheck) => {
    const p = D.people[personKey];
    return `<div class="who"><span class="avt lg">${ic('person', 20)}</span><div class="whot"><b>${p.name}</b><span>${p.email}</span><span>${p.orgVisible ? p.org : 'Organisation not visible to you'}, group ${p.group}</span></div>
    <div class="when"><span class="muted2">${ic('time', 14)}Checked ${D.today}, ${at}</span>${btn('Check again', { icon: 'refresh', act: { act: recheck ? 'recheck' : 'toast' } })}</div></div>`;
  };
  const summary = (R) => {
    const p = R.p;
    if (R.fails.length) {
      const first = R.firstFail, others = R.fails.filter((n) => n !== first);
      const parts = [];
      if (others.length) parts.push(`Step ${others.join(' and ')} also ${others.length > 1 ? 'fail' : 'fails'}.`);
      if (R.unchecked.length) parts.push(`${R.unchecked.length} ${R.unchecked.length === 1 ? 'check' : 'checks'} could not run.`);
      return callout('danger', 'error', `${p.name} is stopped at step ${first}`, `${CHECKS[first - 1].name}. ${parts.join(' ')}`);
    }
    return callout('success', 'tick-circle', `${p.name} can open this application`, `All ${CHECKS.length} checks pass.`);
  };
  const detail = (R, goTo) => {
    const p = R.p;
    return `<div class="detw"><div class="det"><div class="d3">
    <div class="dcol"><h5>What ${p.name} sees</h5><p>Foundry stops the sign-in and the application does not load.</p></div>
    <div class="dcol"><h5>Why</h5><p>The site moved to a new address. The Redirect URLs list still holds the old address and localhost. Foundry only sends people back to an address on that list.</p><p>Old address on the list:</p><code>${D.app.oldSub}.${D.enrol}.palantirfoundry.com</code></div>
    <div class="dcol"><h5>Where to fix it</h5><p>Add this address to <b>Redirect URLs</b> under Authorization code grant:</p><code>${newCallback}</code><p class="role">${ic('tick', 12)}You have the ${D.dev.role} role. The Editor role is enough to change OAuth settings.</p></div></div>
    <div class="dact">${btn('Go to Redirect URLs', { intent: 'primary', rIcon: 'arrow-right', act: { act: 'nav', kv: { to: 's04' } } })}${btn('Read: Host an OSDK application on Foundry', { icon: 'document-share', minimal: true })}</div></div></div>`;
  };
  // open: the step whose details are open (0 for none). ctx: where step 3's link goes
  const checkRows = (R, { open, ctx }) => CHECKS.map((c) => {
    const x = R.r[c.n];
    const sub5 = c.n === 5 && x.ot ? `<div class="ots">${x.ot.map((o) => `<span class="ot">${ic(x.res === 'unchecked' ? 'ban-circle' : o.ok ? 'tick-circle' : 'cross-circle', 12, x.res === 'unchecked' ? 'g' : o.ok ? 'ok' : 'bad')}${o.name}${x.res === 'unchecked' ? ', not checked' : o.ok ? ', passes' : ', fails'}</span>`).join('')}</div>` : '';
    const act = x.res === 'fail' ? `<a class="vd"${c.n === 3 ? NAVTO(ctx) : T}>${open === c.n ? 'Hide details' : 'View details'}${ic(open === c.n ? 'chevron-up' : 'chevron-down', 14)}</a>` : '';
    return `<tr class="${x.res} ${open === c.n ? 'open' : ''}" data-n="${c.n}"><td class="k-n">${c.n}</td><td class="k-c"><div class="kn">${c.name}</div><div class="kq">${c.q}</div><div class="kw">${x.why}</div>${sub5}</td><td class="k-r">${tagRes(x.res)}</td><td class="k-a">${act}</td></tr>${open === c.n ? `<tr class="detrow"><td></td><td colspan="3">${detail(R)}</td></tr>` : ''}`;
  }).join('');
  const resultTable = (R, opts) => `<table class="bp6-html-table bp6-html-table-bordered rt"><thead><tr><th>Step</th><th>Check</th><th>Result</th><th></th></tr></thead><tbody>${checkRows(R, opts)}</tbody></table>`;
  const resultPage = (R, personKey, at, opts, recheck, extra = '', extraTop = '') =>
    `<div class="two">${subnav('check', true)}<div class="col">${pageHead('take-action', 'Check a person\'s access')}
    ${summary(R)}${extraTop}
    ${card('Checks in the order ' + R.p.name + ' meets them', headerRow(personKey, at, recheck) + `<div class="rt-wrap">${resultTable(R, opts)}</div>`, {})}${extra}</div></div>`;

  const s02 = () => appShell('Sharing & tokens', resultPage(before, 'dev', D.checkedAt.before, { open: 0, ctx: 's03' }, true), GO);
  const s03 = () => appShell('Sharing & tokens', resultPage(before, 'dev', D.checkedAt.before, { open: 3, ctx: 's02' }, false), GO);

  // ---------- s04: the setting, fix in place ----------
  function s04(f) {
    const saved = !!f.saved;
    const who = f.person ? D.people[f.person] : null;
    const urls = D.after.redirects.map((u) => {
      const added = u === newCallback && !saved;
      return `<div class="urow ${added ? 'added' : ''}"><div class="uin">${u}</div>${added ? `<span class="bp6-tag bp6-minimal bp6-intent-success">${ic('tick', 12)}<span class="bp6-text-overflow-ellipsis bp6-fill">Added, not yet saved</span></span>` : ''}<span class="xb sq30"${A('toast')} aria-label="Remove">${ic('cross')}</span></div>`;
    }).join('');
    // for Marta the result after the fix is not drawn, so her Check again after saving shows the toast
    const checkAct = saved && f.person !== 'dev' ? { act: 'toast' } : { act: 'check' };
    const note = who ? callout('primary', 'info-sign', `Fixing check 3 for ${who.name}`, 'Add the new site address, save, then run the check again.', `<div class="co-act">${btn('Check again', { intent: 'primary', icon: 'refresh', act: checkAct })}</div>`) : '';
    const main = `<div class="oa"><div class="oa-h"><h1>OAuth & restrictions</h1><div class="tabs"><span class="tab on"${T}>Credentials & grants</span><span class="tab"${T}>Restrictions & access</span></div></div>
    <div class="oa-b">${note}
    ${card('Authorization code grant <span class="bp6-tag bp6-minimal bp6-intent-primary enab">Enabled</span>', `<p class="muted dk">The user will be prompted to log in to Foundry on behalf of the application and will be redirected back to the application after authentication. Note that for your browser to communicate with Foundry from these domains, an administrator will need to allowlist them in the <a class="lnk2"${T}>CORS settings page</a>.</p>
      <label class="lbl b">Redirect URLs</label>${urls}<div style="margin-top:8px">${btn('Add another', { icon: 'plus' })}</div>`, { sub: 'For web, native, or single-page applications that will use the end user\'s permissions to read and write data.' })}
    <div class="savebar${saved ? ' is-saved' : ''}">${btn('Discard changes')}${saved ? btn('Save', { intent: 'primary', cls: 'bp6-disabled save', act: null }) : btn('Save', { intent: 'primary', cls: 'save', act: { act: 'save' } })}</div></div></div>`;
    return appShell('OAuth & restrictions', main, GO);
  }

  // ---------- s05: all pass ----------
  function s05() {
    const d = D.people.dev;
    const msg = `Hi ${d.name.split(' ')[0]}, the ${D.app.name} is ready for you. Open https://${siteHost} and sign in with your ${d.org} account. If it still does not open, send me the time you tried and I will run the check again.`;
    const chg = `<div class="chg">${ic('updated', 14)}<div><b>Changes since the check at ${D.checkedAt.before}</b><ul>
    <li>Redirect URL added: <code>${newCallback}</code>, by ${D.changes.redirectBy} at ${D.changes.redirectAt}.</li>
    <li>${d.org} added to the project ${D.changes.project}, by ${D.changes.orgBy} at ${D.changes.orgAt}.</li></ul></div></div>`;
    const msgCard = card('Message for ' + d.name, `<div class="msg">${msg}</div><div class="actions">${btn('Copy message', { icon: 'duplicate' })}${btn('Check another person', { act: { act: 'nav', kv: { to: 's01' } }, minimal: true })}</div>`, { sub: 'You can paste this into an email or chat.' });
    return appShell('Sharing & tokens', resultPage(after, 'dev', D.checkedAt.after, { open: 0 }, false, msgCard, chg), GO);
  }

  // ---------- s06: Metrics, blocked sign-ins ----------
  function s06() {
    const days = []; for (let d = 24; d <= 30; d++) days.push(`2026-11-${d}`);
    const per = days.map((d) => ({ d, 3: D.attempts.filter((a) => a.date === d && a.step === 3).length, 5: D.attempts.filter((a) => a.date === d && a.step === 5).length }));
    const total = D.attempts.length, people = new Set(D.attempts.map((a) => a.person)).size, orgsN = new Set(D.attempts.map((a) => D.people[a.person].org)).size;
    const s3 = D.attempts.filter((a) => a.step === 3).length, s5 = D.attempts.filter((a) => a.step === 5).length;
    const W = 700, H = 170, L = 34, B = 30, T0 = 14, bw = 54, gap = (W - L - 10 - bw * 7) / 6;
    const y = (v) => H - B - (v / 2) * (H - B - T0);
    const bars = per.map((p, i) => {
      const x = L + 10 + i * (bw + gap); let top = H - B, out = '';
      [[3, '#2d72d2'], [5, '#935610']].forEach(([k, col]) => { if (p[k]) { const h = (H - B - T0) / 2 * p[k]; out += `<rect x="${x}" y="${top - h}" width="${bw}" height="${h}" fill="${col}"/><text x="${x + bw / 2}" y="${top - h / 2 + 4}" text-anchor="middle" font-size="12" font-weight="600" fill="#fff">${k === 3 ? 'Step 3' : 'Step 5'}</text>`; top -= h; } });
      return `${out}<text x="${x + bw / 2}" y="${H - 11}" text-anchor="middle" font-size="12" fill="#404854">${dow(p.d)} ${+p.d.slice(8)}</text>${p[3] + p[5] ? `<text x="${x + bw / 2}" y="${top - 5}" text-anchor="middle" font-size="12" font-weight="600" fill="#1c2127">${p[3] + p[5]}</text>` : ''}`;
    }).join('');
    const grid = [0, 1, 2].map((v) => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#dce0e5"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#5f6b7c">${v}</text>`).join('');
    const rows = D.attempts.map((a) => { const p = D.people[a.person]; return `<tr><td>${dow(a.date)} ${fmt(a.date)}, ${a.time}</td><td>${p.name}</td><td>${p.org}</td><td><span class="bp6-tag bp6-minimal bp6-intent-danger">${ic('cross-circle')}<span class="bp6-text-overflow-ellipsis bp6-fill">Step ${a.step}, ${CHECKS[a.step - 1].name}</span></span></td><td><a class="vd"${A('pick', { person: a.person })}>Check access for ${p.name}${ic('arrow-right', 14)}</a></td></tr>`; }).join('');
    const main = `<div class="mt"><div class="mt-h"><div class="tabs"><span class="tab"${T}>Overview</span><span class="tab"${T}>Analytics</span><span class="tab on"${T}>Blocked sign-ins</span></div>
      <div class="range"><span${T}>1 day</span><span${T}>2 days</span><span class="on"${T}>7 days</span><span${T}>14 days</span><span${T}>30 days</span><span class="cu"${T}>Custom${ic('caret-down', 12)}</span></div></div>
    <div class="mt-b"><div class="mgrid"><div class="mleft"><div class="tile"><span class="tl">Blocked sign-ins</span><b>${total}</b></div><div class="tile two"><div><span class="tl">People affected</span><b>${people}</b></div><div><span class="tl">Organisations</span><b>${orgsN}</b></div></div></div>
      ${card('Blocked sign-ins over time', `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Blocked sign-ins per day">${grid}${bars}</svg><div class="legend"><span><i style="background:#2d72d2"></i>Step 3, ${CHECKS[2].name} (${s3})</span><span><i style="background:#935610"></i>Step 5, ${CHECKS[4].name} (${s5})</span></div>`, { sub: 'Sign-ins stopped by a failing check, 24 to 30 Nov 2026' })}</div>
      ${card('Blocked sign-ins', `<table class="bp6-html-table bp6-html-table-bordered bt"><thead><tr><th>When</th><th>Person</th><th>Organisation</th><th>Stopped at</th><th></th></tr></thead><tbody>${rows}</tbody></table>`, { sub: 'Last 7 days, newest first. Metrics are served with around 24 hours of delay.' })}</div></div>`;
    return appShell('Metrics', main, GO);
  }

  // ---------- s07 and s07b: a check the developer cannot run ----------
  const martaNote = () => callout('warning', 'lock', '2 checks could not run', `Steps 1 and 5 depend on ${D.people.marta.name}'s organisation. You need the <b>Apply organization</b> permission for that organisation to see it. Ask someone who has it to run this check.`);
  const s07b = () => appShell('Sharing & tokens', resultPage(marta, 'marta', D.checkedAt.marta, { open: 3, ctx: 's07' }, false, '', martaNote()), GO);
  const s07 = () => appShell('Sharing & tokens', resultPage(marta, 'marta', D.checkedAt.marta, { open: 0, ctx: 's07b' }, true, '', martaNote()), GO);

  // ---------- state machine (pure) ----------
  // state: { screen, person: 'dev' | 'marta' | null, saved, history[] }
  const SCREENS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's07b', 'r02'];
  // what a screen needs to be honest when a jump lands on it, the rest of the state is left as it is
  const NEEDS = {
    s02: () => ({ person: 'dev', saved: false, checked: true }),
    s03: () => ({ person: 'dev', saved: false, checked: true }),
    s04: (s) => ({ person: s.person || 'dev' }),
    s05: () => ({ person: 'dev', saved: true, checked: true }),
    s07: () => ({ person: 'marta', checked: true }),
    s07b: () => ({ person: 'marta', checked: true }),
  };
  const needs = (id, s) => (NEEDS[id] ? NEEDS[id](s) : {});
  const initial = () => ({ screen: 's01', person: null, saved: false, checked: false, history: [] });
  const preset = (id, over) => {
    if (SCREENS.indexOf(id) < 0) return null;
    const base = { screen: id, person: null, saved: false, checked: false, ...(over || {}) };
    return { ...base, ...needs(id, base), history: id === 's01' ? [] : ['s01'] };
  };
  const canGoBack = (s) => s.history.length > 0;

  // the left navigation, the sub navigation and the step 3 links, from where they are drawn
  const NAV_OK = {
    s01: ['s04', 's06'],
    s02: ['s01', 's03', 's04', 's06'],
    s03: ['s01', 's02', 's04', 's06'],
    s04: ['s01', 's06'],
    s05: ['s01', 's04', 's06'],
    s06: ['s01', 's04'],
    s07: ['s01', 's04', 's06', 's07b'],
    s07b: ['s01', 's04', 's06', 's07'],
    r02: ['s06'],
  };
  const go = (s, to, over) => ({ ...s, ...(over || {}), screen: to, history: s.history.concat(s.screen) });

  function next(s, a) {
    if (!a || typeof a !== 'object') return s;
    switch (a.type) {
      case 'nav':
        if (!NAV_OK[s.screen] || NAV_OK[s.screen].indexOf(a.to) < 0) return s;
        return go(s, a.to);
      case 'pick': {
        // choosing a person: from the list (either person) or from a blocked sign-in row (Dev Marlow)
        if (s.screen !== 's01' && s.screen !== 's06') return s;
        if (a.person === 'dev') return go(s, s.saved ? 's05' : 's02', { person: 'dev', checked: true });
        if (a.person === 'marta' && s.screen === 's01') return go(s, 's07', { person: 'marta', checked: true });
        return s;
      }
      case 'save':
        if (s.screen !== 's04' || s.saved) return s;
        return { ...s, saved: true };
      case 'check':
        // before Save the check still fails and goes back to the result. After Save only Dev Marlow has a drawn result
        if (s.screen !== 's04') return s;
        if (!s.saved) return s.person === 'dev' ? go(s, 's02') : s.person === 'marta' ? go(s, 's07') : s;
        return s.person === 'dev' ? go(s, 's05') : s;
      case 'recheck':
        if (s.screen !== 's02' && s.screen !== 's07') return s;
        return { ...s };
      case 'go': {
        if (SCREENS.indexOf(a.screen) < 0) return s;
        const n = { ...s, ...needs(a.screen, s), ...(a.screen === 's01' ? { checked: false } : {}), screen: a.screen };
        if (n.screen === s.screen && n.person === s.person && n.saved === s.saved && n.checked === s.checked) return s;
        n.history = n.screen === s.screen ? s.history : s.history.concat(s.screen);
        return n;
      }
      case 'back': {
        if (!s.history.length) return s;
        const prev = s.history[s.history.length - 1];
        return { ...s, ...needs(prev, s), screen: prev, history: s.history.slice(0, -1) };
      }
      case 'restart': return initial();
      default: return s;
    }
  }

  // ---------- rendering ----------
  const BUILD = { s01, s02, s03, s04, s05, s06, s07, s07b, r02 };
  const renderScreen = (s) => BUILD[s.screen](s);
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, canGoBack, SCREENS, HEIGHTS, NEEDS, D, run };
  root.ConceptProto = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  // ---------- browser view ----------
  if (typeof document === 'undefined' || typeof window === 'undefined' || root !== window) return;

  const win = window;
  const doc = document;
  const params = new URLSearchParams(win.location.search);
  const framed = win.self !== win.top;
  const rootEl = doc.documentElement;
  const staticMode = params.get('static') === '1';
  rootEl.classList.add(framed ? 'framed' : 'standalone');
  if (staticMode) rootEl.classList.add('static');
  const noMotion = () => staticMode || (win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const view = doc.getElementById('view');
  const scaler = doc.getElementById('scaler');
  const ptoast = doc.getElementById('ptoast');

  const over0 = {};
  if (params.get('saved') === '1') over0.saved = true;
  if (params.get('person') === 'marta' || params.get('person') === 'dev') over0.person = params.get('person');
  let st = preset(params.get('screen') || 's01', over0) || initial();
  let toastTimer = 0;

  const designH = () => (staticMode ? HEIGHTS[st.screen] : 900);

  function fit() {
    const w = win.innerWidth, h = win.innerHeight;
    let s, x = 0, y = 0;
    if (framed || staticMode) { s = w / 1440; } else {
      s = Math.min(w / 1440, (h - 40) / 900);
      x = (w - 1440 * s) / 2;
      y = Math.max(0, (h - 40 - 900 * s) / 2);
    }
    const r = rootEl.style;
    r.setProperty('--s', String(s));
    r.setProperty('--x', x + 'px');
    r.setProperty('--y', y + 'px');
    scaler.style.transform = s === 1 ? 'none' : '';
  }

  function updateBar() {
    const sc = view.querySelector('.sc');
    const bar = view.querySelector('.sbar');
    if (!sc || !bar) return;
    const over = sc.scrollHeight - sc.clientHeight;
    if (over <= 1) { bar.classList.remove('on'); return; }
    bar.classList.add('on');
    const track = bar.clientHeight;
    const th = Math.max(40, track * sc.clientHeight / sc.scrollHeight);
    const i = bar.firstChild;
    i.style.height = th + 'px';
    i.style.top = (sc.scrollTop / over) * (track - th) + 'px';
  }

  // kind: 'open' or 'close' when step 3's detail opens or closes, 'fade' for any other screen change, '' for none
  function paint(kind, focusMode) {
    const ae = doc.activeElement;
    const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act ? '[data-act="' + ae.dataset.act + '"]' + (ae.dataset.to ? '[data-to="' + ae.dataset.to + '"]' : '') : '';
    const motion = !noMotion();
    const oldSc = view.querySelector('.sc');
    const oldTop = oldSc ? oldSc.scrollTop : 0;
    let ghost = null, closing = null;
    if (kind === 'fade' && motion && view.firstChild) {
      ghost = doc.createElement('div');
      ghost.className = 'scr ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      ghost.innerHTML = view.innerHTML;
      ghost.style.setProperty('--H', view.style.getPropertyValue('--H'));
    }
    if (kind === 'close' && motion) {
      const r = view.querySelector('tr.detrow');
      if (r) { closing = r.cloneNode(true); closing.setAttribute('aria-hidden', 'true'); closing.setAttribute('inert', ''); }
    }
    view.className = 'scr';
    view.setAttribute('data-screen', st.screen);
    view.style.setProperty('--H', HEIGHTS[st.screen] + 'px');
    rootEl.style.setProperty('--sh', designH() + 'px');
    view.innerHTML = renderScreen(st);
    if (ghost) {
      scaler.insertBefore(ghost, ptoast);
      win.setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 220);
      void view.offsetWidth; view.classList.add('a-screen');
    }
    fit();
    const sc = view.querySelector('.sc');
    if (sc) {
      sc.scrollTop = kind === 'fade' ? 0 : oldTop;
      sc.addEventListener('scroll', updateBar, { passive: true });
    }
    if (kind === 'open' && motion) {
      const w = view.querySelector('.detw');
      if (w && w.animate) {
        const h = w.offsetHeight;
        w.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 180, easing: 'ease-out' });
      }
    }
    if (closing) {
      const row = view.querySelector('tr[data-n="3"]');
      const w = closing.querySelector('.detw');
      if (row && w && w.animate) {
        row.parentNode.insertBefore(closing, row.nextSibling);
        const h = w.offsetHeight;
        const an = w.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
        const drop = () => { if (closing.parentNode) closing.parentNode.removeChild(closing); updateBar(); };
        an.onfinish = drop;
        win.setTimeout(drop, 400);
      }
    }
    updateBar();
    if (keep) {
      const el = view.querySelector(keep);
      if (el) { el.focus({ preventScroll: true }); return; }
    }
    if (focusMode === 'move') view.focus({ preventScroll: true });
  }

  function post() {
    if (!framed) return;
    try { win.parent.postMessage(snapshot(st), win.location.origin); } catch (e) { /* origin not postable */ }
  }

  const TOGGLE = { 's02>s03': 'open', 's07>s07b': 'open', 's03>s02': 'close', 's07b>s07': 'close' };
  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    const changed = st.screen !== prev.screen;
    const kind = changed ? (TOGGLE[prev.screen + '>' + st.screen] || 'fade') : '';
    paint(kind, user ? (changed ? 'move' : 'keep') : '');
    if (changed || canGoBack(st) !== canGoBack(prev)) post();
  }

  function showToast() {
    ptoast.textContent = 'Not part of this prototype';
    ptoast.classList.add('show');
    if (toastTimer) win.clearTimeout(toastTimer);
    toastTimer = win.setTimeout(() => { ptoast.classList.remove('show'); toastTimer = 0; }, 1600);
  }

  view.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !view.contains(t) || t.closest('[inert]')) return;
    const a = t.dataset.act;
    if (a === 'toast') showToast();
    else dispatch({ type: a, to: t.dataset.to, person: t.dataset.person }, true);
  });

  // elements that are not real buttons answer Enter and Space
  view.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target;
    if (t && t.getAttribute && t.getAttribute('role') === 'button' && t.dataset.act) {
      e.preventDefault();
      t.click();
    }
  });

  win.addEventListener('message', (e) => {
    if (e.origin !== win.location.origin) return;
    if (e.source !== win.parent && e.source !== win) return;
    const d = e.data;
    if (!d || typeof d !== 'object' || d.target !== 'concept-proto') return;
    if (d.type === 'go' && typeof d.screen === 'string') dispatch({ type: 'go', screen: d.screen }, false);
    else if (d.type === 'restart') dispatch({ type: 'restart' }, false);
    else if (d.type === 'back') dispatch({ type: 'back' }, false);
  });

  win.addEventListener('resize', () => { fit(); updateBar(); });
  paint('', '');
  post();
})(typeof window !== 'undefined' ? window : globalThis);
