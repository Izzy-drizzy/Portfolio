/* Concept prototype: where this month's rent is. Unsolicited concept for the Letly landlord account, not affiliated with Letly.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data, written once. Every person, address, figure and date is invented. Money in pence. ----------
  const D = {
    landlord: { name: 'Dana Whitcombe', initials: 'DW', home: 'Flat 3, 41 Marlowe Court, London N16', account: '4417', tenancyStart: '2026-02-01' },
    rent: 240000,
    feeBp: 1200, baseBp: 1000, vatBp: 2000,
    dropBp: 3000,
    anniversary: '2027-02-01',
    months: 12,
    dec: { due: '2026-12-01', paid: '2026-12-01', inAcct: '2026-12-02', seen: '2026-12-02' },
    jan: { due: '2027-01-01', reminder: '2027-01-02', call: '2027-01-06', paid: '2027-01-06', inAcct: '2027-01-07', seenLate: '2027-01-03', seenDone: '2027-01-07' },
    wd: { date: '2027-01-07', requested: '14:20', expectedBy: '16:20', checkedAt: '17:05', nextCheck: '2027-01-08' },
    earlier: [{ m: '2026-11', inAcct: '2026-11-02' }, { m: '2026-10', inAcct: '2026-10-02' }, { m: '2026-09', inAcct: '2026-09-02' }],
    newLandlord: { name: 'Tomasz Hartley', initials: 'TH', home: 'Flat 9, 12 Quarry Lane, London SE15', account: '6082', rent: 185000, firstDue: '2027-03-01', seen: '2027-02-22' },
  };
  // ---------- sums, worked out from the base figures ----------
  const fee = (rent, bp) => Math.round(rent * bp / 10000);
  const F = {};
  F.fee = fee(D.rent, D.feeBp);
  F.net = D.rent - F.fee;
  F.feeEx = fee(D.rent, D.baseBp); F.vat = fee(F.feeEx, D.vatBp);
  if (F.feeEx + F.vat !== F.fee) throw new Error('fee split does not add up');
  F.nextBp = Math.round(D.feeBp * (10000 - D.dropBp) / 10000);
  F.nextFee = fee(D.rent, F.nextBp);
  F.nextNet = D.rent - F.nextFee;
  F.nextSaving = F.fee - F.nextFee;
  F.balDec = F.net;
  F.balJan = F.net * 2;
  F.yRent = D.rent * D.months; F.yFee = F.fee * D.months; F.yNet = F.net * D.months;
  if (F.yRent - F.yFee !== F.yNet) throw new Error('year does not add up');
  F.yearSaving = F.nextSaving * 12;
  const N = D.newLandlord; F.nFee = fee(N.rent, D.feeBp); F.nNet = N.rent - F.nFee;
  const pct = (bp) => (bp / 100).toFixed(1) + '%';

  // ---------- formatting ----------
  const gbp = (p) => '£' + (p / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dt = (s) => new Date(s.slice(0, 10) + 'T00:00:00Z');
  const dm = (s) => `${dt(s).getUTCDate()} ${MON[dt(s).getUTCMonth()]}`;
  const dmy = (s) => `${dm(s)} ${dt(s).getUTCFullYear()}`;
  const wdm = (s) => `${DAY[dt(s).getUTCDay()]} ${dm(s)}`;
  const mon = (s) => `${MON[+s.slice(5, 7) - 1]} ${s.slice(0, 4)}`;
  const diff = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
  const lateDays = diff(D.jan.due, D.jan.seenLate);
  const lateWhenPaid = diff(D.jan.due, D.jan.paid);
  const daysToArrive = diff(D.jan.due, D.jan.inAcct);
  const toFirst = diff(N.seen, N.firstDue);
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  // ---------- icons ----------
  const I = {
    back: '<path d="M14.5 5 7.5 12l7 7"/>', chev: '<path d="m9.5 5 7 7-7 7"/>', tick: '<path d="m6 12.5 4 4 8-9"/>',
    arrow: '<path d="M7 17 17 7M8.5 7H17v8.5"/>',
    home: '<path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-5.5H9V20H4.5a.5.5 0 0 1-.5-.5z"/>',
    year: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
    bang: '<path d="M12 7v6.5M12 16.8v.1"/>',
  };
  const ic = (n, s = 20, sw = 2) => `<svg class="ic" viewBox="0 0 24 24" style="width:${s}px;height:${s}px" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  // ---------- parts. Everything a person can tap carries data-act or data-open ----------
  const TOAST = 'data-act="nowhere"';
  const open = (id) => `data-open="${id}"`;
  const asBtn = 'role="button" tabindex="0"';
  const topRoot = (who) => { who = who || D.landlord; return `<div class="top"><span class="word">Letly</span><button type="button" class="avatar" ${TOAST} aria-label="Account ${who.initials}">${who.initials}</button></div>`; };
  const topBack = (attr) => `<div class="top"><button type="button" class="back" ${attr} aria-label="Back">${ic('back', 24, 2)}</button><span class="word">Letly</span><span style="width:32px"></span></div>`;
  const tabs = (on) => `<div class="tabs"><button type="button" class="tab${on === 'home' ? ' on' : ''}" data-act="home">${ic('home', 22, 1.8)}Home</button><button type="button" class="tab${on === 'year' ? ' on' : ''}" ${on === 'year' ? 'aria-current="page"' : open('s07')}>${ic('year', 22, 1.8)}Year</button></div>`;
  const head = (eyebrow, title, sub) => `<div class="head"><div class="t14 eyebrow">${eyebrow}</div><div class="t20">${title}</div>${sub ? `<div class="t14 mute" style="margin-top:4px">${sub}</div>` : ''}</div>`;
  // wd: 'toast' (button shows the toast), an attribute string (live button), or 'off' (greyed, inert), 'off-toast' (greyed, toast)
  const balCard = (amount, label, wd) => {
    let b;
    if (wd === 'off') b = `<button type="button" class="btn off" aria-disabled="true">Withdraw</button>`;
    else if (wd === 'off-toast') b = `<button type="button" class="btn off" ${TOAST}>Withdraw</button>`;
    else b = `<button type="button" class="btn light" ${wd === 'toast' ? TOAST : wd}>Withdraw${ic('arrow', 16, 2)}</button>`;
    return `<div class="bal"><div><div class="t14 lab">${label}</div><div class="t32 fig">${gbp(amount)}</div></div>${b}</div>`;
  };
  // one step on the line. kind: done | stop | future | note. seg: the line below it is solid (reached)
  const step = (kind, name, meta, amount, seg, extra) => {
    const node = kind === 'done' ? `<span class="badge ok">${ic('tick', 14, 3)}</span>` : kind === 'stop' ? `<span class="badge late">${ic('bang', 14, 3)}</span>`
      : kind === 'note' ? `<span class="mini"><i></i></span>` : `<span class="badge wait"></span>`;
    return `<div class="step ${kind}${seg ? ' seg-on' : ''}${extra ? ' ' + extra : ''}">${node}<div><div class="t16 nm">${name}</div>${meta ? `<div class="t14 meta">${meta}</div>` : ''}</div><div class="t16 amt${kind === 'future' ? ' mute' : ''}">${amount || ''}</div></div>`;
  };
  const three = (a, b, c) => `<div class="card three"><div class="q"><div class="t12 k">What happened</div><div class="t14">${a}</div></div><div class="q"><div class="t12 k">What Letly is doing</div><div class="t14">${b}</div></div><div class="q"><div class="t12 k">What you need to do</div><div class="t14 med">${c}</div></div></div>`;
  const monthRow = (m, sub, right, attr) => `<div class="row" ${asBtn} ${attr}><div class="l"><div class="t16">${m}</div><div class="t14 mute">${sub}</div></div>${right}</div>`;
  const paidAmt = `<div class="t16 amt">${gbp(F.net)}</div>`;
  const timeCtl = (label) => `<button type="button" class="timectl" data-act="time">${label}</button>`;
  // a screen is its scrolling part and, where it has one, the tab bar
  const scr = (inner, tabBar) => `<div class="sc">${inner}</div>${tabBar || ''}`;

  const S = {};
  // home, 2 December. s01
  S.s01 = () => scr(`${topRoot()}<div class="main">
  ${head(D.landlord.home, 'Your account', wdm(D.dec.seen))}
  ${balCard(F.balDec, 'Available balance', 'toast')}
  <div class="gap"></div>
  <div class="card pad note" ${asBtn} ${open('s02')}><span class="badge ok">${ic('tick', 14, 3)}</span><div class="body"><div class="t16">December rent is in your account</div><div class="t14 mute">${gbp(F.net)} arrived on ${dm(D.dec.inAcct)}. You do not need to do anything.</div></div><span class="chev">${ic('chev', 20, 2)}</span></div>
  <div class="t16 sec">Recent months</div>
  <div class="card rows">
    ${monthRow('January 2027', `Due ${dm(D.jan.due)}`, '<span class="pill idle">Upcoming</span>', TOAST)}
    ${monthRow('December 2026', `In your account ${dm(D.dec.inAcct)}`, paidAmt, open('s02'))}
    ${D.earlier.map((e) => monthRow(mon(e.m), `In your account ${dm(e.inAcct)}`, paidAmt, TOAST)).join('')}
  </div>
  ${timeCtl('Go to 3 January')}</div>`, tabs('home'));

  // home, 3 January, January late. s01b
  S.s01b = () => scr(`${topRoot()}<div class="main">
  ${head(D.landlord.home, 'Your account', wdm(D.jan.seenLate))}
  ${balCard(F.balDec, 'Available balance', 'toast')}
  <div class="gap"></div>
  <div class="card pad late note" ${asBtn} ${open('s03')}><span class="badge late">${ic('bang', 14, 3)}</span><div class="body"><div class="t16">January rent is late</div><div class="t14" style="color:var(--warn)">Not received on ${dm(D.jan.due)}. We reminded your tenant on ${dm(D.jan.reminder)}. You do not need to do anything.</div></div><span class="chev">${ic('chev', 20, 2)}</span></div>
  <div class="t16 sec">Recent months</div>
  <div class="card rows">
    ${monthRow('January 2027', `Due ${dm(D.jan.due)}`, `<span class="pill warn">Late, ${plural(lateDays, 'day')}</span>`, open('s03'))}
    ${monthRow('December 2026', `In your account ${dm(D.dec.inAcct)}`, paidAmt, open('s02'))}
    ${D.earlier.slice(0, 2).map((e) => monthRow(mon(e.m), `In your account ${dm(e.inAcct)}`, paidAmt, TOAST)).join('')}
  </div></div>`, tabs('home'));

  // home, 7 January, after the withdrawal. s01c
  S.s01c = () => scr(`${topRoot()}<div class="main">
  ${head(D.landlord.home, 'Your account', wdm(D.jan.seenDone))}
  ${balCard(0, 'Available balance', 'off')}
  <div class="gap"></div>
  <div class="card soft pad note" ${asBtn} ${open('s06a')}><div class="body"><div class="t14">${gbp(F.balJan)} on its way to your account ending ${D.landlord.account}</div></div><span class="chev">${ic('chev', 20, 2)}</span></div>
  <div class="t16 sec">Recent months</div>
  <div class="card rows">
    ${monthRow('January 2027', `In your account ${dm(D.jan.inAcct)}`, paidAmt, open('s04'))}
    ${monthRow('December 2026', `In your account ${dm(D.dec.inAcct)}`, paidAmt, open('s02'))}
    ${D.earlier.slice(0, 2).map((e) => monthRow(mon(e.m), `In your account ${dm(e.inAcct)}`, paidAmt, TOAST)).join('')}
  </div></div>`, tabs('home'));

  // home, 7 January, rent in the account, nothing withdrawn yet. No PNG. Built from the parts of s01 and s01c. s01d
  S.s01d = () => scr(`${topRoot()}<div class="main">
  ${head(D.landlord.home, 'Your account', wdm(D.jan.seenDone))}
  ${balCard(F.balJan, 'Available balance', open('s05'))}
  <div class="gap"></div>
  <div class="card pad note" ${asBtn} ${open('s04')}><span class="badge ok">${ic('tick', 14, 3)}</span><div class="body"><div class="t16">January rent is in your account</div><div class="t14 mute">${gbp(F.net)} arrived on ${dm(D.jan.inAcct)}, ${plural(daysToArrive, 'day')} after it was due. You do not need to do anything.</div></div><span class="chev">${ic('chev', 20, 2)}</span></div>
  <div class="t16 sec">Recent months</div>
  <div class="card rows">
    ${monthRow('January 2027', `In your account ${dm(D.jan.inAcct)}`, paidAmt, open('s04'))}
    ${monthRow('December 2026', `In your account ${dm(D.dec.inAcct)}`, paidAmt, open('s02'))}
    ${D.earlier.slice(0, 2).map((e) => monthRow(mon(e.m), `In your account ${dm(e.inAcct)}`, paidAmt, TOAST)).join('')}
  </div></div>`, tabs('home'));

  // December, all done. s02
  S.s02 = () => scr(`${topBack('data-act="home"')}<div class="main">
  ${head('December 2026', `Paid to you on ${dm(D.dec.inAcct)}`, `${gbp(F.net)} in your account. Nothing for you to do.`)}
  <div class="card pad"><div class="steps">
    ${step('done', 'Rent due', wdm(D.dec.due), gbp(D.rent), true)}
    ${step('done', 'Tenant paid', wdm(D.dec.paid), gbp(D.rent), true)}
    ${step('done', 'Letly fee', `${pct(D.feeBp)} of the rent, including VAT`, '−' + gbp(F.fee), true)}
    ${step('done', 'In your account', wdm(D.dec.inAcct), gbp(F.net))}
  </div></div>
  <div class="gap"></div>
  <div class="card soft pad note" ${asBtn} ${open('s07')}><div class="body"><div class="t14">From ${dmy(D.anniversary)} the fee falls to ${pct(F.nextBp)}, ${gbp(F.nextFee)} a month.</div></div><span class="chev">${ic('chev', 20, 2)}</span></div>
  </div>`);

  // January, late. s03
  S.s03 = () => scr(`${topBack('data-act="home"')}<div class="main">
  ${head('January 2027', 'Rent is late', `Due ${wdm(D.jan.due)}, ${plural(lateDays, 'day')} ago`)}
  <div class="card pad"><div class="steps">
    ${step('done', 'Rent due', wdm(D.jan.due), gbp(D.rent), true)}
    ${step('stop', 'Tenant has not paid yet', `Reminder sent ${dm(D.jan.reminder)}`, '', false)}
    ${step('future', 'Letly fee', `${gbp(F.fee)} once the rent arrives`, '', false)}
    ${step('future', 'In your account', `${gbp(F.net)} once the rent arrives`, '', false)}
  </div></div>
  <div class="gap"></div>
  ${three(`The rent was not paid on ${dm(D.jan.due)}.`, `We sent your tenant a reminder on ${dm(D.jan.reminder)}. If the rent is still unpaid on ${dm(D.jan.call)}, we will phone them and tell you what they say.`, 'Nothing. You do not need to do anything.')}
  ${timeCtl('Go to 7 January')}</div>`);

  // January, recovered. The record stays. s04
  S.s04 = (st) => scr(`${topBack('data-act="home"')}<div class="main">
  ${head('January 2027', `In your account on ${dm(D.jan.inAcct)}`, `${gbp(F.net)}, ${plural(daysToArrive, 'day')} after it was due. Nothing for you to do.`)}
  <div class="card pad"><div class="steps">
    ${step('done', 'Rent due', wdm(D.jan.due), gbp(D.rent), true)}
    ${step('note', 'Reminder sent to tenant', wdm(D.jan.reminder), '', true)}
    ${step('done', 'Tenant paid', `${dm(D.jan.paid)}, ${plural(lateWhenPaid, 'day')} late`, gbp(D.rent), true)}
    ${step('done', 'Letly fee', `${pct(D.feeBp)} of the rent, including VAT`, '−' + gbp(F.fee), true)}
    ${step('done', 'In your account', wdm(D.jan.inAcct), gbp(F.net))}
  </div></div>
  <div class="t14 mute" style="margin-top:12px">The reminder stays on this record.</div>
  <div class="gap"></div>
  ${st && st.withdrawn ? balCard(0, 'Available balance', 'off') : balCard(F.balJan, 'Available balance', open('s05'))}
  </div>`);

  // withdraw. The amount box is drawn, not a real input. s05
  S.s05 = () => scr(`${topBack(open('s04'))}<div class="main">
  ${head('Withdraw', 'Move money to your bank', `Available now: ${gbp(F.balJan)}`)}
  <div class="seg"><div class="on">All</div><button type="button" ${TOAST}>Part</button></div>
  <div class="gap"></div>
  <div class="field"><span class="t20 semi">${gbp(F.balJan)}</span><span class="t14 mute">GBP</span></div>
  <div class="t14 mute" style="margin-top:8px">December ${gbp(F.net)} and January ${gbp(F.net)}.</div>
  <div class="gap"></div>
  <div class="card pad"><div class="kv"><div class="t14 mute">To</div><div class="t14 v">Your account ending ${D.landlord.account}</div></div>
    <div class="kv"><div class="t14 mute">Should arrive</div><div class="t14 v">Today, ${dm(D.wd.date)}, usually within 2 hours</div></div>
    <div class="kv"><div class="t14 mute">Charge</div><div class="t14 v">${gbp(0)}</div></div>
    <div class="kv"><div class="t14 mute">Available after</div><div class="t14 v">${gbp(0)}</div></div></div>
  <div class="t12 mute" style="margin:12px 0 16px">Only money that has arrived can be withdrawn.</div>
  <button type="button" class="btn primary" data-act="withdraw">Withdraw ${gbp(F.balJan)}</button>
  </div>`);

  // withdrawal. a: on its way. b: the bank has not confirmed after the expected time. Reached by a jump only.
  S.s06a = () => scr(`${topRoot()}<div class="main">
  ${head(`Withdrawal ${dm(D.wd.date)}`, 'On its way', `${gbp(F.balJan)} to your account ending ${D.landlord.account}`)}
  <div class="card pad"><div class="steps">
    ${step('done', 'You asked to withdraw', `${D.wd.requested}`, gbp(F.balJan), true)}
    ${step('done', 'Sent to your bank', `${D.wd.requested}`, '', true)}
    ${step('future', 'Bank confirms', `Expected by ${D.wd.expectedBy} today`, '', false, 'pulse')}
  </div></div>
  <div class="gap"></div>
  ${three(`You withdrew ${gbp(F.balJan)}. It has left your available balance.`, 'We have sent it and we are watching for your bank to confirm.', 'Nothing. We will tell you when it arrives.')}
  <div class="gap"></div>
  <button type="button" class="btn outline" data-act="home">Back to home</button>
  <button type="button" class="t14 linkbtn" ${open('s07')}>Fees and rent for the year</button>
  </div>`);
  S.s06b = () => scr(`${topRoot()}<div class="main">
  ${head(`Withdrawal ${dm(D.wd.date)}`, 'Your bank has not confirmed yet', `${gbp(F.balJan)} to your account ending ${D.landlord.account}`)}
  <div class="card pad"><div class="steps">
    ${step('done', 'You asked to withdraw', `${D.wd.requested}`, gbp(F.balJan), true)}
    ${step('done', 'Sent to your bank', `${D.wd.requested}`, '', true)}
    ${step('stop', 'Bank has not confirmed', `Expected by ${D.wd.expectedBy}. It is now ${D.wd.checkedAt}.`, '', false)}
  </div></div>
  <div class="gap"></div>
  ${three('Your bank usually confirms within 2 hours. This is later than expected. The money has not been lost. It left your available balance once, and it is held for this payment only.', `We have asked the bank to trace it. We will check again at 09:00 on ${dm(D.wd.nextCheck)} and message you either way. We will not send it a second time unless the bank tells us the first one failed.`, 'Nothing. You can look for a payment from Letly in your own bank app.')}
  <div class="gap"></div>
  <button type="button" class="btn outline" data-act="home">Back to home</button>
  </div>`);

  // fees and rent for the year. s07
  S.s07 = () => scr(`${topRoot()}<div class="main">
  ${head('Tenancy year 1', 'Fees and rent', `${dmy(D.landlord.tenancyStart)} to 31 January 2027`)}
  <div class="card pad">
    <div class="kv"><div class="t14 mute">Rent collected</div><div class="t16 amt">${gbp(F.yRent)}</div></div>
    <div class="kv"><div class="t14 mute">Letly fees</div><div class="t16 amt">−${gbp(F.yFee)}</div></div>
    <div class="kv"><div class="t16 med">Paid to you</div><div class="t16 amt semi">${gbp(F.yNet)}</div></div>
    <div class="bar" style="margin-top:4px"><i style="width:${(F.yNet / F.yRent * 100).toFixed(1)}%;background:var(--ink)"></i></div>
    <div class="t12 mute" style="margin-top:8px">${plural(D.months, 'rent')} of ${gbp(D.rent)}. Each fee is ${pct(D.feeBp)} of the rent, ${gbp(F.fee)}, including VAT.</div>
  </div>
  <div class="t16 sec">Next fee change</div>
  <div class="card pad">
    <div class="t16 med">${dmy(D.anniversary)}</div>
    <div class="t14 mute" style="margin-top:4px">The fee falls by 30% on each tenancy anniversary, from ${pct(D.feeBp)} to ${pct(F.nextBp)}.</div>
    <div style="height:12px"></div>
    <div class="kv" style="border-top:1px solid var(--line)"><div class="t14 mute">Fee each month</div><div class="t14 v">${gbp(F.nextFee)} <span class="mute">was ${gbp(F.fee)}</span></div></div>
    <div class="kv"><div class="t14 mute">Paid to you each month</div><div class="t14 v">${gbp(F.nextNet)}</div></div>
    <div class="kv"><div class="t14 mute">More to you over 12 months</div><div class="t14 v">${gbp(F.yearSaving)}</div></div>
    <div class="t12 mute" style="margin-top:4px">Worked out on a rent of ${gbp(D.rent)}.</div>
  </div>
  </div>`, tabs('year'));

  // another account, before the first rent. Reached by a jump only. Its controls show the toast.
  S.s08 = () => scr(`${topRoot(N)}<div class="main">
  ${head(N.home, 'Your account', wdm(N.seen))}
  ${balCard(0, 'Available balance', 'off-toast')}
  <div class="gap"></div>
  <div class="card pad note"><span class="badge wait"></span><div class="body"><div class="t16">First rent is due on ${dmy(N.firstDue)}</div><div class="t14 mute">${plural(toFirst, 'day')} from now. Nothing for you to do before then.</div></div></div>
  <div class="t16 sec">What will appear here</div>
  <div class="card pad"><div class="steps">
    ${step('future', 'Rent due', wdm(N.firstDue), gbp(N.rent), false)}
    ${step('future', 'Tenant pays', 'We show the date it arrives', '', false)}
    ${step('future', 'Letly fee', `${pct(D.feeBp)} of the rent, including VAT`, '−' + gbp(F.nFee), false)}
    ${step('future', 'In your account', 'You can withdraw it from here', gbp(F.nNet), false)}
  </div></div>
  <div class="t14 mute" style="margin-top:12px">If a step is late, this page says what happened, what we are doing, and whether you need to act. Withdrawals will go to your account ending ${N.account}.</div>
  </div>`);

  // ---------- state machine (pure) ----------
  const SCREENS = ['s01', 's01b', 's01c', 's01d', 's02', 's03', 's04', 's05', 's06a', 's06b', 's07', 's08'];
  const HOMES = ['s01', 's01b', 's01c', 's01d'];
  const DAYS = ['dec2', 'jan3', 'jan7'];
  const initial = () => ({ screen: 's01', day: 'dec2', withdrawn: false, history: [] });
  const homeOf = (s) => (s.day === 'dec2' ? 's01' : s.day === 'jan3' ? 's01b' : s.withdrawn ? 's01c' : 's01d');
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  // where a tap on a row, card or tab can lead, by screen
  const OPEN = {
    s01: ['s02', 's07'], s01b: ['s02', 's03', 's07'], s01c: ['s02', 's04', 's06a', 's07'], s01d: ['s02', 's04', 's05', 's07'],
    s02: ['s07'], s04: ['s05'], s05: ['s04'], s06a: ['s07'],
  };
  // "back to home" and the Home tab work from these
  const HOME_FROM = ['s02', 's03', 's04', 's06a', 's06b', 's07'];
  // what a jump from the page sets. Empty means: keep what is there
  const GO = {
    s01: { day: 'dec2', withdrawn: false }, s02: {}, s01b: { day: 'jan3', withdrawn: false }, s03: { day: 'jan3', withdrawn: false },
    s04: { day: 'jan7', withdrawn: false }, s05: { day: 'jan7', withdrawn: false }, s01d: { day: 'jan7', withdrawn: false },
    s06a: { day: 'jan7', withdrawn: true }, s06b: { day: 'jan7', withdrawn: true }, s01c: { day: 'jan7', withdrawn: true },
    s07: {}, s08: {},
  };

  const canGoBack = (s) => s.screen !== 's01';

  // build the next state. Same screen, day and withdrawn gives back the same object.
  function make(s, screen, day, withdrawn) {
    if (s.screen === screen && s.day === day && s.withdrawn === withdrawn) return s;
    let history = s.history;
    if (screen !== s.screen) history = s.history.concat(s.screen).slice(-50);
    return { screen, day, withdrawn, history };
  }

  function next(s, a) {
    if (!s || !a || typeof a.type !== 'string') return s;
    switch (a.type) {
      case 'go': {
        if (typeof a.screen !== 'string' || !has(GO, a.screen)) return s;
        const g = GO[a.screen];
        const r = make(s, a.screen, g.day === undefined ? s.day : g.day, g.withdrawn === undefined ? s.withdrawn : g.withdrawn);
        // a jump to the start is a fresh start
        return r !== s && a.screen === 's01' ? { screen: r.screen, day: r.day, withdrawn: r.withdrawn, history: [] } : r;
      }
      case 'restart': {
        const i = initial();
        return s.screen === i.screen && s.day === i.day && s.withdrawn === i.withdrawn && s.history.length === 0 ? s : i;
      }
      case 'open': {
        if (typeof a.to !== 'string' || !has(OPEN, s.screen) || OPEN[s.screen].indexOf(a.to) < 0) return s;
        if (a.to === 's05' && s.screen === 's04' && s.withdrawn) return s;
        return make(s, a.to, s.day, s.withdrawn);
      }
      case 'home': {
        if (HOME_FROM.indexOf(s.screen) < 0) return s;
        return make(s, homeOf(s), s.day, s.withdrawn);
      }
      case 'time': {
        if (s.screen === 's01') return make(s, 's01b', 'jan3', s.withdrawn);
        if (s.screen === 's03') return make(s, 's04', 'jan7', s.withdrawn);
        return s;
      }
      case 'withdraw': {
        if (s.screen !== 's05' || s.withdrawn) return s;
        return make(s, 's06a', s.day, true);
      }
      default: return s;
    }
  }

  const renderScreen = (st) => (S[st.screen] || S.s01)(st);
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, canGoBack, snapshot, renderScreen, homeOf, SCREENS, HOMES, DAYS, data: D, figures: F, gbp, timing: null, pending: () => 0 };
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
  const view = doc.getElementById('view');
  const toast = doc.getElementById('toast');

  // timings, in ms
  const TM = { fade: 180, fadeCleanup: 240, stepFirst: 260, stepGap: 150, toast: 1600 };
  api.timing = TM;

  // starting state: ?screen= picks the screen with what it needs, ?day= and ?withdrawn=1 can override, for checking states
  let st = initial();
  const want = params.get('screen');
  const dayQ = params.get('day');
  const wdQ = params.get('withdrawn');
  if (want && SCREENS.indexOf(want) >= 0) st = next(st, { type: 'go', screen: want });
  if (DAYS.indexOf(dayQ) >= 0 || wdQ !== null) {
    const day = DAYS.indexOf(dayQ) >= 0 ? dayQ : st.day;
    const withdrawn = wdQ !== null ? wdQ === '1' : st.withdrawn;
    st = { screen: st.screen, day, withdrawn, history: [] };
    if (!want || HOMES.indexOf(want) >= 0) st.screen = homeOf(st);
  }

  const timers = new Set();
  let toastTimer = 0, cleanTimer = 0;
  const later = (fn, ms) => { const id = win.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  function stopMotion() { timers.forEach((id) => win.clearTimeout(id)); timers.clear(); }
  api.pending = () => timers.size;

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
    try { win.parent.postMessage(snapshot(st), win.location.origin); } catch (e) { /* origin not postable (file://) */ }
  }

  // ----- motion -----
  // a month's line of steps: nodes fill in one after another, and stop at the late step
  function runSteps(layer) {
    if (['s02', 's03', 's04'].indexOf(st.screen) < 0) return;
    const items = Array.prototype.slice.call(layer.querySelectorAll('.step')).filter((n) => !n.classList.contains('future'));
    items.forEach((n) => n.classList.add('pre'));
    items.forEach((n, i) => later(() => n.classList.remove('pre'), TM.stepFirst + i * TM.stepGap));
  }

  // ----- painting -----
  function paint(fade, user) {
    stopMotion();
    if (cleanTimer) { win.clearTimeout(cleanTimer); cleanTimer = 0; }
    Array.prototype.forEach.call(view.querySelectorAll('.scr.out'), (n) => n.remove());
    const live = !isStatic();
    const old = view.querySelector('.scr');
    const hadFocus = !!(old && old.contains(doc.activeElement));
    const layer = doc.createElement('div');
    layer.className = 'scr' + (live ? ' live' : '');
    layer.setAttribute('data-screen', st.screen);
    layer.tabIndex = -1;
    layer.innerHTML = renderScreen(st);
    if (old && live && fade) {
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
    phone.setAttribute('data-screen', st.screen);
    if (live) runSteps(layer);
    if (user || hadFocus) layer.focus({ preventScroll: true });
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    paint(st.screen !== prev.screen, user);
    if (st.screen !== prev.screen) post();
  }

  function showToast() {
    toast.textContent = 'Not part of this prototype';
    if (toast.classList.contains('show')) { toast.classList.remove('show'); void toast.offsetWidth; }
    toast.classList.add('show');
    if (toastTimer) win.clearTimeout(toastTimer);
    toastTimer = win.setTimeout(() => { toast.classList.remove('show'); toastTimer = 0; }, TM.toast);
  }

  phone.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-act],[data-open]') : null;
    if (!t || !phone.contains(t) || t.closest('.scr.out')) return;
    if (t.hasAttribute('data-open')) { dispatch({ type: 'open', to: t.getAttribute('data-open') }, true); return; }
    const act = t.getAttribute('data-act');
    if (act === 'nowhere') showToast();
    else dispatch({ type: act }, true);
  });

  // rows and cards are div role=button, so Enter and Space work like a click
  phone.addEventListener('keydown', (e) => {
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.getAttribute && t.getAttribute('role') === 'button' && t.tagName !== 'BUTTON') {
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
  paint(false, false);
  if (staticMode && doc.fonts && doc.fonts.ready) {
    doc.fonts.ready.then(() => win.setTimeout(() => html.setAttribute('data-h', String(phone.offsetHeight)), 50));
  }
  post();
})(typeof window !== 'undefined' ? window : globalThis);
