/* Concept prototype: Zable repayment warning. Unsolicited concept for the Zable app, not affiliated with Zable or Lendable.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data, written once. Everything below is invented. ----------
  const DAY = 86400000;
  const d = (y, m, dd) => new Date(Date.UTC(y, m - 1, dd));
  const add = (dt, n) => new Date(dt.getTime() + n * DAY);
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const fmt = {
    long: (x) => `${WD[x.getUTCDay()]} ${x.getUTCDate()} ${MO[x.getUTCMonth()]} ${x.getUTCFullYear()}`,
    dmy: (x) => `${x.getUTCDate()} ${MO[x.getUTCMonth()]} ${x.getUTCFullYear()}`,
    short: (x) => `${x.getUTCDate()} ${MO[x.getUTCMonth()].slice(0, 3)}`,
    monthYear: (x) => `${MO[x.getUTCMonth()]} ${x.getUTCFullYear()}`,
  };
  const gbp = (n, o) => {
    const p = n.toFixed(2).split('.');
    return '£' + Number(p[0]).toLocaleString('en-GB') + (o && o.pence === false ? '' : '.' + p[1]);
  };
  const split = (n) => { const p = n.toFixed(2).split('.'); return { w: Number(p[0]).toLocaleString('en-GB'), p: p[1] }; };
  const limit = 2000.00, balance = 412.60;
  const D = {
    initials: 'JT',
    limit, balance,
    available: +(limit - balance).toFixed(2),
    repay: 60.00,
    lateFee: 12,
    bank: { name: 'Elmwood Bank', last4: '4821' },
    today: d(2026, 12, 4),
    due: d(2026, 12, 12),
    connectionEnded: d(2026, 12, 3),
    checkedAt: '14:32',
    connectionDays: 90,
    newDay: 28,
    failedTime: '6pm',
    times: { s01: '14:28', s02: '14:28', s03: '14:30', s03b: '14:30', s04: '14:32', s05: '14:33', s06: '14:34', s07: '10:05' },
  };
  D.connectedUntil = add(D.today, D.connectionDays);
  D.warnOn = add(D.connectedUntil, -7);
  D.next = [d(2026, 12, D.newDay), d(2027, 1, D.newDay)];
  D.graceDay = add(D.due, 1);
  // heights of the static pictures, in dp (from the static build). Static mode draws a screen at its full height.
  D.heights = { s01: 845, s02: 937, s03: 780, s03b: 780, s04: 780, s05: 780, s05p: 780, s06: 1000, s07: 780 };
  const dueDay = D.due.getUTCDate() + ' ' + MO[D.due.getUTCMonth()];
  const dueShort = fmt.short(D.due);
  // the Payment date row, before and after the change. From January 2027 the payment is on the 28th.
  const dateRow = (changed) => (changed ? `${D.newDay}th, from ${fmt.monthYear(D.next[1])}` : `${D.due.getUTCDate()}th of each month`);

  // ---------- icons ----------
  const S = (inner, s, extra) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra || ''} aria-hidden="true">${inner}</svg>`;
  const ic = {
    arrow: (s = 20) => S('<path d="M5 12h14M13 6l6 6-6 6"/>', s),
    chev: (s = 20) => S('<path d="M9 5l7 7-7 7"/>', s),
    back: (s = 22) => S('<path d="M15 5l-7 7 7 7"/>', s),
    close: (s = 22) => S('<path d="M6 6l12 12M18 6L6 18"/>', s),
    bell: (s = 20) => S('<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5a2 2 0 004 0"/>', s),
    gift: (s = 16) => S('<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M12 9v11M3 9h18M12 9c-2-4-6-3-5 0M12 9c2-4 6-3 5 0"/>', s),
    check: (s = 18) => S('<path d="M5 12.5l4.5 4.5L19 7.5"/>', s, 'stroke-width="2.4"'),
    warn: (s = 18) => S('<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.5v.01"/>', s, 'stroke-width="2"'),
    xcircle: (s = 18) => S('<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>', s, 'stroke-width="2"'),
    info: (s = 20) => S('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.01"/>', s, 'stroke-width="2"'),
    clock: (s = 20) => S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', s),
    bank: (s = 24) => S('<path d="M3 9.5L12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>', s),
    link: (s = 24) => S('<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>', s),
    debit: (s = 24) => S('<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10.5h18M6.5 15h4"/>', s),
    pound: (s = 24) => S('<circle cx="12" cy="12" r="9"/><path d="M14.5 8.2c-.6-.8-1.4-1.2-2.5-1.2-1.5 0-2.5 1-2.5 2.4 0 2.6 0 3.4-1 4.6h7M8.5 14h6"/>', s),
    eye: (s = 20) => S('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', s),
  };
  const tabIc = {
    home: () => '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3.2L3.6 11.4c-.5.4-.2 1.2.4 1.2H5v8.2c0 .7.5 1.2 1.2 1.2H10v-5.4h6V22h3.8c.7 0 1.2-.5 1.2-1.2v-8.2h1c.6 0 .9-.8.4-1.2z" fill="currentColor"/></svg>',
    card: () => '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect x="2.5" y="5.5" width="21" height="15" rx="3.4" fill="currentColor"/><rect x="2.5" y="9.6" width="21" height="2.9" fill="#fff" opacity=".9"/></svg>',
    score: () => '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="9.6" fill="currentColor"/><path d="M10.6 10.6a2.5 2.5 0 114 2.1c-.9.6-1.6 1.1-1.6 2.1M13 17.6v.1" stroke="#fff" stroke-width="1.9" stroke-linecap="round" fill="none"/></svg>',
    save: () => '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3.2c5.1 0 8.3 2.4 8.3 5.2 0 1.2-.5 2.1-1.4 3 1.4 1.1 2.1 2.6 2.1 4.2 0 3.7-4.2 6.2-9 6.2s-9-2.5-9-6.2c0-1.6.8-3.1 2.1-4.2-.9-.9-1.4-1.8-1.4-3 0-2.8 3.2-5.2 8.3-5.2z" fill="currentColor"/><path d="M14.6 10c-.4-.5-.9-.8-1.6-.8-1 0-1.7.7-1.7 1.6 0 1.7 0 2.2-.7 3h4.7M11 14.2h3.6" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
  };
  // small flat illustrations in the palette (yellow, evergreen, lime)
  const art = {
    car: (s = 44) => `<svg width="${s}" height="${s}" viewBox="0 0 44 44" aria-hidden="true"><path d="M22 3l12 4v8c0 8-5.500 13-12 16-6.500-3-12-8-12-16V7z" fill="#0a3a36"/><path d="M22 6.500l9 3v5.500c0 6-4 10-9 12.500C17 25 13 21 13 15V9.500z" fill="#ffd93d"/><path d="M17.500 15.500l3.200 3.200 6-6.200" stroke="#0a3a36" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 34c1-5 4-8 8-8h13c4 0 7 3 8 8v3H5z" fill="#ffc83a"/><rect x="4" y="32" width="36" height="6" rx="3" fill="#ffc83a"/><circle cx="12" cy="39" r="4" fill="#0a3a36"/><circle cx="32" cy="39" r="4" fill="#0a3a36"/><circle cx="12" cy="39" r="1.600" fill="#fff56b"/><circle cx="32" cy="39" r="1.600" fill="#fff56b"/></svg>`,
    tileCar: (s = 44) => `<svg width="${s}" height="${s}" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="9" fill="#0a3a36"/><path d="M8 29c1-4 3.500-6.500 7-6.500h10c3.500 0 6 2.500 7 6.500v3H8z" fill="#ffd93d"/><circle cx="14" cy="32.500" r="3" fill="#fff56b" stroke="#0a3a36" stroke-width="1.500"/><circle cx="30" cy="32.500" r="3" fill="#fff56b" stroke="#0a3a36" stroke-width="1.500"/><circle cx="31" cy="14" r="7" fill="#fff" /><text x="31" y="18.200" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="11" fill="#0a3a36">£</text></svg>`,
  };

  // ---------- parts. Everything a person can press carries data-act ----------
  // a div or span that behaves as a button: Enter and Space work, see the key handler below
  const B = (tag, cls, act, inner, extra) => `<${tag} class="${cls}" role="button" tabindex="0" data-act="${act}"${extra || ''}>${inner}</${tag}>`;
  const status = (t) => `<div class="status" aria-hidden="true"><span>${t}</span><span class="r">
 <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.500" width="3" height="6.500" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
 <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1.500 4.200a10 10 0 0114 0M4 7a6.500 6.500 0 019 0M6.600 9.800a2.800 2.800 0 013.800 0"/></svg>
 <svg width="26" height="12" viewBox="0 0 26 12" fill="none"><rect x=".6" y=".6" width="21.800" height="10.800" rx="3.200" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="19" height="8" rx="2" fill="currentColor"/><rect x="23.500" y="4" width="1.800" height="4" rx=".9" fill="currentColor" opacity=".5"/></svg>
</span></div>`;
  const nowhere = 'nowhere';
  const tabbar = () => `<div class="tabs" role="navigation" aria-label="Main">${[['home', 'Home'], ['card', 'Card'], ['score', 'Credit score'], ['save', 'Save']]
    .map((t) => B('div', 'tb' + (t[0] === 'home' ? ' on' : ''), nowhere, `${tabIc[t[0]]()}<span>${t[1]}</span>`, t[0] === 'home' ? ' aria-current="page"' : '')).join('')}</div>`;
  const bar = (title, close, act, label) => `<div class="bar">${act ? B('div', 'bk', act, close ? ic.close(20) : ic.back(20), ` aria-label="${label}"`) : B('div', 'bk', nowhere, ic.back(20), ` aria-label="${label}"`)}<h2>${title}</h2></div>`;

  // home pieces
  const homeTop = (o) => `${status(o.time)}
  <div class="hdr">${B('div', 'av', nowhere, o.initials, ' aria-label="Your account"')}${B('span', 'prem', nowhere, 'Premium')}
   ${B('div', 'chip', nowhere, 'Get up to £70 ' + ic.gift(16))}${B('div', 'bell', nowhere, ic.bell(20) + (o.badge ? `<b>${o.badge}</b>` : ''), ' aria-label="Notifications"')}</div>
  ${B('div', 'ban', nowhere, `${art.tileCar(44)}<div class="tx"><div class="t">Switch and save on your car loan</div><div class="s">Save up to £75 per month</div></div>${ic.arrow(20)}`)}`;
  const homeBal = (o) => {
    const a = split(o.balance);
    return `<div class="bal"><div class="lb">Card balance</div>
  <div class="amt"><span class="cur">£</span><span class="w">${a.w}</span><span class="p">.${a.p}</span>${B('span', 'go', nowhere, ic.arrow(18), ' aria-label="Card balance details"')}</div>
  <div class="av2">${gbp(o.available)} available</div>${o.ready || ''}</div>
  <div class="paywrap">${B('span', 'pill', nowhere, 'Make a payment')}</div>`;
  };
  const forYou = (rows) => `<div class="card fy"><h3>For you</h3>${rows.map((r) => B('div', 'row', nowhere, `<div class="ar">${r.art}</div><div class="tx"><div class="t">${r.t}</div><div class="s">${r.s}</div></div><span class="go">${ic.arrow(20)}</span>`)).join('')}</div>`;
  const insurance = { art: art.car(44), t: 'Car insurance due for renewal soon', s: 'Get a new quote in minutes' };
  const washShort = '<div class="wash" style="height:210px;background:linear-gradient(180deg,#fff56b 0,#fff56b 100px,#fffde4 168px,#f7f7f7 210px)"></div>';

  // ---------- the screens ----------
  const T = {};

  // s01: Home with a repayment at risk
  T.s01 = () => `<div class="ph"><div class="home">${washShort}${homeTop({ initials: D.initials, badge: 1, time: D.times.s01 })}
  ${homeBal({ balance: D.balance, available: D.available })}
  <div class="card notice"><span class="tag warn">${ic.warn(16)}Action needed</span>
   <h4>Your <span class="m">${gbp(D.repay)}</span> repayment on ${dueDay} will not go through</h4>
   <p>Your bank connection ended on ${D.connectionEnded.getUTCDate()} ${MO[D.connectionEnded.getUTCMonth()]}.</p>
   <p style="margin-top:4px">You could be charged a late fee of up to <b class="m">${gbp(D.lateFee, { pence: false })}</b>.</p>
   ${B('span', 'pill', 'fix', 'Put it right')}</div>
  <div style="height:12px"></div>${forYou([insurance])}<div class="spacer"></div></div>${tabbar()}</div>`;

  // s02: what is wrong and how to fix it. Reconnect goes on. The other two options show the toast.
  T.s02 = () => `<div class="ph"><div class="flow">${status(D.times.s02)}${bar('Your repayment', false, 'home', 'Back')}
  <div class="pad">
   <div class="card blk"><span class="tag bad">${ic.xcircle(16)}Will not go through</span>
    <div class="fig" style="margin-top:14px">${gbp(D.repay)}</div>
    <div style="margin-top:12px">
     <div class="kv col"><span>Due</span><b>${fmt.long(D.due)}</b></div>
     <div class="kv col"><span>Taken from</span><b>${D.bank.name}, account ending ${D.bank.last4}</b></div>
     <div class="kv col"><span>The problem</span><b>Your bank connection ended on ${fmt.long(D.connectionEnded)}</b></div></div>
    <div class="note" style="margin-top:6px">${ic.info(20)}<span>If at least your minimum payment is not paid by ${dueDay}, you could be charged a late fee of up to <b class="m">${gbp(D.lateFee, { pence: false })}</b>.</span></div></div>
   <div class="sec">Choose how to put it right</div>
   ${B('div', 'card opt', 'reconnect', `<div class="tile">${ic.link(24)}</div><div class="tx"><div class="t">Reconnect your bank</div><div class="s">Takes about a minute. Zable then takes ${gbp(D.repay)} on ${dueDay} from ${D.bank.name}.</div></div><span class="go">${ic.chev(20)}</span>`)}
   ${B('div', 'card opt', nowhere, `<div class="tile">${ic.debit(24)}</div><div class="tx"><div class="t">Use a debit card</div><div class="s">Add a debit card to pay from. Zable takes ${gbp(D.repay)} from it on ${dueDay}.</div></div><span class="go">${ic.chev(20)}</span>`)}
   ${B('div', 'card opt', nowhere, `<div class="tile">${ic.pound(24)}</div><div class="tx"><div class="t">Pay ${gbp(D.repay)} now</div><div class="s">Pay today with a debit card. Nothing is left to take on ${dueDay}.</div></div><span class="go">${ic.chev(20)}</span>`)}
  </div></div></div>`;

  // s03 and s03b: reconnect the bank, then the same screen waiting for the bank
  const s03 = (waiting) => `<div class="ph"><div class="flow">${status(D.times[waiting ? 's03b' : 's03'])}${bar('Reconnect your bank', true, 'close', 'Close')}
  <div class="pad">
   <div class="card blk"><div class="bnk"><div class="tile">${ic.bank(26)}</div><div><div class="h1" style="font-size:var(--t18)">${D.bank.name}</div><div class="cap">Account ending ${D.bank.last4}</div></div></div>
    <div class="sec" style="margin:18px 0 0">What Zable will be able to see</div>
    <div class="list"><div>${ic.eye(20)}<span>Your account name and the last four digits, ${D.bank.last4}</span></div><div>${ic.check(20)}<span>Whether the account is open and able to take your repayment</span></div></div>
    <div class="sec" style="margin:18px 0 0">For how long</div>
    <div class="list"><div>${ic.clock(20)}<span>Until <b class="m" style="color:var(--ink)">${fmt.dmy(D.connectedUntil)}</b>. You can end it at any time in Payments, under <span style="font-weight:600">Pay from</span>.</span></div></div></div>
   ${waiting
    ? B('div', 'wait', 'connected', `<div class="spin"></div><div><div class="t">Waiting for ${D.bank.name}</div><div class="s">Approve the connection in the ${D.bank.name} app, then come back here.</div></div>`, ' style="margin-top:8px"')
    : `<div style="margin-top:8px">${B('span', 'pill big', 'continue', `Continue to ${D.bank.name}`)}</div>`}
   ${B('div', 'link', 'cancel', 'Cancel')}
  </div></div></div>`;
  T.s03 = () => s03(false);
  T.s03b = () => s03(true);

  // s04: repayment ready. The back arrow in the bar goes nowhere, as in the static build.
  T.s04 = () => `<div class="ph"><div class="flow">${status(D.times.s04)}${bar('Your repayment', false, null, 'Back')}
  <div class="pad">
   <div class="done"><div class="circle">${ic.check(38)}</div><div class="h1">Your repayment is ready</div>
    <p><span class="m">${gbp(D.repay)}</span> will be taken on ${dueDay} from the account ending ${D.bank.last4}.</p></div>
   <div class="card blk" style="padding:4px 16px"><div class="kv"><span>Connection checked</span><b>${fmt.dmy(D.today)}, ${D.checkedAt}</b></div>
    <div class="kv"><span>Runs out on</span><b>${fmt.dmy(D.connectedUntil)}</b></div></div>
   <div class="note" style="padding:0 4px">${ic.bell(20)}<span>Zable will tell you on ${fmt.dmy(D.warnOn)}, a week before the connection runs out.</span></div>
   <div style="margin-top:auto;padding-top:24px">${B('span', 'pill big', 'home', 'Back to Home')}</div>
  </div></div></div>`;

  // s05: Home when all is well. The "Repayment ready" card on Payments is the same at every stage: the 12 December payment does not change.
  T.s05 = () => `<div class="ph"><div class="home">${washShort}${homeTop({ initials: D.initials, badge: 0, time: D.times.s05 })}
  ${homeBal({ balance: D.balance, available: D.available, ready: `<div>${B('span', 'ready', 'ready', `<i>${ic.check(14)}</i>Repayment ready: ${gbp(D.repay)} on ${dueShort}`)}</div>` })}
  <div style="height:24px"></div>${forYou([insurance])}<div class="spacer"></div></div>${tabbar()}</div>`;

  // s05p and s06: Payments. s06 is the same page with the date sheet open over it.
  const payPage = (changed, sheet) => `<div class="pg"${sheet ? ' inert' : ''}>${status(D.times.s06)}${bar('Payments', false, 'back', 'Back')}
  <div class="pad">
   <div class="card blk" style="padding:4px 16px">
    <div class="kv"><span>Monthly payment</span><b class="m">${gbp(D.repay)}</b></div>
    <div class="kv"><span>Payment date</span><b>${dateRow(changed)}</b></div>
    <div class="kv"><span>Pay from</span><b>${D.bank.name}, ${D.bank.last4}</b></div></div>
   <div class="card blk"><span class="ready" style="margin:0"><i>${ic.check(14)}</i>Repayment ready: ${gbp(D.repay)} on ${dueShort}</span>
    <div class="cap" style="margin-top:8px">Bank connection checked ${fmt.short(D.today)} at ${D.checkedAt}. It runs out on ${fmt.dmy(D.connectedUntil)}.</div></div>
   ${B('span', 'pill alt big', changed ? nowhere : 'change', 'Change the date')}
  </div></div>`;
  T.s05p = (st) => `<div class="ph"><div class="flow"${st && st.dateChanged ? ' data-changed="1"' : ''}>${payPage(!!(st && st.dateChanged), false)}</div></div>`;
  T.s06 = () => `<div class="ph"><div class="flow">${payPage(false, true)}
  <button type="button" class="scrim" data-act="cancel" aria-label="Close"></button>
  <div class="sheet" role="dialog" aria-modal="true" aria-label="Payment date"><div class="grab"></div><div class="h1" style="font-size:var(--t18)">Payment date</div>
   <div class="field"><b>${D.newDay}th</b><span>of each month</span></div>
   <div class="dates"><div class="kv col"><span>Next payment</span><b class="m">${fmt.long(D.due)}, ${gbp(D.repay)}</b><span style="font-size:var(--t12)">This one does not change</span></div><div class="kv col"><span>From then on</span><b class="m">${fmt.long(D.next[1])}, ${gbp(D.repay)}</b></div></div>
   <div class="note">${ic.info(20)}<span>Paying later in the month can change the interest on your balance. The late fee is still up to <b class="m">${gbp(D.lateFee, { pence: false })}</b>. Your next statement shows the exact amounts.</span></div>
   ${B('span', 'pill big', 'confirm', 'Confirm')}${B('div', 'link', 'cancel', 'Cancel', ' style="padding:2px"')}</div></div></div>`;

  // s07: a repayment that failed. Reached by a jump only. Its buttons show the toast.
  T.s07 = () => `<div class="ph"><div class="flow">${status(D.times.s07)}${bar('Your repayment', false, 'home', 'Back')}
  <div class="pad">
   <div class="card blk"><span class="tag bad">${ic.xcircle(16)}Not taken</span>
    <div class="h1" style="margin-top:12px">Your <span class="m" style="color:var(--ever)">${gbp(D.repay)}</span> repayment was not taken</div>
    <p class="txt" style="margin-top:10px">On ${fmt.long(D.due)}, Zable tried to take it from ${D.bank.name}, account ending ${D.bank.last4}. The bank connection had ended on ${D.connectionEnded.getUTCDate()} ${MO[D.connectionEnded.getUTCMonth()]}.</p></div>
   <div class="card blk" style="padding:4px 16px"><div class="kv"><span>Late fee added so far</span><b class="m">${gbp(0)}</b></div>
    <div class="kv"><span>No late fee if you pay by</span><b>${D.failedTime} on ${fmt.long(D.graceDay).replace(/ 20\d\d$/, '')}</b></div></div>
   <div style="margin-top:auto;padding-top:20px;display:flex;flex-direction:column;gap:8px">${B('span', 'pill big', nowhere, 'Pay ' + gbp(D.repay) + ' now')}${B('div', 'link', nowhere, 'Reconnect your bank instead')}</div>
  </div></div></div>`;

  // dates and names are kept on one line, as in the static build
  const NB = ' ';
  const nb = (h) => h.replace(/(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, '$1' + NB + '$2').replace(/\b(ending|Sunday|Saturday|Thursday|Monday|Friday|Sat|Mon|Thu|Sun|Fri) (\d)/g, '$1' + NB + '$2').replace(/(Elmwood) (Bank)/g, '$1' + NB + '$2').replace(/(Pay) (from|£)/g, '$1' + NB + '$2').replace(/(December|January|February|March|April|May|June|July|August|September|October|November) (20\d\d)/g, '$1' + NB + '$2');

  // ---------- state machine (pure) ----------
  const SCREENS = ['s01', 's02', 's03', 's03b', 's04', 's05', 's05p', 's06', 's07'];
  // what a jump from the page implies about the repayment: set before the bank is reconnected, fixed after
  const FIXED_AT = { s01: false, s02: false, s03: false, s03b: false, s07: false, s04: true, s05: true, s05p: true, s06: true };
  const initial = () => ({ screen: 's01', fixed: false, dateChanged: false, history: [] });
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const hist = (s) => (Array.isArray(s.history) ? s.history : []);
  // Home is the warning until the bank is reconnected, then the quiet state
  const homeOf = (s) => (s.fixed ? 's05' : 's01');
  // action type -> { from screen: to screen }. Anything else is a no-op.
  const TR = {
    fix: { s01: 's02' },
    reconnect: { s02: 's03' },
    continue: { s03: 's03b' },
    close: { s03: 's02', s03b: 's02' },
    cancel: { s03: 's02', s03b: 's02', s06: 's05p' },
    connected: { s03b: 's04' },
    ready: { s05: 's05p' },
    change: { s05p: 's06' },
    confirm: { s06: 's05p' },
    back: { s05p: 's05' },
  };
  const canGoBack = (s) => s.screen !== 's01' || hist(s).length > 0;

  // move to a screen with the flags. Nothing changed means the same object comes back.
  function moveTo(s, screen, fixed, dateChanged) {
    if (screen === s.screen && fixed === s.fixed && dateChanged === s.dateChanged) return s;
    return { screen, fixed, dateChanged, history: screen === s.screen ? hist(s) : hist(s).concat(s.screen) };
  }

  function next(s, a) {
    if (!s || typeof s.screen !== 'string' || !a || typeof a.type !== 'string') return s;
    if (a.type === 'go') {
      if (SCREENS.indexOf(a.screen) < 0) return s;
      return moveTo(s, a.screen, FIXED_AT[a.screen], a.screen === 's05p' ? !!s.dateChanged : false);
    }
    if (a.type === 'restart') {
      const i = initial();
      return s.screen === i.screen && !s.fixed && !s.dateChanged && hist(s).length === 0 ? s : i;
    }
    const fixed = !!s.fixed, dc = !!s.dateChanged;
    if (a.type === 'home') {
      if (s.screen === 's02' || s.screen === 's04') return moveTo(s, homeOf(s), fixed, dc);
      if (s.screen === 's07' && hist(s).length > 0) return moveTo(s, homeOf(s), fixed, dc);
      return s;
    }
    if (a.type === 'change' && dc) return s;
    const row = has(TR, a.type) ? TR[a.type] : null;
    const to = row && has(row, s.screen) ? row[s.screen] : null;
    if (!to) return s;
    // reconnecting the bank is what mends the repayment, and Confirm is what moves the date
    return moveTo(s, to, a.type === 'connected' ? true : fixed, a.type === 'confirm' ? true : dc);
  }

  const renderScreen = (id, st) => nb((T[id] || T.s01)(st));
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, canGoBack, snapshot, renderScreen, homeOf, SCREENS, data: D, timing: null };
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
  const TM = { fadeCleanup: 240, sheetCleanup: 240, wait: 3000, toast: 1600 };
  api.timing = TM;

  const want = params.get('screen');
  let st = initial();
  if (SCREENS.indexOf(want) >= 0) {
    st = { screen: want, fixed: FIXED_AT[want], dateChanged: want === 's05p' && params.get('date') === '28', history: [] };
  }

  const timers = new Set();
  let toastTimer = 0, cleanTimer = 0;
  const later = (fn, ms) => { const id = win.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  function stopMotion() {
    timers.forEach((id) => win.clearTimeout(id));
    timers.clear();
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

  // ----- painting -----
  // kind: 'fade' (new layer fades in over the old one), 'sheet' (the page is the same, the date sheet leaves), 'inplace' (same screen, markup swapped)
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
      layer.innerHTML = renderScreen(st.screen, st);
      layer.scrollTop = top;
    } else {
      layer = doc.createElement('div');
      layer.className = 'scr' + (live ? ' live' : '');
      layer.setAttribute('data-screen', st.screen);
      layer.tabIndex = -1;
      layer.innerHTML = renderScreen(st.screen, st);
      if (old && live && kind === 'sheet') {
        // the new page goes under the old one, and the sheet and scrim slide away to show it
        layer.classList.remove('live');
        old.classList.add('out', 'closing');
        old.setAttribute('inert', '');
        old.setAttribute('aria-hidden', 'true');
        view.insertBefore(layer, old);
        cleanTimer = win.setTimeout(() => { cleanTimer = 0; old.remove(); layer.classList.add('live'); }, TM.sheetCleanup);
      } else if (old && live && kind === 'fade') {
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
    if (staticMode) {
      // static pictures are drawn at their full height, as in the PNGs
      const h = (D.heights[st.screen] || 780) + 'px';
      phone.style.height = h;
      scaler.style.height = h;
    }
    // the waiting screen moves on by itself, as if the bank had answered. Never in static mode.
    if (!staticMode && st.screen === 's03b') later(() => dispatch({ type: 'connected' }, false), TM.wait);
    if ((user || hadFocus) && kind !== 'inplace') layer.focus({ preventScroll: true });
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    if (st.screen === prev.screen) { paint('inplace', user); return; }
    paint(prev.screen === 's06' && st.screen === 's05p' ? 'sheet' : 'fade', user);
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

  // drawn buttons are divs and spans, so Enter and Space work like a click
  phone.addEventListener('keydown', (e) => {
    const t = e.target;
    const r = t && t.getAttribute ? t.getAttribute('role') : null;
    if ((e.key === 'Enter' || e.key === ' ') && r === 'button' && t.tagName !== 'BUTTON') {
      e.preventDefault();
      t.click();
    }
  });

  win.addEventListener('message', (e) => {
    if (e.origin !== win.location.origin) return;
    if (e.source !== win.parent && e.source !== win) return;
    const d2 = e.data;
    if (!d2 || typeof d2 !== 'object' || d2.target !== 'concept-proto') return;
    if (d2.type === 'go' && typeof d2.screen === 'string') dispatch({ type: 'go', screen: d2.screen }, false);
    else if (d2.type === 'restart') dispatch({ type: 'restart' }, false);
  });

  win.addEventListener('resize', fit);
  fit();
  paint('none', false);
  post();
})(typeof window !== 'undefined' ? window : globalThis);
