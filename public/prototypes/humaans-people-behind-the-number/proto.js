/* Concept prototype: the attrition report, a question answered with the people behind the number.
   Unsolicited concept, not affiliated with Humaans. Screen templates are ported from the static build (gen.mjs).
   The state machine is a pure function, next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data (one place, all made up) ----------
  const D = {
    company: 'Wexcombe',
    today: { d: 30, label: 'November 2026' },
    period: { from: new Date(2026, 5, 1), to: new Date(2026, 10, 30), short: '1 Jun to 30 Nov 2026', long: '1 June and 30 November 2026' },
    question: 'What was attrition by department over the last 6 months?',
    me: { name: 'Helen Marsh', role: 'Head of People', photo: 1181686, chip: 'Owner' },
    mgr: { name: 'Martin Holt', role: 'Sales manager', photo: 2182970, chip: 'Manager', dept: 'Sales' },
    depts: [
      { name: 'Engineering', avg: 32 }, { name: 'Sales', avg: 16 }, { name: 'Operations', avg: 12 }, { name: 'All other departments', avg: 20 },
    ],
    prev: { leavers: 8, replaced: 5, headcount: 76 },
    leavers: [
      { name: 'Daniel Okoye', title: 'Software engineer', dept: 'Engineering', start: [2024, 3, 2], left: [2026, 7, 14], reason: 'Voluntary', replaced: true, photo: 1681010 },
      { name: 'Sarah Whitlock', title: 'Senior software engineer', dept: 'Engineering', start: [2022, 11, 10], left: [2026, 8, 28], reason: 'Voluntary', replaced: true, photo: 3763188 },
      { name: 'Tom Ferris', title: 'QA engineer', dept: 'Engineering', start: [2025, 8, 4], left: [2026, 10, 9], reason: 'No reason recorded', replaced: false, photo: 220453 },
      { name: 'Rachel Dunne', title: 'Account executive', dept: 'Sales', start: [2024, 8, 15], left: [2026, 7, 31], reason: 'Voluntary', replaced: true, photo: 1587009 },
      { name: 'Marcus Bell', title: 'Sales development rep', dept: 'Sales', start: [2025, 10, 21], left: [2026, 9, 18], reason: 'Voluntary', replaced: false, photo: 1222271 },
      { name: 'Joanne Hewitt', title: 'Office coordinator', dept: 'Operations', start: [2022, 10, 1], left: [2026, 11, 6], reason: 'Involuntary', replaced: false, photo: 774909 },
    ],
    people: [
      { n: 'Aisha Rahman', t: 'Product designer in Design', e: 'aisha.rahman', city: 'London', chip: ['today', 'Starts today'], tags: ['Product', 'Design'], photo: 1239291 },
      { n: 'Ben Lowry', t: 'Software engineer in Engineering', e: 'ben.lowry', city: 'Manchester', tags: ['Engineering', 'Backend'], photo: 1516680 },
      { n: 'Martin Holt', t: 'Sales manager in Sales', e: 'martin.holt', city: 'Leeds', chip: ['bday', 'Birthday in 2 days'], tags: ['Sales'], photo: 2182970 },
      { n: 'Grace Ellison', t: 'Customer success manager in Sales', e: 'grace.ellison', city: 'London', chip: ['anniv', '3rd anniversary in 11 days'], tags: ['Sales', 'Customers'], photo: 1130626 },
      { n: 'Kofi Mensah', t: 'Software engineer in Engineering', e: 'kofi.mensah', city: 'Bristol', chip: ['never', 'Never logged in'], tags: ['Engineering', 'Frontend'], photo: 2379004 },
      { n: 'Emma Garrity', t: 'Operations manager in Operations', e: 'emma.garrity', city: 'Bristol', tags: ['Operations', 'Finance'], photo: 733872 },
      { n: 'Jake Morton', t: 'Account executive in Sales', e: 'jake.morton', city: 'Leeds', chip: ['bday', 'Birthday in 7 days'], tags: ['Sales', 'Enterprise'], photo: 3778603 },
      { n: 'Mei Lin Zhao', t: 'People partner in People', e: 'mei.zhao', city: 'London', chip: ['anniv', '1st anniversary in 5 days'], tags: ['People'], photo: 415829 },
      { n: 'Stephen Calder', t: 'Senior software engineer in Engineering', e: 'stephen.calder', city: 'Edinburgh', tags: ['Engineering', 'Platform'], photo: 1300402 },
      { n: 'Imran Qureshi', t: 'Data analyst in Operations', e: 'imran.qureshi', city: 'Manchester', tags: ['Operations', 'Data'], photo: 614810 },
    ],
    reports: [
      ['List of employees', 'Everyone currently employed', '27 Nov 2026'],
      ['Payroll data', 'Banking details and pay for the pay run', '25 Nov 2026'],
      ['Job role changes', 'Promotions, moves and new titles', '12 Nov 2026'],
      ['Compensation changes', 'Salary, bonus and equity changes', '12 Nov 2026'],
      ['Time away summary', 'Days booked by type and person', '3 Nov 2026'],
      ['Dietary preferences and food allergies', 'For office events and catering', '19 Oct 2026'],
    ],
  };

  // ---------- calculations (nothing below is typed by hand) ----------
  const r1 = (x) => Math.round(x * 10 + 1e-9) / 10;
  const pct = (x) => r1(x).toFixed(1) + '%';
  const dt = (a) => new Date(a[0], a[1] - 1, a[2]);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dshort = (a) => `${a[2]} ${MON[a[1] - 1]} ${a[0]}`;
  const service = (L) => {
    const m = (L.left[0] - L.start[0]) * 12 + (L.left[1] - L.start[1]) - (L.left[2] < L.start[2] ? 1 : 0);
    const y = Math.floor(m / 12), mo = m % 12;
    const ys = y ? `${y} year${y > 1 ? 's' : ''}` : '', ms = mo ? `${mo} month${mo > 1 ? 's' : ''}` : '';
    return [ys, ms].filter(Boolean).join(' ');
  };
  const avgTotal = D.depts.reduce((s, d) => s + d.avg, 0);
  function calc(only) {
    const keep = (L) => !only || L.reason === only;
    const rows = D.depts.map((d) => {
      const people = D.leavers.filter((L) => L.dept === d.name && keep(L));
      return { name: d.name, leavers: people.length, avg: d.avg, rate: (people.length / d.avg) * 100, people };
    });
    const n = rows.reduce((s, r) => s + r.leavers, 0);
    return { rows, total: { leavers: n, avg: avgTotal, rate: (n / avgTotal) * 100 } };
  }
  const ALL = calc(null), VOL = calc('Voluntary');
  const dataOf = (rule) => (rule === 'voluntary' ? VOL : ALL);
  const months = [5, 6, 7, 8, 9, 10];
  const run = (pred) => months.map((m) => D.leavers.filter((L) => pred(L) && dt(L.left) <= new Date(2026, m + 1, 0)).length);
  const attrSeries = run(() => true).map((n) => (n / avgTotal) * 100);
  const turnSeries = run((L) => L.replaced).map((n) => (n / avgTotal) * 100);
  const headSeries = [79, 80, 80, 81, 80, 80];
  const replacedN = D.leavers.filter((L) => L.replaced).length;
  const turnNow = (replacedN / avgTotal) * 100, turnPrev = (D.prev.replaced / avgTotal) * 100;
  const attrPrev = (D.prev.leavers / avgTotal) * 100;
  const headNow = headSeries[5];
  const delta = (a, b) => Math.round(Math.abs(((a - b) / b) * 100));
  const RULE = 'Attrition is the number of employees who left in the period, divided by the average headcount in the period.';
  const ruleText = (only) => RULE + (only ? ' Only voluntary leavers are counted.' : '') + ' Contractors are not counted.';
  const noReasonEng = D.leavers.filter((L) => L.dept === 'Engineering' && L.reason === 'No reason recorded').length;

  // design height of each screen in px (the stage is 900 tall, taller screens scroll inside it)
  const HEIGHTS = { r01: 900, r02: 900, s01: 900, s02: 960, s03: 960, s03b: 960, s03c: 960, s03d: 960, s04: 960, s05: 1020, s05a: 1020, s05b: 1020, s05c: 1020, s06: 1080, s07: 900, s07a: 900 };
  const heightOf = (s) => (s.screen === 's04' && s.rule === 'voluntary' ? HEIGHTS.s05 : HEIGHTS[s.screen]);

  // ---------- icons ----------
  const P = {
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', user: 'M12 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5',
    away: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M9 3v4M15 3v4M9 15l2 2 4-4',
    tasks: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8.5 12l2.5 2.5 4.5-5',
    req: 'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
    flow: 'M8 20V8M8 8 5 11M8 8l3 3M16 4v12M16 16l-3-3M16 16l3-3',
    doc: 'M7 3h7l4 4v14H7zM14 3v4h4', ins: 'M5 20v-6M10 20V9M15 20v-4M20 20V5', rep: 'M12 15V4M8 8l4-4 4 4M5 14v5h14v-5',
    tab: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4 10h16M10 10v10',
    integ: 'M9.5 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19.5 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM9.5 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19.5 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
    globe: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16',
    supp: 'M5 6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4 3v-3H7a2 2 0 0 1-2-2z',
    cog: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1',
    clock: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM12 7.5V12l3 2', chev: 'M9 6l6 6-6 6', chevd: 'M6 9l6 6 6-6', chevl: 'M15 6l-6 6 6 6',
    dots: 'M12 5.5v.01M12 12v.01M12 18.5v.01', org: 'M12 4v6M12 10v4M6 20v-3.5a1.5 1.5 0 0 1 1.5-1.5h9a1.5 1.5 0 0 1 1.5 1.5V20M3 20h6M15 20h6',
    bolt: 'M13 3 6 13h5l-1 8 7-10h-5z', filter: 'M4 5h16l-6 8v6l-4-2v-5z', sort: 'M8 5v14M8 19l-3-3M8 19l3-3M16 19V5M16 5l-3 3M16 5l3 3',
    addc: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM12 8.5v7M8.5 12h7', search: 'M16 11a5 5 0 1 1-10 0 5 5 0 0 1 10 0zM15 15l5 5',
    check: 'M5 12.5l4.5 4.5L19 7.5', sync: 'M5 11a7 7 0 0 1 12-3.5L19 10M19 5v5h-5M19 13a7 7 0 0 1-12 3.5L5 14M5 19v-5h5',
    arrr: 'M5 12h14M13 6l6 6-6 6', tip: 'M12 8v.01M12 11v5M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
  };
  const ic = (n, s = 16, sw = 1.7) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const img = (id, s) => `<img class="av" src="img/${id}.jpg" width="${s}" height="${s}" alt="" decoding="sync">`;

  // ---------- parts (what a person clicks is a real button, data-act says what it does) ----------
  const nav = (cls, to, inner, extra = '') => `<button type="button" class="${cls}" data-act="nav" data-to="${to}"${extra}>${inner}</button>`;
  const tg = (cls, inner, extra = '') => `<button type="button" class="${cls}" data-act="toast"${extra}>${inner}</button>`;
  const act = (cls, a, inner, extra = '') => `<button type="button" class="${cls}" data-act="${a}"${extra}>${inner}</button>`;
  const reportOf = (rule) => (rule === 'voluntary' ? 's05' : 's02');

  const NAV = [
    ['home', 'Home', 'home'], ['user', 'People', 'people'], ['away', "Who's away", ''], ['tasks', 'My tasks', ''], ['req', 'Requests', ''], ['flow', 'Workflows', ''],
    ['doc', 'Documents', ''], ['ins', 'Insights', ''], ['rep', 'Reports', 'reports'], ['tab', 'Tables', ''],
  ];
  const NAV2 = [['integ', 'Integrations'], ['globe', 'Rewards'], ['supp', 'Support'], ['cog', 'Settings']];
  const sideTarget = (s, item) => (item === 'home' ? (s.kept ? 's06' : 'r01') : item === 'people' ? 'r02' : s.asked ? reportOf(s.rule) : 's01');
  const isMgr = (id) => id === 's07' || id === 's07a';
  function side(s, active, who) {
    const mgr = who === D.mgr;
    const items = NAV.map(([i, l, item]) => {
      const on = active === l ? ' on' : '';
      const cur = active === l ? ' aria-current="page"' : '';
      const inner = `${ic(i, 16)}<span>${l}</span>${l === 'My tasks' ? '<span class="bd">12</span>' : ''}`;
      if (!item || (mgr && item !== 'reports')) return tg('nv' + on, inner, cur);
      const to = mgr ? 's07' : sideTarget(s, item);
      return act('nv' + on, 'side', inner, ` data-item="${item}" data-to="${to}"${cur}`);
    }).join('');
    return `<aside class="side">
  <div class="who">${img(who.photo, 32)}<div class="tx"><div class="nm">${who.name}</div><div class="rl">${who.role}</div></div>${tg('dd', ic('dots', 18, 2.6), ' aria-label="More"')}</div>
  <nav class="nav">${items}
  <div class="gap"></div>
  ${NAV2.map(([i, l]) => tg('nv', `${ic(i, 16)}<span>${l}</span>`)).join('')}</nav>
  <div class="sp"></div>
  ${tg('sbtn', `${ic('clock', 16)}<span>Clock in</span>${ic('chev', 14)}`)}
  ${tg('sbtn', `${ic('away', 16)}<span>Book time away</span>${ic('chev', 14)}`)}
  <div class="co"><span class="lg">${D.company[0]}</span><span>${D.company}</span><span class="ow">${who.chip}</span></div>
</aside>`;
  }

  // bar chart: one colour, zero baseline, labelled values, same order as the table
  function bars(rows, { max = 15, step = 5, w = 1100, h = 270 } = {}) {
    const L = 52, T = 28, B = 40, pw = w - L - 10, ph = h - T - B, slot = pw / rows.length, bw = Math.min(110, slot * 0.4);
    const y = (v) => T + ph - (v / max) * ph;
    let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Inter" role="img" aria-label="Attrition by department, bar chart">`;
    for (let v = 0; v <= max; v += step) s += `<line x1="${L}" x2="${w - 10}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? '#8a93a6' : '#ececf1'}" stroke-width="${v === 0 ? 1.5 : 1}"/><text x="${L - 10}" y="${y(v) + 5}" text-anchor="end" font-size="13" fill="#5f6779">${v}%</text>`;
    rows.forEach((r, i) => {
      const cx = L + slot * i + slot / 2, top = y(r.rate);
      if (r.rate > 0) s += `<rect x="${cx - bw / 2}" y="${top}" width="${bw}" height="${y(0) - top}" rx="3" fill="#6b3fa0"/>`;
      s += `<text x="${cx}" y="${top - 8}" text-anchor="middle" font-size="14" font-weight="600" fill="#14121f">${pct(r.rate)}</text>`;
      s += `<text x="${cx}" y="${h - 14}" text-anchor="middle" font-size="14" fill="#2b2b3a">${r.name}</text>`;
    });
    return s + '</svg>';
  }
  let gid = 0;
  function line(series, { max, ticks, w = 332, h = 232, labels = true }) {
    const L = 36, T = 8, B = labels ? 26 : 6, pw = w - L - 18, ph = h - T - B;
    const y = (v) => T + ph - (v / max) * ph, x = (i) => L + (pw / (series.length - 1)) * i;
    const id = 'g' + gid++;
    let s = `<svg class="line" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Inter" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b3fa0" stop-opacity=".16"/><stop offset="1" stop-color="#6b3fa0" stop-opacity="0"/></linearGradient></defs>`;
    ticks.forEach((v) => { s += `<line x1="${L}" x2="${w - 4}" y1="${y(v)}" y2="${y(v)}" stroke="#f0f0f4"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end" font-size="13" fill="#5f6779">${v}</text>`; });
    const pts = series.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
    s += `<polygon points="${x(0)},${y(0)} ${pts.join(' ')} ${x(series.length - 1)},${y(0)}" fill="url(#${id})"/><polyline points="${pts.join(' ')}" fill="none" stroke="#6b3fa0" stroke-width="2" stroke-linejoin="round"/>`;
    if (labels) ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].forEach((m, i) => { s += `<text x="${x(i)}" y="${h - 6}" text-anchor="middle" font-size="13" fill="#5f6779">${m}</text>`; });
    return s + '</svg>';
  }
  const dl = (a, b) => `<b>${a < b ? '&darr;' : '&uarr;'} ${delta(a, b)}%</b> compared to prev. period`;
  const cardHead = (icon, title, extra) => `<div class="hd"><div class="ib">${ic(icon, 16, 2)}</div><div class="tt">${title}</div>${extra}</div>`;
  const pdrop = tg('pd', `Last 6 months ${ic('chevd', 14)}`);
  const homeCards3 = () => `
  <div class="hc">${cardHead('user', 'Headcount', pdrop)}<div class="big">${headNow}</div><div class="cmp">${dl(headNow, D.prev.headcount)}</div>${line(headSeries, { max: 100, ticks: [0, 20, 40, 60, 80, 100] })}</div>
  <div class="hc">${cardHead('sync', 'Turnover', pdrop)}<div class="big">${pct(turnNow)}</div><div class="cmp">${dl(turnNow, turnPrev)}</div>${line(turnSeries, { max: 10, ticks: [0, 2.5, 5, 7.5, 10] })}</div>
  <div class="hc">${cardHead('arrr', 'Attrition', pdrop)}<div class="big">${pct(ALL.total.rate)}</div><div class="cmp">${dl(ALL.total.rate, attrPrev)}</div>${line(attrSeries, { max: 10, ticks: [0, 2.5, 5, 7.5, 10] })}</div>`;
  const bannerHtml = (name) => `<div class="banner"><img src="img/banner.jpg" alt="" decoding="sync"><div class="shade"></div></div>
  <div class="dchip"><i>${D.today.d}</i>${D.today.label}</div>
  <div class="greet">Good afternoon, ${name}</div>
  <div class="scs">${tg('', `${ic('flow', 14, 2)}Offboarding &rsaquo; Joanne`)} &middot; ${tg('', `${ic('tab', 14, 2)}Engineering headcount 2026`)}<br>${tg('', `${ic('doc', 14, 2)}Pay review 2026`)} &middot; ${tg('', `${ic('addc', 14, 2)}Add shortcut`)}</div>`;

  // ---------- screens: each returns { page, overlay, who, active } ----------
  function r01(s) {
    return { active: 'Home', page: `<div class="hbody"><div class="under"></div>${bannerHtml('Helen')}<div class="cards">${homeCards3()}</div></div>` };
  }
  const chipHtml = (c) => (c ? `<span class="chip c-${c[0]}">${c[1]}</span>` : '');
  function r02() {
    return { active: 'People', page: `
  <div class="ph"><h1>People</h1><div style="display:flex;align-items:center"><div class="ico2">${tg('', ic('org', 18), ' aria-label="Org chart"')}${tg('', ic('bolt', 18), ' aria-label="Actions"')}</div>${tg('srch', `${ic('search', 16)}Search by name, email, team, location, etc.`)}</div></div>
  <div class="ph2"><span style="font-size:14px;font-weight:500;color:var(--ink)">80 members</span><div style="display:flex;gap:22px">${tg('tbtn', `${ic('filter', 14, 2)}Filter`)}${tg('tbtn', `${ic('sort', 14, 2)}Sort`)}${tg('tbtn', `${ic('addc', 15, 2)}Add member`)}</div></div>
  <div style="margin-top:8px">${D.people.map((p) => `<div class="prow">${img(p.photo, 52)}<div class="t"><div class="nm">${p.n}${chipHtml(p.chip)}</div><div class="jt">${p.t}</div><div class="em">${p.e}@wexcombe.example</div></div><div class="loc"><b>${p.city}</b><span>14:32</span></div><div class="tg">${p.tags.map((t) => `<span class="tag">${t}</span>`).join('')}</div></div>`).join('')}</div>` };
  }

  function s01(s) {
    return { active: 'Reports', page: `<div class="pg">
  <div style="display:flex;justify-content:space-between;align-items:center;height:48px"><h1>Reports</h1>${tg('lnk plain', 'Create custom export')}</div>
  <div class="card askc"><label>Ask a question about your people</label><div class="hint">Ask about headcount, attrition, time away or pay. You only see answers about people your role already lets you see.</div>
    <div class="askrow">${act('inp', 'ask', `${ic('search', 18, 2)}<span class="qt">${D.question}</span><i class="caret"></i>`, ' aria-label="Question about your people"')}${act('btn pri', 'ask', 'Show answer')}</div></div>
  <div style="margin-top:32px;font-size:20px;font-weight:700;color:var(--ink)">Saved reports</div>
  <div style="margin-top:6px"><table><thead><tr><th style="width:36%">Name</th><th>Description</th><th style="width:160px">Last exported</th><th style="width:90px"></th></tr></thead><tbody>
  ${D.reports.map((r) => `<tr><td class="b">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td style="text-align:right">${tg('lnk plain', 'Export')}</td></tr>`).join('')}</tbody></table></div>
</div>` };
  }

  const PANEL = { 'a:Engineering': 's03', 'a:Sales': 's03b', 'a:Operations': 's03c', 'a:all': 's03d', 'v:Engineering': 's05a', 'v:Sales': 's05b', 'v:all': 's05c' };
  function report(s, { only, manager = false, note = '' }) {
    const data = only ? VOL : ALL;
    const rows = manager ? data.rows.filter((r) => r.name === D.mgr.dept) : data.rows;
    const pid = (name) => (manager ? (name === D.mgr.dept ? 's07a' : '') : PANEL[(only ? 'v:' : 'a:') + name] || '');
    const lk = (txt, n, name) => (n > 0 && pid(name) ? nav('lnk', pid(name), txt) : txt);
    const rowsHtml = rows.map((r) => `<tr><td class="b">${r.name}</td><td class="n">${lk(r.leavers, r.leavers, r.name)}</td><td class="n">${r.avg}</td><td class="n">${lk(pct(r.rate), r.leavers, r.name)}</td></tr>`).join('');
    const t = data.total;
    const totHtml = manager ? '' : `<tr class="tot"><td>All departments</td><td class="n">${lk(t.leavers, t.leavers, 'all')}</td><td class="n">${t.avg}</td><td class="n">${lk(pct(t.rate), t.leavers, 'all')}</td></tr>`;
    const keepBtn = manager ? tg('btn pri', 'Keep on Home') : act('btn pri', 'keep', 'Keep on Home');
    return `<div class="pg"${manager && s.peeked ? ' data-peeked="1"' : ''}>
  ${manager ? tg('crumb lnk plain', `${ic('chevl', 16, 2)}Reports`) : nav('crumb lnk plain', 's01', `${ic('chevl', 16, 2)}Reports`)}
  <div style="display:flex;justify-content:space-between;align-items:center;height:40px"><h1>${manager ? 'Attrition for Sales' : 'Attrition by department'}</h1><div style="display:flex;gap:10px">${tg('btn sec', 'Export')}${keepBtn}</div></div>
  <div class="qbox"><b>Your question</b><span>${D.question}</span></div>
  <div class="ruleln">${only ? '<span class="pill">Voluntary leavers only</span>' : ''}<b>${D.period.short}.</b> ${ruleText(only)} ${manager ? tg('lnk', 'Change') : nav('lnk', 's04', 'Change')}</div>
  ${manager ? `<div class="note">${ic('tip', 18, 2)}<span>You can see your own department. Ask an owner for the rest.</span></div>` : ''}${note}
  <div class="card chartc"><div class="ct">${manager ? 'Attrition in Sales' : 'Attrition by department'}</div><div class="cs">Leavers as a percentage of average headcount, ${D.period.short}</div>${bars(rows, { w: 1100 })}</div>
  <div class="card tblc"><table><thead><tr><th style="width:44%">Department</th><th class="n">Leavers</th><th class="n">Average headcount</th><th class="n">Attrition</th></tr></thead><tbody>${rowsHtml}${totHtml}</tbody></table></div>
</div>`;
  }
  const s05Note = () => `<div class="note">${ic('tip', 18, 2)}<span>${noReasonEng} leaver in Engineering has no reason recorded and is not counted. ${tg('lnk', 'Add it on the profile')}</span></div>`;
  const reportBody = (s, rule) => (rule === 'voluntary' ? report(s, { only: 'Voluntary', note: s05Note() }) : report(s, { only: null }));

  function panelOverlay(s, dept, only, mgr) {
    const data = only ? VOL : ALL;
    const all = dept === 'all';
    const row = all ? { leavers: data.total.leavers, avg: data.total.avg, rate: data.total.rate, people: data.rows.flatMap((r) => r.people).sort((x, y) => dt(x.left) - dt(y.left)) } : data.rows.find((r) => r.name === dept);
    const n = row.leavers;
    const title = `${n === 1 ? '1 person' : n + ' people'} left ${all ? 'the company' : dept}${only ? ' voluntarily' : ''} between ${D.period.long}`;
    const back = mgr ? 's07' : reportOf(s.rule);
    return `<div class="panel" role="dialog" aria-modal="true" aria-labelledby="pnl-h" tabindex="-1">
  <div class="top"><h2 id="pnl-h">${title}</h2>${nav('closeb', back, 'Close')}</div>
  <div class="eq"><b>${n}</b> ${only ? 'voluntary ' : ''}${n === 1 ? 'leaver' : 'leavers'} &divide; <b>${row.avg}</b> average headcount = <b>${pct(row.rate)}</b> attrition</div>
  <div class="sub" style="font-size:13px;margin-top:10px;line-height:20px">${ruleText(only)}</div>
  <div class="pl"><div class="hd"><span>Person</span><span>Left on</span><span>Service</span><span>Reason</span></div>
  ${row.people.map((L) => `<div class="it"><div class="pn">${img(L.photo, 40)}<div><b>${L.name}</b><span>${all ? L.title + ', ' + L.dept : L.title}</span></div></div><div class="c">${dshort(L.left)}</div><div class="c">${service(L)}</div><div><span class="rc ${L.reason === 'No reason recorded' ? 'r-No' : 'r-' + L.reason}">${L.reason}</span>${L.reason === 'No reason recorded' ? `<div style="margin-top:4px;font-size:13px">${tg('lnk', 'Add it on the profile')}</div>` : ''}</div></div>`).join('')}
  </div>
  <div class="sub" style="font-size:13px;margin-top:16px;border-top:1px solid var(--line);padding-top:14px;line-height:20px">Showing ${n === 1 ? 'the 1 leaver' : 'all ' + n + ' leavers'} counted in this figure. Reasons come from the leaving reason on each profile.${only ? ' Leavers with another reason are not counted under this rule.' : ''}</div>
</div>`;
  }
  const PANELS = {
    s03: ['Engineering', null], s03b: ['Sales', null], s03c: ['Operations', null], s03d: ['all', null],
    s05a: ['Engineering', 'Voluntary'], s05b: ['Sales', 'Voluntary'], s05c: ['all', 'Voluntary'], s07a: ['Sales', null],
  };
  function dimDiv(to) { return `<div class="dim" data-act="nav" data-to="${to}"></div>`; }

  function reportScreen(s) {
    return { active: 'Reports', page: reportBody(s, s.rule) };
  }
  function panelScreen(s) {
    const [dept, only] = PANELS[s.screen];
    const mgr = s.screen === 's07a';
    const page = mgr ? report(s, { only: null, manager: true }) : reportBody(s, only ? 'voluntary' : 'all');
    const p = panelOverlay(s, dept, only, mgr);
    const back = mgr ? 's07' : reportOf(s.rule);
    return { active: 'Reports', who: mgr ? D.mgr : D.me, page, overlay: dimDiv(back) + p };
  }
  function s04(s) {
    const draftData = dataOf(s.draft), now = dataOf(s.rule);
    const back = reportOf(s.rule);
    const rad = (val, label) => act('rad' + (s.draft === val ? ' on' : ''), 'pick', `<i></i>${label}`, ` data-val="${val}" role="radio" aria-checked="${s.draft === val}"`);
    const overlay = `${dimDiv(back)}<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mdl-h" tabindex="-1">
  <div style="display:flex;justify-content:space-between;align-items:center"><h2 id="mdl-h">Change the rule</h2>${nav('closeb', back, 'Close')}</div>
  <div class="fld"><div class="lb">Period</div>${tg('sel', `<span>${D.period.short}</span>${ic('chevd', 16)}`)}</div>
  <div class="fld"><div class="lb">Who counts as a leaver</div><div role="radiogroup" aria-label="Who counts as a leaver">${rad('all', 'All leavers')}${rad('voluntary', 'Voluntary only')}</div></div>
  <div class="fld"><div class="lb">Contractors</div>${tg('rad', '<span class="cbx"></span>Count contractors')}</div>
  <div class="prev"><div class="bg">${pct(draftData.total.rate)}</div><div class="tx">${draftData.total.leavers} leavers, average headcount ${draftData.total.avg}<span>Now: ${pct(now.total.rate)} with ${now.total.leavers} leavers</span></div></div>
  <div class="mact">${act('btn pri', 'apply', 'Apply rule')}${nav('btn sec', back, 'Cancel')}</div>
</div>`;
    return { active: 'Reports', page: reportBody(s, s.rule), overlay };
  }
  function s07(s) {
    return { active: 'Reports', who: D.mgr, page: report(s, { only: null, manager: true }) };
  }
  function s06(s) {
    const kr = s.keptRule || 'voluntary';
    const d = dataOf(kr);
    const sub = kr === 'voluntary' ? 'Voluntary leavers only. Contractors are not counted. ' : `${ruleText(null)} `;
    const toast = s.fresh ? `<div class="toast"><span class="ok">${ic('check', 12, 3)}</span>Report kept on Home</div>` : '';
    return { active: 'Home', page: `<div class="hbody"><div class="under"></div>${bannerHtml('Helen')}${toast}
  <div class="cards">${homeCards3()}
  <div class="hc" style="height:404px">${cardHead('ins', 'Attrition by department, last 6 months', tg('dm', ic('dots', 18, 2.6), ' aria-label="Card menu"'))}
    <div class="sub" style="font-size:13px;line-height:19px;margin-top:8px">${sub}<span style="white-space:nowrap">${D.period.short}.</span></div>
    <div class="big" style="margin-top:10px">${pct(d.total.rate)}</div><div class="cmp">${d.total.leavers} leavers, average headcount ${d.total.avg}</div>
    <div class="mini">${d.rows.map((r) => `<div class="mrow"><span>${r.name}</span><div class="tk"><div class="bar" style="width:${(r.rate / 15) * 100}%"></div></div><span class="v">${pct(r.rate)}</span></div>`).join('')}</div>
    <div style="margin-top:14px;font-size:14px">${act('lnk', 'open', 'Open report')}</div></div>
  </div></div>` };
  }

  const BUILD = { r01, r02, s01, s02: reportScreen, s05: reportScreen, s04, s06, s07, s03: panelScreen, s03b: panelScreen, s03c: panelScreen, s03d: panelScreen, s05a: panelScreen, s05b: panelScreen, s05c: panelScreen, s07a: panelScreen };

  function renderScreen(s) {
    gid = 0;
    const o = BUILD[s.screen](s);
    const who = o.who || D.me;
    const overlay = o.overlay || '';
    return `${side(s, o.active, who)}<div class="main"><div class="sc"><div class="mi">${o.page}</div></div><div class="sbar" aria-hidden="true"><i></i></div>${overlay}</div>`;
  }

  // ---------- state machine (pure) ----------
  // state: { screen, asked, rule, draft, kept, keptRule, fresh, history[] }
  //   asked: the question has been asked. rule: the leaver rule in force ('all' | 'voluntary').
  //   draft: the choice in the rule form before Apply rule. kept, keptRule: a report is kept on Home, with the rule it had.
  //   peeked: the manager has opened the Sales panel (s07a), so the manager's view has nothing left to point at.
  //   fresh: the visitor has just pressed Keep on Home (the confirmation shows on that Home only).
  const SCREENS = ['r01', 'r02', 's01', 's02', 's03', 's03b', 's03c', 's03d', 's04', 's05', 's05a', 's05b', 's05c', 's06', 's07', 's07a'];
  const initial = () => ({ screen: 's01', asked: false, rule: 'all', draft: 'all', kept: false, keptRule: null, fresh: false, peeked: false, history: [] });
  const canGoBack = (s) => s.history.length > 0;
  const snap = (s) => { const { history, ...rest } = s; return rest; };
  // what a screen needs to be honest when a jump lands on it
  function implied(id, over) {
    switch (id) {
      case 'r01': return { kept: false, keptRule: null, fresh: false };
      case 's01': return { asked: false, rule: 'all', draft: 'all' };
      case 's02': case 's03': case 's03b': case 's03c': case 's03d': return { asked: true, rule: 'all', draft: 'all' };
      case 's04': return { asked: true, rule: 'all', draft: 'voluntary' };
      case 's05': case 's05a': case 's05b': case 's05c': return { asked: true, rule: 'voluntary', draft: 'voluntary' };
      case 's06': { const kr = over && over.keptRule === 'all' ? 'all' : 'voluntary'; return { asked: true, rule: kr, draft: kr, kept: true, keptRule: kr, fresh: true }; }
      case 's07a': return { peeked: true };
      default: return {};
    }
  }
  const preset = (id, over) => {
    if (SCREENS.indexOf(id) < 0) return null;
    return { ...initial(), ...implied(id, over), ...(over && over.asked && id !== 's01' ? { asked: true } : {}), ...(over && over.peeked && id === 's07' ? { peeked: true } : {}), screen: id, history: id === 's01' ? [] : ['s01'] };
  };
  const push = (s, to) => ({ ...s, ...to, history: s.history.concat([snap(s)]) });

  const NEXT = {
    s02: ['s03', 's03b', 's03c', 's03d', 's04', 's01'],
    s05: ['s05a', 's05b', 's05c', 's04', 's01'],
  };
  function canNav(s, to) {
    const sc = s.screen, r = s.rule;
    if (SCREENS.indexOf(to) < 0 || sc === to) return false;
    if (sc === 's02' || sc === 's05') return r === (sc === 's02' ? 'all' : 'voluntary') && NEXT[sc].indexOf(to) >= 0;
    if (sc === 's03' || sc === 's03b' || sc === 's03c' || sc === 's03d') return r === 'all' && to === 's02';
    if (sc === 's05a' || sc === 's05b' || sc === 's05c') return r === 'voluntary' && to === 's05';
    if (sc === 's04') return to === reportOf(r);
    if (sc === 's07') return to === 's07a';
    if (sc === 's07a') return to === 's07';
    return false;
  }
  function next(s, a) {
    if (!a || typeof a !== 'object') return s;
    switch (a.type) {
      case 'nav': {
        if (!canNav(s, a.to)) return s;
        return push(s, { screen: a.to, fresh: false, draft: a.to === 's04' ? s.rule : s.draft, peeked: s.peeked || a.to === 's07a' });
      }
      case 'ask': {
        if (s.screen !== 's01') return s;
        return push(s, { screen: reportOf(s.rule), asked: true, fresh: false });
      }
      case 'pick': {
        if (s.screen !== 's04' || (a.val !== 'all' && a.val !== 'voluntary') || s.draft === a.val) return s;
        return { ...s, draft: a.val };
      }
      case 'apply': {
        if (s.screen !== 's04') return s;
        return push(s, { screen: reportOf(s.draft), rule: s.draft, fresh: false });
      }
      case 'keep': {
        if ((s.screen !== 's02' || s.rule !== 'all') && (s.screen !== 's05' || s.rule !== 'voluntary')) return s;
        return push(s, { screen: 's06', kept: true, keptRule: s.rule, fresh: true });
      }
      case 'open': {
        if (s.screen !== 's06' || !s.kept || !s.keptRule) return s;
        return push(s, { screen: reportOf(s.keptRule), rule: s.keptRule, draft: s.keptRule, asked: true, fresh: false });
      }
      case 'side': {
        const to = isMgr(s.screen) ? (a.item === 'reports' ? 's07' : null) : (a.item === 'home' || a.item === 'people' || a.item === 'reports' ? sideTarget(s, a.item) : null);
        if (!to || to === s.screen) return s;
        return push(s, { screen: to, fresh: false });
      }
      case 'go': {
        if (SCREENS.indexOf(a.screen) < 0) return s;
        const n = { ...s, ...implied(a.screen, a), screen: a.screen };
        if (JSON.stringify(snap(n)) === JSON.stringify(snap(s))) return s;
        n.history = n.screen === s.screen ? s.history : s.history.concat([snap(s)]);
        return n;
      }
      case 'back': {
        if (!s.history.length) return s;
        return { ...s.history[s.history.length - 1], history: s.history.slice(0, -1) };
      }
      case 'restart': return initial();
      default: return s;
    }
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, canGoBack, SCREENS, HEIGHTS, heightOf, D, ALL, VOL, pct };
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

  let st = preset(params.get('screen') || 's01', { keptRule: params.get('rule'), asked: params.get('asked') === '1', peeked: params.get('peeked') === '1' }) || initial();
  let toastTimer = 0;
  let typing = false, typeTimer = 0, typeEnd = 0;

  const designH = () => (staticMode ? heightOf(st) : 900);
  // the report under a panel or the form is the same page, so keep its scroll position when moving between them
  const groupOf = (x) => {
    const id = x.screen;
    if (isMgr(id)) return 'mgr';
    if (id === 's02' || id === 's03' || id === 's03b' || id === 's03c' || id === 's03d') return 'all';
    if (id === 's05' || id === 's05a' || id === 's05b' || id === 's05c') return 'voluntary';
    if (id === 's04') return x.rule;
    return id;
  };
  const isOverlay = (x) => x.screen === 's04' || !!PANELS[x.screen];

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
    if (over <= 1 || view.querySelector('.panel, .modal')) { bar.classList.remove('on'); return; }
    bar.classList.add('on');
    const track = bar.clientHeight;
    const th = Math.max(40, track * sc.clientHeight / sc.scrollHeight);
    const i = bar.firstChild;
    i.style.height = th + 'px';
    i.style.top = (sc.scrollTop / over) * (track - th) + 'px';
  }

  function paint(changed, focusMode, prev) {
    const ae = doc.activeElement;
    const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act ? '[data-act="' + ae.dataset.act + '"]' + (ae.dataset.val ? '[data-val="' + ae.dataset.val + '"]' : '') + (ae.dataset.to ? '[data-to="' + ae.dataset.to + '"]' : '') : '';
    const sameGroup = !!prev && groupOf(prev) === groupOf(st);
    const fade = changed && !noMotion() && view.firstChild && !(sameGroup && isOverlay(st));
    let ghost = null;
    const oldSc = view.querySelector('.sc');
    const oldTop = oldSc ? oldSc.scrollTop : 0;
    if (fade) {
      ghost = doc.createElement('div');
      ghost.className = 'scr ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      ghost.innerHTML = view.innerHTML;
      ghost.style.setProperty('--H', view.style.getPropertyValue('--H'));
      const gSc = ghost.querySelector('.sc');
      if (oldSc && gSc) gSc.scrollTop = oldTop;
    }
    view.className = 'scr';
    view.setAttribute('data-screen', st.screen);
    view.style.setProperty('--H', heightOf(st) + 'px');
    rootEl.style.setProperty('--sh', designH() + 'px');
    view.innerHTML = renderScreen(st);
    if (changed && !noMotion()) { void view.offsetWidth; view.classList.add('a-screen'); }
    if (ghost) {
      scaler.insertBefore(ghost, ptoast);
      win.setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 220);
    }
    fit();
    const sc = view.querySelector('.sc');
    if (sc) {
      sc.scrollTop = sameGroup ? oldTop : 0;
      sc.addEventListener('scroll', updateBar, { passive: true });
    }
    updateBar();
    if (keep) {
      const el = view.querySelector(keep);
      if (el) { el.focus({ preventScroll: true }); return; }
    }
    if (focusMode === 'move') {
      const target = view.querySelector('[role="dialog"]') || view;
      target.focus({ preventScroll: true });
    }
  }

  function post() {
    if (!framed) return;
    try { win.parent.postMessage(snapshot(st), win.location.origin); } catch (e) { /* origin not postable */ }
  }

  function cancelTyping() {
    if (typeTimer) { win.clearInterval(typeTimer); typeTimer = 0; }
    if (typeEnd) { win.clearTimeout(typeEnd); typeEnd = 0; }
    typing = false;
  }

  function dispatch(action, user) {
    cancelTyping();
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    const changed = st.screen !== prev.screen;
    paint(changed, user ? (changed ? 'move' : 'keep') : '', prev);
    if (changed || canGoBack(st) !== canGoBack(prev)) post();
  }

  // the question types itself into the field over about a second, then the answer opens
  function ask(user) {
    if (typing || st.screen !== 's01') return;
    const inp = view.querySelector('.inp');
    const qt = inp && inp.querySelector('.qt');
    if (st.asked || noMotion() || !qt) { dispatch({ type: 'ask' }, user); return; }
    typing = true;
    inp.classList.add('typing');
    const full = D.question;
    let i = 0;
    qt.textContent = '';
    typeTimer = win.setInterval(() => {
      i += 1;
      qt.textContent = full.slice(0, i);
      if (i >= full.length) {
        win.clearInterval(typeTimer);
        typeTimer = 0;
        typeEnd = win.setTimeout(() => { typeEnd = 0; typing = false; dispatch({ type: 'ask' }, user); }, 280);
      }
    }, Math.round(1000 / full.length));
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
    if (typing) return;
    const a = t.dataset.act;
    if (a === 'toast') showToast();
    else if (a === 'ask') ask(true);
    else dispatch({ type: a, to: t.dataset.to, val: t.dataset.val, item: t.dataset.item }, true);
  });

  doc.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || typing) return;
    if (st.screen === 's04') { e.preventDefault(); dispatch({ type: 'nav', to: reportOf(st.rule) }, true); }
    else if (PANELS[st.screen]) { e.preventDefault(); dispatch({ type: 'nav', to: st.screen === 's07a' ? 's07' : reportOf(st.rule) }, true); }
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
  paint(false, '', null);
  post();
})(typeof window !== 'undefined' ? window : globalThis);
