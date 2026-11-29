/* Concept prototype: "Spot check". Unsolicited concept, not affiliated with Metaview.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- icons (simple strokes, drawn for the static build) ----------
  const P = {
    thumb: '<path d="M7 10v11M7 10l4-7c1.500 0 2.500 1 2.300 2.600L13 9.500h5.200c1.300 0 2.200 1.200 1.900 2.400l-1.700 7c-.2.900-1 1.600-2 1.600H7M7 10H4.500v11H7"/>',
    thumbd: '<path d="M17 14V3M17 14l-4 7c-1.500 0-2.500-1-2.300-2.600l.3-3.900H5.800c-1.300 0-2.200-1.200-1.900-2.400l1.700-7c.2-.9 1-1.600 2-1.600H17M17 14h2.500V3H17"/>',
    okay: '<circle cx="12" cy="12" r="8.500"/><path d="M8 12h8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.600 2.500 14.400 0 17M12 3.500c-2.500 2.600-2.500 14.400 0 17"/>',
    brief: '<rect x="3.500" y="7" width="17" height="12.500" rx="2"/><path d="M9 7V5.200c0-.7.5-1.200 1.200-1.200h3.600c.7 0 1.200.5 1.200 1.200V7M3.500 12.500h17"/>',
    build: '<rect x="5" y="3.500" width="14" height="17" rx="1.500"/><path d="M9 8h1.500M13.500 8H15M9 12h1.500M13.500 12H15M10 20.500v-4h4v4"/>',
    cap: '<path d="M2.500 9.500 12 5l9.500 4.500L12 14z"/><path d="M6.500 11.500v4.200c1.500 1.500 3.300 2.300 5.500 2.300s4-.8 5.500-2.300v-4.200M21.500 9.500v5"/>',
    pin: '<path d="M12 21s-6.500-5.800-6.500-11a6.500 6.500 0 0 1 13 0c0 5.200-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    doc: '<path d="M6.500 3.500h7l4 4v13h-11z"/><path d="M13.500 3.500v4h4M9 12h6M9 15.500h6"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
    chev: '<path d="m7 10 5 5 5-5"/>',
    shield: '<path d="M12 3.500 5 6v5.500c0 4.300 3 7.600 7 9 4-1.400 7-4.700 7-9V6z"/><path d="m9.200 12 2 2 3.800-3.800"/>',
    shieldq: '<path d="M12 3.500 5 6v5.500c0 4.300 3 7.600 7 9 4-1.400 7-4.700 7-9V6z"/><path d="M10.300 10.200c.2-1 .9-1.600 1.800-1.600 1 0 1.800.7 1.800 1.600 0 1.400-1.900 1.500-1.900 2.800M12 15.700v.1"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    card: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-1.500 1.600-2.200 3-2.200s2.500.7 3 2.200M14 10h4M14 13.500h3"/>',
    review: '<path d="M4 6h10M4 11h7M4 16h5"/><circle cx="16" cy="15" r="3.500"/><path d="m18.600 17.600 2.400 2.400"/>',
    usercheck: '<circle cx="10" cy="8" r="3.800"/><path d="M3.500 20c.7-3.400 3.300-5.200 6.500-5.200 1.400 0 2.700.3 3.700 1M15 18l2 2 4-4"/>',
    archive: '<rect x="3.500" y="4.500" width="17" height="4.500" rx="1"/><path d="M5 9v10.500h14V9M10 13h4"/>',
    x: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    dash: '<path d="M7 12h10"/>',
    dots: '<circle cx="5.500" cy="12" r="1.100"/><circle cx="12" cy="12" r="1.100"/><circle cx="18.500" cy="12" r="1.100"/>',
    coins: '<circle cx="9" cy="9" r="4.500"/><path d="M12.500 11.800a4.500 4.500 0 1 1-3.300 5.900"/><path d="M8 7.800h1.500v3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.800v2.400M12 18.800v2.400M2.800 12h2.400M18.800 12h2.400M5.500 5.500l1.700 1.700M16.800 16.800l1.700 1.700M5.500 18.500l1.700-1.700M16.800 7.200l1.700-1.700"/>',
    usersearch: '<circle cx="9.500" cy="8" r="3.800"/><path d="M3 20c.7-3.400 3.300-5.200 6.500-5.200"/><circle cx="16.500" cy="16" r="2.800"/><path d="m18.600 18.100 2.400 2.400"/>',
    inbox: '<path d="M4 13.500 6.500 5h11l2.500 8.500V19H4z"/><path d="M4 13.500h4.500l1 2h5l1-2H20"/>',
    table: '<rect x="3.500" y="4.500" width="17" height="15" rx="1.500"/><path d="M3.500 9.500h17M3.500 14.500h17M10 9.500v10"/>',
    filetext: '<path d="M6.500 3.500h7l4 4v13h-11z"/><path d="M13.500 3.500v4h4M9 13l2 2 4-4"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.500" cy="8.500" r=".9"/><circle cx="15.500" cy="15.500" r=".9"/><circle cx="12" cy="12" r=".9"/><circle cx="15.500" cy="8.500" r=".9"/><circle cx="8.500" cy="15.500" r=".9"/>',
    eyeoff: '<path d="M3.500 12S6.500 6 12 6c1.500 0 2.800.4 3.900 1M20.500 12s-1 2-2.900 3.700M9.500 17.600c.8.300 1.600.4 2.500.4 5.500 0 8.500-6 8.500-6"/><path d="m4 20 16-16"/>',
    arrowr: '<path d="M5 12h13.500M13 6.500l5.500 5.500-5.500 5.500"/>',
  };
  const ic = (n, s = 14, extra = '') =>
    `<svg class="ic ${extra}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n].replace(/(\d)\.(\d)00/g, '$1.$2')}</svg>`;

  // controls are real buttons; data-act says what they do
  const btn = (cls, act, inner, extra = '') => `<button type="button" class="${cls}" data-act="${act}"${extra}>${inner}</button>`;

  // ---------- data (all made up) ----------
  const COS = {
    'Quillstack': '#5B6EE1', 'Brightloop': '#E2733B', 'Northwind Labs': '#2F7D6A', 'Tandem Health': '#C2477A',
    'Orbitline': '#3B3B3B', 'Kestrel Data': '#7A5BD6', 'Mapleworks': '#B3532C', 'Saltmarsh Software': '#2B6CB0',
    'Fernway Partners': '#6E8B3D', 'Pallet & Co': '#8A6D3B', 'Hollow Oak Media': '#7B4E8C', 'Ledgerline': '#1F7A8C',
    'Cobbler Studio': '#9C4A4A', 'Dunlin Recruitment': '#4F6D7A', 'Larkspur Retail': '#A2557A', 'Copperfield Print': '#8D6E3F',
    'Grainhouse Foods': '#7E7A2E', 'Pebblebank': '#3E7CB1',
  };
  const SCH = { 'University of Eastbridge': '#7A3E9D', 'Westmoor University': '#2C6E49', 'Kingsfield University': '#B23A48', 'Harrowgate College': '#C98A1E', 'Ashdown Institute': '#3A5BA0', 'Thornbury University': '#5E5E5E' };
  const mk = (name, map) => `<span class="mk" style="background:${map[name] || '#888'}">${name[0]}</span>`;

  // [fit, name, shield(g/o/r), job, company, school, location, tenure, link?]
  const poorRows = [
    ['poor', 'Ambrose Pumpernickel', 'g', 'Retail Store Manager', 'Larkspur Retail', 'Harrowgate College', 'Leeds, UK', '6 yrs, 2 mths'],
    ['poor', 'Ottilie Marchbank', 'g', 'Account Executive', 'Fernway Partners', 'University of Eastbridge', 'London, UK', '2 yrs, 5 mths'],
    ['poor', 'Cornelius Grange', 'o', 'Recruitment Consultant', 'Dunlin Recruitment', 'Thornbury University', 'London, UK', '1 yr, 9 mths'],
    ['poor', 'Euphemia Ardwick', 'g', 'Marketing Assistant', 'Hollow Oak Media', 'Kingsfield University', 'Brighton, UK', '8 mths'],
    ['poor', 'Rufus Penhaligon', 'r', 'Sales Associate', 'Copperfield Print', '—', 'Remote', '4 mths'],
    ['poor', 'Lavinia Featherby', 'g', 'Customer Support Lead', 'Cobbler Studio', 'Westmoor University', 'Glasgow, UK', '3 yrs'],
    ['poor', 'Thaddeus Mumbleby', 'g', 'Partner Manager', 'Pallet & Co', 'Ashdown Institute', 'London, UK', '2 yrs, 2 mths'],
    ['poor', 'Prudence Gobbleside', 'o', 'Field Sales Representative', 'Grainhouse Foods', 'Harrowgate College', 'Birmingham, UK', '5 yrs, 6 mths'],
    ['poor', 'Lysander Quibble', 'g', 'Graduate Analyst', 'Ledgerline', 'University of Eastbridge', 'London, UK', '7 mths'],
    ['poor', 'Honoria Pickering-Vane', 'g', 'Event Coordinator', 'Hollow Oak Media', 'Thornbury University', 'Manchester, UK', '1 yr, 3 mths'],
    ['poor', 'Jasper Wobblestone', 'r', 'Sales Representative', 'Copperfield Print', '—', 'Lagos, Nigeria', '2 mths'],
    ['poor', 'Rosalind Crumbleton', 'g', 'Office Manager', 'Mapleworks', 'Kingsfield University', 'Leeds, UK', '4 yrs'],
    ['poor', 'Augustus Fennimore', 'g', 'Account Manager', 'Fernway Partners', 'Westmoor University', 'London, UK', '1 yr, 10 mths'],
    ['poor', 'Philippa Hornswoggle', 'o', 'Sales Assistant', 'Larkspur Retail', 'Ashdown Institute', 'Cardiff, UK', '2 yrs, 1 mth'],
    ['poor', 'Montgomery Tuttle', 'g', 'Recruitment Consultant', 'Dunlin Recruitment', 'Harrowgate College', 'London, UK', '3 yrs, 5 mths'],
    ['poor', 'Winifred Applebottom', 'g', 'Teaching Assistant', '—', 'University of Eastbridge', 'Norwich, UK', '2 yrs'],
    ['poor', 'Bartholomew Nibbs', 'r', 'Sales Executive', 'Copperfield Print', '—', 'Remote', '3 mths'],
    ['poor', 'Gertrude Mallowmere', 'g', 'Hotel Receptionist', '—', 'Thornbury University', 'York, UK', '1 yr, 6 mths'],
  ];
  // after the ICP update two agency AEs leave Poor fit; the list closes up
  const poorAfter = poorRows.filter((r) => ['Ottilie Marchbank', 'Augustus Fennimore'].indexOf(r[1]) < 0);
  poorAfter.push(
    ['poor', 'Clementine Huffington', 'g', 'Customer Service Advisor', 'Pebblebank', 'Thornbury University', 'Leeds, UK', '1 yr, 4 mths'],
    ['poor', 'Fitzgerald Odukoya-Plum', 'g', 'Store Supervisor', 'Larkspur Retail', 'Harrowgate College', 'London, UK', '2 yrs, 8 mths'],
  );
  const fewRows = [
    ['poor', 'Percival Gubbins', 'g', 'Barista', 'Grainhouse Foods', 'Thornbury University', 'Leeds, UK', '1 yr, 2 mths'],
    ['poor', 'Tabitha Wainscott', 'o', 'Recruitment Consultant', 'Dunlin Recruitment', 'Harrowgate College', 'London, UK', '2 yrs'],
    ['poor', 'Ignatius Flapjack', 'g', 'Graduate Analyst', 'Ledgerline', 'University of Eastbridge', 'London, UK', '5 mths'],
    ['poor', 'Marigold Peabody', 'g', 'Partner Manager', 'Pallet & Co', 'Westmoor University', 'Bristol, UK', '3 yrs, 1 mth'],
    ['poor', 'Hester Bottomley', 'r', 'Sales Representative', 'Copperfield Print', '—', 'Remote', '1 mth'],
    ['poor', 'Leopold Fizzwick', 'g', 'Store Manager', 'Larkspur Retail', 'Kingsfield University', 'Manchester, UK', '4 yrs, 9 mths'],
  ];

  // the fixed sample, in order; every answer is fixed except Ottilie's (index 2)
  const SAMPLE = ['Ambrose Pumpernickel', 'Euphemia Ardwick', 'Ottilie Marchbank', 'Rufus Penhaligon', 'Lysander Quibble', 'Honoria Pickering-Vane', 'Augustus Fennimore', 'Rosalind Crumbleton', 'Winifred Applebottom', 'Bartholomew Nibbs'];
  const OTTILIE = 2;
  const AUGUSTUS = 6;
  const ANSWERS = ['progress', 'reject', 'unsure'];
  const judge = (answer) => SAMPLE.map((n, i) => (i === OTTILIE ? answer : i === AUGUSTUS ? 'progress' : 'reject'));
  function summary(answer) {
    const j = judge(answer);
    const names = (kind) => SAMPLE.filter((n, i) => j[i] === kind);
    return {
      judged: j,
      agreed: names('reject'),
      disagreed: names('progress'),
      unsure: names('unsure'),
      dots: j.map((v) => (v === 'reject' ? 'a' : v === 'progress' ? 'b' : 'u')),
    };
  }

  // ---------- parts ----------
  const fitBadge = (f) => ({
    great: `<span class="fit great">${ic('thumb', 12)}Great fit</span>`,
    good: `<span class="fit good">${ic('thumb', 12)}Good fit</span>`,
    okay: `<span class="fit okay">${ic('okay', 12)}Okay fit</span>`,
    poor: `<span class="fit poor">${ic('thumbd', 12)}Poor fit</span>`,
    hid: `<span class="fit hid">${ic('eyeoff', 12)}Reasons hidden</span>`,
  }[f]);

  const W = { cb: 42, fit: 88, app: 225, pf: 90, job: 220, co: 180, ed: 220, loc: 155, ten: 125, add: 39 };
  const cols = (cells) => cells.map(([w, c, cls = '']) => `<div class="td ${cls}" style="width:${w}px;flex-shrink:0">${c}</div>`).join('');
  const box = (label) => btn('box', 'toast', '', ` aria-label="${label}"`);
  const head = () => `<div class="tr h">${cols([
    [W.cb, box('Select all'), 'cb'],
    [W.fit, `${ic('user', 13)}ICP Fit`],
    [W.app, `${ic('user', 13)}Applicant`],
    [W.pf, `${ic('globe', 13)}Profiles`],
    [W.job, `${ic('brief', 13)}Job Title`],
    [W.co, `${ic('build', 13)}Company`],
    [W.ed, `${ic('cap', 13)}Education`],
    [W.loc, `${ic('pin', 13)}Location`],
    [W.ten, `${ic('clock', 13)}Current Tenure`],
    [W.add, ic('plus', 14)],
  ])}</div>`;
  const shield = (s) => (s === 'g' ? `<span class="sh">${ic('shield', 15)}</span>` : s === 'o' ? `<span class="sh o">${ic('shieldq', 15)}</span>` : `<span class="sh r">${ic('shieldq', 15)}</span>`);
  const rowHtml = (r) => {
    const [fit, name, sh, job, co, ed, loc, ten, lnk] = r;
    return `<div class="tr">${cols([
      [W.cb, box('Select ' + name), 'cb'],
      [W.fit, fitBadge(fit)],
      [W.app, `<span class="nm el">${name}</span>${shield(sh)}`],
      [W.pf, `<span class="pf"><span class="sq">${ic('card', 11)}</span><span class="sq">${ic('user', 11)}</span>${lnk ? ic('link', 15) : ''}</span>`],
      [W.job, `<span class="el">${job}</span>`],
      [W.co, co === '—' ? '<span style="color:var(--faint)">—</span>' : `<span class="co">${mk(co, COS)}<span class="el">${co}</span></span>`],
      [W.ed, ed === '—' ? '<span style="color:var(--faint)">—</span>' : `<span class="co">${mk(ed, SCH)}<span class="el">${ed}</span></span>`],
      [W.loc, `<span class="el">${loc}</span>`],
      [W.ten, `<span class="el">${ten}</span>`],
      [W.add, ''],
    ])}</div>`;
  };

  // ---------- shell ----------
  const navB = (icon, on, label) => btn('nv' + (on ? ' on' : ''), 'toast', ic(icon, 17), ` aria-label="${label}"`);
  const rail = `<div class="rail">
  <div class="brand">Metaview</div>
  ${navB('usersearch', false, 'Sourcing')}
  ${navB('inbox', false, 'Inbox')}
  ${navB('review', true, 'Application Review')}
  ${navB('doc', false, 'Documents')}
  ${navB('table', false, 'Tables')}
  ${navB('filetext', false, 'Reports')}
  <div class="bot">${btn('', 'toast', ic('gear', 16), ' aria-label="Settings" style="color:#9A9A9A"')}${btn('av', 'toast', 'RT')}</div>
</div>`;
  const ROLE = 'Account Executive, Mid-Market';
  const topbar = (extra = '', role = ROLE) => `<div class="top">
  <div class="crumb">${ic('review', 15)}<span>Application Review</span><span class="sep">/</span><b>${role}</b>${extra}</div>
  <div class="rt">${btn('credits', 'toast', `${ic('coins', 15)}Credits <span class="n">50</span>`)}${btn('', 'toast', ic('dots', 17), ' aria-label="More options"')}</div>
</div>`;
  const sourceBanner = `<div class="banner">Source more candidates for this role. Use your Ideal Candidate Profile to kick start your search now.<div class="act">${btn('btn-dark', 'toast', `${ic('usersearch', 14)}Find more candidates`)}</div></div>`;
  const tabsBar = ({ inr = 412, pr = 9, rj = 31, filter = '', icp = 'plain' } = {}) => `<div class="tabs">
  ${btn('tab on', 'toast', `${ic('review', 15)}In review <span class="c">${inr}</span>`)}
  ${btn('tab', 'toast', `${ic('usercheck', 15)}Progressed <span class="c">${pr}</span>`)}
  ${btn('tab', 'toast', `${ic('archive', 15)}Rejected <span class="c">${rj}</span>`)}
  <div class="tools">
    ${filter}
    ${btn('tool', 'toast', `${ic('plus', 14)}Add filter`)}
    ${icp === 'sugg' ? btn('icpchip', 'toast', `${ic('doc', 14)}ICP <small>SUGGESTIONS</small>`) : btn('tool', 'toast', `${ic('doc', 14)}ICP`)}
    ${btn('tool dim', 'toast', `Actions ${ic('chev', 13)}`)}
    ${btn('srch', 'toast', `${ic('search', 14)}Search`)}
  </div>
</div>`;
  const poorFilter = btn('fchip', 'toast', `<span class="k">ICP Fit is</span>${fitBadge('poor')}<span style="color:var(--mute)">${ic('x', 12)}</span>`);
  const table = (rows, foot) => `<div class="tbl">${head()}${rows.map(rowHtml).join('')}</div><div class="foot">${foot}</div>`;
  // The rail and the page content are inert while a panel or modal is open. .main is left open here:
  // the scrim, panel, modal and toast belong inside it (as in the static build), renderScreen closes it.
  const screen = (inner, open) => `${open ? rail.replace('<div class="rail">', '<div class="rail" inert>') : rail}<div class="main"><div class="mc"${open ? ' inert' : ''}>${inner}</div>`;

  // ---------- screens ----------
  const S = {};
  const spotBanner = `<div class="banner spot">${ic('dice', 15)}<span style="margin-left:9px"><b>Check a sample before you reject.</b> Metaview picks 10 of these 188 at random. You judge each one before you see Metaview's reasons.</span><div class="act">${btn('btn-ghost', 'toast', 'Not now')}${btn('btn-dark', 'check', `${ic('dice', 14)}Check a sample`)}</div></div>`;
  S.s01 = (sugg) => screen(`${topbar()}${spotBanner}${tabsBar({ filter: poorFilter, icp: sugg ? 'sugg' : 'plain' })}${table(poorRows, '188 applicants')}`, false);

  const progBar = (cells) => `<div class="prog">${cells.map((c) => `<span class="${c}"></span>`).join('')}</div>`;
  const ottilieExp = `
  <div class="sect">${ic('brief', 14)}Career (3)</div>
  <div class="job">${mk('Fernway Partners', COS)}<div class="body"><div class="row"><div><div class="t">Account Executive</div><div class="c">Fernway Partners · sales agency</div></div><div class="when">Jun 2024 – Now · 2 yrs, 5 mths</div></div>
    <div class="d">Sold Ledgerline's finance software to mid-market firms on Ledgerline's behalf. Owned a £720K annual quota and the full cycle from first call to signed contract. Closed 31 new accounts, average contract £23K a year.</div></div></div>
  <div class="job">${mk('Quillstack', COS)}<div class="body"><div class="row"><div><div class="t">Sales Development Representative</div><div class="c">Quillstack</div></div><div class="when">Mar 2022 – May 2024 · 2 yrs, 3 mths</div></div>
    <div class="d">Booked first meetings for four account executives selling to companies of 200 to 1,000 people. Top SDR in 5 of 8 quarters.</div></div></div>
  <div class="job">${mk('Larkspur Retail', COS)}<div class="body"><div class="row"><div><div class="t">Sales Assistant</div><div class="c">Larkspur Retail</div></div><div class="when">Sep 2020 – Feb 2022 · 1 yr, 6 mths</div></div>
    <div class="d">Part-time while studying.</div></div></div>
  <div class="sect">${ic('cap', 14)}Education (1)</div>
  <div class="job" style="border:0">${mk('University of Eastbridge', SCH)}<div class="body"><div class="t">University of Eastbridge</div><div class="c">BA in Economics</div></div></div>`;
  const spotPanelHead = (n, cells, badge, locked) => `<div class="ph">
    <div class="spothead"><span class="eb">SPOT CHECK · POOR FIT</span><span>${n} of 10</span>${progBar(cells)}<span style="margin-left:auto"></span></div>
    <div class="nmrow"><h2 id="dlg-h">Ottilie Marchbank</h2>${badge}</div>
    <div class="loc">${ic('pin', 13)}London, UK</div>
    <div class="icons" style="top:44px"><span class="pf"><span class="sq">${ic('card', 11)}</span><span class="sq">${ic('user', 11)}</span></span>${btn('', 'close', ic('x', 16), ' aria-label="Close"')}</div>
  </div>
  <div class="ptabs">${btn('ptab on', 'toast', 'Experience')}${btn('ptab', 'toast', 'Application Review', locked ? ' aria-disabled="true" style="color:var(--faint)"' : '')}${btn('ptab', 'toast', 'CV')}${btn('ptab', 'toast', 'Questions')}</div>`;
  const dlg = (cls, inner) => `<div class="${cls}" role="dialog" aria-modal="true" aria-labelledby="dlg-h" tabindex="-1">${inner}</div>`;
  const behind = (extra) => `${topbar()}${spotBanner}${tabsBar({ filter: poorFilter })}${table(poorRows, '188 applicants')}`;

  S.s02 = () => screen(behind(), true) + `
<div class="scrim"></div>
${dlg('panel', `
  ${spotPanelHead(3, ['d', 'd', 'c', '', '', '', '', '', '', ''], fitBadge('poor') + fitBadge('hid'), true)}
  <div class="pbody">${ottilieExp}</div>
  <div class="sfoot">
    <div class="row"><div><div class="q">Would you progress this applicant?</div><div class="qs">Metaview's reasons stay hidden until you answer, so they don't sway you.</div></div>
    <div style="margin-left:auto;display:flex;gap:8px">${btn('pill-ghost', 'answer', 'Not sure <i>S</i>', ' data-ans="unsure"')}${btn('pill-line', 'answer', 'Reject <i>R</i>', ' data-ans="reject"')}${btn('pill-prog', 'answer', 'Progress <i>P</i>', ' data-ans="progress"')}</div></div>
  </div>`)}`;

  const OTT_NOTE = 'She sells one SaaS product with her own quota and full cycle. Agency AE roles like this should count.';
  const AUG_NOTE = 'Same agency, closes new SaaS business, not just renewals.';
  const OTT_WHY = 'Current role is at a sales agency, not a software company. The ICP asks for a SaaS company as current or last employer.';
  const youTag = {
    progress: `<span class="tag p">${ic('check', 12)}Progress</span>`,
    reject: `<span class="tag n">${ic('x', 12)}Reject</span>`,
    unsure: `<span class="tag n">${ic('dash', 12)}Not sure</span>`,
  };
  const revealHead = {
    progress: `<span class="diff">${ic('x', 12)}You and Metaview disagree</span>`,
    reject: `<span class="diff ok">${ic('check', 12)}You and Metaview agree</span>`,
    unsure: `<span class="diff mute">${ic('dash', 12)}You were not sure</span>`,
  };
  const nextBtn = (style) => btn('btn-dark', 'next', `Next applicant ${ic('arrowr', 14)}`, style);
  S.s03 = (a) => {
    const cell = a === 'progress' ? 'x' : a === 'reject' ? 'd' : 'u';
    const verdict = `<div class="verdict">
      <div class="vbox" style="flex:.6"><div class="l">YOU</div><div class="r">${youTag[a]}</div></div>
      <div class="vbox"><div class="l">METAVIEW</div><div class="r">${fitBadge('poor')}</div><div class="why">${OTT_WHY}</div></div>
    </div>`;
    const foot = a === 'progress' ? `
    <div class="row" style="margin-bottom:10px">${revealHead[a]}</div>
    ${verdict}
    <div class="tal">What did Metaview miss? <span style="color:var(--mute);font-weight:400">Optional</span></div>
    <div class="ta">${OTT_NOTE}</div>
    <div class="row" style="margin-top:12px"><div class="hint" style="margin-top:0">${ic('doc', 13)}Your note goes to the ICP as a suggestion. Nothing changes until you confirm it.</div>
      ${nextBtn(' style="margin-left:auto"')}</div>` : `
    <div class="row" style="margin-bottom:10px">${revealHead[a]}</div>
    ${verdict}
    <div class="row">${nextBtn(' style="margin-left:auto"')}</div>`;
    return screen(behind(), true) + `
<div class="scrim"></div>
${dlg('panel', `
  ${spotPanelHead(3, ['d', 'd', cell, '', '', '', '', '', '', ''], fitBadge('poor'), false)}
  <div class="pbody" style="opacity:.7">${ottilieExp}</div>
  <div class="sfoot">${foot}
  </div>`)}`;
  };

  const dItem = (who, role, note) => `<div class="it"><div class="who"><b>${who}</b><span>${role}</span></div>
        <div class="said"><span class="tag p">${ic('check', 11)}You: Progress</span> <span class="fit poor" style="height:auto;padding:0 4px">${ic('thumbd', 11)}Poor fit</span><div style="margin-top:6px"><em>Your note:</em> ${note}</div></div></div>`;
  S.s04 = (a) => {
    const r = summary(a);
    const two = r.disagreed.length === 2;
    const note = two
      ? 'Both times you disagreed, you would have progressed someone rated Poor fit. Ten is a small sample, so read this as a signal to look again, not a measure of the whole pile.'
      : 'The one time you disagreed, you would have progressed someone rated Poor fit. Ten is a small sample, so read this as a signal to look again, not a measure of the whole pile.';
    return screen(`${topbar()}${sourceBanner}${tabsBar({ filter: poorFilter, icp: 'sugg' })}${table(poorRows, '188 applicants')}`, true) + `
<div class="scrim"></div>
${dlg('modal', `
  <div class="mh"><h3 id="dlg-h">Spot check: Poor fit</h3>${btn('x', 'close', ic('x', 16), ' aria-label="Close"')}</div>
  <div class="mb">
    <div class="stat"><span class="big">${r.agreed.length} of 10</span><span class="of">you agreed with Metaview</span></div>
    <div class="dots">${r.dots.map((d) => `<span class="${d}">${ic(d === 'a' ? 'check' : d === 'b' ? 'x' : 'dash', 15)}</span>`).join('')}</div>
    <div class="note" style="margin-top:12px">${note}</div>
    <div class="dis">
      ${r.disagreed.indexOf('Ottilie Marchbank') >= 0 ? dItem('Ottilie Marchbank', 'Account Executive, Fernway Partners', OTT_NOTE) : ''}
      ${dItem('Augustus Fennimore', 'Account Manager, Fernway Partners', AUG_NOTE)}
    </div>
    <div class="agreed">You also rejected ${r.agreed.length}, matching Metaview: ${r.agreed.join(', ')}.</div>
    ${r.unsure.length ? `<div class="agreed more">You were not sure about ${r.unsure.length}: ${r.unsure.join(', ')}.</div>` : ''}
  </div>
  <div class="mf">${btn('btn-ghost', 'toast', 'Reject all 188 anyway')}${btn('btn-line', 'toast', `${ic('dice', 14)}Check 10 more`, ' style="margin-left:auto"')}${btn('btn-dark', 'icp', 'Review ICP suggestions')}</div>`).replace('class="modal"', 'class="modal" style="top:130px;width:720px"')}`;
  };

  S.s05 = (a) => {
    const notes = a === 'progress' ? '2 notes' : '1 note';
    return screen(`${topbar()}${sourceBanner}${tabsBar({ filter: poorFilter, icp: 'sugg' })}${table(poorRows, '188 applicants')}`, true) + `
<div class="scrim"></div>
${dlg('modal', `
  <div class="mh"><h3 id="dlg-h">Ideal Candidate Profile</h3><span class="src">${ic('dice', 12)}Suggested from your spot check · ${notes}</span>${btn('x', 'close', ic('x', 16), ' aria-label="Close"')}</div>
  <div class="mb mono">
    <h4>Role Summary</h4>
    <div style="padding:2px 6px">Account Executive selling B2B SaaS to mid-market companies (200 to 2,000 employees). Owns the full cycle from first call to signed contract. Hybrid, London.</div>
    <h4 style="margin-top:16px">Must-Haves</h4>
    <ul>
      <li><b>2+ years closing B2B SaaS deals:</b> Quota-carrying role with a closed-won record, not lead generation only.</li>
      <li class="del"><b>SaaS employer:</b> Current or last employer is a software company. Agency and reseller roles do not count.</li>
      <li class="add"><b>SaaS selling, any employer:</b> Agency, reseller or partner roles count when the person owned a quota and the full cycle for a named SaaS product.</li>
      <li><b>Mid-market deal size:</b> Typical contract value of £15K to £80K a year.</li>
      <li><b>Full-cycle ownership:</b> Runs discovery, demo, negotiation and close without a separate closer.</li>
    </ul>
    <h4 style="margin-top:16px">Nice-to-Haves</h4>
    <ul>
      <li><b>Finance or HR software:</b> Has sold to finance or people teams.</li>
      <li><b>Outbound habit:</b> Builds some of their own pipeline.</li>
    </ul>
    <h4 style="margin-top:16px">Red Flags</h4>
    <ul>
      <li>Sales experience only in retail or in-person consumer sales.</li>
    </ul>
  </div>
  <div class="mf">${btn('btn-ghost', 'toast', 'Remove suggestions', ' style="padding-left:0"')}${btn('btn-ghost', 'toast', 'Edit', ' style="margin-left:auto"')}${btn('btn-dark', 'confirm', 'Confirm')}</div>`).replace('class="modal"', 'class="modal" style="top:110px;width:760px"')}`;
  };

  S.s06 = (a) => {
    const who = a === 'progress' ? 'Both people from your spot check are now Good fit.' : 'Augustus Fennimore from your spot check is now Good fit.';
    const afterBanner = `<div class="banner spot">${ic('check', 15)}<span style="margin-left:9px"><b>ICP updated from your spot check.</b> 17 applicants moved out of Poor fit. Check a new sample of the 171 left before you reject them.</span><div class="act">${btn('btn-dark', 'toast', `${ic('dice', 14)}Check a sample`)}</div></div>`;
    return screen(`${topbar(`<span class="pillg">Evaluating applicants</span>`)}${afterBanner}${tabsBar({ filter: poorFilter })}${table(poorAfter, `<span class="spin"></span>Re-evaluating applications · 171 applicants`)}`, false) + `
<div class="toast"><span class="ok">${ic('check', 15)}</span>17 moved: 12 to Okay fit, 5 to Good fit. ${who}${btn('', 'toast', 'Show them', ' style="color:#9FD9BC;text-decoration:underline;text-underline-offset:3px"')}</div>`;
  };

  S.s07 = () => {
    const fewBanner = `<div class="banner spot">${ic('dice', 15)}<span style="margin-left:9px"><b>Only 6 applicants are Poor fit.</b> That's too few to sample. Open each one before you reject.</span><div class="act">${btn('btn-dark', 'toast', `Open first applicant ${ic('arrowr', 14)}`)}</div></div>`;
    return screen(`${topbar('', 'Solutions Engineer')}${fewBanner}${tabsBar({ inr: 58, pr: 4, rj: 2, filter: poorFilter })}${table(fewRows, '6 applicants')}`, false);
  };

  // ---------- state machine (pure) ----------
  // state: { screen, answer ('progress' | 'reject' | 'unsure' | null), history[] }
  const SCREENS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07'];
  const FLOW = ['s01', 's02', 's03', 's04', 's05', 's06'];
  const LATE = ['s03', 's04', 's05', 's06'];
  const validAnswer = (a) => (ANSWERS.indexOf(a) >= 0 ? a : null);
  const initial = () => ({ screen: 's01', answer: null, history: [], sugg: false });

  // a state for a screen id; later screens come with the earlier ones in history
  function preset(id, answer) {
    if (SCREENS.indexOf(id) < 0) return null;
    const ans = validAnswer(answer);
    const at = FLOW.indexOf(id);
    const history = at > 0 ? FLOW.slice(0, at) : [];
    return { screen: id, answer: LATE.indexOf(id) >= 0 ? (ans || 'progress') : ans, history, sugg: at >= 3 };
  }

  const canGoBack = (s) => s.history.length > 0;
  const keyAnswer = { p: 'progress', r: 'reject', s: 'unsure' };

  function next(s, a) {
    switch (a.type) {
      case 'check':
        return s.screen === 's01' ? { ...s, screen: 's02', answer: null, history: s.history.concat('s01') } : s;
      case 'answer':
        return s.screen === 's02' && validAnswer(a.value) ? { ...s, screen: 's03', answer: a.value, history: s.history.concat('s02') } : s;
      case 'key': {
        const v = keyAnswer[String(a.key || '').toLowerCase()];
        return v ? next(s, { type: 'answer', value: v }) : s;
      }
      case 'next':
        return s.screen === 's03' ? { ...s, screen: 's04', sugg: true, history: s.history.concat('s03') } : s;
      case 'icp':
        return s.screen === 's04' ? { ...s, screen: 's05', history: s.history.concat('s04') } : s;
      case 'confirm':
        return s.screen === 's05' ? { ...s, screen: 's06', history: s.history.concat('s05') } : s;
      case 'close':
        if (s.screen === 's02' || s.screen === 's03' || s.screen === 's04') return { ...s, screen: 's01', history: [] };
        if (s.screen === 's05') return { ...s, screen: 's04', history: s.history.slice(0, -1) };
        return s;
      case 'back':
        return s.history.length ? { ...s, screen: s.history[s.history.length - 1], history: s.history.slice(0, -1) } : s;
      case 'restart':
        return initial();
      case 'go': {
        // later screens keep the visitor's answer if there is one, and use progress if not
        const p = preset(a.screen, validAnswer(a.answer) || s.answer);
        return p ? { ...p, sugg: p.sugg || (s.sugg && p.screen === 's01') } : s;
      }
      default:
        return s;
    }
  }

  // ---------- rendering ----------
  function renderScreen(s) {
    return renderInner(s) + '</div>';
  }
  function renderInner(s) {
    const a = s.answer || 'progress';
    switch (s.screen) {
      case 's02': return S.s02();
      case 's03': return S.s03(a);
      case 's04': return S.s04(a);
      case 's05': return S.s05(a);
      case 's06': return S.s06(a);
      case 's07': return S.s07();
      default: return S.s01(s.sugg);
    }
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, answer: s.answer, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, summary, SCREENS, SAMPLE };
  root.ConceptProto = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  // ---------- browser view ----------
  if (typeof document === 'undefined' || typeof window === 'undefined' || root !== window) return;

  const win = window;
  const doc = document;
  const params = new URLSearchParams(win.location.search);
  const framed = win.self !== win.top;
  const root_el = doc.documentElement;
  root_el.classList.add(framed ? 'framed' : 'standalone');
  if (params.get('static') === '1') root_el.classList.add('static');
  const isStatic = () => params.get('static') === '1' || (win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const view = doc.getElementById('view');
  const ptoast = doc.getElementById('ptoast');

  let st = preset(params.get('screen') || 's01', params.get('answer')) || initial();
  let toastTimer = 0, ghostTimer = 0;

  function fit() {
    const w = win.innerWidth, h = win.innerHeight;
    let s, x = 0, y = 0;
    if (framed) { s = w / 1440; } else {
      s = Math.min(w / 1440, (h - 40) / 900);
      x = (w - 1440 * s) / 2;
      y = Math.max(0, (h - 40 - 900 * s) / 2);
    }
    const r = root_el.style;
    r.setProperty('--s', String(s));
    r.setProperty('--x', x + 'px');
    r.setProperty('--y', y + 'px');
  }

  function post() {
    if (!framed) return;
    try { win.parent.postMessage(snapshot(st), win.location.origin); } catch (e) { /* origin not postable */ }
  }

  // anim: '' (none), 'panel' (slide in), 'modal' (fade and rise) or 'reveal' (footer cross-fade)
  function paint(anim, focusAfter) {
    const animate = !!anim && !isStatic();
    const oldFoot = animate && anim === 'reveal' ? view.querySelector('.sfoot') : null;
    const ghost = oldFoot ? oldFoot.cloneNode(true) : null;
    view.className = 'scr';
    view.setAttribute('data-screen', st.screen);
    view.innerHTML = renderScreen(st);
    if (ghost) {
      ghost.classList.add('ghost');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      const panel = view.querySelector('.panel');
      if (panel) {
        panel.appendChild(ghost);
        if (ghostTimer) win.clearTimeout(ghostTimer);
        ghostTimer = win.setTimeout(() => { ghostTimer = 0; if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 260);
      }
    }
    if (animate) { void view.offsetWidth; view.classList.add('a-' + anim); }
    if (focusAfter) {
      const target = view.querySelector('[role="dialog"]') || view.querySelector('[data-act="check"]') || view;
      target.focus({ preventScroll: true });
    }
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    let anim = '';
    if (st.screen !== prev.screen) {
      if (st.screen === 's02') anim = 'panel';
      else if (st.screen === 's03' && prev.screen === 's02') anim = 'reveal';
      else if (st.screen === 's04' || st.screen === 's05') anim = 'modal';
    }
    paint(anim, user);
    post();
  }

  function showToast() {
    ptoast.textContent = 'Not part of this prototype';
    ptoast.classList.add('show');
    if (toastTimer) win.clearTimeout(toastTimer);
    toastTimer = win.setTimeout(() => { ptoast.classList.remove('show'); toastTimer = 0; }, 1600);
  }

  view.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (t && view.contains(t)) {
      const act = t.dataset.act;
      if (act === 'toast') showToast();
      else dispatch({ type: act, value: t.dataset.ans }, true);
      return;
    }
    if (e.target.closest && e.target.closest('.tr')) showToast();
  });

  doc.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (st.screen === 's02' && keyAnswer[String(e.key).toLowerCase()]) {
      e.preventDefault();
      dispatch({ type: 'key', key: e.key }, true);
    } else if (e.key === 'Escape' && (st.screen === 's02' || st.screen === 's03' || st.screen === 's04' || st.screen === 's05')) {
      e.preventDefault();
      dispatch({ type: 'close' }, true);
    }
  });

  win.addEventListener('message', (e) => {
    if (e.origin !== win.location.origin) return;
    if (e.source !== win.parent && e.source !== win) return;
    const d = e.data;
    if (!d || typeof d !== 'object' || d.target !== 'concept-proto') return;
    if (d.type === 'go' && typeof d.screen === 'string' && SCREENS.indexOf(d.screen) >= 0) {
      dispatch({ type: 'go', screen: d.screen }, false);
    } else if (d.type === 'restart') {
      dispatch({ type: 'restart' }, false);
    }
  });

  win.addEventListener('resize', fit);
  fit();
  paint('');
  post();
})(typeof window !== 'undefined' ? window : globalThis);
