/* Concept prototype: how far it can fall. Unsolicited concept for lending against investments, not affiliated with Monument Bank.
   Every rule, rate and figure is invented. Screen templates are ported from the static build (gen.mjs), sums stay in code.
   The state machine is a pure function, next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data, written once. Every figure below is invented. ----------
  const B = {
    portfolio: 320000, savings: 60000,
    borrowCap: 0.50,      // most you can borrow, share of portfolio
    noticeAt: 0.60,       // we write to you when the loan passes this share
    actionAt: 0.75,       // you must act when the loan passes this share
    loan: 144000, minLoan: 25000,
    rate: 0.064, workingDays: 5,
    bank: 'Linked bank account ending 4417',
    noticeFall: 0.28, actionFall: 0.42, tryFall: 0.20,
    axisLow: 140000,      // bottom of the bar in portfolio value
  };
  const gbp = (n) => '£' + (Number.isInteger(n) ? n.toLocaleString('en-GB') : n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const pct = (x, d) => (x * 100).toFixed(d || 0) + '%';
  const r2 = (n) => Math.round(n * 100) / 100;
  const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dlong = (d) => `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const dshort = (d) => `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const addWD = (d, n) => { const x = new Date(d); while (n > 0) { x.setUTCDate(x.getUTCDate() + 1); if (x.getUTCDay() % 6) n--; } return x; };

  const maxLoan = B.portfolio * B.borrowCap;                       // 160,000
  const D = Object.assign({}, B, {
    maxLoan,
    available: maxLoan - B.loan,                                   // 16,000
    ltv: B.loan / B.portfolio,                                     // 45%
    monthly: r2(B.loan * B.rate / 12),                             // 768
    noticeLevel: B.loan / B.noticeAt,                              // 240,000
    actionLevel: B.loan / B.actionAt,                              // 192,000
  });
  D.noticeRoom = B.portfolio - D.noticeLevel;                      // 80,000
  D.noticeRoomPct = D.noticeRoom / B.portfolio;                    // 25%
  D.actionRoom = B.portfolio - D.actionLevel;                      // 128,000
  D.actionRoomPct = D.actionRoom / B.portfolio;                    // 40%
  const stopOf = (f) => { const v = Math.round(B.portfolio * (1 - f)); return { fall: f, value: v, ltv: B.loan / v, toNotice: v - D.noticeLevel, toAction: v - D.actionLevel }; };
  D.stops = { a: stopOf(0), b: stopOf(B.tryFall), c: stopOf(B.noticeFall), d: stopOf(B.actionFall) };
  const st = D.stops;
  st.a.zone = st.b.zone = 'fine'; st.c.zone = 'notice'; st.d.zone = 'act';
  D.repayTarget = Math.round(st.d.value * B.noticeAt);             // the loan must be 111,360
  D.repay = B.loan - D.repayTarget;                                // 32,640
  D.savingsAfter = B.savings - D.repay;                            // 27,360
  D.monthlyAfter = r2(D.repayTarget * B.rate / 12);                // 593.92
  D.monthlySaved = r2(D.monthly - D.monthlyAfter);                 // 174.08
  D.addInvest = Math.round(D.noticeLevel - st.d.value);            // 54,400
  D.afterNoticeLevel = D.repayTarget / B.noticeAt;                 // 185,600
  D.afterActionLevel = D.repayTarget / B.actionAt;                 // 148,480
  D.afterActionRoom = st.d.value - D.afterActionLevel;             // 37,120
  D.afterActionRoomPct = D.afterActionRoom / st.d.value;           // 20%
  D.fallDay = new Date(Date.UTC(2026, 11, 11));                    // Friday 11 December: notice
  D.actDay = new Date(Date.UTC(2026, 11, 14));                     // Monday 14 December: action
  D.deadline = addWD(D.actDay, B.workingDays);                     // Monday 21 December
  D.total = B.savings + B.portfolio;                               // 380,000, s01 total balance
  const must = (c, m) => { if (!c) throw new Error('sum check failed: ' + m); };
  must(D.maxLoan === 160000 && D.available === 16000 && D.ltv === 0.45 && D.monthly === 768, 'basics');
  must(D.noticeLevel === 240000 && D.actionLevel === 192000 && D.noticeRoom === 80000 && D.actionRoom === 128000, 'levels');
  must(st.c.value === 230400 && st.d.value === 185600 && st.b.value === 256000, 'stops');
  must(D.repayTarget === 111360 && D.repay === 32640 && D.savingsAfter === 27360 && D.addInvest === 54400, 'repay');
  must(D.afterActionRoom === 37120, 'after room');
  must(D.total === 380000, 'total');

  // ---------- icons ----------
  const I = {
    back: '<path d="M20 12H4.5M10.5 5.5 4 12l6.5 6.5"/>', chev: '<path d="m9 5 7 7-7 7"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-4 3.5-5.5 7-5.5s6.2 1.5 7 5.5"/>',
    tick: '<path d="m5.5 12.5 4.5 4.5 8.5-9.5"/>',
    home: '<path d="M3.5 10.6 12 3.8l8.5 6.8V20.5h-6v-5.8h-5v5.8h-6z" fill="currentColor" stroke="none"/>',
    contact: '<path d="M3.8 4.3h16.4v12.2h-7.4L9 20v-3.5H3.8z"/><circle cx="12" cy="8.6" r="1.9"/><path d="M8.6 13.6c.7-1.5 1.9-2.2 3.4-2.2s2.7.7 3.4 2.2"/>',
    layers: '<path d="M12 3.8 3.5 8.2 12 12.6l8.5-4.4z"/><path d="m3.5 12.2 8.5 4.4 8.5-4.4"/><path d="m3.5 16.2 8.5 4.4 8.5-4.4"/>',
  };
  const ic = (n, s, sw, stl) => `<svg class="ic" viewBox="0 0 24 24" style="width:${s || 20}px;height:${s || 20}px;${stl || ''}" fill="none" stroke="currentColor" stroke-width="${sw || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
  // account illustrations (own drawing, in the public screenshots' two colours)
  const TL = '#00505a', N = '#cfc7ae';
  const PIC = {
    isa: `<svg class="pic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="9" r="6.5" fill="${TL}"/><text x="20" y="12.2" font-size="9" text-anchor="middle" fill="#fff" font-family="Georgia">£</text><path d="M3 31c5-4 9-6 14-6h9l7-3 3 3-9 6H12l-8 2z" fill="${N}"/></svg>`,
    easy: `<svg class="pic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="10" r="6.5" fill="${TL}"/><text x="20" y="13.2" font-size="9" text-anchor="middle" fill="#fff" font-family="Georgia">£</text><path d="M5 36 8 20l6 8 2 8zM35 36l-3-16-6 8-2 8z" fill="${N}"/></svg>`,
    ltd: `<svg class="pic" viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="12" width="34" height="22" fill="none" stroke="${TL}" stroke-width="2"/><rect x="21" y="18" width="9" height="10" fill="${TL}"/><text x="9" y="29" font-size="10" fill="${TL}" font-family="Georgia" font-weight="700">£</text><rect x="6" y="8" width="20" height="6" fill="${TL}"/></svg>`,
    fixed: `<svg class="pic" viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="8" width="34" height="28" fill="${N}"/><path d="M8 4v6M14 4v6M20 4v6M26 4v6M32 4v6" stroke="${TL}" stroke-width="2"/><text x="20" y="31" font-size="18" text-anchor="middle" fill="${TL}" font-family="Georgia" font-weight="700">27</text></svg>`,
    notice: `<svg class="pic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="${N}"/><path d="M20 20V4a16 16 0 0 1 16 16z" fill="${TL}"/></svg>`,
    invest: `<svg class="pic" viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="24" width="7" height="12" fill="${N}"/><rect x="15" y="16" width="7" height="20" fill="${N}"/><rect x="26" y="6" width="7" height="30" fill="${TL}"/><path d="M4 18 15 10l9 5 12-11" fill="none" stroke="${TL}" stroke-width="2"/></svg>`,
    borrow: `<svg class="pic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="15" cy="14" r="9" fill="${TL}"/><text x="15" y="18" font-size="12" text-anchor="middle" fill="#fff" font-family="Georgia">£</text><path d="M4 36V28l8-2h10l8-3 5 4-12 9z" fill="${N}"/></svg>`,
  };

  // ---------- parts. Everything a person can press carries data-act ----------
  const btn = (act, cls, label, extra) => `<div class="btn${cls ? ' ' + cls : ''}" role="button" tabindex="0" data-act="${act}"${extra || ''}>${label}</div>`;
  const clock = (t) => `<div class="sb" aria-hidden="true"><span>${t}</span><span class="r"><span class="sig"><i></i><i></i><i></i><i></i></span><span>5G</span><span class="bat"><i></i></span></span></div>`;
  const back = (act) => `<div class="back" role="button" tabindex="0" data-act="${act || 'nowhere'}" aria-label="Back">${ic('back', 24, 1.8)}</div>`;
  const prof = (cls) => `<div class="prof${cls ? ' ' + cls : ''}" role="button" tabindex="0" data-act="nowhere" aria-label="Profile">${ic('user', 20, 1.8)}</div>`;
  const topbar = (backAct, noProf) => `<div class="top">${back(backAct)}${noProf ? '<div></div>' : prof()}</div>`;
  const head = (time, backAct) => `<div class="stick">${clock(time)}${topbar(backAct, true)}</div>`;
  const foot = (t) => `<div class="foot">${t || 'Concept design. Every figure on this screen is invented and is not an offer.'}</div>`;
  // home account card (as on the real home): name, balance under it, set left, chevron on the name line
  const acc = (name, bal, act) => `<div class="acc" role="button" tabindex="0" data-act="${act || 'nowhere'}"><div class="nm">${name}${bal ? `<span class="bal">${bal}</span>` : ''}</div><span class="cv">${ic('chev', 16, 2)}</span></div>`;
  const rowItem = (pic, name, sub, right, act) => `<div class="row" role="button" tabindex="0" data-act="${act || 'nowhere'}">${pic}<div class="nm">${name}${sub ? `<small>${sub}</small>` : ''}</div>${right || ''}${ic('chev', 16, 2)}</div>`;

  // the zone bar. One component, portfolio value on the axis from £320,000 down to the axis low.
  const axisTop = B.portfolio, axisLow = B.axisLow;
  const pos = (v) => Math.min(100, Math.max(0, (axisTop - v) / (axisTop - axisLow) * 100));
  const zbar = ({ loan, value, mark = true }) => {
    const nl = loan / B.noticeAt, al = loan / B.actionAt;
    const pn = pos(nl), pa = pos(al);
    const zones = [['fine', 0, pn, 'Fine'], ['notice', pn, pa, 'We write to you'], ['act', pa, 100, 'Act']].filter((z) => z[2] > z[1]);
    const bar = zones.map((z) => `<div class="z ${z[0]}" style="width:${(z[2] - z[1]).toFixed(2)}%"></div>`).join('');
    const pv = pos(value);
    const mcls = pv < 14 ? 'l0' : pv > 86 ? 'r0' : '';
    const mlabel = mark ? `<div class="lbls" style="height:30px;margin:0 0 10px"><div class="lb ${mcls}" data-p="mlbl" style="left:${pv}%"><b>${gbp(value)}</b>${mark === 'today' ? 'today' : 'portfolio'}</div></div>` : '';
    const lb = (v, lbl, p, c) => `<div class="lb ${c || ''}" style="left:${p}%"><b>${gbp(v)}</b>${lbl}</div>`;
    const under = `<div class="lbls">${nl <= axisTop && nl >= axisLow ? lb(nl, 'we write', pn, (pa - pn < 24 || pn > 86) ? 'r0' : '') : ''}${al >= axisLow && al <= axisTop ? lb(al, 'you act', pa, pa > 86 ? 'r0' : '') : ''}</div>`;
    return `<div class="zb">${mlabel}<div style="position:relative"><div class="bar">${bar}</div>${mark ? `<div class="mk" data-p="mk" style="left:${pv}%"><i style="top:-3px;height:28px"></i></div>` : ''}</div>${under}</div>`;
  };
  const legend = (loan) => `<div class="legend">
  <div class="lg"><i style="background:var(--fine)"></i><div><b>Above ${gbp(loan / B.noticeAt)}</b><br><span>Fine. Nothing to do.</span></div></div>
  <div class="lg"><i style="background:var(--notice)"></i><div><b>${gbp(loan / B.noticeAt)} down to ${gbp(loan / B.actionAt)}</b><br><span>We write to you. You do not need to do anything.</span></div></div>
  <div class="lg"><i style="background:var(--act)"></i><div><b>Below ${gbp(loan / B.actionAt)}</b><br><span>You need to act within ${B.workingDays} working days: repay part of the loan or add investments.</span></div></div></div>`;

  const money = (n) => { const s = n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); const p = s.split('.'); return `£${p[0]}<span class="dec">.${p[1]}</span>`; };
  // the coloured account header. The status bar and top bar sit in .stick so they can stay in place, the rest is the header body.
  const hdr = ({ time, backGo, name, sub, big, rate, stats, state, tag }) => `<div class="stick hdrhead ${state || ''}">${clock(time)}${topbar(backGo)}</div>
  <div class="hdr ${state || ''}"><div class="meta"><b>${name}</b>${sub}</div><div class="big">${big}</div><div class="rate">${rate}</div>${tag ? `<div class="tl"><span class="tagline">${tag}</span></div>` : ''}
  <div class="stats">${stats.map((s) => `<div>${s[0]}<b>${s[1]}</b></div>`).join('')}</div></div>`;

  const S = {};

  // s01 home with the offer. Follows the real home: teal header with a centred total, one card per account held,
  // Discover more with the promo card, and the tab bar. Home is the current tab, the other tabs show the toast.
  const pence = (n) => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const tabs = () => `<nav class="tabs" aria-label="Main"><div class="tab on" aria-current="page">${ic('home', 24)}Home</div><div class="tab" role="button" tabindex="0" data-act="nowhere">${ic('contact', 24, 1.6)}Contact us</div><div class="tab" role="button" tabindex="0" data-act="nowhere">${ic('layers', 24, 1.6)}More</div></nav>`;
  S.s01 = () => `<div class="stick hdrhead">${clock('09:41')}<div class="top">${prof()}<div></div></div></div>
  <div class="homehd"><div class="tb">Total balance</div><div class="tot">${money(D.total)}</div></div>
  <div class="sec home">Savings accounts</div>
  <div class="accs">${acc('Easy Access Savings', pence(B.savings))}</div>
  <div class="sec home">Investments</div>
  <div class="accs">${acc('Investments', pence(B.portfolio))}</div>
  <div class="sec home">Discover more</div>
  <div class="promo" role="button" tabindex="0" data-act="borrow"><div class="nm">Borrow against your investments<small>Up to ${gbp(D.maxLoan)} without selling.</small></div><div class="art">${PIC.borrow}</div></div>
  <div class="foot ontab">Concept design. Every figure on this screen is invented and is not an offer.</div>
  ${tabs()}`;

  // s02 what you can borrow
  const knobPct = (v) => (v - B.minLoan) / (D.maxLoan - B.minLoan) * 100;
  S.s02 = () => `${head('09:41', 'back')}
  <h1 class="h1 sm">What you can borrow</h1>
  <div class="lede">Choose an amount from ${gbp(B.minLoan)} to ${gbp(D.maxLoan)}.</div>
  <div class="card" style="padding-bottom:26px">
    <div class="amount" data-amount>${gbp(B.loan)}</div>
    <div class="track still" role="button" tabindex="0" data-act="nowhere" aria-label="Loan amount"><div class="fill" style="width:${knobPct(B.loan)}%"></div><div class="knob" style="left:${knobPct(B.loan)}%"></div></div>
    <div class="range"><span>${gbp(B.minLoan)}</span><span>${gbp(D.maxLoan)}</span></div>
    <p class="center" style="margin-top:14px">${gbp(D.available)} of your limit stays available.</p>
  </div>
  <div class="card">
    <div class="drow"><div class="l">What it costs a month<small>${pct(B.rate, 1)} a year, variable. Interest only.</small></div><div class="v" data-monthly>${gbp(D.monthly)}</div></div>
    <div class="drow"><div class="l">What stays invested<small>You do not sell anything.</small></div><div class="v">${gbp(B.portfolio)}</div></div>
  </div>
  <div class="card">
    <h3>How far your portfolio can fall</h3>
    <p style="margin-top:4px">Your portfolio is worth ${gbp(B.portfolio)} today.</p>
    <div class="legend" style="margin:8px 0 14px">
      <div class="lg"><i style="background:var(--notice)"></i><div><b>If it falls ${gbp(D.noticeRoom)}, to ${gbp(D.noticeLevel)}</b><br><span>We write to you. You do not need to do anything.</span></div></div>
      <div class="lg"><i style="background:var(--act)"></i><div><b>If it falls ${gbp(D.actionRoom)}, to ${gbp(D.actionLevel)}</b><br><span>You need to act within ${B.workingDays} working days: repay part of the loan or add investments.</span></div></div>
    </div>
    <div data-zbar>${zbar({ loan: B.loan, value: B.portfolio, mark: 'today' })}</div>
  </div>
  <div class="risk"><b>Before you borrow</b>Your investments can fall as well as rise. If they fall far enough, we may ask you to repay part of the loan.</div>
  ${btn('review', '', 'Review')}
  ${foot()}`;

  // s03 review and draw down
  S.s03 = () => `${head('09:41', 'back')}
  <h1 class="h1 sm">Review your loan</h1>
  <div class="card">
    <div class="drow"><div class="l">Amount</div><div class="v">${gbp(B.loan)}</div></div>
    <div class="drow"><div class="l">Rate<small>Interest only. Paid monthly.</small></div><div class="v">${pct(B.rate, 1)} a year<small>variable</small></div></div>
    <div class="drow"><div class="l">Monthly interest</div><div class="v">${gbp(D.monthly)}</div></div>
    <div class="drow"><div class="l">We write to you<small>Nothing for you to do.</small></div><div class="v">below ${gbp(D.noticeLevel)}<small>a fall of ${gbp(D.noticeRoom)} (${pct(D.noticeRoomPct)})</small></div></div>
    <div class="drow"><div class="l">You need to act<small>Within ${B.workingDays} working days.</small></div><div class="v">below ${gbp(D.actionLevel)}<small>a fall of ${gbp(D.actionRoom)} (${pct(D.actionRoomPct)})</small></div></div>
  </div>
  <div class="sec" style="padding-top:2px">Where the money goes</div>
  <div class="opt pick" role="button" tabindex="0" data-act="nowhere"><div class="rad"></div><div class="nm">${B.bank.replace(' ending 4417', '')}<small>ending 4417</small></div></div>
  <div class="opt" role="button" tabindex="0" data-act="nowhere"><div class="rad"></div><div class="nm">Easy Access Savings<small>Your savings balance would rise to ${gbp(B.savings + B.loan)}</small></div></div>
  <div class="risk" style="margin-top:6px"><b>Please read this</b>Investments can fall as well as rise, so you could get back less than you put in. If your portfolio falls far enough, we may ask you to repay part of this loan. If you do not act in time, we may sell some of your investments to bring the loan back within the limit.</div>
  ${btn('confirm', '', 'Confirm and borrow ' + gbp(B.loan))}
  ${foot()}`;

  // s04 the loan, all fine
  S.s04 = () => `${hdr({ time: '09:41', backGo: 'back', name: 'Investment loan', sub: `${pct(B.rate, 1)} variable, interest only`, big: money(B.loan), rate: 'Loan balance', stats: [['Portfolio today', gbp(B.portfolio)], ['Monthly interest', gbp(D.monthly)]] })}
  <div style="height:16px"></div>
  <div class="card" style="margin-top:0">
    <span class="pill fine">All fine</span>
    <h2 style="margin-top:12px">Your portfolio can fall ${gbp(D.noticeRoom)} before we write to you</h2>
    <div style="margin-top:20px">${zbar({ loan: B.loan, value: B.portfolio, mark: 'today' })}</div>
    ${legend(B.loan)}
  </div>
  <div class="card">
    <div class="drow"><div class="l">Next payment<small>Interest only. Paid monthly.</small></div><div class="v">${gbp(D.monthly)}<small>on 1 January 2027</small></div></div>
    <div class="drow"><div class="l">Loan to value<small>The loan as a share of your portfolio.</small></div><div class="v" style="font-weight:500;font-size:13px">${pct(D.ltv)}</div></div>
  </div>
  ${btn('try-fall', '', 'Try a fall')}
  ${foot('Concept design. Every figure on this screen is invented and is not an offer. Tap Try a fall to see an example.')}`;

  // s05 try a fall: one template, four stops. Elements marked data-p are the ones that change between stops.
  const ORDER = ['a', 'b', 'c', 'd'];
  const STOP_SCREENS = ORDER.map((o) => 's05' + o);
  const AXIS = 0.5;
  const posS = (f) => f / AXIS * 100;
  const STOP_POS = ORDER.map((o) => posS(st[o].fall));             // 0, 40, 56, 84
  const stopTxt = {
    a: { pill: ['fine', 'All fine'], head: 'Today, nothing has fallen', next: 'Nothing to do.' },
    b: { pill: ['fine', 'Still fine'], head: 'A fall of 20% changes nothing for you', next: 'Nothing to do.' },
    c: { pill: ['notice', 'We write to you'], head: 'A fall of 28% means we write to you', next: 'You do not need to do anything.' },
    d: { pill: ['act', 'You need to act'], head: 'A fall of 42% means you must act', next: `Repay ${gbp(D.repay)} within ${B.workingDays} working days.` },
  };
  const roomTxt = (n) => n >= 0 ? `${gbp(n)} left` : `Passed by ${gbp(-n)}`;
  const stopLabel = (o) => o === 'a' ? 'Today' : pct(st[o].fall);
  const stopValueText = (o) => `${o === 'a' ? 'Today' : 'Down ' + pct(st[o].fall)}, ${gbp(st[o].value)}`;
  S.s05 = (k) => {
    const s = st[k], t = stopTxt[k], i = ORDER.indexOf(k);
    const ticks = ORDER.map((o, j) => `<div class="tick${st[o].fall <= s.fall ? ' on' : ''}" data-p="t${j}" style="left:${STOP_POS[j]}%"></div>`).join('');
    const lbls = ORDER.map((o, j) => `<div class="st${o === k ? ' on' : ''}" data-p="st${j}" role="button" tabindex="0" data-act="stop" data-n="${j}" aria-pressed="${o === k}" aria-label="${o === 'a' ? 'Today' : 'Down ' + pct(st[o].fall)}" style="position:absolute;left:${STOP_POS[j]}%;transform:translateX(-50%);top:0;white-space:nowrap">${stopLabel(o)}</div>`).join('');
    const nextLbl = k === 'a' ? 'Try a 20% fall' : k === 'b' ? 'Try a 28% fall' : k === 'c' ? 'See what we would send' : 'See what we would ask';
    return `${head('09:41', 'back')}
  <h1 class="h1 sm">Try a fall</h1>
  <div class="lede">Move the control to see what a fall would mean for your loan. This is an example, not a forecast.</div>
  <div class="card">
    <div class="k center" data-p="kick">${k === 'a' ? 'Portfolio today' : `Portfolio, down ${pct(s.fall)}`}</div>
    <div class="amount" data-p="amt" style="padding-bottom:6px">${gbp(s.value)}</div>
    <div class="track live-slider" style="margin-bottom:0"><div class="fill" data-p="fill" style="width:${STOP_POS[i]}%"></div>${ticks}<div class="knob" data-p="knob" role="slider" tabindex="0" aria-label="Fall in portfolio value" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${i}" aria-valuetext="${stopValueText(k)}" style="left:${STOP_POS[i]}%"></div></div>
    <div style="position:relative;height:20px;margin:16px 12px 0;font-size:12.5px;color:var(--mute)">${lbls}</div>
  </div>
  <div class="card">
    <span class="pill ${t.pill[0]}" data-p="pill">${t.pill[1]}</span>
    <h2 style="margin-top:12px;font-size:20px" data-p="head">${t.head}</h2>
    <div style="margin-top:18px">${zbar({ loan: B.loan, value: s.value })}</div>
    <div style="margin-top:12px">
      <div class="drow"><div class="l">Before we write to you</div><div class="v" data-p="r1">${roomTxt(s.toNotice)}</div></div>
      <div class="drow"><div class="l">Before you need to act</div><div class="v" data-p="r2">${roomTxt(s.toAction)}</div></div>
      <div class="drow"><div class="l">Loan to value<small>The loan as a share of your portfolio.</small></div><div class="v" data-p="r3" style="font-weight:500;font-size:13px">${pct(s.ltv, 1).replace('.0%', '%')}</div></div>
    </div>
    <p style="color:var(--ink);font-weight:700;margin-top:12px" data-p="next">${t.next}</p>
  </div>
  <div class="btn" role="button" tabindex="0" data-p="cta" data-act="next">${nextLbl}</div>
  ${btn('to-loan', 'link', 'Back to your loan')}
  ${foot('Example only. Markets can move by more or less than this.')}`;
  };
  ORDER.forEach((o) => { S['s05' + o] = () => S.s05(o); });

  // s06 notice
  S.s06 = () => `${hdr({ time: '09:41', backGo: 'back', name: 'Investment loan', sub: `${pct(B.rate, 1)} variable, interest only`, big: money(B.loan), rate: 'Loan balance', state: 'state-notice', tag: dshort(D.fallDay), stats: [['Portfolio now', gbp(st.c.value)], ['Fall in value', pct(st.c.fall)]] })}
  <div style="height:16px"></div>
  <div class="card">
    <span class="pill notice">No action needed</span>
    <h2 style="margin-top:12px">Your portfolio has fallen. You do not need to do anything.</h2>
    <p>Your portfolio is worth ${gbp(st.c.value)}, which is ${gbp(B.portfolio - st.c.value)} less than when you borrowed. We write to you when it is below ${gbp(D.noticeLevel)}.</p>
    <div style="margin-top:20px">${zbar({ loan: B.loan, value: st.c.value })}</div>
    <div class="drow" style="margin-top:12px;border-top:1px solid var(--line);padding-top:13px"><div class="l">Left before you need to act<small>You need to act if it falls below ${gbp(D.actionLevel)}.</small></div><div class="v">${gbp(st.c.toAction)}</div></div>
    <div class="drow"><div class="l">Loan to value<small>The loan as a share of your portfolio.</small></div><div class="v" style="font-weight:500;font-size:13px">${pct(st.c.ltv, 1)}</div></div>
  </div>
  <div class="sec" style="padding-top:2px">If you want more room</div>
  <div class="list"><div class="row" role="button" tabindex="0" data-act="nowhere"><div class="nm">Repay part of the loan<small>Choose any amount.</small></div>${ic('chev', 16, 2)}</div><div class="row" role="button" tabindex="0" data-act="nowhere"><div class="nm">Add to your portfolio<small>Move in cash or investments.</small></div>${ic('chev', 16, 2)}</div></div>
  ${btn('example', 'link', `Example: if it fell to ${gbp(st.d.value)}`, ' style="margin-top:12px"')}
  ${foot()}`;

  // s07 action needed
  S.s07 = () => `${hdr({ time: '09:41', backGo: 'back', name: 'Investment loan', sub: `${pct(B.rate, 1)} variable, interest only`, big: money(B.loan), rate: 'Loan balance', state: 'state-act', tag: dshort(D.actDay), stats: [['Portfolio now', gbp(st.d.value)], ['Fall in value', pct(st.d.fall)]] })}
  <div style="height:16px"></div>
  <div class="card" style="border-top:4px solid var(--act)">
    <span class="pill act">Action needed</span>
    <div class="k" style="margin-top:14px">Repay</div>
    <div style="font:600 40px/1.1 var(--serif)">${gbp(D.repay)}</div>
    <h3 style="margin-top:10px">by ${dlong(D.deadline)}</h3>
    <p>That is ${B.workingDays} working days from ${dlong(D.actDay)}. It brings your loan down to ${gbp(D.repayTarget)}, which is ${pct(B.noticeAt)} of your portfolio.</p>
  </div>
  <div class="sec" style="padding-top:2px">Ways to pay</div>
  <div class="opt pick" role="button" tabindex="0" data-act="pay-savings"><div class="nm"><span class="badge" style="margin:0 0 6px;display:inline-block">Quickest</span><br>From Easy Access Savings<small>The money is already with us. ${gbp(B.savings)} available, ${gbp(D.savingsAfter)} left.</small></div>${ic('chev', 16, 2)}</div>
  <div class="opt" role="button" tabindex="0" data-act="nowhere"><div class="nm">From your linked bank account<small>Ending 4417. Usually arrives the same day.</small></div>${ic('chev', 16, 2)}</div>
  <div class="opt" role="button" tabindex="0" data-act="nowhere"><div class="nm">Add investments<small>Worth ${gbp(D.addInvest)}, at today's prices.</small></div>${ic('chev', 16, 2)}</div>
  <div class="risk" style="margin-top:4px"><b>If nothing is done by ${dshort(D.deadline)}</b>We may sell some of your investments to bring the loan back to ${pct(B.noticeAt)}. We would write to you first. Selling could mean you lose money. The amount is worked out at today's prices and can change if prices move.</div>
  ${foot()}`;

  // s08 move from savings
  S.s08 = () => `${head('09:41', 'back')}
  <h1 class="h1 sm">Repay from savings</h1>
  <div class="card">
    <div class="k center">You repay</div>
    <div class="amount" style="padding-bottom:12px">${gbp(D.repay)}</div>
    <div class="drow"><div class="l">From</div><div class="v">Easy Access Savings</div></div>
    <div class="drow"><div class="l">Savings after</div><div class="v">${gbp(D.savingsAfter)}<small>now ${gbp(B.savings)}</small></div></div>
    <div class="drow"><div class="l">Loan after</div><div class="v">${gbp(D.repayTarget)}<small>now ${gbp(B.loan)}</small></div></div>
    <div class="drow"><div class="l">Interest after</div><div class="v">${gbp(D.monthlyAfter)} a month<small>now ${gbp(D.monthly)}</small></div></div>
  </div>
  <div class="card">
    <h3>This leaves no room</h3>
    <p style="margin-bottom:16px">After this repayment your loan will be ${pct(B.noticeAt)} of your portfolio, which is the level where we write to you. If your portfolio falls any further, we write to you again.</p>
    ${zbar({ loan: D.repayTarget, value: st.d.value })}
  </div>
  ${btn('repay', '', 'Repay ' + gbp(D.repay))}
  ${btn('cancel', 'link', 'Cancel')}
  ${foot()}`;

  // s09 back within the limit
  S.s09 = () => `<div class="stick">${clock('09:41')}<div class="top"><div></div><div></div></div></div>
  <div class="tickc">${ic('tick', 32, 2.6).replace('<path ', '<path pathLength="1" ')}</div>
  <h1 class="h1 sm center" style="padding-top:0;padding-bottom:6px">You repaid ${gbp(D.repay)}</h1>
  <div class="lede center">${dlong(D.actDay)}. Your loan is back within the limit.</div>
  <div class="card">
    <div class="drow"><div class="l">Loan</div><div class="v">${gbp(D.repayTarget)}</div></div>
    <div class="drow"><div class="l">Portfolio</div><div class="v">${gbp(st.d.value)}</div></div>
    <div class="drow"><div class="l">Interest<small>${pct(B.rate, 1)} a year, variable</small></div><div class="v">${gbp(D.monthlyAfter)} a month<small>down from ${gbp(D.monthly)}</small></div></div>
    <div class="drow"><div class="l">Savings left</div><div class="v">${gbp(D.savingsAfter)}</div></div>
  </div>
  <div class="card">
    <h3>What happens if it falls again</h3>
    <p style="margin-bottom:16px">Your loan is now ${pct(B.noticeAt)} of your portfolio, which is the level where we write to you. If your portfolio falls any further, we write to you again. You would need to act if it fell below ${gbp(D.afterActionLevel)}, a fall of ${gbp(D.afterActionRoom)} (${pct(D.afterActionRoomPct)}) from here.</p>
    ${zbar({ loan: D.repayTarget, value: st.d.value })}
  </div>
  ${btn('done', '', 'Done')}
  ${foot()}`;

  // ---------- state machine (pure) ----------
  // state: { screen, repaid, history }. history lists the screens left behind, oldest first, and is cleared by Restart.
  const SCREENS = ['s01', 's02', 's03', 's04', 's05a', 's05b', 's05c', 's05d', 's06', 's07', 's08', 's09'];
  const HEIGHTS = { s01: 780, s02: 1170, s03: 960, s04: 1100, s05a: 1010, s05b: 1010, s05c: 1010, s05d: 1010, s06: 1120, s07: 1130, s08: 950, s09: 960 };
  const HISTORY_MAX = 50;
  const initial = () => ({ screen: 's01', repaid: false, history: [] });
  const isStop = (screen) => STOP_SCREENS.indexOf(screen) >= 0;
  const stopIndex = (screen) => STOP_SCREENS.indexOf(screen);

  // action type -> { from screen: to screen }. Anything else is a no-op.
  const T5 = (to) => ({ s05a: to, s05b: to, s05c: to, s05d: to });
  const T = {
    borrow: { s01: 's02' },
    review: { s02: 's03' },
    confirm: { s03: 's04' },
    'try-fall': { s04: 's05a' },
    next: { s05a: 's05b', s05b: 's05c', s05c: 's06', s05d: 's07' },
    'to-loan': T5('s04'),
    example: { s06: 's07' },
    'pay-savings': { s07: 's08' },
    repay: { s08: 's09' },
    cancel: { s08: 's07' },
    done: { s09: 's01' },
    back: Object.assign({ s02: 's01', s03: 's02', s04: 's01', s06: 's04', s07: 's06', s08: 's07' }, T5('s04')),
  };
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  const canGoBack = (s) => !(s.screen === 's01' && s.history.length === 0);

  function move(s, to, repaid) {
    return { screen: to, repaid: repaid === undefined ? s.repaid : repaid, history: s.history.concat(s.screen).slice(-HISTORY_MAX) };
  }

  function next(s, a) {
    if (!a || typeof a.type !== 'string') return s;
    if (a.type === 'go') {
      if (SCREENS.indexOf(a.screen) < 0 || a.screen === s.screen) return s;
      return move(s, a.screen, a.screen === 's09' ? true : undefined);
    }
    if (a.type === 'restart') {
      return s.screen === 's01' && !s.repaid && s.history.length === 0 ? s : initial();
    }
    // the four stops of the try-a-fall screen: by label (stop) or by letting go of the knob (settle)
    if (a.type === 'stop' || a.type === 'settle') {
      const n = a.n;
      if (!isStop(s.screen) || !Number.isInteger(n) || n < 0 || n > 3) return s;
      const to = STOP_SCREENS[n];
      return to === s.screen ? s : move(s, to);
    }
    const row = has(T, a.type) ? T[a.type] : null;
    const to = row && has(row, s.screen) ? row[s.screen] : null;
    if (!to) return s;
    return move(s, to, a.type === 'repay' ? true : undefined);
  }

  // the stop a pointer position (a percentage along the track) settles on
  function nearestStop(position) {
    let best = 0;
    for (let i = 1; i < STOP_POS.length; i++) if (Math.abs(STOP_POS[i] - position) < Math.abs(STOP_POS[best] - position)) best = i;
    return best;
  }

  const renderScreen = (id) => (S[id] || S.s01)();
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, canGoBack, snapshot, renderScreen, SCREENS, STOP_SCREENS, STOP_POS, HEIGHTS, nearestStop, stopIndex, isStop, stopValueText, data: D, timing: null };
  root.ConceptProto = api;
  if (typeof module === 'object' && module && module.exports) module.exports = api;

  // ---------- browser view ----------
  if (typeof document === 'undefined' || typeof window === 'undefined' || root !== window) return;

  const win = window;
  const doc = document;
  const params = new URLSearchParams(win.location.search);
  const framed = win.self !== win.top;
  const html = doc.documentElement;
  const staticMode = params.get('static') === '1';
  html.classList.add(framed ? 'framed' : 'standalone');
  if (staticMode) html.classList.add('static');
  const isStatic = () => staticMode || (win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const phone = doc.getElementById('phone');
  const scaler = doc.getElementById('scaler');
  const view = doc.getElementById('view');
  const toast = doc.getElementById('toast');

  // timings, in ms
  const TM = { fadeCleanup: 220, slide: 240, toast: 1600 };
  api.timing = TM;

  const want = params.get('screen');
  let st0 = initial();
  if (SCREENS.indexOf(want) >= 0) st0 = want === 's01' ? st0 : { screen: want, repaid: want === 's09', history: ['s01'] };
  let cur = st0;

  let toastTimer = 0, cleanTimer = 0;

  function fit() {
    const w = win.innerWidth, h = win.innerHeight;
    let s, x = 0, y = 0;
    if (staticMode) { s = 1; } else if (framed) { s = Math.min(w / 360, h / 780); x = (w - 360 * s) / 2; } else {
      s = Math.min(1, w / 360, h / 860);
      x = (w - 360 * s) / 2;
      y = Math.max(0, (h - 860 * s) / 2);
    }
    html.style.setProperty('--s', String(s));
    html.style.setProperty('--x', x + 'px');
    html.style.setProperty('--y', y + 'px');
  }

  function post() {
    if (!framed) return;
    try { win.parent.postMessage(snapshot(cur), win.location.origin); } catch (e) { /* origin not postable (file://) */ }
  }

  // ----- the four stops: only the marked parts change, in place -----
  const COPY_ATTRS = ['class', 'style', 'data-act', 'data-n', 'aria-pressed', 'aria-valuenow', 'aria-valuetext'];
  function patchStop(layer, screen) {
    const tpl = doc.createElement('div');
    tpl.innerHTML = renderScreen(screen);
    Array.prototype.forEach.call(tpl.querySelectorAll('[data-p]'), (n) => {
      const c = layer.querySelector('[data-p="' + n.getAttribute('data-p') + '"]');
      if (!c) return;
      COPY_ATTRS.forEach((a) => {
        const v = n.getAttribute(a);
        if (v !== null && c.getAttribute(a) !== v) c.setAttribute(a, v);
      });
      if (!n.children.length && c.innerHTML !== n.innerHTML) c.innerHTML = n.innerHTML;
      else if (n.children.length && n.getAttribute('data-p') === 'mlbl' && c.innerHTML !== n.innerHTML) c.innerHTML = n.innerHTML;
    });
    layer.setAttribute('data-screen', screen);
  }

  // ----- painting -----
  // kind: 'fade' (new layer fades in over the old one), 'stop' (same layer, marked parts change), 'none' (first paint)
  function paint(kind, user) {
    const live = !isStatic();
    const old = view.querySelector('.scr:not(.out)');
    if (kind === 'stop' && old) {
      patchStop(old, cur.screen);
      phone.setAttribute('data-screen', cur.screen);
      return;
    }
    if (cleanTimer) { win.clearTimeout(cleanTimer); cleanTimer = 0; }
    Array.prototype.forEach.call(view.querySelectorAll('.scr.out'), (n) => n.remove());
    const hadFocus = !!(old && old.contains(doc.activeElement));
    const layer = doc.createElement('div');
    layer.className = 'scr' + (live ? ' live' : '');
    layer.setAttribute('data-screen', cur.screen);
    layer.tabIndex = -1;
    layer.innerHTML = renderScreen(cur.screen);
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
    phone.setAttribute('data-screen', cur.screen);
    if (user || hadFocus) layer.focus({ preventScroll: true });
  }

  function dispatch(action, user) {
    const prev = cur;
    cur = next(cur, action);
    if (cur === prev || cur.screen === prev.screen) return;
    paint(isStop(prev.screen) && isStop(cur.screen) ? 'stop' : 'fade', user);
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
    } else if (act === 'stop') {
      dispatch({ type: 'stop', n: Number(t.getAttribute('data-n')) }, true);
    } else dispatch({ type: act }, true);
  });

  // ----- the knob: drag with a pointer, arrows with the keyboard -----
  let drag = null;
  const liveKnob = () => view.querySelector('.scr:not(.out) .track.live-slider .knob');
  const trackOf = (el) => (el && el.closest ? el.closest('.track.live-slider') : null);
  function dragTo(clientX) {
    const r = drag.track.getBoundingClientRect();
    const p = Math.min(100, Math.max(0, (clientX - r.left) / r.width * 100));
    drag.pos = p;
    const knob = drag.track.querySelector('.knob'), fill = drag.track.querySelector('.fill');
    knob.style.left = p + '%';
    fill.style.width = p + '%';
  }
  function finishDrag() {
    if (!drag) return;
    const d = drag;
    drag = null;
    d.track.classList.remove('drag');
    try { d.track.releasePointerCapture(d.id); } catch (err) { /* already released */ }
    dispatch({ type: 'settle', n: nearestStop(d.pos) }, true);
    // same stop as before: the knob still has to go back to it
    const layer = view.querySelector('.scr:not(.out)');
    if (layer && isStop(cur.screen)) patchStop(layer, cur.screen);
  }
  phone.addEventListener('pointerdown', (e) => {
    const track = trackOf(e.target);
    if (!track || (e.pointerType === 'mouse' && e.button !== 0) || track.closest('.scr.out')) return;
    e.preventDefault();
    drag = { track, id: e.pointerId, pos: 0 };
    try { track.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
    track.classList.add('drag');
    dragTo(e.clientX);
    const knob = liveKnob();
    if (knob) knob.focus({ preventScroll: true });
  });
  phone.addEventListener('pointermove', (e) => { if (drag && e.pointerId === drag.id) dragTo(e.clientX); });
  phone.addEventListener('pointerup', (e) => { if (drag && e.pointerId === drag.id) finishDrag(); });
  phone.addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.id) finishDrag(); });

  phone.addEventListener('keydown', (e) => {
    const t = e.target;
    if (!t || !t.getAttribute) return;
    const role = t.getAttribute('role');
    if (role === 'slider') {
      const n = stopIndex(cur.screen);
      let to = -1;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') to = n - 1;
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') to = n + 1;
      else if (e.key === 'Home') to = 0;
      else if (e.key === 'End') to = 3;
      if (to < 0) return;
      e.preventDefault();
      if (to > 3) to = 3;
      dispatch({ type: 'settle', n: to }, false);
    } else if ((e.key === 'Enter' || e.key === ' ') && role === 'button' && t.tagName !== 'BUTTON') {
      // rows and buttons are div role=button, so Enter and Space work like a click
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
  if (staticMode) {
    // one screen at its full drawn height, for pixel checks
    const h = HEIGHTS[cur.screen] || 780;
    phone.style.height = h + 'px';
    scaler.style.height = h + 'px';
  }
  fit();
  paint('none', false);
  post();
})(typeof window !== 'undefined' ? window : globalThis);
