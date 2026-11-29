/* Concept prototype: check this fee. Unsolicited concept for the Fresha business app, not affiliated with Fresha.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data, written once. Everything below is invented except the fee terms. ----------
  const D = {
    fee: { pct: 20, min: 4 },
    day: 'Wed 16 Dec', month: 'December 2026', emptyMonth: 'November 2026',
    team: [
      { n: 'Marcus', i: 'M', c: '#fdbd6f' }, { n: 'Tomas', i: 'T', c: '#a8e0f6' }, { n: 'Elif', i: 'E', c: '#f8a2e6' },
    ],
    appts: [
      { id: 'daniel', who: 'Daniel', svc: 'Haircut', price: 45, start: '10:30', mins: 45, col: 0, c: 'teal', fee: true },
      { who: 'Jade', svc: 'Cut and style', start: '10:00', mins: 45, col: 2, c: 'lime' },
      { id: 'omar', who: 'Omar', svc: 'Beard trim', price: 35, start: '11:30', mins: 45, col: 1, c: 'blue', fee: true },
      { id: 'ravi', who: 'Ravi', svc: 'Skin fade', price: 38, start: '12:30', mins: 45, col: 1, c: 'lilac', fee: false },
      { who: 'Sam', svc: 'Haircut', start: '13:00', mins: 45, col: 0, c: 'orange' },
      { id: 'kofi', who: 'Kofi', svc: 'Line-up', price: 15, start: '14:00', mins: 30, col: 2, c: 'pink', fee: true },
      { who: 'Ines', svc: 'Haircut', start: '15:00', mins: 45, col: 0, c: 'lilac' },
      { who: 'Leo', svc: 'Beard trim', start: '14:30', mins: 30, col: 1, c: 'orange' },
    ],
    trail: {
      daniel: { source: 'Fresha marketplace', booked: 'Sun 6 Dec', steps: [['Searched the marketplace for a haircut near Dalston', 'Sun 6 Dec, 19:40'], ['Opened your profile', 'Sun 6 Dec, 19:42'], ['Booked a haircut for Wed 16 Dec', 'Sun 6 Dec, 19:48']] },
      omar: { source: 'Fresha marketplace', booked: 'Mon 7 Dec', steps: [['Searched the marketplace for a beard trim near Dalston', 'Mon 7 Dec, 18:12'], ['Opened your profile', 'Mon 7 Dec, 18:14'], ['Booked a beard trim for Wed 16 Dec', 'Mon 7 Dec, 18:19']] },
      ravi: { source: 'Your booking link', booked: 'Mon 7 Dec', steps: [['Opened your Instagram profile', 'Mon 7 Dec, 21:05'], ['Tapped your booking link', 'Mon 7 Dec, 21:06'], ['Booked a skin fade for Wed 16 Dec', 'Mon 7 Dec, 21:11']] },
    },
    extra: {
      priya: { who: 'Priya', svc: 'Haircut', price: 45, when: 'Mon 21 Dec' },
      hana: { who: 'Hana', svc: 'Haircut', price: 45, when: 'Fri 18 Dec', source: 'Added by you' },
    },
    q: {
      sent: 'Mon 14 Dec, 11:20', by: 'Mon 21 Dec', decided: 'Tue 15 Dec, 09:40',
      reasons: ['They were my client before I joined Fresha', 'I sent them my booking link', 'They booked by phone and I added it'],
      pick: 0, note: 'Omar has been coming to me since 2019.',
    },
    clock: { cal: '09:41', detail: '09:44', q: '11:18', sent: '11:21', ans: '09:42', list: '09:50' },
    avCol: { daniel: '#6cd7cc', omar: '#a8e0f6', ravi: '#b7afff', kofi: '#f8a2e6', priya: '#fdbd6f', hana: '#d9e58e' },
    // heights of the static pictures, in dp. Static mode draws a screen at its full height.
    heights: { s01: 780, s02: 1117, s02b: 1117, s03: 982, s04: 929, s05: 1157, s06a: 1133, s06b: 1263, s07: 1201, s08: 780 },
  };

  // every fee worked out from the price, the percentage and the minimum
  const gbp = (n) => '£' + n.toFixed(2);
  const feeOf = (price) => { const raw = Math.round(price * D.fee.pct) / 100; return { raw, fee: Math.max(raw, D.fee.min), minApplies: raw < D.fee.min }; };
  const A = {};
  D.appts.forEach((a) => { if (a.id) A[a.id] = a; });
  const F = { daniel: feeOf(A.daniel.price), omar: feeOf(A.omar.price), kofi: feeOf(A.kofi.price), priya: feeOf(D.extra.priya.price) };
  // what the fee on Omar's appointment is right now, from the flag
  const omarFee = (omar) => (omar === 'removed' ? 0 : F.omar.fee);
  const feesFor = (omar) => ({ daniel: F.daniel.fee, omar: omarFee(omar), kofi: F.kofi.fee });
  const totalFor = (omar) => { const f = feesFor(omar); return f.daniel + f.omar + f.kofi; };
  const countFor = (omar) => { const f = feesFor(omar); return [f.daniel, f.omar, f.kofi].filter((n) => n > 0).length; };
  const TOTAL_OPEN = totalFor('open');
  const TOTAL_REMOVED = totalFor('removed');
  const endTime = (a) => { const p = a.start.split(':').map(Number); const t = p[0] * 60 + p[1] + a.mins; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  const mins = (s) => { const p = s.split(':').map(Number); return p[0] * 60 + p[1]; };

  // ---------- icons ----------
  const I = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', chev: '<path d="m6 9 6 6 6-6"/>', chevr: '<path d="m9 6 6 6-6 6"/>', back: '<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>',
    tag: '<path d="M3.5 12.4V4.6c0-.6.5-1.1 1.1-1.1h7.8l8.1 8.1c.5.5.5 1.2 0 1.7l-7.4 7.4c-.5.5-1.2.5-1.7 0z"/><circle cx="8.2" cy="8.2" r="1.2"/>',
    smiley: '<circle cx="12" cy="12" r="8.6"/><path d="M8.4 13.8a4.6 4.6 0 0 0 7.2 0M9.3 9.6h.1M14.7 9.6h.1"/>',
    grid: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.6"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.6"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.6"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', kebab: '<path d="M12 5.5h.1M12 12h.1M12 18.5h.1"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    sliders: '<path d="M6 4v16M12 4v16M18 4v16M4 9h4M10 14h4M16 8h4"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', dots: '<path d="M5 12h.1M12 12h.1M19 12h.1"/>', tick: '<path d="m6 12.5 4 4 8-9"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>', user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    store: '<path d="M4 9.5 5.5 5h13L20 9.5M4 9.5a2.6 2.6 0 0 0 5.3 0 2.6 2.6 0 0 0 5.4 0 2.6 2.6 0 0 0 5.3 0M5.5 12.5V19h13v-6.5"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 1.5"/>',
  };
  const ic = (n, s = 20, sw = 1.8, st = '') => `<svg class="ic" viewBox="0 0 24 24" style="width:${s}px;height:${s}px;${st}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  // ---------- parts. Everything a person can tap carries data-act ----------
  const nowhere = 'data-act="nowhere"';
  const status = (t, inv) => `<div class="sb${inv ? ' inv' : ''}" aria-hidden="true"><span>${t}</span><span class="r"><span class="sig"><i></i><i></i><i></i><i></i></span><span class="bat"><i></i></span></span></div>`;
  const stick = (inner) => `<div class="stick">${inner}</div>`;
  const cbtn = (icon, act, label, sw = 2, size = 18) => `<button type="button" class="ib" data-act="${act}" aria-label="${label}">${ic(icon, size, sw)}</button>`;
  // a div that behaves as a button: Enter and Space work, see the key handler below
  const btnDiv = (cls, act, inner, extra = '') => `<div class="${cls}" role="button" tabindex="0" data-act="${act}"${extra}>${inner}</div>`;
  const COL = { teal: 'var(--teal)', blue: 'var(--blue)', lilac: 'var(--lilac)', pink: 'var(--pink)', orange: 'var(--orange)', lime: 'var(--lime)' };
  const HOUR = 100, START = 10, END = 16;

  const GO_CARD = { daniel: 'daniel', ravi: 'ravi', omar: 'omar' };
  const calendar = () => {
    const hours = [];
    for (let h = START; h < END; h++) hours.push(`<div class="hr" style="top:${(h - START) * HOUR}px"><span>${h > 12 ? h - 12 : h}:00<br>${h >= 12 ? 'pm' : 'am'}</span></div><div class="hr half" style="top:${(h - START) * HOUR + HOUR / 2}px"></div>`);
    const colW = (360 - 40) / 3;
    const vls = [0, 1, 2].map((i) => `<i class="vl" style="left:${40 + i * colW}px"></i>`).join('');
    const aps = D.appts.map((a) => {
      const top = (mins(a.start) - START * 60) / 60 * HOUR + 2, h = a.mins / 60 * HOUR - 3;
      const left = 40 + a.col * colW + 3, w = colW - 6;
      let mk = '';
      if (a.id && a.fee !== undefined) {
        mk = a.mins <= 30 ? '' : '<span class="mark">New client</span>';
        if (a.fee && a.id === 'daniel') mk += `<span class="mark fee">Fee ${gbp(F.daniel.fee)}</span>`;
      }
      const small = a.mins <= 30 || a.id === 'daniel';
      const dot = a.id && a.mins <= 30 ? '<span class="dot" role="img" aria-label="New client"></span>' : '';
      const inner = `${dot}<div class="t">${a.start} - ${endTime(a)}</div>
      <div class="n">${a.who}${small ? ` <span style="font-weight:500;font-size:10px">${a.svc}</span>` : ''}</div>
      ${small ? '' : `<div class="s">${a.svc}</div>`}
      ${mk ? `<div class="mk">${mk}</div>` : ''}`;
      return btnDiv('ap', GO_CARD[a.id] || 'nowhere', inner, ` style="top:${top}px;left:${left}px;width:${w}px;height:${h}px;background:${COL[a.c]}"`);
    }).join('');
    return `<div class="cal">${hours.join('')}${vls}${aps}</div>`;
  };
  const calHead = () => `${status(D.clock.cal)}
  <div class="chead"><button type="button" class="ib" data-act="menu" aria-label="Menu">${ic('menu', 22, 1.9)}</button><button type="button" class="date" ${nowhere}>${D.day}${ic('chev', 15, 2.2)}</button><span class="sp"></span><button type="button" class="ib" ${nowhere} aria-label="Filters">${ic('sliders', 20, 1.8)}</button><button type="button" class="ib" ${nowhere} aria-label="Notifications">${ic('bell', 20, 1.8)}</button><button type="button" class="me" ${nowhere} aria-label="Your account">BK</button></div>
  <div class="team">${D.team.map((m) => `<div class="m"><div class="av" style="background:${m.c}">${m.i}</div><div class="nm">${m.n}</div></div>`).join('')}</div>`;

  const trailBlock = (k, nofee) => {
    const T = D.trail[k];
    return `<div class="card"><h3>How they found you</h3>
    <div class="src"><span>Client source</span><b>${T.source}</b></div>
    <div class="trail">${T.steps.map((s, i) => `<div class="stp"><span class="dot${i === 2 ? ' last' : ''}">${ic(i === 0 ? (nofee ? 'user' : 'search') : i === 1 ? (nofee ? 'link' : 'store') : 'tick', 12, 2.4)}</span><div><div class="w">${s[0]}</div><div class="when">${s[1]}</div></div></div>`).join('')}</div></div>`;
  };
  // bottom tab bar. The calendar icon carries today's date (Mon 14 Dec). Tabs that are not prototyped show the toast.
  // calAct: what the calendar tab does here. moreAct: what More does here.
  const calTab = `<svg class="ic" viewBox="0 0 24 24" style="width:26px;height:26px" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I.cal}<text x="12" y="17.6" text-anchor="middle" font-size="7.4" font-weight="700" font-family="Hanken Grotesk, sans-serif" fill="currentColor" stroke="none">14</text></svg>`;
  const tabbar = (on, calAct, moreAct) => `<nav class="tabbar" aria-label="Main">`
    + `<button type="button" class="tb${on === 'cal' ? ' on' : ''}" data-act="${calAct}" aria-label="Calendar"${on === 'cal' ? ' aria-current="page"' : ''}>${calTab}</button>`
    + `<button type="button" class="tb" ${nowhere} aria-label="Sales">${ic('tag', 26, 1.6)}</button>`
    + `<button type="button" class="plus" ${nowhere} aria-label="Add">${ic('plus', 24, 2)}</button>`
    + `<button type="button" class="tb" ${nowhere} aria-label="Clients">${ic('smiley', 26, 1.6)}</button>`
    + `<button type="button" class="tb${on === 'more' ? ' on' : ''}" data-act="${moreAct}" aria-label="More"${on === 'more' ? ' aria-current="page"' : ''}>${ic('grid', 26, 1.6)}</button></nav>`;
  // the appointment top: the coloured status band (sticky) with the date at left, the status pill at right and X at the top right
  const apTop = (clk) => stick(`<div class="band">${status(clk, true)}<div class="bx"><button type="button" class="xb" data-act="close" aria-label="Close">${ic('x', 24, 1.8)}</button></div>
  <div class="brow"><button type="button" class="bd" ${nowhere}>${D.day}${ic('chev', 18, 2.2)}</button><button type="button" class="bst" ${nowhere}>Confirmed${ic('chev', 15, 2)}</button></div></div>`);
  const apBody = (k) => {
    const a = A[k];
    return `<div class="card cli"><div class="a"><div class="tt">${a.who}</div><div class="mt">First booking with you</div><div>${k === 'ravi' ? '<span class="chipn none">New client</span>' : '<span class="chipn">New Fresha client</span>'}</div></div><div class="ini" style="background:${D.avCol[k]}">${a.who[0]}</div></div>
  <div class="card dt"><span>${ic('cal', 20, 1.6)}${D.day}</span><span>${ic('clock', 20, 1.6)}${a.start} - ${endTime(a)}</span></div>
  <h2 class="svch">Services</h2>
  <div class="svcrow"><div class="a svc" style="border-color:${COL[a.c]}"><div class="tt">${a.svc}</div><div class="mt">${a.start} · ${a.mins} min · ${D.team[a.col].n}</div></div><div class="rt">${gbp(a.price)}</div></div>`;
  };
  // bottom action bar: total, then kebab (the old More options control), Checkout and Save, all outside the prototype
  const abar = (k) => `<div class="abar"><div class="atot"><span>Total</span><span>${gbp(A[k].price)}</span></div><div class="abtns">${btnDiv('btn out kb', 'nowhere', ic('kebab', 22, 3), ' aria-label="More options"')}${btnDiv('btn out', 'nowhere', 'Checkout')}${btnDiv('btn', 'nowhere', 'Save')}</div></div>`;
  // form and list page header: back arrow at left, X at right when the page has one
  const formTop = (clk, closeAct) => stick(`${status(clk)}<div class="fbar">${cbtn('back', 'back', 'Back', 1.8, 24)}${closeAct ? cbtn('x', closeAct, 'Close', 1.8, 24) : ''}</div>`);
  const lnkRow = (act, title, small) => btnDiv('lnk', act, `<div class="tx"><span>${title}</span>${small ? `<small>${small}</small>` : ''}</div>${ic('chevr', 18, 2)}`);

  const S = {};

  // s01: the day view, new clients marked
  S.s01 = () => `${calHead()}${calendar()}${tabbar('cal', 'keep', 'nowhere')}`;

  // s02 and s02b: an appointment with its fee still open. Daniel's row shows the toast, Omar's goes to s04.
  const openFeeScreen = (k, askAct) => `${apTop(D.clock.detail)}${apBody(k)}
  <div class="card fee"><div class="feehd"><h3>New client fee</h3><span class="amt">${gbp(F[k].fee)}</span></div>
    <div class="sum">${D.fee.pct}% of ${gbp(A[k].price)}, charged once. Their next visits are free.</div>
    <div class="sum small">Charged to your business wallet on ${D.day}, when the appointment is completed.</div>
    ${lnkRow(askAct, 'This client was already mine', 'Ask for this fee to be checked')}</div>
  ${trailBlock(k)}
  <div class="foot">Fees are only charged when a new client books through the marketplace. Returning clients are always free.</div>
  ${abar(k)}`;
  S.s02 = () => openFeeScreen('daniel', 'nowhere');
  S.s02b = () => openFeeScreen('omar', 'ask');

  // s03: a new client with no fee
  S.s03 = () => `${apTop(D.clock.detail)}${apBody('ravi')}
  <div class="card"><div class="feehd"><h3>New client fee</h3><span class="pillst nofee">${ic('tick', 12, 2.8)}No fee</span></div>
    <div class="sum">They booked through your link, so there is no marketplace fee.</div></div>
  ${trailBlock('ravi', true)}
  <div class="foot">Bookings that come from your own link, your Instagram or your website do not carry a new client fee.</div>
  ${abar('ravi')}`;

  // s04: this client was already mine. The reasons and the note are drawn, not inputs.
  const reasons = D.q.reasons.map((r, i) => `<div class="reason${i === D.q.pick ? ' on' : ''}" role="radio" aria-checked="${i === D.q.pick ? 'true' : 'false'}" tabindex="0" data-act="${i === D.q.pick ? 'keep' : 'nowhere'}"><span class="radio"></span>${r}</div>`).join('');
  // the X does the same job as Cancel, so it uses the cancel action
  S.s04 = () => formTop(D.clock.q, 'cancel') + `<h1 class="fttl">Check this fee</h1>
  <div class="card pick"><div class="ini" style="background:${D.avCol.omar}">O</div><div class="a"><div class="tt">Omar · ${A.omar.svc}</div><div class="mt">${D.day}, ${A.omar.start} · ${gbp(A.omar.price)}</div></div><div class="rt">${gbp(F.omar.fee)}</div></div>
  <div class="sect big">This client was already mine</div>
  <div style="padding:2px 20px 0" role="radiogroup" aria-label="Reason">${reasons}</div>
  <div class="flabel">Add a note (optional)</div>
  <div style="padding:0 20px"><div class="field" role="button" tabindex="0" data-act="nowhere" aria-label="Add a note">${D.q.note}</div></div>
  <div class="card soft"><h3>What happens next</h3><div class="next">
    <div class="it"><span class="n">1</span><span>Your fee of ${gbp(F.omar.fee)} is put on hold now. You will not be charged for it while we look.</span></div>
    <div class="it"><span class="n">2</span><span>We check how Omar found you and reply by ${D.q.by}.</span></div>
    <div class="it"><span class="n">3</span><span>You see the answer on the appointment, with the reason.</span></div></div></div>
  <div class="btnrow">${btnDiv('btn', 'send', 'Send for checking')}${btnDiv('btn out', 'cancel', 'Cancel')}</div>`;

  // s05: being checked. The pill and the hold line arrive just after the screen.
  const omarTrailCard = () => trailBlock('omar');
  S.s05 = () => `${apTop(D.clock.sent)}${apBody('omar')}
  <div class="card fee"><div class="feehd"><h3>New client fee</h3><span class="amt">${gbp(F.omar.fee)}</span></div>
    <div style="margin-top:8px"><span class="pillst wait arrive-1">${ic('clock', 13, 2.2)}Being checked</span></div>
    <div class="sum arrive-2">You will not be charged for this while we look.</div>
    <div class="sumbox"><div class="r"><span>Sent</span><span>${D.q.sent}</span></div><div class="r"><span>You will hear by</span><span>${D.q.by}</span></div><div class="r"><span>Your reason</span><span style="text-align:right;max-width:170px">${D.q.reasons[D.q.pick]}</span></div></div>
    ${lnkRow('answer', 'See the answer', 'Expected by ' + D.q.by)}</div>
  ${omarTrailCard()}
  ${abar('omar')}`;

  // s06a: fee removed. s06b: the fee stays.
  S.s06a = () => `${apTop(D.clock.ans)}${apBody('omar')}
  <div class="card fee"><div class="feehd"><h3>New client fee</h3><span class="amt"><s>${gbp(F.omar.fee)}</s> <span class="zero">${gbp(0)}</span></span></div>
    <div style="margin-top:8px"><span class="pillst ok">${ic('tick', 13, 2.6)}Fee removed</span></div>
    <div class="sum">We removed this fee. Your note and your records show Omar was your client before you joined Fresha.</div>
    <div class="sumbox"><div class="r"><span>Decided</span><span>${D.q.decided}</span></div><div class="r"><span>Your fees for December</span><span data-count>${gbp(TOTAL_OPEN)} to ${gbp(TOTAL_REMOVED)}</span></div></div>
    ${lnkRow('fees', 'See fees this month')}</div>
  ${omarTrailCard()}
  ${abar('omar')}`;
  S.s06b = () => `${apTop(D.clock.ans)}${apBody('omar')}
  <div class="card fee"><div class="feehd"><h3>New client fee</h3><span class="amt">${gbp(F.omar.fee)}</span></div>
    <div style="margin-top:8px"><span class="pillst stay">The fee stays</span></div>
    <div class="sum">We checked and the fee stays. Omar found you on the marketplace and he was not in your client list when he booked.</div>
    <div class="sumbox"><div class="r" style="font-weight:700"><span>What the decision rested on</span></div>
      <div class="r"><span>How they found you</span><span>Marketplace</span></div>
      <div class="r"><span>Booked online on</span><span>${D.trail.omar.booked}</span></div>
      <div class="r"><span>In your client list at booking</span><span>No</span></div></div>
    <div class="sum small">${gbp(F.omar.fee)} is charged to your business wallet on ${D.day}, when the appointment is completed. Decided ${D.q.decided}.</div>
    ${lnkRow('nowhere', 'Talk to Fresha Support', 'If you still disagree')}</div>
  ${omarTrailCard()}
  ${abar('omar')}`;

  // s07: fees this month. Omar's row follows the flag. Totals are worked out from the data.
  const avc = (k, ini) => `<div class="ini" style="background:${D.avCol[k]}">${ini}</div>`;
  const frow = (act, k, ini, title, line1, line2, rt, extra, role) => {
    const inner = `${avc(k, ini)}<div class="a"><div class="tt">${title}</div><div class="mt">${line1}<br>${line2}</div>${extra || ''}</div><div class="rt">${rt}</div>`;
    return role === false ? `<div class="frow" data-act="${act}">${inner}</div>` : btnDiv('frow', act, inner);
  };
  const omarRow = (omar) => {
    const mt1 = `${D.day} · ${gbp(A.omar.price)} · ${D.fee.pct}% of ${gbp(A.omar.price)}`;
    const title = `Omar · ${A.omar.svc}`;
    const rt = `<b>${gbp(omarFee(omar))}</b>`;
    if (omar === 'checking') return frow('omar', 'omar', 'O', title, mt1, D.trail.omar.source, rt, `<span class="pillst wait">${ic('clock', 13, 2.2)}Being checked</span>`);
    if (omar === 'removed') return frow('omar', 'omar', 'O', title, mt1, D.trail.omar.source, `<span class="was"><s>${gbp(F.omar.fee)}</s></span>${rt}`, `<span class="pillst ok">${ic('tick', 13, 2.6)}Fee removed</span>`);
    if (omar === 'stays') return frow('omar', 'omar', 'O', title, mt1, D.trail.omar.source, rt, '<span class="pillst stay">The fee stays</span>');
    // open: the row opens the appointment (s02b), the link goes straight to the check (s04)
    return frow('omar', 'omar', 'O', title, mt1, D.trail.omar.source, rt, `<button type="button" class="q" data-act="ask">Ask for a check</button>`, false);
  };
  S.s07 = (omar) => {
    const o = OMAR.indexOf(omar) >= 0 ? omar : 'open';
    const n = countFor(o);
    return formTop(D.clock.list) + `
  <div class="pgh"><h1>New client fees</h1><button type="button" class="month" data-act="month">${D.month}${ic('chev', 14, 2.4)}</button></div>
  <div class="hero"><div class="k">${D.month}</div><div class="v">${gbp(totalFor(o))}</div>
    <div class="d">${n} new client ${n === 1 ? 'fee' : 'fees'}, all due on ${D.day}. ${D.fee.pct}% of the price, minimum ${gbp(D.fee.min)}.</div>
    <div class="split"><div><b>${gbp(F.priya.fee)}</b> expected from later bookings</div></div></div>
  <div class="sect">Fees</div>
  <div class="lcard">${frow('daniel', 'daniel', 'D', `Daniel · ${A.daniel.svc}`, `${D.day} · ${gbp(A.daniel.price)} · ${D.fee.pct}% of ${gbp(A.daniel.price)}`, D.trail.daniel.source, `<b>${gbp(F.daniel.fee)}</b>`)}
  ${omarRow(o)}
  ${frow('nowhere', 'kofi', 'K', `Kofi · ${A.kofi.svc}`, `${D.day} · ${gbp(A.kofi.price)} · ${D.fee.pct}% is ${gbp(F.kofi.raw)}, minimum ${gbp(D.fee.min)}`, 'Fresha marketplace', `<b>${gbp(F.kofi.fee)}</b>`)}</div>
  <div class="sect">Still to come</div>
  <div class="lcard">${frow('nowhere', 'priya', 'P', `${D.extra.priya.who} · ${D.extra.priya.svc}`, `${D.extra.priya.when} · ${gbp(D.extra.priya.price)} · ${D.fee.pct}% of ${gbp(D.extra.priya.price)}`, 'Fresha marketplace', `<b>${gbp(F.priya.fee)}</b><span>expected</span>`)}</div>
  <div class="sect">New clients with no fee</div>
  <div class="lcard">${frow('ravi', 'ravi', 'R', `Ravi · ${A.ravi.svc}`, `${D.day} · ${gbp(A.ravi.price)}`, D.trail.ravi.source, `<b>${gbp(0)}</b><span>No fee</span>`)}
  ${frow('nowhere', 'hana', 'H', `${D.extra.hana.who} · ${D.extra.hana.svc}`, `${D.extra.hana.when} · ${gbp(D.extra.hana.price)}`, D.extra.hana.source, `<b>${gbp(0)}</b><span>No fee</span>`)}</div>
  ${tabbar('more', 'back', 'keep')}`;
  };

  // s08: no fees yet
  S.s08 = () => formTop(D.clock.list) + `
  <div class="fill8"><div class="pgh"><h1>New client fees</h1><button type="button" class="month" data-act="month">${D.emptyMonth}${ic('chev', 14, 2.4)}</button></div>
  <div class="empty"><div class="blob" style="font:700 40px var(--sans)" aria-hidden="true">£</div><h2>No new client fees in ${D.emptyMonth.split(' ')[0]}</h2>
    <p>When a new client books through the marketplace, the fee shows here before the appointment, with how they found you.</p>
    <p>New clients who book through your own link show here too, with no fee.</p>
    <div style="margin-top:26px;display:flex;justify-content:center">${btnDiv('btn out sm', 'december', 'See ' + D.month.split(' ')[0])}</div></div></div>
  ${tabbar('more', 'back', 'keep')}`;

  // ---------- state machine (pure) ----------
  const SCREENS = ['s01', 's02', 's02b', 's03', 's04', 's05', 's06a', 's06b', 's07', 's08'];
  const OMAR = ['open', 'checking', 'removed', 'stays'];
  const initial = () => ({ screen: 's01', omar: 'open', history: [] });
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const omarOf = (s) => (OMAR.indexOf(s.omar) >= 0 ? s.omar : 'open');
  // a jump from the page sets the flag the screen needs. The other screens leave it alone.
  const GO_FLAG = { s02b: 'open', s04: 'open', s05: 'checking', s06a: 'removed', s06b: 'stays' };
  // the screen Omar's row or card opens, by flag
  const OMAR_OPENS = { open: 's02b', checking: 's05', removed: 's06a', stays: 's06b' };
  // action type -> { from screen: to screen }. Anything else is a no-op.
  const T = {
    daniel: { s01: 's02', s07: 's02' },
    ravi: { s01: 's03', s07: 's03' },
    menu: { s01: 's07' },
    close: { s02: 's01', s02b: 's01', s03: 's01' },
    back: { s07: 's01', s08: 's01' },
    ask: { s07: 's04', s02b: 's04' },
    send: { s04: 's05' },
    answer: { s05: 's06a' },
    fees: { s06a: 's07' },
    month: { s07: 's08', s08: 's07' },
    december: { s08: 's07' },
  };
  // actions that also set the flag
  const SETS = { send: 'checking', answer: 'removed' };

  const canGoBack = (s) => s.screen !== 's01' || (Array.isArray(s.history) && s.history.length > 0);

  // move to a screen with a flag. Nothing changed means the same object comes back.
  function moveTo(s, screen, omar, pushed) {
    if (screen === s.screen && omar === s.omar) return s;
    const hist = Array.isArray(s.history) ? s.history : [];
    return { screen, omar, history: screen === s.screen ? hist : hist.concat(pushed || s.screen) };
  }

  function next(s, a) {
    if (!s || typeof s.screen !== 'string' || !a || typeof a.type !== 'string') return s;
    const omar = omarOf(s);
    if (a.type === 'go') {
      if (SCREENS.indexOf(a.screen) < 0) return s;
      // a jump to s04 counts as coming from s07, so Back and Cancel return there
      return moveTo(s, a.screen, has(GO_FLAG, a.screen) ? GO_FLAG[a.screen] : omar, a.screen === 's04' ? 's07' : undefined);
    }
    if (a.type === 'restart') {
      const i = initial();
      return s.screen === i.screen && s.omar === i.omar && Array.isArray(s.history) && s.history.length === 0 ? s : i;
    }
    if (a.type === 'omar') return s.screen === 's07' || s.screen === 's01' ? moveTo(s, OMAR_OPENS[omar], omar) : s;
    const hist = Array.isArray(s.history) ? s.history : [];
    // s04: Back and Cancel return to the screen it was opened from, s02b or s07
    if ((a.type === 'back' || a.type === 'cancel') && s.screen === 's04') {
      const from = hist[hist.length - 1];
      return moveTo(s, from === 's02b' || from === 's07' ? from : 's07', omar);
    }
    // s05, s06a, s06b: Close returns to s01 when the flow started there, otherwise s07
    if (a.type === 'close' && (s.screen === 's05' || s.screen === 's06a' || s.screen === 's06b')) {
      let hub = 's07';
      for (let i = hist.length - 1; i >= 0; i--) { if (hist[i] === 's01' || hist[i] === 's07') { hub = hist[i]; break; } }
      return moveTo(s, hub, omar);
    }
    if (a.type === 'keep') return s; // the selected reason on s04 stays selected
    const row = has(T, a.type) ? T[a.type] : null;
    const to = row && has(row, s.screen) ? row[s.screen] : null;
    if (!to) return s;
    return moveTo(s, to, has(SETS, a.type) ? SETS[a.type] : omar);
  }

  const renderScreen = (id, omar) => (S[id] || S.s01)(omar);
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, canGoBack, snapshot, renderScreen, SCREENS, OMAR, data: D, totals: { open: TOTAL_OPEN, removed: TOTAL_REMOVED }, totalFor, countFor, timing: null };
  root.ConceptProto = api;

  // ---------- browser view ----------
  if (typeof document === 'undefined' || typeof window === 'undefined' || root !== window) return;

  const win = window;
  const doc = document;
  const params = new URLSearchParams(win.location.search);
  const framed = win.self !== win.top;
  const html = doc.documentElement;
  html.classList.add(framed ? 'framed' : 'standalone');
  const staticMode = params.get('static') === '1';
  if (staticMode) html.classList.add('static');
  const isStatic = () => staticMode || (win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const phone = doc.getElementById('phone');
  const scaler = doc.getElementById('scaler');
  const view = doc.getElementById('view');
  const toast = doc.getElementById('toast');

  // timings, in ms
  const TM = { fadeCleanup: 240, count: 500, countAfter: 560, toast: 1600 };
  api.timing = TM;

  const want = params.get('screen');
  const wantOmar = params.get('omar');
  let st = initial();
  if (SCREENS.indexOf(want) >= 0) st = { screen: want, omar: 'open', history: [] };
  if (staticMode && OMAR.indexOf(wantOmar) >= 0) st.omar = wantOmar;

  const timers = new Set();
  let raf = 0, toastTimer = 0, cleanTimer = 0;
  const later = (fn, ms) => { const id = win.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  function stopMotion() {
    timers.forEach((id) => win.clearTimeout(id));
    timers.clear();
    if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
  }

  function fit() {
    const w = win.innerWidth, h = win.innerHeight;
    let s = 1, x = 0, y = 0;
    if (!staticMode) {
      if (framed) { s = Math.min(w / 360, h / 780); x = (w - 360 * s) / 2; y = (h - 780 * s) / 2; } else {
        s = Math.min(1, w / 360, h / 840);
        x = (w - 360 * s) / 2;
        y = Math.max(0, (h - 840 * s) / 2);
      }
    }
    html.style.setProperty('--s', String(s));
    html.style.setProperty('--x', x + 'px');
    html.style.setProperty('--y', y + 'px');
  }

  function post() {
    if (!framed) return;
    try { win.parent.postMessage(snapshot(st), win.location.origin); } catch (e) { /* origin not postable (file://) */ }
  }

  // s06a: the old fee strikes through and 0.00 arrives (CSS), then the December line counts down from the old total to the new one
  function runCount(layer) {
    const el = layer.querySelector('[data-count]');
    if (!el) return;
    const from = TOTAL_OPEN, to = TOTAL_REMOVED;
    el.textContent = gbp(from) + ' to ' + gbp(from);
    later(() => {
      const t0 = win.performance.now();
      // Time is read here, not taken from the frame callback: inside an iframe that argument can be on another clock.
      const frame = () => {
        raf = 0;
        const t = Math.min(1, Math.max(0, (win.performance.now() - t0) / TM.count));
        const e = 1 - (1 - t) * (1 - t);
        el.textContent = gbp(from) + ' to ' + gbp(from + (to - from) * e);
        if (t < 1) raf = win.requestAnimationFrame(frame);
        else el.textContent = gbp(from) + ' to ' + gbp(to);
      };
      raf = win.requestAnimationFrame(frame);
    }, TM.countAfter);
    // A browser can hold back animation frames in a frame it treats as hidden. The end figure is set on a timer as well,
    // so the line never stays on the old total.
    later(() => {
      if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
      el.textContent = gbp(from) + ' to ' + gbp(to);
    }, TM.countAfter + TM.count + 250);
  }

  function startMotion(layer) {
    if (st.screen === 's06a') runCount(layer);
  }

  // ----- painting -----
  // kind: 'fade' (new layer fades in over the old one), 'inplace' (same screen, markup swapped)
  function paint(kind, user) {
    stopMotion();
    if (cleanTimer) { win.clearTimeout(cleanTimer); cleanTimer = 0; }
    Array.prototype.forEach.call(view.querySelectorAll('.scr.out'), (n) => n.remove());
    const live = !isStatic();
    const old = view.querySelector('.scr');
    const hadFocus = !!(old && old.contains(doc.activeElement));
    let layer;
    if (kind === 'inplace' && old) {
      const top = old.scrollTop;
      layer = old;
      layer.setAttribute('data-screen', st.screen);
      layer.innerHTML = renderScreen(st.screen, st.omar);
      layer.scrollTop = top;
    } else {
      layer = doc.createElement('div');
      layer.className = 'scr' + (live ? ' live' : '');
      layer.setAttribute('data-screen', st.screen);
      layer.tabIndex = -1;
      layer.innerHTML = renderScreen(st.screen, st.omar);
      if (old && live && kind === 'fade') {
        old.classList.add('out');
        old.setAttribute('inert', '');
        old.setAttribute('aria-hidden', 'true');
        layer.classList.add('fade-in');
        view.appendChild(layer);
        cleanTimer = win.setTimeout(() => { cleanTimer = 0; old.remove(); }, TM.fadeCleanup);
      } else {
        if (old) old.remove();
        view.appendChild(layer);
      }
      layer.scrollTop = 0;
    }
    phone.setAttribute('data-screen', st.screen);
    phone.setAttribute('data-omar', st.omar);
    if (staticMode) {
      // static pictures are drawn at their full height, as in the PNGs
      const h = (D.heights[st.screen] || 780) + 'px';
      phone.style.height = h;
      scaler.style.height = h;
    }
    if (live) startMotion(layer);
    if ((user || hadFocus) && kind !== 'inplace') layer.focus({ preventScroll: true });
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    if (st.screen === prev.screen) { paint('inplace', user); return; }
    paint('fade', user);
    post();
  }

  function showToast() {
    toast.textContent = 'Not part of this prototype';
    toast.classList.add('show');
    if (toastTimer) win.clearTimeout(toastTimer);
    toastTimer = win.setTimeout(() => { toast.classList.remove('show'); toastTimer = 0; }, TM.toast);
  }

  phone.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !phone.contains(t) || t.closest('.scr.out')) return;
    const act = t.getAttribute('data-act');
    if (act === 'nowhere') {
      if (toast.classList.contains('show')) { toast.classList.remove('show'); void toast.offsetWidth; }
      showToast();
    } else dispatch({ type: act }, true);
  });

  // cards, rows and drawn options are divs, so Enter and Space work like a click
  phone.addEventListener('keydown', (e) => {
    const t = e.target;
    const r = t && t.getAttribute ? t.getAttribute('role') : null;
    if ((e.key === 'Enter' || e.key === ' ') && (r === 'button' || r === 'radio') && t.tagName !== 'BUTTON') {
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
  });

  win.addEventListener('resize', fit);
  fit();
  paint('none', false);
  post();
})(typeof window !== 'undefined' ? window : globalThis);
