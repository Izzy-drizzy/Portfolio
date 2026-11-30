/* Concept prototype: challenge one assumption in Faculty Frontier. Unsolicited concept, not affiliated with Faculty.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- dates ----------
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dmy = (d, short = false) => `${d.getUTCDate()} ${short ? MONTHS[d.getUTCMonth()].slice(0, 3) : MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const U = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
  const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

  // ---------- sample data (one place, all made up) ----------
  const D = {
    user: { first: 'Avery', role: 'Operations lead' },
    space: 'Production Plan - Site B',
    scenario: 'Consolidate Production',
    colleague: { name: 'Noor Haddad', role: 'Supply planning lead', confirmed: '30 November 2026, 16:12' },
    dates: {
      first: U(2026, 11, 26), supplierNotice: U(2026, 11, 24), challenge: U(2026, 11, 30), second: U(2026, 11, 30),
      decided: U(2026, 12, 1), check: U(2027, 9, 30), latestDelivery: U(2026, 10, 2),
    },
    // the 14 deliveries of the main resin, oldest to newest, lead time in whole weeks
    leadTimes: [3, 4, 4, 3, 4, 5, 4, 4, 3, 5, 4, 4, 6, 4],
    assumptions: [
      { n: 1, text: 'Site A has 18% spare capacity', value: '18%', source: 'Production records, last 12 months', ev: 'Strong', evNote: '12 months of records' },
      { n: 2, text: 'Supplier lead time for the main resin is 4 weeks', value: '4 weeks', source: '14 deliveries in the supplier performance data, the most recent on 2 October 2026', ev: 'Fair', evNote: '14 deliveries, none since 2 October 2026' },
      { n: 3, text: 'A changeover takes 10 working days per line', value: '10 working days', source: '2 past changeovers', ev: 'Limited', evNote: '2 past changeovers' },
      { n: 4, text: 'Demand stays within 5% of forecast', value: '5%', source: 'The demand forecast of November 2026', ev: 'Fair', evNote: 'One forecast, November 2026' },
    ],
    rec1: {
      when: U(2026, 11, 26), lines: '5021 and 5034', move: 'Both in March 2027', saving1: 1.84, savingAfter: 1.84,
      otd: 91, dipWeeks: 6, confidence: 'Medium', lead: '4 weeks', headline: 'Move lines 5021 and 5034 from Site B to Site A in March 2027',
    },
    rec2: {
      when: U(2026, 11, 30), lines: '5034 first, then 5021', move: '5034 in March 2027, 5021 in July 2027', saving1: 1.12, savingAfter: 1.84,
      otd: 93, dipWeeks: 3, confidence: 'Medium', lead: '7 weeks until June 2027',
      headline: 'Move line 5034 in March 2027 and line 5021 in July 2027',
    },
    challenge: { assumption: 2, value: '7 weeks', until: 'June 2027', source: 'Supplier notice received 24 November 2026' },
    decision: {
      choice: 'Accepted the second recommendation',
      rationale: 'The supplier notice of 24 November 2026 puts the lead time at 7 weeks until June 2027. Moving line 5034 first keeps resin cover during the move and costs £0.72m of first-year saving.',
    },
    later: { expectedSaving: 0.56, recordedSaving: 0.52, recordedOtd: 93, recordedDipWeeks: 3, recordedLead: '7 weeks', deliveries: 4, window: 'March to June 2027' },
  };
  // ---- derived values, computed once ----
  const lt = D.leadTimes;
  const sorted = [...lt].sort((a, b) => a - b);
  const typical = (sorted[6] + sorted[7]) / 2;
  const shortest = sorted[0], longest = sorted[13];
  const deliveryDates = lt.map((_, i) => addDays(D.dates.latestDelivery, -28 * (13 - i)));
  const m = (x) => '£' + x.toFixed(2) + 'm';
  const gap = D.later.expectedSaving - D.later.recordedSaving;
  const gapPct = Math.round((gap / D.later.expectedSaving) * 100);

  const cmpRows = [
    { k: 'Lines moved', a: D.rec1.lines, b: D.rec2.lines, kind: 'diff' },
    { k: 'Move dates', a: D.rec1.move, b: D.rec2.move, kind: 'diff' },
    { k: 'Saving in the first year', a: m(D.rec1.saving1), b: m(D.rec2.saving1), kind: 'worse' },
    { k: 'Saving after the first year', a: m(D.rec1.savingAfter), b: m(D.rec2.savingAfter) },
    { k: 'On-time delivery during the move', a: D.rec1.otd + '%', b: D.rec2.otd + '%', kind: 'better' },
    { k: 'How long on-time delivery stays lower', a: D.rec1.dipWeeks + ' weeks', b: D.rec2.dipWeeks + ' weeks', kind: 'better' },
    { k: 'Confidence', a: D.rec1.confidence, b: D.rec2.confidence },
    { k: 'Assumption 1, Site A spare capacity', a: '18%', b: '18%' },
    { k: 'Assumption 2, supplier lead time', a: D.rec1.lead, b: D.rec2.lead, kind: 'diff', note: 'Your challenge' },
    { k: 'Assumption 3, changeover time', a: '10 working days', b: '10 working days' },
    { k: 'Assumption 4, demand against forecast', a: 'Within 5%', b: 'Within 5%' },
  ].map((r) => ({ ...r, differs: r.a !== r.b }));
  const changed = cmpRows.filter((r) => r.differs), same = cmpRows.filter((r) => !r.differs);
  const sameA = same.filter((r) => /^Assumption \d/.test(r.k)).map((r) => r.k.match(/\d/)[0]);
  const foldText = [...same.filter((r) => !/^Assumption \d/.test(r.k)).map((r) => r.k.toLowerCase()), `assumptions ${sameA.slice(0, -1).join(', ')} and ${sameA[sameA.length - 1]}`].join(', ');

  // the second run (s04): the first three steps are reused, the rest are worked out. n steps are finished at any moment
  const STEPS = [
    'Assumption 1, Site A spare capacity of 18%',
    'Assumption 3, changeover time of 10 working days',
    'Assumption 4, demand within 5% of forecast',
    'Assumption 2, your value of 7 weeks until June 2027',
    'Resin supply week by week',
    'Move order and dates',
    'On-time delivery during the move',
    'Saving in the first year and after',
  ];
  const REUSED = 3, START_DONE = 5;
  const pctOf = (n) => Math.round((n / STEPS.length) * 100);
  const stepState = (i, n) => (i < REUSED ? 'reused' : i < n ? 'done' : i === n ? 'working' : 'waiting');
  const RUN_MS = [1300, 2600, 4000]; // when the 6th, 7th and 8th step finish, from the start of the screen

  // design height of each screen in px (the stage is 900 tall, taller screens scroll inside it)
  const HEIGHTS = { r01: 1000, r02: 1000, s01: 900, s02: 900, s03: 900, s04: 900, s05: 900, s06: 900, s07: 900, s08: 1060 };

  // ---------- icons ----------
  const P = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    chevr: '<path d="m10 6 6 6-6 6"/>', chevd: '<path d="m6 10 6 6 6-6"/>', chevu: '<path d="m6 14 6-6 6 6"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
    side: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.5 4.5v15M16 10l-2.5 2 2.5 2"/>',
    dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clip: '<path d="m19 11-7.5 7.5a4.5 4.5 0 0 1-6.4-6.4L13 4.2a3 3 0 0 1 4.3 4.3l-7.8 7.8a1.5 1.5 0 0 1-2.1-2.1L14.5 7"/>',
    pencil: '<path d="m4 20 1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="m14.5 6 3 3"/>',
    show: '<path d="M10 10l9 3.5-4 1.5-1.5 4z"/><path d="M6 4v2M3 7h2M5 9.5l1.5-1.5M11 3.5 10 5.5M9 6l-1-1"/>',
    opt: '<path d="M3 17l5-6 4 3 6-8"/><path d="M13 6h5v5"/>',
    mega: '<path d="M4 10v4l12 4V6z"/><path d="M4 14l2 5h3l-1.5-4.5M19 9.5v5"/>',
    doc: '<rect x="4.5" y="4.5" width="15" height="15" rx="2.5"/><path d="M9 4.5v5.5l2-1.5 2 1.5V4.5"/>',
    branch: '<path d="M6 20V11M6 11 4 8M6 11l2-3M6 11c0-3 4-3 6-6M16 4h3v3"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    checkc: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.5 2.5 4.5-5"/>',
    half: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
    warn: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4M12 16.8v.1"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.8v.1"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M5 20c.8-3.5 3.6-5.3 7-5.3s6.2 1.8 7 5.3"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    spin: '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5"/>',
    reuse: '<path d="M5 11V9a3 3 0 0 1 3-3h10l-3-3M19 13v2a3 3 0 0 1-3 3H6l3 3"/>',
    scope: '<path d="M4 6h10M4 11h6M4 16h6"/><circle cx="16" cy="15" r="3.3"/><path d="m18.5 17.5 2.5 2.5"/>',
    stop: '<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
    tri_up: '<path d="M12 5 20 18H4z" fill="currentColor"/>',
    tri_dn: '<path d="M12 19 4 6h16z" fill="currentColor"/>',
    diamond: '<path d="M12 3.5 20.5 12 12 20.5 3.5 12z" fill="currentColor"/>',
    record: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M14.5 3.5V7.5h4M9 12h6M9 15.5h6"/>',
    fold: '<path d="m7 9 5 5 5-5"/><path d="M5 19.5h14"/>',
  };
  const ic = (n, s = 18, cls = '') =>
    `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  // ---------- parts (the things a person clicks are real buttons, data-act says what they do) ----------
  const nav = (cls, to, inner, extra = '') => `<button type="button" class="${cls}" data-act="nav" data-to="${to}"${extra}>${inner}</button>`;
  const tg = (cls, inner, extra = '') => `<button type="button" class="${cls}" data-act="toast"${extra}>${inner}</button>`;

  const adaCol = ({ chat, input = 'Ask anything', analyse = true, boxH = 150, goTo }) => `
<aside class="ada">
  <div class="hd"><div class="who"><div class="av"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><rect x="9.5" y="9.5" width="5" height="5" transform="rotate(45 12 12)"/></svg></div>
  <div><div class="nm">ADA</div><div class="nm2">AI Decision Agent</div></div></div>
  ${tg('close', `${ic('back', 20)}Close`)}</div>
  <div class="chat">${chat.join('')}</div>
  <div class="cbox"><div class="chamf" style="height:${boxH}px"><i>${tg(`cin ${input.startsWith('Ask') ? 'ph' : ''}`, input)}
    <span class="crow" style="justify-content:space-between"><span class="crow">${tg('sbtn sq', ic('plus', 20), ' aria-label="Add"')}${analyse ? tg('sbtn', `${ic('branch', 22)}Analyse`) : ''}</span>
    ${goTo ? nav('go', goTo, `Go ${ic('up', 20)}`) : tg('go', `Go ${ic('up', 20)}`)}</span></i></div></div>
</aside>`;
  const U_ = (t) => `<div class="u">${t}</div>`;
  const A_ = (t) => `<div class="a">${t}</div>`;
  const WFD = (body, open = false) => `<div class="wfd ${open ? 'open' : ''}"><div class="t"><span>${ic('search', 16)}What Frontier did</span>${ic(open ? 'chevu' : 'chevd', 18)}</div><div class="b">${body}</div></div>`;

  const head = (crumbs, title, hh = 124) => `
<div class="cvh" style="height:${hh}px"><div class="crumb" style="padding-top:14px;height:58px">${ic('side', 22)}${ic('dots', 18)}${crumbs.map((c, i) => (i === crumbs.length - 1 ? `<span class="cur">${c}</span>` : `<span>${c}</span>${ic('chevr', 16)}`)).join('')}</div>
${tg('copy', `${ic('copy', 20)}Copy`)}<div class="title" style="margin-top:${hh === 182 ? 18 : 6}px">${title}</div></div>`;
  const crumbBase = [D.space, D.scenario];
  const tabs = (on, list = ['Product Lines', 'Site Selection', 'Recommendation', 'Decision']) => `<div class="seg">${list.map((t) => tg(t === on ? 'on' : '', t)).join('')}</div>`;

  const evIcon = { Strong: ['checkc', 'st-g'], Fair: ['half', 'st-a'], Limited: ['warn', 'st-r'] };
  const evBadge = (a) => { const [i, c] = evIcon[a.ev]; return `<div class="ev ${c}">${ic(i, 18)}<span>${a.ev} evidence</span></div>`; };

  // ---------- screens ----------
  const S = {};
  const ASSUMP = D.assumptions;
  const a2 = ASSUMP[1];

  S.r01 = () => `
<div class="home">
  <h1>Hi ${D.user.first}, where would you like to start?</h1>
  <div class="ask chamf"><i>${tg('ph', 'Ask anything')}<span class="row">${tg('clipb', ic('clip', 22), ' aria-label="Attach a file"')}${nav('go big', 'r02', `Go ${ic('chevr', 20)}`)}</span></i></div>
  <div class="qa">${tg('sbtn', `${ic('pencil', 22)}Create`)}${tg('sbtn', `${ic('show', 22)}Show`)}${tg('sbtn', `${ic('opt', 22)}Optimise`)}</div>
  <div class="nh">${ic('mega', 32)}5 Notifications</div>
  <div class="ncs">
    <div class="nc"><div class="sp">${ic('doc', 20)}${D.space}${ic('chevr', 18)}</div><div class="tt">Review the latest plan for this site’s production</div><div class="ago">1 minute ago</div>
      <div style="border-top:1px solid #272727;margin:22px 0 0;padding-top:20px">${nav('white', 'r02', `${ic('plus', 20)}Review scenario`)}</div></div>
    <div class="nc"><div class="sp">${ic('doc', 20)}Volume Allocation - EU sites${ic('chevr', 18)}</div><div class="tt">Estimated production volumes updated</div><div class="gt">5% higher than other sites</div><div class="ago" style="margin-top:22px">5 hours ago</div></div>
    <div class="nc"><div class="sp">${ic('doc', 20)}Brand Portfolio Health${ic('chevr', 18)}</div><div class="perf">This month’s performance</div>
      <svg width="291" height="80" viewBox="0 0 291 80" style="margin-top:4px" aria-hidden="true"><polyline points="8,64 48,50 87,68 124,72 162,77 204,67 243,61 279,5" fill="none" stroke="#f4f4f4" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
      ${[[8, 64, 'w'], [48, 50, 'y'], [87, 68, 'w'], [124, 72, 'w'], [162, 77, 'y'], [204, 67, 'y'], [243, 61, 'w'], [279, 5, 'w']].map(([x, y, k]) => (k === 'y' ? `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" transform="rotate(45 ${x} ${y})" fill="#f0b850"/>` : `<circle cx="${x}" cy="${y}" r="${x === 279 ? 5 : 4}" fill="#fff"/>`)).join('')}</svg>
      <div class="gt" style="margin-top:14px">2% better than last month</div><div class="ago" style="margin-top:22px">2 days ago</div></div>
    <div class="nc"><div class="sp">${ic('doc', 20)}Alt. Production</div><div class="tt" style="color:#bdbdbd">Production times updated</div><div class="gt" style="margin-top:34px">5 metrics within range</div><div class="rd" style="margin-top:10px">2 metrics out of range</div><div class="ago" style="margin-top:22px">35 days ago</div></div>
  </div>
</div>`;

  S.r02 = () => `
${adaCol({
    chat: [
      U_('Please review historical production data and provide an overview of how I can consolidate production to just 4 sites'),
      A_('<p>Your goal for this scenario is to understand how consolidating to 4 sites will impact cost efficiency, factory utilisation, and service levels under stable demand.</p><p style="margin-top:24px">Can you share more about your priorities - e.g. reduce logistics cost, improve capacity balance, or strengthen supplier resilience?</p>'),
      U_('To evaluate the impact of consolidating production into 4 sites, focusing on trade-offs between cost per unit, utilisation rates, and on-time delivery performance.'),
      A_('Thank you, let me see what I can find in this context.'),
      WFD('Looked through <u>ERP Production Records</u>, <u>Supplier Performance Data</u>, <u>Demand Forecast</u>'),
      A_('I found 4 active sites currently running above 80% utilisation, 2 sites under 60% utilisation, and consistent supplier delays affecting lead times in Site B.'),
    ],
    input: 'Great...', boxH: 174, goTo: 's01',
  })}
<main class="cv rr">
  ${head(crumbBase, D.scenario, 182)}
  <div class="cvb">
    <div style="margin-top:59px">${tabs('Product Lines', ['Product Lines', 'Site Selection'])}</div>
    <div class="h2" style="margin-top:66px">Production Plan Parameters</div>
    <div class="lab fl" style="margin-top:41px">Product Line(s)</div>
    <div style="display:flex;gap:20px;margin-top:20px;align-items:center">${tg('inp ph', `Start typing product name${ic('search', 20)}`, ' style="width:380px"')}${tg('chip', `Product 5021 ${ic('x', 18)}`)}</div>
    <div class="lab fl">Volume (tons)</div>
    <div style="width:232px;margin-top:20px">${tg('val', '<s>Value</s>521')}</div>
    <div class="lab fl" style="margin-top:34px">Allocation Type</div>
    <div class="radios" style="margin-top:28px">${tg('', '<i class="rad on"></i>All', ' role="radio" aria-checked="true"')}${tg('', '<i class="rad"></i>Regional', ' role="radio" aria-checked="false"')}${tg('', '<i class="rad"></i>Site Specific', ' role="radio" aria-checked="false"')}</div>
    <div class="h2" style="margin-top:84px">Site Selection</div>
    <div class="lab fl" style="margin-top:47px">Site(s)</div>
    ${tg('inp ph', 'Start typing site name', ' style="margin-top:22px;width:100%"')}
  </div>
</main>`;

  S.s01 = () => `
${adaCol({
    chat: [
      U_('Should I move lines 5021 and 5034 from Site B to Site A?'),
      A_(`<p>${D.rec1.headline}. I worked out an expected saving of ${m(D.rec1.saving1)} a year. On-time delivery falls to ${D.rec1.otd}% for ${D.rec1.dipWeeks} weeks during the move.</p><p>My confidence is <b>Medium</b>, because assumption 3 rests on only 2 past changeovers and assumption 2 has no deliveries recorded after 2 October 2026.</p>`),
      WFD('Looked through <u>ERP Production Records</u>, <u>Supplier Performance Data</u>, <u>Demand Forecast</u>'),
      A_('This recommendation rests on four assumptions. Each one is listed on the Recommendation tab with where it came from. If you know something the data does not show, you can challenge any of them.'),
    ],
    input: 'Ask about this recommendation', boxH: 134, analyse: true,
  })}
<main class="cv">
  ${head(crumbBase, D.scenario)}
  <div class="cvb">
    <div style="margin-top:24px">${tabs('Recommendation')}</div>
    <div class="card sumcard" style="margin-top:16px">
      <div class="meta" style="margin-bottom:6px">First recommendation, ${dmy(D.rec1.when)}</div><div class="head">${D.rec1.headline}</div>
      <div class="stats">
        <div><div class="k">Expected saving</div><div class="v">${m(D.rec1.saving1)} a year</div></div>
        <div><div class="k">On-time delivery during the move</div><div class="v">${D.rec1.otd}%</div><div class="s">for ${D.rec1.dipWeeks} weeks</div></div>
        <div><div class="k">Confidence</div><div class="v st-a" style="display:flex;align-items:center;gap:8px">${ic('half', 20)}Medium</div><div class="s">Assumption 3 rests on 2 past changeovers. Assumption 2 has no delivery after 2 October 2026.</div></div>
      </div>
    </div>
    <div class="h2" style="margin-top:24px;font-size:20px;line-height:26px">Assumptions this recommendation rests on<small>${ASSUMP.length} assumptions</small></div>
    <div style="margin-top:12px">
    ${ASSUMP.map((a) => `<div class="card acard"><div class="no">${a.n}</div>
      <div><div class="tx">${a.text}</div><div class="src">Source: ${a.source}</div></div><div class="evb">${evBadge(a)}<small>${a.evNote}</small></div>
      <div class="acts">${a.n === 2 ? nav('ghost sm', 's02', `${ic('scope', 18)}Evidence`, ` aria-label="Evidence for assumption ${a.n}"`) : tg('ghost sm', `${ic('scope', 18)}Evidence`, ` aria-label="Evidence for assumption ${a.n}"`)}
      ${a.n === 2 ? nav('sbtn sm', 's03', `${ic('pencil', 18)}Challenge`, ` aria-label="Challenge assumption ${a.n}"`) : tg('sbtn sm', `${ic('pencil', 18)}Challenge`, ` aria-label="Challenge assumption ${a.n}"`)}</div></div>`).join('')}
    </div>
  </div>
</main>`;

  const chartSvg = () => {
    const W = 726, Ht = 236, ml = 44, mr = 96, mt = 30, mb = 34, yMax = 8;
    const pw = W - ml - mr, ph = Ht - mt - mb, slot = pw / 14, bw = 26;
    const y = (v) => mt + ph - (v / yMax) * ph;
    const T = '#9d9d98', T1 = '#f2f2ef';
    let s = `<svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}" role="img" aria-label="Lead time in weeks for each of the last 14 deliveries">`;
    s += `<text x="0" y="12" fill="${T}" font-size="13" font-family="Inter Tight">Weeks</text>`;
    for (let t = 0; t <= yMax; t += 2) {
      s += `<line x1="${ml}" x2="${ml + pw}" y1="${y(t)}" y2="${y(t)}" stroke="${t === 0 ? '#4a4a4a' : '#2b2b2b'}" stroke-width="1"/><text x="${ml - 10}" y="${y(t) + 4.5}" text-anchor="end" fill="${T}" font-size="13" font-family="Inter Tight">${t}</text>`;
    }
    lt.forEach((v, i) => {
      const x = ml + i * slot + (slot - bw) / 2;
      s += `<rect x="${x}" y="${y(v)}" width="${bw}" height="${y(0) - y(v)}" rx="2" fill="#beee62"/>`;
      s += `<text x="${x + bw / 2}" y="${y(v) - 6}" text-anchor="middle" fill="${T1}" font-size="13" font-weight="600" font-family="Inter Tight">${v}</text>`;
      s += `<text x="${x + bw / 2}" y="${y(0) + 18}" text-anchor="middle" fill="${T}" font-size="13" font-family="Inter Tight">${i + 1}</text>`;
    });
    s += `<line x1="${ml}" x2="${ml + pw + 8}" y1="${y(typical)}" y2="${y(typical)}" stroke="${T1}" stroke-width="1.2" stroke-dasharray="5 4"/>`;
    s += `<text x="${ml + pw + 14}" y="${y(typical) - 2}" fill="${T1}" font-size="13" font-weight="600" font-family="Inter Tight">Typical</text><text x="${ml + pw + 14}" y="${y(typical) + 14}" fill="${T1}" font-size="13" font-weight="600" font-family="Inter Tight">${typical} weeks</text>`;
    const iMax = lt.indexOf(longest), iMin = lt.indexOf(shortest);
    const xc = (i) => ml + i * slot + slot / 2;
    s += `<text x="${xc(iMax) + 13}" y="${y(7.4)}" text-anchor="end" fill="${T1}" font-size="13" font-family="Inter Tight">Longest: ${longest} weeks (delivery ${iMax + 1})</text>`;
    s += `<line x1="${xc(iMax)}" x2="${xc(iMax)}" y1="${y(7.4) + 4}" y2="${y(longest) - 20}" stroke="${T}" stroke-width="1"/>`;
    s += `<text x="${xc(iMin) - 13}" y="${y(6.3)}" fill="${T1}" font-size="13" font-family="Inter Tight">Shortest: ${shortest} weeks (delivery ${iMin + 1}, and 2 others)</text>`;
    s += `<line x1="${xc(iMin)}" x2="${xc(iMin)}" y1="${y(6.3) + 4}" y2="${y(shortest) - 20}" stroke="${T}" stroke-width="1"/>`;
    return s + '</svg>';
  };

  S.s02 = () => `
${adaCol({
    chat: [
      U_('Show the evidence for assumption 2.'),
      A_(`<p>Assumption 2 says the supplier lead time for the main resin is ${typical} weeks. That is the typical value across 14 deliveries. The shortest took ${shortest} weeks and the longest ${longest}.</p><p>The most recent delivery in the data is from ${dmy(D.dates.latestDelivery)}. I have no record of anything after that date.</p>`),
      WFD(`<div><span class="n">1</span>Read the 14 deliveries of the main resin from the <u>Supplier Performance Data</u></div><div><span class="n">2</span>Took the middle value of the 14 lead times, which is ${typical} weeks</div><div><span class="n">3</span>Checked the date of the latest record, ${dmy(D.dates.latestDelivery)}</div>`, true),
      A_('If you know of a change since then, you can challenge this assumption and I will work out the recommendation again with your value.'),
    ],
    input: 'Ask about this evidence', boxH: 134,
  })}
<main class="cv">
  ${head([D.space, D.scenario, 'Assumption 2'], 'Supplier lead time')}
  <div class="cvb">
    <div style="margin-top:24px;display:flex;align-items:center;justify-content:space-between">${nav('link', 's01', `${ic('back', 18)}Back to the recommendation`)}${evBadge(a2)}</div>
    <div class="card" style="margin-top:16px">
      <div class="kv">
        <div><div class="k">Value used</div><div class="v">${typical} weeks</div><div class="s">Typical of 14 deliveries</div></div>
        <div><div class="k">Shortest</div><div class="v">${shortest} weeks</div><div class="s">3 deliveries</div></div>
        <div><div class="k">Longest</div><div class="v">${longest} weeks</div><div class="s">Delivery 13, ${dmy(deliveryDates[12], true)}</div></div>
        <div><div class="k">Latest record</div><div class="v">${dmy(D.dates.latestDelivery, true)}</div><div class="s">Delivery 14</div></div>
      </div>
    </div>
    <div class="card" style="margin-top:12px;padding:16px 20px 12px">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><div style="font-size:16px;font-weight:600">Lead time of the main resin, last 14 deliveries</div><div class="meta">Source: supplier performance data</div></div>
      <div style="margin-top:12px">${chartSvg()}</div>
      <div class="meta" style="margin-top:4px">Delivery 1 to 14, oldest to newest. Delivery 1 arrived on ${dmy(deliveryDates[0])} and delivery 14 on ${dmy(deliveryDates[13])}, four weeks apart.</div>
    </div>
    <div class="note" style="margin-top:12px">${ic('info', 20)}<div>No delivery after ${dmy(D.dates.latestDelivery)} is in this data. Anything the supplier has said since then is not part of this assumption.</div></div>
    <div style="display:flex;gap:12px;margin-top:16px">${nav('go lg', 's03', `${ic('pencil', 20)}Challenge this assumption`)}${nav('ghost', 's01', 'Back to the recommendation', ' style="height:48px"')}</div>
  </div>
</main>`;

  S.s03 = () => `
${adaCol({
    chat: [
      U_('Challenge assumption 2.'),
      A_(`<p>Tell me what you know. I will keep the original value of ${typical} weeks and its source on record, and work out the recommendation again with yours.</p><p>I will mark your value as unconfirmed until ${D.colleague.name} confirms it. The original value stays on record either way.</p>`),
    ],
    input: 'Ask a question about this challenge', boxH: 134, analyse: false,
  })}
<main class="cv">
  ${head([D.space, D.scenario, 'Assumption 2'], 'Challenge assumption 2')}
  <div class="cvb">
    <div class="h2" style="margin-top:24px;font-size:28px">Your value</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:20px">
      <div><div class="lab">Original value</div><div class="inp" style="margin-top:12px;background:#121212;color:var(--t2)"><span>${typical} weeks</span>${ic('lock', 18)}</div><div class="meta" style="margin-top:8px">Supplier performance data, 14 deliveries. Kept on record.</div></div>
      <div><div class="lab">Value you believe</div><div style="display:flex;gap:12px;margin-top:12px">${tg('val', `<s>Value</s>${D.challenge.value.split(' ')[0]}`, ' style="flex:1;border-color:#5b7d32"')}${tg('inp', `weeks${ic('chevd', 18)}`, ' style="width:116px;background:#121212"')}</div></div>
      <div><div class="lab">It applies until</div>${tg('inp', `<span>${D.challenge.until}</span>${ic('cal', 20)}`, ' style="margin-top:12px;border-color:#5b7d32"')}</div>
      <div><div class="lab">How you know</div><div class="radios" style="margin-top:20px;font-size:14px;gap:16px">${tg('', '<i class="rad2 on"></i>A document', ' role="radio" aria-checked="true"')}${tg('', '<i class="rad2"></i>A message', ' role="radio" aria-checked="false"')}${tg('', '<i class="rad2"></i>My judgement', ' role="radio" aria-checked="false"')}</div></div>
    </div>
    <div class="lab" style="margin-top:20px">Where it comes from</div>
    ${tg('inp', D.challenge.source, ' style="margin-top:12px;border-color:#5b7d32"')}
    <div class="h2" style="margin-top:28px;font-size:28px">Who should confirm</div>
    <div style="display:flex;gap:20px;margin-top:20px;align-items:center">${tg('inp ph', `Start typing a name${ic('search', 20)}`, ' style="width:380px"')}${tg('chip', `${D.colleague.name}, ${D.colleague.role} ${ic('x', 18)}`)}</div>
    <div class="note" style="margin-top:20px">${ic('lock', 20)}<div>The original value of ${typical} weeks and its source stay on record next to yours. Your value is marked as unconfirmed until ${D.colleague.name} confirms it.</div></div>
    <div style="display:flex;gap:12px;margin-top:24px">${nav('go lg', 's04', `${ic('branch', 20)}Run again`)}${nav('ghost', 's02', 'Cancel', ' style="height:48px"')}</div>
  </div>
</main>`;

  // s04: the run. The top block and the list of steps are built from n, the number of finished steps
  const stepIcon = { reused: ['reuse', 'st-n', 'Reused'], done: ['checkc', 'st-g', 'Done'], working: ['spin', 'st-a', 'Working'], waiting: ['clock', 'st-n', 'Waiting'] };
  const stepRow = (i, n) => { const st = stepState(i, n); const [ic_, c, w] = stepIcon[st]; return `<div class="stp"><span>${STEPS[i]}</span><span class="w ${c}">${ic(ic_, 18)}${w}</span></div>`; };
  const stepsHtml = (n) => {
    const rows = (from, to) => STEPS.map((_, i) => i).filter((i) => i >= from && i < to).map((i) => stepRow(i, n)).join('');
    return `<div class="grp">REUSED FROM THE FIRST RECOMMENDATION</div>${rows(0, REUSED)}<div class="grp" style="border-top:1px solid var(--line)">BEING WORKED OUT AGAIN</div>${rows(REUSED, STEPS.length)}`;
  };
  // the line under the bar names the step being worked out, from the step's own text
  const statusText = (n) => (n >= STEPS.length ? ' ' : `Currently working out the ${STEPS[n].charAt(0).toLowerCase()}${STEPS[n].slice(1)}, with a lead time of ${D.challenge.value} until ${D.challenge.until}...`);
  const countText = (n) => `${n} of ${STEPS.length} steps, ${pctOf(n)}%`;
  S.s04 = (f) => {
    const n = f.ran ? STEPS.length : START_DONE;
    const ready = n >= STEPS.length;
    return `
${adaCol({
      chat: [
        A_(`<p>I am working out the recommendation again with a lead time of ${D.challenge.value} until ${D.challenge.until}.</p><p>I am reusing assumptions 1, 3 and 4 as they were. Your value is marked as unconfirmed until ${D.colleague.name} confirms it. Nothing from the first recommendation has been changed or removed.</p>`),
        WFD(`Used <u>your value</u> for assumption 2 and asked <u>${D.colleague.name}</u> to confirm it`).replace('wfd"', 'wfd open"'),
      ],
      input: 'Ask anything', boxH: 134,
    })}
<main class="cv">
  ${head(crumbBase, D.scenario)}
  <div class="cvb">
    <div style="margin-top:24px">${tabs('Recommendation')}</div>
    <div class="run">
      <div class="rh">${ic('doc', 20)}Planning Agent${ic('chevr', 16)}</div>
      <div class="rt">Working out the recommendation again</div>
      <div class="bar"><i style="width:${pctOf(n)}%"></i></div>
      <div class="rs">${statusText(n)}</div>
      <div class="rb">${nav('cancel', 's03', `${ic('stop', 18)}Cancel`)}${tg('scopeb', `${ic('scope', 18)}Hide scope details`)}<span class="num rcount" style="margin-left:auto;font-size:14px;font-weight:500;color:var(--t1)">${countText(n)}</span></div>
    </div>
    <div class="card" id="steps" style="margin-top:12px">${stepsHtml(n)}</div>
    <div style="margin-top:16px">${nav(`go lg${ready ? '' : ' off'}`, 's05', 'Show the second recommendation', ready ? ' data-ready="1"' : ' data-ready="0" aria-disabled="true"')}</div>
  </div>
</main>`;
  };

  const kindWord = { diff: ['Different', 'diamond', 'a'], better: ['Better', 'tri_up', 'g'], worse: ['Worse', 'tri_dn', 'r'] };
  S.s05 = () => `
${adaCol({
    chat: [
      A_(`<p>The second recommendation is ready. It differs from the first in ${changed.length} of ${cmpRows.length} rows. ${same.length} rows did not change and are folded away below.</p><p>Most of the change comes from assumption 2. With a lead time of ${D.challenge.value}, I stagger the moves so that resin stock is not needed for both lines at once.</p><p>My confidence is <b>Medium</b> for both. The second recommendation rests on your value, which ${D.colleague.name} confirmed on ${D.colleague.confirmed}.</p>`),
    ],
    input: 'Ask about the changes', boxH: 134,
  })}
<main class="cv">
  ${head(crumbBase, D.scenario)}
  <div class="cvb">
    <div style="margin-top:24px">${tabs('Recommendation')}</div>
    <div class="h2" style="margin-top:24px">What changed<small>${changed.length} rows changed, ${same.length} did not</small></div>
    <div class="card" style="margin-top:16px;overflow:hidden">
      <table class="tbl"><thead><tr><th style="width:200px">Row</th><th style="white-space:nowrap">First recommendation<br><span style="font-weight:400">${dmy(D.rec1.when, true)}</span></th><th style="white-space:nowrap">Second recommendation<br><span style="font-weight:400">${dmy(D.rec2.when, true)}</span></th><th style="width:118px">Change</th></tr></thead><tbody>
      ${changed.map((r) => { const [w, i, c] = kindWord[r.kind]; return `<tr class="ch"><td class="k">${r.k}${r.note ? `<span class="n2">${r.note}</span>` : ''}</td><td class="num">${r.a}</td><td class="num" style="font-weight:600">${r.b}</td><td><span class="pill ${c}">${ic(i, 12)}${w}</span></td></tr>`; }).join('')}
      </tbody></table>
      <div class="fold" style="border-bottom:0">${ic('fold', 18)}<span>${same.length} rows did not change: ${foldText}</span>${tg('link', `Show ${same.length} rows`, ' style="margin-left:auto;white-space:nowrap"')}</div>
    </div>
    <div class="note" style="margin-top:12px">${ic('lock', 20)}<div>Both recommendations stay on record with the assumptions each one rests on.</div></div>
    <div style="display:flex;gap:12px;margin-top:16px">${nav('go lg', 's06', 'Decide')}${tg('ghost', 'Show the first recommendation', ' style="height:48px"')}</div>
  </div>
</main>`;

  S.s06 = () => `
${adaCol({
    chat: [
      A_('<p>You can accept the second recommendation, keep the first, or ask someone else to decide.</p><p>Whichever you choose, the record will show who decided, when, and the rationale. It also sets a date to compare the result with what was expected.</p>'),
      WFD(`Prepared a record with <u>both recommendations</u>, <u>your challenge</u> and <u>${D.colleague.name}’s confirmation</u>`),
    ],
    input: 'Ask anything', boxH: 134,
  })}
<main class="cv">
  ${head(crumbBase, D.scenario)}
  <div class="cvb">
    <div style="margin-top:24px">${tabs('Decision')}</div>
    <div class="h2" style="margin-top:24px">Decide</div>
    <div style="margin-top:16px" role="radiogroup" aria-label="Decision">
      <button type="button" class="card opt on" role="radio" aria-checked="true" data-act="none"><i class="rad2 on"></i><span style="display:block"><span class="ot">Accept the second recommendation</span><span class="od">Move line 5034 from Site B to Site A in March 2027 and line 5021 in July 2027. Expected saving ${m(D.rec2.saving1)} in the first year and ${m(D.rec2.savingAfter)} a year after that. On-time delivery falls to ${D.rec2.otd}% for ${D.rec2.dipWeeks} weeks.</span></span></button>
      <button type="button" class="card opt" role="radio" aria-checked="false" data-act="toast"><i class="rad2"></i><span style="display:block"><span class="ot">Keep the first recommendation</span><span class="od">${D.rec1.headline}. It rests on a lead time of ${D.rec1.lead}.</span></span></button>
      <button type="button" class="card opt" role="radio" aria-checked="false" data-act="toast"><i class="rad2"></i><span style="display:block"><span class="ot">Ask someone else to decide</span><span class="od">Send both recommendations, your challenge and the confirmation to another person.</span></span></button>
    </div>
    <div style="display:grid;grid-template-columns:1fr 240px;gap:24px;margin-top:20px">
      <div><div class="lab">Rationale, in one or two sentences</div><div class="ta" style="margin-top:12px;min-height:100px">${D.decision.rationale}</div></div>
      <div><div class="lab">Date to compare the result</div><div class="inp" style="margin-top:12px;border-color:#5b7d32"><span class="num">${dmy(D.dates.check)}</span>${ic('cal', 20)}</div><div class="meta" style="margin-top:8px">The record will show the expected and recorded outcome on this date.</div></div>
    </div>
    <div class="note" style="margin-top:16px">${ic('user', 20)}<div>This will be recorded as decided by ${D.user.first}, ${D.user.role}, on ${dmy(D.dates.decided)}.</div></div>
    <div style="display:flex;gap:12px;margin-top:16px">${nav('go lg', 's07', `${ic('record', 20)}Record decision`)}${nav('ghost', 's05', 'Back to what changed', ' style="height:48px"')}</div>
  </div>
</main>`;

  const bars = () => {
    const W = 560, mx = 0.6, ox = 150, bw = W - ox - 60;
    const row = (y, label, v, col) => `<text x="0" y="${y + 17}" fill="#c6c6c1" font-size="14" font-family="Inter Tight">${label}</text><rect x="${ox}" y="${y}" width="${(v / mx) * bw}" height="24" rx="2" fill="${col}"/><text x="${ox + (v / mx) * bw + 10}" y="${y + 17}" fill="#f2f2ef" font-size="14" font-weight="600" font-family="Inter Tight">${m(v)}</text>`;
    let s = `<svg width="${W}" height="104" viewBox="0 0 ${W} 104" role="img" aria-label="Expected and recorded saving by 30 September 2027">`;
    for (const t of [0, 0.2, 0.4, 0.6]) s += `<line x1="${ox + (t / mx) * bw}" x2="${ox + (t / mx) * bw}" y1="0" y2="74" stroke="#2b2b2b"/><text x="${ox + (t / mx) * bw}" y="94" text-anchor="middle" fill="#9d9d98" font-size="13" font-family="Inter Tight">${t === 0 ? '£0' : '£' + t.toFixed(1) + 'm'}</text>`;
    s += row(6, 'Expected', D.later.expectedSaving, '#6a6a68') + row(42, 'Recorded', D.later.recordedSaving, '#beee62');
    return s + '</svg>';
  };
  const laterBlock = () => `
<div class="card" style="margin-top:12px;padding:16px 20px">
  <div style="display:flex;justify-content:space-between;align-items:baseline"><div style="font-size:18px;font-weight:600">Result check, ${dmy(D.dates.check)}</div><span class="pill a">${ic('tri_dn', 12)}${gapPct}% below expected</span></div>
  <div style="display:grid;grid-template-columns:auto 1fr;gap:32px;margin-top:12px;align-items:center">
    <div>${bars()}<div class="meta" style="margin-top:2px">Saving so far, to ${dmy(D.dates.check)}. Expected is the figure set on ${dmy(D.dates.decided)}.</div></div>
    <div>
      <div class="mini" style="margin-top:0"><div><div class="k">Recorded saving</div><div class="v num">${m(D.later.recordedSaving)}</div></div><div><div class="k">Expected</div><div class="v num">${m(D.later.expectedSaving)}</div></div><div><div class="k">Difference</div><div class="v num st-a">${m(gap)} below</div></div></div>
      <div class="ln t14" style="margin-top:12px">On-time delivery fell to <b>${D.later.recordedOtd}%</b> for <b>${D.later.recordedDipWeeks} weeks</b>, as expected.</div>
    </div></div>
  <div class="rule"></div>
  <div style="display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:center"><span class="st-g" style="display:flex">${ic('checkc', 24)}</span>
    <div><div style="font-size:16px;font-weight:600">Assumption 2 held. Your value of ${D.challenge.value} matched what happened.</div><div class="meta" style="margin-top:2px">The ${D.later.deliveries} deliveries from ${D.later.window} took a typical ${D.later.recordedLead}. The first recommendation assumed ${typical} weeks.</div></div>
    ${tg('ghost sm', `${ic('pencil', 18)}Add a note to the record`)}</div>
</div>`;
  const recordPage = (later) => `
<main class="cv">
  <div class="cvh" style="height:124px;padding-left:156px;padding-right:156px"><div class="crumb" style="padding-top:14px;height:58px">${ic('side', 22)}${ic('dots', 18)}<span>${D.space}</span>${ic('chevr', 16)}<span>${D.scenario}</span>${ic('chevr', 16)}<span class="cur">Decision record</span></div>
  ${tg('copy', `${ic('copy', 20)}Copy`, ' style="right:156px"')}<div class="title" style="margin-top:6px">Decision record</div></div>
  <div class="cvb" style="padding:0 156px">
    <div style="display:flex;align-items:center;gap:12px;margin-top:20px">
      <span class="pill g" style="height:32px;font-size:14px">${ic('checkc', 16)}Decided ${dmy(D.dates.decided)}</span>
      <span class="pill ${later ? 'a' : 'n'}" style="height:32px;font-size:14px">${ic('clock', 16)}Result check ${later ? 'on ' + dmy(D.dates.check) : 'due ' + dmy(D.dates.check)}</span>
      <span class="meta" style="margin-left:auto">${D.scenario}, ${D.space}</span></div>
    <div class="card" style="margin-top:16px;overflow:hidden">
      <div class="rec" style="margin:0"><div class="when"><div class="d num">${dmy(D.rec1.when, true)}</div><div class="w">${D.user.first} asked, ADA answered</div></div>
        <div class="body"><div class="tt">First recommendation</div><div class="ln">${D.rec1.headline}. Confidence ${D.rec1.confidence}. It rests on 4 assumptions, each with its source.</div>
        <div class="mini"><div><div class="k">Expected saving</div><div class="v num">${m(D.rec1.saving1)} a year</div></div><div><div class="k">On-time delivery</div><div class="v num">${D.rec1.otd}% for ${D.rec1.dipWeeks} weeks</div></div><div><div class="k">Lead time assumed</div><div class="v num">${D.rec1.lead}</div></div></div></div></div>
      <div class="rec" style="border-top:1px solid var(--line);margin:0"><div class="when"><div class="d num">${dmy(D.dates.challenge, true)}</div><div class="w">Challenge by ${D.user.first}</div></div>
        <div class="body"><div class="tt">Challenge to assumption 2, supplier lead time</div><div class="ln">${D.user.first} believes <b>${D.challenge.value} until ${D.challenge.until}</b> in place of ${typical} weeks. Source given: ${D.challenge.source}. The original value and its source, 14 deliveries to ${dmy(D.dates.latestDelivery)}, stay on record.</div>
        <div class="ln" style="display:flex;align-items:center;gap:8px"><span class="st-g" style="display:flex">${ic('checkc', 18)}</span><b class="st-g">Confirmed</b> by ${D.colleague.name}, ${D.colleague.role}, ${D.colleague.confirmed}</div></div></div>
      <div class="rec" style="border-top:1px solid var(--line);margin:0"><div class="when"><div class="d num">${dmy(D.rec2.when, true)}</div><div class="w">Worked out again by ADA</div></div>
        <div class="body"><div class="tt">Second recommendation</div><div class="ln">${D.rec2.headline}. Confidence ${D.rec2.confidence}. ${changed.length} of ${cmpRows.length} figures differ from the first, mainly the move dates and the first-year saving.</div>
        <div class="mini"><div><div class="k">Expected saving</div><div class="v num">${m(D.rec2.saving1)} first year, ${m(D.rec2.savingAfter)} a year after</div></div><div><div class="k">On-time delivery</div><div class="v num">${D.rec2.otd}% for ${D.rec2.dipWeeks} weeks</div></div></div></div></div>
      <div class="rec" style="border-top:1px solid var(--line);margin:0"><div class="when"><div class="d num">${dmy(D.dates.decided, true)}</div><div class="w">Decided by ${D.user.first}</div></div>
        <div class="body"><div class="tt">${D.decision.choice}</div><div class="ln"><b>Rationale.</b> ${D.decision.rationale}</div><div class="ln"><b>Actions due.</b> Compare the result on ${dmy(D.dates.check)}.</div></div></div>
    </div>
    ${later ? laterBlock() : `
    <div class="card" style="margin-top:12px;padding:16px 20px;display:flex;align-items:center;gap:16px"><span class="st-n" style="display:flex">${ic('clock', 22)}</span>
      <div style="flex:1"><div style="font-size:16px;font-weight:600">Result check on ${dmy(D.dates.check)}</div><div class="meta" style="margin-top:2px">Expected outcome by that date: saving of ${m(D.later.expectedSaving)}. Recorded outcome: not yet due.</div></div>
      ${nav('ghost sm', 's08', `${ic('cal', 18)}Show the record on ${dmy(D.dates.check, true)}`)}</div>`}
  </div>
</main>`;
  S.s07 = () => recordPage(false);
  S.s08 = () => recordPage(true);

  // ---------- state machine (pure) ----------
  // state: { screen, challenged, ran, decided, history[] }
  //   challenged: the challenge was sent (Run again), ran: the second run has finished, decided: the decision was recorded
  const SCREENS = ['r01', 'r02', 's01', 's02', 's03', 's04', 's05', 's06', 's07', 's08'];
  const NONE = { challenged: false, ran: false, decided: false };
  const DONE = { challenged: true, ran: true, decided: false };
  // what a screen needs to be honest when it is reached, from a jump (go) or by going back
  const NEEDS = { r01: NONE, r02: NONE, s01: NONE, s02: NONE, s03: NONE, s04: { challenged: true, decided: false }, s05: DONE, s06: DONE, s07: { challenged: true, ran: true, decided: true }, s08: { challenged: true, ran: true, decided: true } };
  const GO_NEEDS = { ...NEEDS, s04: { challenged: true, ran: false, decided: false } };
  const initial = () => ({ screen: 's01', challenged: false, ran: false, decided: false, history: [] });
  const preset = (id, over) => {
    if (SCREENS.indexOf(id) < 0) return null;
    return { screen: id, ...NONE, ...GO_NEEDS[id], ...(over || {}), history: id === 's01' ? [] : ['s01'] };
  };
  const canGoBack = (s) => s.history.length > 0;

  // which clicks are allowed from where
  const NAV = {
    r01: ['r02'], r02: ['s01'], s01: ['s02', 's03'], s02: ['s01', 's03'], s03: ['s02', 's04'], s04: ['s03', 's05'],
    s05: ['s06'], s06: ['s05', 's07'], s07: ['s08'], s08: [],
  };
  const canNav = (s, to) => {
    if (s.screen === to || SCREENS.indexOf(to) < 0 || SCREENS.indexOf(s.screen) < 0) return false;
    if (NAV[s.screen].indexOf(to) < 0) return false;
    if (s.screen === 's04' && to === 's05') return s.challenged && s.ran; // the button is drawn disabled until the run is done
    return true;
  };

  function next(s, a) {
    if (!a || typeof a !== 'object') return s;
    switch (a.type) {
      case 'nav': {
        if (!canNav(s, a.to)) return s;
        const flags = a.to === 's04' ? GO_NEEDS.s04 : NEEDS[a.to];
        return { ...s, ...flags, screen: a.to, history: s.history.concat(s.screen) };
      }
      case 'finish':
        if (s.screen !== 's04' || !s.challenged || s.ran) return s;
        return { ...s, ran: true };
      case 'go': {
        if (SCREENS.indexOf(a.screen) < 0) return s;
        const n = { ...s, ...GO_NEEDS[a.screen], screen: a.screen };
        if (n.screen === s.screen && n.challenged === s.challenged && n.ran === s.ran && n.decided === s.decided) return s;
        n.history = n.screen === s.screen ? s.history : s.history.concat(s.screen);
        return n;
      }
      case 'back': {
        if (!s.history.length) return s;
        const prev = s.history[s.history.length - 1];
        return { ...s, ...NEEDS[prev], screen: prev, history: s.history.slice(0, -1) };
      }
      case 'restart': return initial();
      default: return s;
    }
  }

  // ---------- rendering ----------
  function renderScreen(s) {
    return `<div class="sc"><div class="pg">${S[s.screen](s)}</div></div><div class="sbar" aria-hidden="true"><i></i></div>`;
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = {
    next, initial, preset, renderScreen, snapshot, canGoBack, SCREENS, HEIGHTS, NEEDS, GO_NEEDS, D,
    run: { STEPS, REUSED, START_DONE, RUN_MS, pctOf, stepState, statusText, countText },
    derived: { typical, shortest, longest, changed: changed.length, same: same.length, rows: cmpRows.length, gap, gapPct, foldText },
  };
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
  const reduced = () => !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const noMotion = () => staticMode || reduced();

  const view = doc.getElementById('view');
  const scaler = doc.getElementById('scaler');
  const ptoast = doc.getElementById('ptoast');

  const flag = (name) => (params.has(name) ? params.get(name) === '1' : undefined);
  const over0 = {};
  ['challenged', 'ran', 'decided'].forEach((k) => { if (flag(k) !== undefined) over0[k] = flag(k); });
  let st = preset(params.get('screen') || 's01', over0) || initial();
  let toastTimer = 0;
  let runTimers = [];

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

  // ---------- the second run on s04 ----------
  function clearRun() { runTimers.forEach((t) => win.clearTimeout(t)); runTimers = []; }
  // draws n finished steps into the open screen without repainting it
  function applyProgress(n) {
    const run = view.querySelector('.run');
    if (!run) return;
    run.querySelector('.bar i').style.width = pctOf(n) + '%';
    run.querySelector('.rcount').textContent = countText(n);
    run.querySelector('.rs').textContent = statusText(n);
    const steps = view.querySelector('#steps');
    if (steps) steps.innerHTML = stepsHtml(n);
    if (n >= STEPS.length) {
      const b = view.querySelector('.go[data-to="s05"]');
      if (b) { b.classList.remove('off'); b.setAttribute('data-ready', '1'); b.removeAttribute('aria-disabled'); }
    }
  }
  function startRun() {
    clearRun();
    RUN_MS.forEach((ms, k) => {
      runTimers.push(win.setTimeout(() => {
        if (st.screen !== 's04' || st.ran) return;
        const n = START_DONE + 1 + k;
        applyProgress(n);
        if (n >= STEPS.length) finishRun();
      }, ms));
    });
  }
  function finishRun() {
    clearRun();
    const prev = st;
    st = next(st, { type: 'finish' });
    if (st !== prev) post(); // same screen, so only the guide and the page re-read the state
  }

  // changed: the screen changed, so cross-fade from a copy of the old one
  function paint(changed, focusMode) {
    clearRun();
    const ae = doc.activeElement;
    const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act ? '[data-act="' + ae.dataset.act + '"]' + (ae.dataset.to ? '[data-to="' + ae.dataset.to + '"]' : '') : '';
    const fade = changed && !noMotion() && view.firstChild;
    let ghost = null;
    if (fade) {
      ghost = doc.createElement('div');
      ghost.className = 'scr xf';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      ghost.innerHTML = view.innerHTML;
      ghost.style.setProperty('--H', view.style.getPropertyValue('--H'));
      const oldSc = view.querySelector('.sc'), gSc = ghost.querySelector('.sc');
      if (oldSc && gSc) gSc.scrollTop = oldSc.scrollTop;
    }
    // with reduced motion the run is finished at once (never in static mode, which matches the picture)
    if (!staticMode && reduced() && st.screen === 's04' && st.challenged && !st.ran) st = next(st, { type: 'finish' });
    view.className = 'scr';
    view.setAttribute('data-screen', st.screen);
    view.style.setProperty('--H', HEIGHTS[st.screen] + 'px');
    rootEl.style.setProperty('--sh', designH() + 'px');
    view.innerHTML = renderScreen(st);
    if (ghost) {
      scaler.insertBefore(ghost, ptoast);
      win.setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 220);
    }
    fit();
    const sc = view.querySelector('.sc');
    if (sc) { sc.scrollTop = 0; sc.addEventListener('scroll', updateBar, { passive: true }); }
    updateBar();
    if (!staticMode && st.screen === 's04' && st.challenged && !st.ran) startRun();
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

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    const changed = st.screen !== prev.screen;
    paint(changed, user ? (changed ? 'move' : 'keep') : '');
    // one message per real screen change (and when only canGoBack changes, for example Start again on s01)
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
    if (!t || !view.contains(t)) return;
    const a = t.dataset.act;
    if (a === 'toast') showToast();
    else if (a === 'nav') dispatch({ type: 'nav', to: t.dataset.to }, true);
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
  paint(false, '');
  post();
})(typeof window !== 'undefined' ? window : globalThis);
