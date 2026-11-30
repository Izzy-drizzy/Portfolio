/* Concept prototype: Yonder stopped payment. Unsolicited concept for the Yonder app, not affiliated with Yonder.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node).
   State: { screen, confirmed, notMine, history }. */
(function (root) {
  'use strict';

  // ---------- sample data, written once. Everything below is invented. ----------
  const RATE = 0.8625;                       // pounds per euro, so that 64.00 euros is 55.20 pounds
  const PPP = 5;                             // points per pound, premium credit card
  const eurToGbp = (e) => Math.round(e * RATE * 100) / 100;
  const pts = (g) => Math.floor(g * PPP + 1e-9);
  const D = {
    limit: 6000.00,
    baseBalance: 759.82,                     // December balance on Home before the stopped payment
    basePoints: 12187,
    monday: 'Monday 7 December', tuesday: 'Tuesday 8 December',
    trip: { from: 'Friday 4 December', to: 'Monday 7 December', place: 'Lyon' },
    merchant: 'Brasserie du Quai',
    stopped: { eur: 64.00, time: '20:14', reason: 'This was your first card payment in France, so we stopped it to check with you.' },
    retryTime: '20:16',
    earlier: [
      { name: 'Pharmacie Gambetta', time: '18:52', eur: 11.40, icon: 'plus' },
      { name: 'Café du Pont', time: '15:31', eur: 3.90, icon: 'cup' },
    ],
    topup: { gbp: 3000.00, bank: 'Alder Bank', last4: '4417', when: 'Monday 7 December, 09:12', pausedAt: '09:14', finishBy: '17:00', answerBy: 'Tuesday 8 December, 12:00', team: 'Account checks team', docAt: 'Monday 7 December, 10:05', sourceAt: 'Monday 7 December, 09:31', reviewSince: '08:02', pages: 2 },
    frozenAt: '20:19', notMeAnswerBy: '12:00 on Saturday 5 December', virtualLast4: '0184',
  };
  const stoppedGbp = eurToGbp(D.stopped.eur);                                   // 55.20
  const stoppedPts = pts(stoppedGbp);                                           // 276
  D.earlier.forEach((t) => { t.gbp = eurToGbp(t.eur); });
  const afterBalance = Math.round((D.baseBalance + stoppedGbp) * 100) / 100;    // 815.02
  const beforeAvail = Math.round((D.limit - D.baseBalance) * 100) / 100;        // 5240.18
  const afterAvail = Math.round((D.limit - afterBalance) * 100) / 100;          // 5184.98
  const afterPoints = D.basePoints + stoppedPts;                                // 12463
  const figures = { stoppedGbp, stoppedPts, beforeAvail, afterAvail, afterBalance, afterPoints, earlier: D.earlier.map((t) => [t.name, t.gbp]) };

  const num = (n) => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const gbp = (n) => '£' + num(n);
  const eur = (n) => '€' + num(n);
  const int = (n) => n.toLocaleString('en-GB');
  const split = (n) => { const p = num(n).split('.'); return `£${p[0]}<small>.${p[1]}</small>`; };

  // ---------- icons ----------
  const S = (w, body, sw) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const I = {
    gift: (w) => S(w, '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M3 9h18v3.2H3zM12 9v11M12 9c-1.5-4.5-5.5-4-5.5-1.6C6.5 9 12 9 12 9zm0 0c1.5-4.5 5.5-4 5.5-1.6C17.5 9 12 9 12 9z"/>'),
    user: (w) => S(w, '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18c1.2-2.4 3.2-3.4 5.5-3.4s4.3 1 5.5 3.4"/>'),
    arrow: (w) => S(w, '<path d="M5 12h14M13 6l6 6-6 6"/>', 1.5),
    chevD: (w) => S(w, '<path d="M6 9.5l6 6 6-6"/>', 2),
    slide: (w) => S(w, '<path d="M9.5 5.5 16 12l-6.5 6.5"/>', 2),
    home: (w) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.2 3.5 10.3V20a1 1 0 0 0 1 1H9v-6h6v6h4.5a1 1 0 0 0 1-1v-9.7z"/></svg>`,
    bank: (w) => S(w, '<path d="M3.5 9.5 12 4l8.5 5.5zM6 10v8M10 10v8M14 10v8M18 10v8M3.5 20.5h17"/>', 1.5),
    rewards: (w) => S(w, '<circle cx="12" cy="12" r="8.5"/><path d="M9 9c3 .2 4.6 1.6 4.6 3.8 0 2.2-1.8 3.4-4.1 3.2M14.6 8.6 10.4 16.5"/>', 1.5),
    plane: (w) => S(w, '<path d="M3 13.5 21 5l-4.5 14-4.5-4.5-3 3v-4.5zM8.2 13.5 21 5"/>', 1.5),
    card: (w) => S(w, '<rect x="3" y="6" width="18" height="12.5" rx="2.2"/><path d="M3 10.5h18"/>', 1.5),
    y: (w) => S(w, '<circle cx="12" cy="12" r="8.6"/><path d="M8.2 8c2.8.1 4.2 1.6 4.2 3.6 0 2.3-1.8 3.7-4.2 3.6M14 8l-4.1 8.2"/>', 1.5),
    fork: (w) => S(w, '<path d="M7 3.5v7M4.5 3.5v5a2.5 2.5 0 0 0 5 0v-5M7 10.5V21M17.5 21V3.5c-2.4 1.3-3.4 4-3.4 7.2h3.4"/>', 1.5),
    plus: (w) => S(w, '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8.5v7M8.5 12h7"/>', 1.5),
    cup: (w) => S(w, '<path d="M5 8.5h11v5.5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 9.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v2M11.5 3.5v2"/>', 1.5),
    alert: (w) => S(w, '<path d="M12 7v6M12 16.5v.2"/><circle cx="12" cy="12" r="9"/>', 2),
    check: (w) => S(w, '<path d="M5.5 12.5 10 17l8.5-9.5"/>', 2.2),
    snow: (w) => S(w, '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>', 1.5),
    shield: (w) => S(w, '<path d="M12 3.5 5 6.2v5.3c0 4.4 2.8 7.6 7 9 4.2-1.4 7-4.6 7-9V6.2z"/><path d="m9 12 2.2 2.2L15.2 10"/>', 1.5),
    clock: (w) => S(w, '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 1.6),
    file: (w) => S(w, '<path d="M6.5 3.5h7l4 4v13h-11zM13.5 3.5v4h4M9 12.5h6M9 16h6"/>', 1.5),
    chat: (w) => S(w, '<path d="M4.5 5.5h15v10h-7l-4.5 3.5v-3.5h-3.5z"/>', 1.6),
    pause: (w) => S(w, '<path d="M9 7v10M15 7v10"/>', 2.2),
  };
  const signal = '<svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg>';
  const wifi = '<svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M1.5 4.3a10 10 0 0 1 14 0M4 7a6.4 6.4 0 0 1 9 0"/><circle cx="8.5" cy="10" r="1.2" fill="currentColor" stroke="none"/></svg>';
  const battery = '<svg width="26" height="12" viewBox="0 0 26 12" fill="none" aria-hidden="true"><rect x=".6" y=".6" width="22" height="10.8" rx="3.2" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="19" height="8" rx="2" fill="currentColor"/><rect x="24" y="4" width="1.8" height="4" rx=".9" fill="currentColor" opacity=".5"/></svg>';

  // ---------- parts. Everything a person can press carries data-act ----------
  const NO = 'data-act="nowhere"';
  // a div that behaves as a button: Enter and Space work, see the key handler below
  const bd = (cls, act, inner, extra) => `<div class="${cls}" role="button" tabindex="0" data-act="${act}"${extra || ''}>${inner}</div>`;
  const status = (t, tone) => `<div class="status ${tone || 'light'}" aria-hidden="true"><span>${t}</span><span class="r">${signal}${wifi}${battery}</span></div>`;
  const photo = (src, h, pos, shade) => `<div class="photo" style="height:${h}px"><img src="img/${src}" alt="" style="object-position:${pos}"><div class="shade" style="${shade}"></div></div>`;
  const tabs = (active) => {
    const items = [['Home', 'home'], ['Account', 'bank'], ['Rewards', 'rewards'], ['Travel', 'plane'], ['Membership', 'card']];
    return `<nav class="tabbar" aria-label="Main">${items.map((it) => `<div class="t${active === it[0] ? ' on' : ''}" role="button" tabindex="0" ${NO}${active === it[0] ? ' aria-current="page"' : ''}>${I[it[1]](24)}<span>${it[0]}</span></div>`).join('')}</nav>`;
  };
  const tile = (left, label, valueHtml) => bd('tile', 'nowhere', `<div class="lb"><span>${label}</span>${I.arrow(18)}</div><div class="v">${valueHtml}</div>`, ` style="left:${left}px"`);
  const homeTop = (avail, bal, points) => `
  <div class="avail"><div class="lb">Available</div><div class="v">${gbp(avail)}</div></div>
  <div class="abs" style="right:70px;top:59px">${bd('rb', 'nowhere', I.gift(20), ' aria-label="Gifts"')}</div>
  <div class="abs" style="right:24px;top:59px">${bd('rb', 'nowhere', I.user(20), ' aria-label="Profile"')}</div>
  ${tile(24, 'Dec balance', split(bal))}
  ${tile(188, 'yonderpoints', `${I.y(20)}<span>${int(points)}</span>`)}`;
  const homePhoto = () => photo('home.webp', 600, '50% 66%', 'background:linear-gradient(180deg,rgba(40,12,8,.62) 0%,rgba(40,12,8,.28) 36%,rgba(0,0,0,0) 62%,rgba(0,0,0,.25) 100%)');
  const money = (r) => `<div class="am"><b>${gbp(r.gbp)}</b><span>${eur(r.eur)}</span></div>`;
  const rowOk = (r) => bd('row', 'nowhere', `<div class="ic">${I[r.icon](20)}</div><div class="tx"><div class="nm">${r.name}</div><div class="sb">${D.trip.place} | ${r.time}</div></div>${money(r)}`);
  const earlierRows = () => D.earlier.map(rowOk).join('');

  const S1 = {};

  // ----- Home. Three versions, one per state: payment stopped (s01), paid (s04), marked as not yours (s05h) -----
  const stoppedRow = (act, tag) => bd('row', act, `<div class="ic">${I.fork(20)}</div><div class="tx"><div class="nm">${D.merchant}</div><div class="sb">${D.trip.place} | ${D.stopped.time}</div><span class="tag stop">${tag}</span></div><div class="am"><b class="strike">${gbp(stoppedGbp)}</b><span>${eur(D.stopped.eur)}</span></div>`);
  const noticeCard = `<div class="abs notice" style="left:24px;right:24px;top:262px;background:var(--bone);border-radius:20px;padding:16px;z-index:6">
  <div style="display:flex;gap:12px;align-items:flex-start"><div class="glyph" style="width:36px;height:36px;border-radius:50%;background:var(--coral);color:var(--slate)">${I.alert(20)}</div>
  <div style="font-size:16px;font-weight:500;line-height:1.3;padding-top:1px">We stopped a payment in Lyon. Was it you?</div></div>
  ${bd('btn', 'review', 'Review this payment', ' style="margin-top:14px"')}</div>`;

  S1.s01 = () => `${homePhoto()}${status(D.stopped.time)}
  ${homeTop(beforeAvail, D.baseBalance, D.basePoints)}
  ${noticeCard}
  <div class="sheet" style="top:418px"><div class="grab"></div><div class="today">Today</div><div class="rows">${stoppedRow('review', 'Stopped')}${earlierRows()}</div></div>
  ${tabs('Home')}`;

  // the Home layout of s01 without the notice. The payment was never paid, so no points and the figures stay as before.
  S1.s05h = () => `${homePhoto()}${status(D.frozenAt)}
  ${homeTop(beforeAvail, D.baseBalance, D.basePoints)}
  <div class="sheet" style="top:418px"><div class="grab"></div><div class="today">Today</div><div class="rows">${stoppedRow('nowhere', 'Marked as not yours')}${earlierRows()}</div></div>
  ${tabs('Home')}`;

  const paidRow = bd('row', 'nowhere', `<div class="ic">${I.fork(20)}</div><div class="tx"><div class="nm">${D.merchant}</div><div class="sb">${D.trip.place} | ${D.retryTime}</div><span class="chip">${I.y(18)}<span><b>${stoppedPts}</b> points earned</span></span></div>${money({ gbp: stoppedGbp, eur: D.stopped.eur })}`);
  const confirmedRow = bd('row off', 'nowhere', `<div class="ic">${I.fork(20)}</div><div class="tx"><div class="nm">${D.merchant}</div><div class="sb">${D.trip.place} | ${D.stopped.time}</div><span class="tag grey">Stopped, then confirmed by you</span></div><div class="am"><b class="strike">${gbp(stoppedGbp)}</b><span>${eur(D.stopped.eur)}</span></div>`);
  S1.s04 = () => `${homePhoto()}${status('20:17')}
  ${homeTop(afterAvail, afterBalance, afterPoints)}
  <div class="sheet" style="top:292px"><div class="grab"></div><div class="today">Today</div><div class="rows">${paidRow}${confirmedRow}${earlierRows()}</div></div>
  ${tabs('Home')}`;

  // ----- s02: the stopped payment. The slider is the app's own confirm control. -----
  const slider = (label) => `<div class="sl dark"><span class="lb">${label}</span><span class="hd" role="button" tabindex="0" data-act="confirm" aria-label="Confirm it was you">${I.slide(22)}</span></div>`;
  S1.s02 = () => `${photo('stopped.webp', 380, '50% 40%', 'background:linear-gradient(180deg,rgba(0,0,0,.45) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,.2) 100%)')}${status('20:15')}
  <div class="abs" style="left:24px;top:56px">${bd('rb', 'back', I.chevD(20), ' aria-label="Close"')}</div>
  <div class="abs" style="right:24px;top:56px"><div class="pill glass"><span class="dot"></span>Stopped</div></div>
  <div class="sheet rise" style="top:338px;height:442px;padding:36px 24px 0">
    <div class="grab"></div>
    <div class="sub">${D.trip.place}, France&nbsp;&nbsp;|&nbsp;&nbsp;Friday 4 December, ${D.stopped.time}</div>
    <div class="h1" style="margin-top:4px">${D.merchant}</div>
    <div style="display:flex;gap:12px;margin-top:14px">
      <div class="card" style="flex:1;padding:10px 14px;border-radius:16px"><div class="sub">Charged in euros</div><div style="font-size:24px;font-weight:300;margin-top:2px">${eur(D.stopped.eur)}</div></div>
      <div class="card" style="flex:1;padding:10px 14px;border-radius:16px"><div class="sub">In pounds</div><div style="font-size:24px;font-weight:300;margin-top:2px">${gbp(stoppedGbp)}</div></div>
    </div>
    <div style="font-size:16px;line-height:1.35;margin-top:16px">${D.stopped.reason}</div>
    <div class="sub" style="margin-top:8px">Nothing has been taken from your account.</div>
    <div style="margin-top:24px">${slider('SLIDE IF THIS WAS YOU')}</div>
    ${bd('btn quiet', 'notme', 'This wasn’t me', ' style="margin-top:14px"')}
  </div>`;

  // ----- s03: card ready -----
  S1.s03 = () => `<div class="photo" style="height:780px;background:var(--slate)"><div class="shade" style="background:radial-gradient(120% 70% at 50% 0%,#2c363d 0%,#1e252b 70%)"></div></div>${status('20:15')}
  <div class="abs" style="left:0;right:0;top:128px;display:flex;flex-direction:column;align-items:center;color:var(--chalk);text-align:center">
    <div class="glyph" style="width:88px;height:88px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#f6a589,#f4987b 55%,#e88267);color:var(--slate);box-shadow:0 4px 0 rgba(160,70,45,.35)">${I.check(40)}</div>
    <div class="h0" style="margin-top:28px;width:312px">Your card is working again</div>
    <div style="font-size:16px;margin-top:12px;width:312px;color:#e6dfd3;text-wrap:balance">Ask the restaurant to try the payment once more.</div>
  </div>
  <div class="abs" style="left:24px;right:24px;top:410px;border-radius:16px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.12);padding:14px 16px;color:var(--chalk);display:flex;gap:12px;align-items:center">
    <div class="glyph" style="width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,.14)">${I.fork(20)}</div>
    <div style="flex:1"><div style="font-size:16px;font-weight:500">${D.merchant}</div><div style="font-size:14px;color:#d3ccc0">${D.trip.place} | Friday 4 December</div></div>
    <div style="text-align:right"><div style="font-size:16px;font-weight:500">${gbp(stoppedGbp)}</div><div style="font-size:14px;color:#d3ccc0">${eur(D.stopped.eur)}</div></div>
  </div>
  <div class="abs" style="left:24px;right:24px;top:498px;color:var(--chalk);display:flex;gap:12px;align-items:flex-start">
    <div style="margin-top:1px;color:var(--coral)">${I.shield(22)}</div>
    <div style="font-size:14px;line-height:1.4;color:#e6dfd3">We won’t stop card payments in France until ${D.trip.to}, unless something looks unusual. <span class="link" style="color:var(--chalk)" role="button" tabindex="0" ${NO}>Change</span></div>
  </div>
  <div class="abs" style="left:24px;right:24px;bottom:34px">${bd('btn cream', 'done', 'Done')}</div>`;

  // ----- s05: it wasn't me -----
  const info = (icon, title, body, extra) => `<div class="card" style="display:flex;gap:12px;align-items:flex-start;padding:14px 16px"><div class="glyph" style="width:36px;height:36px;border-radius:50%;background:var(--coral);color:var(--slate)">${icon}</div><div style="flex:1"><div style="font-size:16px;font-weight:500;line-height:1.25">${title}</div><div class="sub" style="margin-top:2px">${body}</div>${extra || ''}</div></div>`;
  S1.s05 = () => `${status(D.frozenAt, 'dark')}
  <div class="abs" style="left:24px;top:56px">${bd('rb', 'back', I.chevD(20), ' style="background:var(--slate);border-color:var(--slate)" aria-label="Back"')}</div>
  <div class="abs" style="left:24px;right:24px;top:112px"><div class="h0">We’ve frozen your card</div></div>
  <div class="abs" style="left:24px;right:24px;top:160px;display:flex;flex-direction:column;gap:10px">
    ${info(I.snow(20), `Frozen at ${D.frozenAt} on Friday`, 'Nothing can be charged to this card from then on.')}
    ${info(I.card(20), 'Your new virtual card is ready', `It ends in ${D.virtualLast4}. Add it to your phone wallet to keep paying in ${D.trip.place}.`, bd('btn sm', 'nowhere', 'Add to phone wallet', ' style="margin-top:10px"'))}
    ${info(I.file(20), 'Payment marked as not yours', `${D.merchant}, ${eur(D.stopped.eur)} (${gbp(stoppedGbp)}), Friday 4 December, ${D.stopped.time}. You won’t be charged for it.`)}
  </div>
  <div class="abs dk" style="left:24px;right:24px;top:548px;display:flex;gap:12px;align-items:flex-start"><div style="color:var(--coral);margin-top:1px">${I.clock(22)}</div>
    <div><div class="cap" style="color:#d9d2c6">What happens next</div><div style="font-size:16px;margin-top:4px;line-height:1.35;text-wrap:balance">We’ll look into this and write to you by ${D.notMeAnswerBy}.</div></div></div>
  <div class="abs" style="left:24px;right:24px;bottom:34px">${bd('btn', 'home', 'Back to home')}</div>`;

  // ----- s06 and s07: a separate case, a top-up check. Reached by a jump only. -----
  const whoWhen = (lead, big, sub) => `<div class="dk"><div class="cap" style="color:#d9d2c6">${lead}</div><div style="font-size:20px;font-weight:500;margin-top:4px">${big}</div><div style="font-size:14px;color:#e6dfd3;margin-top:4px;line-height:1.35">${sub}</div></div>`;
  const work = (ok, text) => `<div style="display:flex;gap:8px;align-items:center;font-size:14px"><span style="color:${ok ? '#4d7a38' : '#7a6a2a'}">${ok ? I.check(18) : I.pause(18)}</span><span>${text}</span></div>`;
  S1.s06 = () => `${status(D.topup.pausedAt, 'dark')}
  <div class="abs" style="left:24px;top:56px">${bd('rb', 'back', I.chevD(20), ' style="background:var(--slate);border-color:var(--slate)" aria-label="Back"')}</div>
  <div class="abs" style="left:24px;right:24px;top:104px;display:flex;flex-direction:column;gap:10px">
    <div><span class="pill yellow">Top-ups on hold</span>
      <div class="h1" style="margin-top:10px">Top-ups and withdrawals are on hold while we check a top-up</div>
      <div class="sub" style="margin-top:6px">${gbp(D.topup.gbp)} from ${D.topup.bank} ending ${D.topup.last4}, ${D.topup.when}.</div></div>
    ${whoWhen('You will hear by', D.topup.answerBy, `Finish steps 1 and 2 by ${D.topup.finishBy} on ${D.monday.replace(/ /g, '&nbsp;')}. The account checks team opened your case at ${D.topup.pausedAt}.`)}
    <div class="card">
      <div class="step"><div class="n now">1</div><div style="flex:1"><div class="t1">Tell us where the money came from</div><div class="t2">Your turn</div>${bd('btn sm', 'start', 'Start', ' style="margin-top:10px"')}</div></div>
      <div class="step"><div class="n">2</div><div><div class="t1">Upload a bank statement</div><div class="t2">After step 1</div></div></div>
      <div class="step"><div class="n">3</div><div><div class="t1">We review it</div><div class="t2">After step 2</div></div></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-top:2px">
      <div class="cap" style="color:var(--grey);margin-bottom:2px">While we check</div>
      ${work(true, 'Card payments and phone wallet still work')}
      ${work(false, 'Top-ups and withdrawals are on hold')}
    </div>
  </div>`;

  S1.s07 = () => `${status('08:40', 'dark')}
  <div class="abs" style="left:24px;right:24px;top:58px;display:flex;flex-direction:column;gap:12px">
    <div><div style="display:flex;justify-content:space-between;align-items:center"><div class="h1">Account check</div><span class="pill yellow">In review</span></div>
      <div class="sub" style="margin-top:4px">${gbp(D.topup.gbp)} top-up from ${D.topup.bank} ending ${D.topup.last4}</div></div>
    <div class="card">
      <div class="step"><div class="n done">${I.check(16)}</div><div><div class="t1">Tell us where the money came from</div><div class="t2">Done, ${D.topup.sourceAt}</div></div></div>
      <div class="step"><div class="n done">${I.check(16)}</div><div><div class="t1">Upload a bank statement</div><div class="t2">Done, ${D.topup.docAt}</div></div></div>
      <div class="step"><div class="n now">3</div><div><div class="t1">We review it</div><div class="t2">Started ${D.tuesday}, ${D.topup.reviewSince}</div></div></div>
    </div>
    <div class="card" style="display:flex;gap:12px;align-items:center;padding:12px 16px">
      <div class="glyph" style="width:36px;height:36px;border-radius:10px;background:var(--bone)">${I.file(20)}</div>
      <div><div style="font-size:16px;font-weight:500">Bank statement received</div><div class="sub">${D.topup.pages} pages | ${D.topup.docAt}</div></div></div>
    ${whoWhen('You will hear by', D.topup.answerBy, `The account checks team started its review on ${D.tuesday} at ${D.topup.reviewSince}.`)}
    <div>${bd('btn', 'nowhere', `${I.chat(20)}Message the account checks team`, ' style="gap:10px"')}
      <div class="sub" style="text-align:center;margin-top:8px">Opens the chat with your case already attached.</div></div>
  </div>
  ${tabs('Account')}`;

  // ---------- state machine (pure) ----------
  const SCREENS = ['s01', 's02', 's03', 's04', 's05', 's05h', 's06', 's07'];
  const HOMES = ['s01', 's04', 's05h'];
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const initial = () => ({ screen: 's01', confirmed: false, notMine: false, history: [] });
  // what a jump from the page sets. s06 and s07 are a separate case and leave both flags alone.
  const GO_FLAGS = { s01: [false, false], s02: [false, false], s03: [true, false], s04: [true, false], s05: [false, true], s05h: [false, true] };
  // the Home that is true for the flags
  const homeOf = (s) => (s.confirmed === true ? 's04' : s.notMine === true ? 's05h' : 's01');
  // action type -> { from screen: to screen }. Anything else is a no-op.
  const T = {
    review: { s01: 's02' },
    confirm: { s02: 's03' },
    notme: { s02: 's05' },
    done: { s03: 's04' },
    home: { s05: 's05h' },
    start: { s06: 's07' },
  };
  // actions that also set the flags
  const SETS = { confirm: [true, false], notme: [false, true] };

  const canGoBack = (s) => !(s.screen === 's01' && (!Array.isArray(s.history) || s.history.length === 0));
  const histOf = (s) => (Array.isArray(s.history) ? s.history : []);

  function move(s, screen, flags) {
    const c = flags ? flags[0] : s.confirmed === true;
    const n = flags ? flags[1] : s.notMine === true;
    if (screen === s.screen) {
      if (c === (s.confirmed === true) && n === (s.notMine === true)) return s;
      return { screen, confirmed: c, notMine: n, history: histOf(s) };
    }
    return { screen, confirmed: c, notMine: n, history: histOf(s).concat(s.screen) };
  }

  function next(s, a) {
    if (!s || typeof s.screen !== 'string' || !a || typeof a.type !== 'string') return s;
    if (a.type === 'go') {
      if (SCREENS.indexOf(a.screen) < 0) return s;
      return move(s, a.screen, has(GO_FLAGS, a.screen) ? GO_FLAGS[a.screen] : null);
    }
    if (a.type === 'restart') {
      const i = initial();
      return s.screen === i.screen && s.confirmed === false && s.notMine === false && histOf(s).length === 0 ? s : i;
    }
    if (a.type === 'back') {
      // s02 returns to the Home that is true for the state, s05 returns to s02
      if (s.screen === 's02') return move(s, homeOf(s), null);
      if (s.screen === 's05') return move(s, 's02', null);
      if (s.screen === 's06') {
        const h = histOf(s);
        if (!h.length) return s; // opened by a jump with nowhere to go back to
        const from = h[h.length - 1];
        const to = HOMES.indexOf(from) >= 0 ? homeOf(s) : from;
        return { screen: to, confirmed: s.confirmed === true, notMine: s.notMine === true, history: h.slice(0, -1) };
      }
      return s;
    }
    const row = has(T, a.type) ? T[a.type] : null;
    const to = row && has(row, s.screen) ? row[s.screen] : null;
    if (!to) return s;
    return move(s, to, has(SETS, a.type) ? SETS[a.type] : null);
  }

  const renderScreen = (id) => (S1[id] || S1.s01)();
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, canGoBack, snapshot, renderScreen, SCREENS, homeOf, data: D, figures, timing: null };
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
  const TM = { fadeCleanup: 220, settle: 170, toast: 1600 };
  api.timing = TM;

  const want = params.get('screen');
  let st = initial();
  if (SCREENS.indexOf(want) >= 0) { st = next(initial(), { type: 'go', screen: want }); st = { screen: st.screen, confirmed: st.confirmed, notMine: st.notMine, history: [] }; }

  const timers = new Set();
  let toastTimer = 0, cleanTimer = 0, suppressClickUntil = 0;
  const later = (fn, ms) => { const id = win.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  function stopMotion() { timers.forEach((id) => win.clearTimeout(id)); timers.clear(); }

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

  // ----- the slide control on s02. It follows the pointer, settles back when let go early, and confirms near the end. -----
  const liveSlider = () => {
    const layer = view.querySelector('.scr:not(.out)');
    const sl = layer ? layer.querySelector('.sl') : null;
    return sl ? { sl, hd: sl.querySelector('.hd'), lb: sl.querySelector('.lb') } : null;
  };
  const travel = (p) => Math.max(0, p.sl.offsetWidth - p.hd.offsetWidth);
  function setHandle(p, x, max) {
    p.hd.style.transform = x ? 'translateX(' + x + 'px)' : '';
    p.lb.style.opacity = x ? String(Math.max(0, 1 - x / (max * 0.55))) : '';
  }
  // the slide is done: from a drag to the end, a tap or click on the handle, or Enter or Space on it
  function completeSlide() {
    const p = liveSlider();
    if (!p || p.sl.getAttribute('data-done')) return;
    p.sl.setAttribute('data-done', '1');
    if (isStatic()) { dispatch({ type: 'confirm' }, true); return; }
    p.sl.classList.add('settle');
    setHandle(p, travel(p), travel(p) || 1);
    later(() => dispatch({ type: 'confirm' }, true), TM.settle);
  }
  function bindSlider(layer) {
    const sl = layer.querySelector('.sl');
    if (!sl) return;
    const hd = sl.querySelector('.hd');
    const p = { sl, hd, lb: sl.querySelector('.lb') };
    let down = false, moved = false, sx = 0, x = 0, k = 1, max = 0;
    hd.addEventListener('pointerdown', (e) => {
      if (sl.getAttribute('data-done') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      down = true; moved = false; sx = e.clientX; x = 0;
      max = travel(p);
      k = sl.getBoundingClientRect().width / (sl.offsetWidth || 1) || 1;
      sl.classList.remove('settle');
      try { hd.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
    });
    hd.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = (e.clientX - sx) / k;
      if (Math.abs(dx) > 4) moved = true;
      if (!moved) return;
      x = Math.min(max, Math.max(0, dx));
      setHandle(p, x, max);
    });
    const release = (cancel) => {
      if (!down) return;
      down = false;
      if (!moved) return; // a plain tap: the click that follows completes the slide
      suppressClickUntil = win.performance.now() + 200;
      if (!cancel && x >= max * 0.85) { completeSlide(); return; }
      if (!isStatic()) sl.classList.add('settle');
      setHandle(p, 0, max);
    };
    hd.addEventListener('pointerup', () => release(false));
    hd.addEventListener('pointercancel', () => release(true));
  }

  // ----- painting. A screen change cross-fades. -----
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
    bindSlider(layer);
    if (user || hadFocus) layer.focus({ preventScroll: true });
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    if (st.screen === prev.screen) { // flags or history changed on the same screen: nothing is drawn differently
      if (canGoBack(st) !== canGoBack(prev)) post();
      return;
    }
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
    } else if (act === 'confirm') {
      if (win.performance.now() < suppressClickUntil) return; // the click that ends a drag
      completeSlide();
    } else dispatch({ type: act }, true);
  });

  // rows, tiles, tabs and the slide handle are divs with role button, so Enter and Space work like a click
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
