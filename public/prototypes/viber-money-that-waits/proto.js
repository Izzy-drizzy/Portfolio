/* Concept prototype: money that waits. Unsolicited concept, not affiliated with Rakuten Viber.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data, written once. Every name, amount and date is invented. ----------
  const D = {
    sender: { name: 'Eleni Markou', first: 'Eleni', ini: 'EM' },
    recip: { name: 'Nikos Pappas', first: 'Nikos', ini: 'NP' },
    limitExpress: 120,
    limitFull: 4500,
    received: 40,
    payment: 200,
    earlier: { date: new Date(Date.UTC(2026, 11, 3)), time: '09:15' },
    sentAt: new Date(Date.UTC(2026, 11, 7)),
    sentTime: '18:42',
    waitDays: 7,
    clock: { s01: '18:44', s02: '18:45', s03: '18:46', s04: '18:51', s05: '18:52', s03b: '18:53', s05b: '18:55', s05c: '18:57', s06: '18:58', s07: '19:06', s08: '18:50', s09: '18:45', s10: '09:20' },
    details: [['Country of birth', 'Greece'], ['Nationality', 'Greek'], ['Address', 'Ermou 25, 105 63 Athens'], ['Source of funds', 'Salary'], ['Occupation', 'Electrician']],
    s10Date: new Date(Date.UTC(2026, 11, 8)),
  };
  const DAY = 86400000;
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dm = (d) => d.getUTCDate() + ' ' + mon[d.getUTCMonth()];
  const dwm = (d) => dow[d.getUTCDay()] + ' ' + dm(d);
  const expiry = new Date(D.sentAt.getTime() + D.waitDays * DAY);
  const daysLeft = (today) => Math.round((expiry - today) / DAY);
  const eur = (n, dec = true) => '€' + (dec ? n.toFixed(2) : String(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const total = D.received + D.payment;
  const withinLimit = D.limitExpress - D.received;
  const left0 = daysLeft(D.sentAt);
  const left10 = daysLeft(D.s10Date);
  const dl = (n) => n + ' day' + (n === 1 ? '' : 's') + ' left';
  const pctOf = (n) => (n / total * 100).toFixed(2) + '%';
  const recvPct = (total / D.limitFull * 100).toFixed(1) + '%';

  // ---------- icons ----------
  const I = {
    back: '<path d="M14.5 5 7.5 12l7 7"/>',
    chev: '<path d="m7 10 5 5 5-5"/>',
    phone: '<path d="M6.5 4h3l1.5 4-2 1.5a10 10 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4.5 6a2 2 0 0 1 2-2z"/>',
    video: '<rect x="3.5" y="6.5" width="11.5" height="11" rx="2.5"/><path d="m15 11 5-3v8l-5-3"/>',
    x: '<path d="M7 7l10 10M17 7 7 17"/>',
    tick: '<path d="m6 12.5 4 4 8-9"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4.2 4.2 0 0 0 7 0M9 9.5v.1M15 9.5v.1"/>',
    img: '<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="m4.5 16 4.5-4.5 4 4 2.5-2.5 4 4M9 9.5v.1"/>',
    cam: '<path d="M4 8.5a2 2 0 0 1 2-2h2l1.2-2h5.6l1.2 2h2a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
    shield: '<path d="M12 3.5 5 6v5.5c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    retry: '<path d="M19 12a7 7 0 1 1-2.2-5.1M19 4.5v4h-4"/>',
    alert: '<path d="M12 7v6.5M12 17v.1"/>',
    ret: '<path d="M9 7 4.5 11.5 9 16M5 11.5h9a5 5 0 0 1 5 5V18"/>',
    eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.8"/>',
  };
  const ic = (n, s = 20, sw = 1.8, st = '') => `<svg class="ic" viewBox="0 0 24 24" style="width:${s}px;height:${s}px;${st}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  // everything a person can tap carries data-act. Controls drawn under the s02 sheet get nothing, so they are not reachable.
  const act = (a, label, under) => (under ? '' : `data-act="${a}" role="button" tabindex="0"${label ? ` aria-label="${label}"` : ''}`);

  // ---------- parts ----------
  const status = (t) => `<div class="sb" aria-hidden="true"><span>${t}</span><span class="r"><span class="sig"><i></i><i></i><i></i><i></i></span><svg class="wifi" viewBox="0 0 17 12" width="17" height="12"><path d="M8.5 2.4c2.3 0 4.4.9 6 2.4l1.1-1.2A10.4 10.4 0 0 0 8.5.7 10.4 10.4 0 0 0 1.4 3.6l1.1 1.2a8.7 8.7 0 0 1 6-2.4zm0 3.6c1.4 0 2.6.5 3.6 1.4l1.1-1.2a7.1 7.1 0 0 0-9.4 0l1.1 1.2c1-.9 2.2-1.4 3.6-1.4zm0 3.5c.6 0 1.2.2 1.6.6L8.5 12 6.9 10.1c.4-.4 1-.6 1.6-.6z" fill="currentColor"/></svg><span class="bat"><i></i></span></span></div>`;
  const hdr = (name, backAct, under) => `<div class="hd"><div class="back" ${act(backAct, 'Back', under)}>${ic('back', 24, 2)}</div><div class="ttl"><div class="nm">${name}${ic('chev', 14, 2)}</div><div class="sub">Online</div></div><div class="acts"><div class="ctl" ${act('nowhere', 'Voice call', under)}>${ic('phone', 22, 1.8)}</div><div class="ctl" ${act('nowhere', 'Video call', under)}>${ic('video', 24, 1.8)}</div></div></div>`;
  const cmp = (under) => `<div class="cmp"><div class="in"><div class="ctl" ${act('nowhere', 'Add', under)}>${ic('plus', 22, 1.8)}</div><span class="ph" ${act('nowhere', '', under)}>Message</span><div class="ctl" ${act('nowhere', 'Emoji', under)}>${ic('smile', 22)}</div><div class="ctl" ${act('nowhere', 'Photos', under)}>${ic('img', 22)}</div><div class="ctl" ${act('nowhere', 'Camera', under)}>${ic('cam', 22)}</div><div class="send" ${act('nowhere', 'Voice message', under)}>${ic('mic', 18, 2)}</div></div></div><div class="home"></div>`;
  const day = (t) => `<div class="day">${t}</div>`;
  const inRow = (ini, inner) => `<div class="row"><div class="av">${ini}</div>${inner}</div>`;
  const meRow = (inner) => `<div class="row me">${inner}</div>`;
  const chatShell = (name, clock, body, extra, backAct, under) => `${status(clock)}${hdr(name, backAct || 'nowhere', under)}<div class="chat">${body}</div>${cmp(under)}${extra || ''}`;

  // the earlier 40 euros, shown in the recipient's chat
  const earlierRecv = () => `${day(dwm(D.earlier.date))}${inRow(D.sender.ini, `<div class="b pay in-first"><div class="lab">Pay</div><div class="amt">${eur(D.received)}</div><div class="st"><span class="pill-ok">${ic('tick', 15, 2.6)}You received ${eur(D.received)}</span></div><div class="tm2">${D.earlier.time}</div></div>`)}`;

  // the waiting payment banner used on pages
  const wb = (top, left) => `<div class="wb" style="top:${top}px"><span class="eur">€</span><span><b>${eur(D.payment)}</b> waiting for you</span><span class="d">${dl(left)}</span></div>`;

  const S = {};

  S.s01 = () => chatShell(D.sender.name, D.clock.s01,
    `${earlierRecv()}
   ${day(dwm(D.sentAt))}
   ${inRow(D.sender.ini, `<div class="b pay in-first"><div class="lab">Pay</div><div class="amt">${eur(D.payment)}</div><div class="st"><span class="pill-wait">${ic('clock', 15, 2.2)}is waiting for you</span></div><div class="note">Verify your identity to receive it. <b>${dl(left0).replace(' ', '&nbsp;')}.</b></div><div class="btn" ${act('finish')}>Finish verification</div><div class="tm2">${D.sentTime}</div></div>`)}`);

  // s02 why it is waiting: a sheet over the chat
  const limitBar = () => {
    const lm = D.limitExpress / total * 100;
    return `<div class="lim">
    <div class="cap"><span style="left:calc(${lm}% - 38px)">Limit ${eur(D.limitExpress, false)}</span></div>
    <div class="track"><i class="a" style="width:${pctOf(D.received)}"></i><i class="b1" style="left:${pctOf(D.received)};width:${(withinLimit / total * 100).toFixed(2)}%"></i><i class="b2" style="left:${lm}%;right:0"></i><i class="mark" style="left:calc(${lm}% - 1px)"></i></div>
    <div class="ax"><span style="left:0">€0</span><span style="right:0">${eur(total, false)} if received</span></div></div>
   <div class="leg">
    <div><i style="background:var(--pur)"></i>Received so far<b>${eur(D.received)}</b></div>
    <div><i style="background:var(--pur2);opacity:.6"></i>This payment<b>${eur(D.payment)}</b></div>
    <div><i style="background:#fff;border:1.5px solid var(--ink)"></i>Limit until verified<b>${eur(D.limitExpress)}</b></div>
   </div>`;
  };
  S.s02 = () => chatShell(D.sender.name, D.clock.s02,
    `${earlierRecv()}${day(dwm(D.sentAt))}
   ${inRow(D.sender.ini, `<div class="b pay in-first"><div class="lab">Pay</div><div class="amt">${eur(D.payment)}</div><div class="st"><span class="pill-wait">${ic('clock', 15, 2.2)}is waiting for you</span></div></div>`)}`,
    `<div class="scrim" ${act('close', 'Close')}></div>
   <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="grab"></div><div class="x" ${act('close', 'Close')}>${ic('x', 16, 2.2)}</div>
    <h2 id="sheet-title">Why your ${eur(D.payment)} is waiting</h2>
    <p>Until you finish verification, your wallet can receive up to ${eur(D.limitExpress, false)}. You have received ${eur(D.received, false)} so far and this payment is ${eur(D.payment, false)}.</p>
    ${limitBar()}
    <div class="safe">${ic('shield', 24, 1.8, 'color:var(--pur)')}<div class="t"><b>Your money is safe.</b> If you do not finish by ${dwm(expiry)}, it goes back to ${D.sender.first}. Verification needs a photo of your ID and a selfie.</div></div>
    <div class="btn" ${act('see-left')} style="margin-top:16px">See what is left</div></div>`, 'nowhere', true);

  // s03 and s03b: what is left to do. idDone is true after the ID photo is accepted.
  const tickRow = (t) => `<div class="stp done"><span class="m">${ic('tick', 14, 3)}</span><div><div class="n">${t}</div></div></div>`;
  const todoRow = (n, t, sub) => `<div class="stp todo"><span class="m">${n}</span><div><div class="n">${t}</div><div class="s">${sub}</div></div></div>`;
  const s03page = (id, idDone) => `${status(D.clock[id])}<div class="page">
  <div class="nav"><div ${act('back', 'Back')} style="width:32px">${ic('back', 24, 2)}</div><div class="c">Finish verification</div><div class="sp"></div></div>
  ${wb(100, left0)}
  <div class="body" style="top:160px">
   <h2>${idDone ? 2 : 3} steps left</h2>
   <p>Your limit goes from ${eur(D.limitExpress, false)} to ${eur(D.limitFull, false)} a month.</p>
   <div class="steps">
    ${['Your location', 'Your name and date of birth', 'Your email', 'Your PIN'].map(tickRow).join('')}
    ${idDone ? tickRow('Photo of your ID') : todoRow(1, 'Photo of your ID', 'Passport or EU national ID card')}
    ${todoRow(2, 'A selfie', 'Clear and of good quality')}
    ${todoRow(3, 'A few details about you', 'Country of birth, nationality, address, source of funds, occupation')}
   </div></div>
  <div class="foot"><div class="btn" ${act(idDone ? 'selfie' : 'start-id')}>${idDone ? 'Take a selfie' : 'Start with your ID'}</div></div></div><div class="home"></div>`;
  S.s03 = () => s03page('s03', false);
  S.s03b = () => s03page('s03b', true);

  // s04 photo of your ID: a plain card outline, no real document, no camera
  const cardDraw = () => '<div class="card"><i class="ph"></i><i class="bar" style="left:96px;top:24px;width:120px"></i><i class="bar" style="left:96px;top:46px;width:90px"></i><i class="bar" style="left:96px;top:68px;width:104px"></i><i class="bar" style="left:18px;top:122px;width:190px"></i><i class="bar" style="left:18px;top:144px;width:140px"></i></div>';
  S.s04 = () => `<div class="dark">${status(D.clock.s04)}</div><div class="page cam">
  <div class="nav"><div ${act('close', 'Close')} style="width:32px">${ic('x', 24, 2)}</div><div class="c">Photo of your ID</div><div class="sp"></div></div>
  ${wb(100, left0)}
  <div class="body" style="top:160px;left:30px;right:30px;text-align:center;font-size:13px;color:#c9c8d3">Step 1 of 3</div>
  <div class="frame">${cardDraw()}</div>
  <div class="inst"><b>Put the front of your ID inside the frame</b><span>Passport or EU national ID card. Keep it flat and avoid glare.</span></div>
  <div class="shutter" ${act('shutter', 'Take photo')}><i></i></div></div><div class="dark"><div class="home"></div></div>`;

  // s05 photo not accepted
  S.s05 = () => `${status(D.clock.s05)}<div class="page">
  <div class="nav"><div ${act('close', 'Close')} style="width:32px">${ic('x', 24, 2)}</div><div class="c">Photo of your ID</div><div class="sp"></div></div>
  ${wb(100, left0)}
  <div class="body" style="top:160px">
   <div class="thumb"><div class="tag">Not accepted</div>${cardDraw()}</div>
   <div class="why"><span class="ico">${ic('alert', 15, 2.6)}</span><div><h2>We could not read this photo</h2><p style="margin-top:4px">The photo is too blurred to read.</p></div></div>
   <div class="tips"><div><i>1</i>Hold your phone still and tap the screen to focus.</div><div><i>2</i>Put your ID on a flat surface with light on it, so there is no glare.</div></div>
  </div>
  <div class="foot"><div class="btn" ${act('retake')}>${ic('retry', 18, 2)}Retake</div></div></div><div class="home"></div>`;

  // s05b the selfie step: a plain oval, nothing that looks like a face
  S.s05b = () => `<div class="dark">${status(D.clock.s05b)}</div><div class="page cam">
  <div class="nav"><div ${act('close', 'Close')} style="width:32px">${ic('x', 24, 2)}</div><div class="c">Selfie</div><div class="sp"></div></div>
  ${wb(100, left0)}
  <div class="body" style="top:160px;left:30px;right:30px;text-align:center;font-size:13px;color:#c9c8d3">Step 2 of 3</div>
  <div class="oval"></div>
  <div class="inst" style="top:480px"><b>Take a selfie</b><span>Make sure the photo is clear and of good quality.</span></div>
  <div class="shutter" ${act('shutter', 'Take photo')}><i></i></div></div><div class="dark"><div class="home"></div></div>`;

  // s05c the details step: drawn rows, not real inputs
  S.s05c = () => `${status(D.clock.s05c)}<div class="page">
  <div class="nav"><div ${act('back', 'Back')} style="width:32px">${ic('back', 24, 2)}</div><div class="c">Your details</div><div class="sp"></div></div>
  ${wb(100, left0)}
  <div class="body" style="top:160px">
   <div style="font-size:13px;color:var(--mut)">Step 3 of 3</div>
   <h2 style="margin-top:4px">Check your details</h2>
   <div class="drow-list">${D.details.map(([k, v]) => `<div class="drow" ${act('nowhere')}><div><div class="k">${k}</div><div class="v">${v}</div></div>${ic('chev', 18, 2, 'transform:rotate(-90deg);color:#a0a0aa')}</div>`).join('')}</div>
  </div>
  <div class="foot"><div class="btn" ${act('send')}>Send for checking</div></div></div><div class="home"></div>`;

  // s06 we are checking. Only the arc has a class, so the motion can turn it alone.
  S.s06 = () => `${status(D.clock.s06)}<div class="page">
  <div class="nav"><div class="sp"></div><div class="c">Verification</div><div class="sp"></div></div>
  ${wb(100, left0)}
  <div class="body" style="top:164px">
   <div class="spin"><svg viewBox="0 0 84 84" width="84" height="84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="#e7e5f4" stroke-width="7"/><path class="arc" d="M42 8a34 34 0 0 1 34 34" fill="none" stroke="#7160f1" stroke-width="7" stroke-linecap="round"/><g transform="translate(26 26)" fill="none" stroke="#7160f1" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="9" width="22" height="15" rx="3"/><path d="M10 14h5M10 19h9"/></g></svg></div>
   <h2 style="text-align:center;margin-top:18px">We are checking your details</h2>
   <p style="text-align:center">Your ${eur(D.payment)} is still waiting and ${D.sender.first} can see that.</p>
   <div class="nx">
    <div><span class="m">1</span>You sent your ID photo, your selfie and your details. It usually takes a few minutes.</div>
    <div><span class="m">2</span>We will send you a message in your chat with ${D.sender.first}.</div>
    <div><span class="m">3</span>If the check passes, ${eur(D.payment)} goes into your wallet.</div>
   </div>
   <div class="seen" ${act('look')}>${ic('eye', 18, 1.8, 'color:var(--pur)')}<span>What ${D.sender.first} sees. <span class="textlink">Take a look</span></span></div>
  </div>
  <div class="foot"><div class="btn" ${act('back-to-chat')}>Back to chat</div></div></div><div class="home"></div>`;

  // s07 received. Both pills are in the page, the waiting one only shows during the motion.
  S.s07 = () => chatShell(D.sender.name, D.clock.s07,
    `${earlierRecv()}${day(dwm(D.sentAt))}
   ${inRow(D.sender.ini, `<div class="b pay in-first"><div class="lab">Pay</div><div class="amt">${eur(D.payment)}</div><div class="st"><span class="pill-wait s7w">${ic('clock', 15, 2.2)}is waiting for you</span><span class="pill-ok s7r">${ic('tick', 15, 2.6)}You received ${eur(D.payment)}</span></div><div class="tm2">${D.clock.s07}</div></div>`)}
   <div class="sysline">Your identity is verified</div>
   <div class="walletcard"><div class="gr"><div class="t">Your wallet</div><div class="v">${eur(total)}</div></div><div class="wc2">
    <div class="l"><span>Received this month</span><span>${eur(total, false)} of ${eur(D.limitFull, false)}</span></div><div class="mini"><i style="width:${recvPct}"></i></div>
    <div class="l" style="margin-top:6px"><span>Your limit is now</span><span>${eur(D.limitFull, false)} a month</span></div><div class="lnk" ${act('nowhere')}>Open wallet</div></div></div>`);

  // s08 the sender's chat
  S.s08 = () => chatShell(D.recip.name, D.clock.s08,
    `${day(dwm(D.earlier.date))}
   ${meRow(`<div class="b pay"><div class="lab">Pay</div><div class="amt">${eur(D.received)}</div><div class="st"><span class="pill-ok">${ic('tick', 15, 2.6)}You sent ${eur(D.received)}</span></div><div class="tm2">${D.earlier.time}</div></div>`)}
   ${day(dwm(D.sentAt))}
   ${meRow(`<div class="b pay"><div class="lab">Pay</div><div class="amt">${eur(D.payment)}</div><div class="st"><span class="pill-wait">${ic('clock', 15, 2.2)}Waiting for ${D.recip.first} to verify their identity</span></div><div class="note">Returns to you on <b>${dwm(expiry)}</b> if it is not done. ${D.recip.first} can see that your payment is waiting.</div><div class="btn sec red" ${act('nowhere')}>Cancel payment</div><div class="tm2">${D.sentTime}</div></div>`)}`,
    '', 'back');

  // s09 the seven days pass. a is the recipient's side, b is the sender's side.
  S.s09a = () => chatShell(D.sender.name, D.clock.s09,
    `${earlierRecv()}${day(dwm(expiry))}
   ${inRow(D.sender.ini, `<div class="b pay in-first"><div class="lab">Pay</div><div class="amt">${eur(D.payment)}</div><div class="st"><span class="pill-ret">${ic('ret', 15, 2)}Returned to ${D.sender.name}</span></div><div class="note">The ${D.waitDays} days ended on ${dwm(expiry)} and verification was not finished. ${D.sender.first} can send again once you finish verification.</div><div class="btn sec" ${act('finish')}>Finish verification</div><div class="tm2">${D.sentTime}</div></div>`)}`);
  S.s09b = () => chatShell(D.recip.name, D.clock.s09,
    `${day(dwm(D.earlier.date))}
   ${meRow(`<div class="b pay"><div class="lab">Pay</div><div class="amt">${eur(D.received)}</div><div class="st"><span class="pill-ok">${ic('tick', 15, 2.6)}You sent ${eur(D.received)}</span></div><div class="tm2">${D.earlier.time}</div></div>`)}
   ${day(dwm(expiry))}
   ${meRow(`<div class="b pay"><div class="lab">Pay</div><div class="amt">${eur(D.payment)}</div><div class="st"><span class="pill-ret">${ic('ret', 15, 2)}Returned to your wallet</span></div><div class="note">${D.recip.first} did not finish verification in ${D.waitDays} days. Your ${eur(D.payment)} is back in your wallet.</div><div class="btn" ${act('nowhere')}>Send again</div><div class="tm2">${D.sentTime}</div></div>`)}`);

  // s10 verification not passed
  S.s10 = () => `${status(D.clock.s10)}<div class="page">
  <div class="nav"><div ${act('close', 'Close')} style="width:32px">${ic('x', 24, 2)}</div><div class="c">Verification</div><div class="sp"></div></div>
  ${wb(100, left10)}
  <div class="body" style="top:164px">
   <div class="why" style="margin-top:0"><span class="ico">${ic('alert', 15, 2.6)}</span><div><h2>We could not verify you</h2><p style="margin-top:4px">The document you used has expired.</p></div></div>
   <div class="safe" style="margin-top:20px">${ic('shield', 24, 1.8, 'color:var(--pur)')}<div class="t"><b>Your ${eur(D.payment)} is still waiting.</b> It stays until ${dwm(expiry)}. Then it goes back to ${D.sender.first}.</div></div>
  </div>
  <div class="foot"><div class="hint" style="text-align:left;margin-bottom:10px">Two ways on</div><div class="btn" ${act('another-doc')}>Use another document</div><div class="btn sec" ${act('let-return')} style="margin-top:10px">Let the payment return</div></div></div><div class="home"></div>`;

  // ---------- state machine (pure) ----------
  const SCREENS = ['s01', 's02', 's03', 's03b', 's04', 's05', 's05b', 's05c', 's06', 's07', 's08', 's09a', 's09b', 's10'];
  const initial = () => ({ screen: 's01', idAccepted: false, retaken: false, history: [] });
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  // what a jump from the page does to the flags: clear both, set idAccepted, or leave alone
  const GO_FLAGS = { s01: 'clear', s02: 'clear', s09a: 'clear', s03: 'clear', s04: 'clear', s05: 'clear', s03b: 'accept', s05b: 'accept', s05c: 'accept', s06: 'accept', s07: 'accept' };

  // action type -> { from screen: to screen }. Anything else is a no-op.
  const T = {
    finish: { s01: 's02', s09a: 's03' },
    'see-left': { s02: 's03' },
    'start-id': { s03: 's04' },
    selfie: { s03b: 's05b' },
    send: { s05c: 's06' },
    'back-to-chat': { s06: 's07' },
    look: { s06: 's08' },
    'let-return': { s10: 's09a' },
    back: { s03: 's02', s03b: 's04', s05c: 's03b', s08: 's06' },
    close: { s02: 's01', s04: 's03', s05: 's04', s05b: 's03b', s10: 's04' },
  };

  const canGoBack = (s) => !(s.screen === 's01' && s.history.length === 0);

  const to = (s, screen, patch) => ({
    screen,
    idAccepted: patch && has(patch, 'idAccepted') ? patch.idAccepted : s.idAccepted,
    retaken: patch && has(patch, 'retaken') ? patch.retaken : s.retaken,
    history: s.history.concat(s.screen),
  });

  function next(s, a) {
    if (!a || typeof a.type !== 'string') return s;
    const t = a.type;
    if (t === 'go') {
      if (SCREENS.indexOf(a.screen) < 0) return s;
      const f = has(GO_FLAGS, a.screen) ? GO_FLAGS[a.screen] : '';
      const patch = f === 'clear' ? { idAccepted: false, retaken: false } : f === 'accept' ? { idAccepted: true } : null;
      if (a.screen === s.screen) {
        if (!patch) return s;
        const same = (!has(patch, 'idAccepted') || patch.idAccepted === s.idAccepted) && (!has(patch, 'retaken') || patch.retaken === s.retaken);
        return same ? s : { screen: s.screen, idAccepted: has(patch, 'idAccepted') ? patch.idAccepted : s.idAccepted, retaken: has(patch, 'retaken') ? patch.retaken : s.retaken, history: s.history };
      }
      return to(s, a.screen, patch);
    }
    if (t === 'restart') {
      const quiet = s.screen === 's01' && !s.idAccepted && !s.retaken && s.history.length === 0;
      return quiet ? s : initial();
    }
    if (t === 'shutter') {
      if (s.screen === 's05b') return to(s, 's05c');
      if (s.screen !== 's04') return s;
      // first visit: the photo is not accepted. After a retake, or once the ID is accepted, it goes on.
      if (!s.idAccepted && !s.retaken) return to(s, 's05');
      return to(s, 's03b', { idAccepted: true, retaken: false });
    }
    if (t === 'retake') return s.screen === 's05' ? to(s, 's04', { retaken: true }) : s;
    if (t === 'another-doc') return s.screen === 's10' ? to(s, 's04', { idAccepted: false, retaken: false }) : s;
    const row = has(T, t) ? T[t] : null;
    const dest = row && has(row, s.screen) ? row[s.screen] : null;
    return dest ? to(s, dest) : s;
  }

  const renderScreen = (id) => (S[id] || S.s01)();
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, canGoBack, snapshot, renderScreen, SCREENS, data: D, timing: null, pending: () => 0 };
  root.ConceptProto = api;

  // ---------- browser view ----------
  if (typeof document === 'undefined' || typeof window === 'undefined' || root !== window) return;

  const win = window;
  const doc = document;
  const params = new URLSearchParams(win.location.search);
  const framed = win.self !== win.top;
  const html = doc.documentElement;
  html.classList.add(framed ? 'framed' : 'standalone');
  const forcedStatic = params.get('static') === '1';
  if (forcedStatic) html.classList.add('static');
  const isStatic = () => forcedStatic || (win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const phone = doc.getElementById('phone');
  const view = doc.getElementById('view');
  const toast = doc.getElementById('toast');

  // timings, in ms
  const TM = { fade: 160, fadeCleanup: 220, receivedAt: 800, walletAfter: 300, toast: 1600 };
  api.timing = TM;

  const want = params.get('screen');
  let st = SCREENS.indexOf(want) >= 0 ? next(initial(), { type: 'go', screen: want }) : initial();

  const timers = new Set();
  let toastTimer = 0, cleanTimer = 0;
  const later = (fn, ms) => { const id = win.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  function stopMotion() { timers.forEach((id) => win.clearTimeout(id)); timers.clear(); }
  api.pending = () => timers.size;

  function fit() {
    const w = win.innerWidth, h = win.innerHeight;
    let s, x = 0, y = 0;
    if (forcedStatic) { s = 1; } else if (framed) { s = w / 360; } else {
      s = Math.min(1, w / 360, h / 840);
      x = (w - 360 * s) / 2;
      y = Math.max(0, (h - 840 * s) / 2);
    }
    html.style.setProperty('--s', String(s));
    html.style.setProperty('--x', x + 'px');
    html.style.setProperty('--y', y + 'px');
  }

  function post() {
    if (!framed) return;
    try { win.parent.postMessage(snapshot(st), win.location.origin); } catch (e) { /* origin not postable (file://) */ }
  }

  // s07: waiting, then received with the system line, then the wallet card about 300 ms later
  function runReceived(layer) {
    layer.classList.add('pre');
    later(() => { layer.classList.remove('pre'); layer.classList.add('rcv'); }, TM.receivedAt);
    later(() => { layer.classList.remove('rcv'); }, TM.receivedAt + TM.walletAfter);
  }

  // kind: 'fade' (new layer fades in over the old one) or 'none'
  function paint(kind, user) {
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
    layer.innerHTML = renderScreen(st.screen);
    if (live && st.screen === 's07') runReceived(layer);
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
    phone.setAttribute('data-screen', st.screen);
    if (user || hadFocus) layer.focus({ preventScroll: true });
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    const moved = st.screen !== prev.screen;
    if (moved) paint('fade', user);
    // one message per real screen change. A restart that only empties the history also reports, because canGoBack changed.
    if (moved || canGoBack(st) !== canGoBack(prev)) post();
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
    const a = t.getAttribute('data-act');
    if (a === 'nowhere') {
      if (toast.classList.contains('show')) { toast.classList.remove('show'); void toast.offsetWidth; }
      showToast();
    } else dispatch({ type: a }, true);
  });

  // controls are divs with role button, so Enter and Space work like a click
  phone.addEventListener('keydown', (e) => {
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.getAttribute && t.getAttribute('role') === 'button') {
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
