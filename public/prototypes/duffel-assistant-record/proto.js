/* Concept prototype: the Assistant record in the Duffel dashboard. Unsolicited concept, not affiliated with Duffel.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data (one place, all made up) ----------
  const D = {
    seller: { name: 'Northgate Travel', ini: 'N' },
    emptySeller: { name: 'Kestrel Journeys', ini: 'K' },
    viewer: 'Hannah Brooks',
    airline: 'Meridian Air',
    limit: 25000, // pence, the seller's refund limit
    c1: { who: 'Daniel Okoye', order: 'K7TQ42', route: 'London Heathrow to Lisbon', short: 'LHR to LIS', date: 'Mon 14 Dec 2026',
          fare: 21960, fee: 3500, refund: 18460, card: '4417', day: '24 Nov',
          t: ['10:42:08', '10:42:11', '10:42:12', '10:43:30', '10:43:34'], chat: ['10:42 AM', '10:43 AM'], flight: 'MA412', fareName: 'Flex Economy' },
    c2: { who: 'Amara Lewis', order: 'R3WN85', route: 'Manchester to New York JFK', short: 'MAN to JFK', date: 'Sat 19 Dec 2026',
          fare: 71230, fee: 7000, refund: 64230, card: '2209', day: '25 Nov', chat: '04:08 PM',
          t: ['16:08:41', '16:08:44', '16:08:46', '16:08:47'], appr: ['09:52:14', '09:52:18', '09:52:19'], apprDay: '26 Nov',
          flight: 'MA208', fareName: 'Flex Economy', dep: '10:30', arr: '13:40', dur: '8h 10m', waited: '17 hours' },
    c3: { who: 'Callum Reid', order: 'B9XD16', route: 'Edinburgh to Amsterdam', short: 'EDI to AMS', date: 'Fri 8 Jan 2027', newDate: 'Sun 10 Jan 2027',
          day: '26 Nov', time: '09:20', fareName: 'Light' },
    mark: { time: '09:44', day: '26 Nov 2026' },
  };
  const gbp = (p) => '£' + (p / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const over = D.c2.refund - D.limit; // 39230

  // design height of each screen in px (the stage is 900 tall, taller screens scroll inside it)
  const HEIGHTS = { s01: 900, s02: 980, s03: 900, s04: 1000, s05: 900, s06: 980, s07: 1010, s08: 900, r02: 900 };

  // ---------- icons ----------
  const P = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    chevd: '<path d="m7 10 5 5 5-5"/>',
    chevr: '<path d="m10 7 5 5-5 5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrow: '<path d="M4 12h15M14 7l5 5-5 5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  };
  const ic = (n, s = 16) =>
    `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  // ---------- parts (the things a person clicks are real buttons, data-act says what they do) ----------
  const nav = (cls, to, inner, extra = '') => `<button type="button" class="${cls}" data-act="nav" data-to="${to}"${extra}>${inner}</button>`;
  const tg = (cls, inner, extra = '') => `<button type="button" class="${cls}" data-act="toast"${extra}>${inner}</button>`;
  const act = (cls, a, inner, extra = '') => `<button type="button" class="${cls}" data-act="${a}"${extra}>${inner}</button>`;

  function chrome(f, { team = D.seller, active = '', badge, hideBadge = false } = {}) {
    // The Assistant badge follows approved: 1 while conversation 2 waits, none after. Another team never shows it.
    if (badge === undefined) badge = hideBadge || f.approved ? 0 : 1;
    const tabs = [['Home', 0], ['Orders', 0], ['Assistant', 1], ['Balance', 0], ['Airlines', 0]];
    const to = { Orders: 'r02', Assistant: 's01' };
    const tab = ([n, a]) => {
      const inner = `${n}${a && badge ? `<span class="badge">${badge}</span>` : ''}`;
      const cls = 't' + (n === active ? ' on' : '');
      const cur = n === active ? ' aria-current="page"' : '';
      return to[n] ? nav(cls, to[n], inner, cur) : tg(cls, inner, cur);
    };
    return `<div class="cr">
  <div class="top">${tg('team', `<span class="ini">${team.ini}</span>${team.name}${ic('chevd', 14)}`)}
    ${tg('srch', `${ic('search', 14)}Search orders<span class="k">/</span>`)}${tg('avatar', ic('user', 16), ' aria-label="Account"')}</div>
  <div class="tabs">${tabs.map(tab).join('')}
    ${tg('tm', 'Test mode<span class="tog"></span>')}</div></div>`;
  }

  const chipOf = (s) => ({
    done: '<span class="chip done">Done by the Assistant</span>',
    wait: '<span class="chip wait">Waiting for you</span>',
    duf: '<span class="chip duf">With Duffel support</span>',
    wrong: '<span class="chip wrong">Marked wrong</span>',
  }[s]);

  const cm = (who, time, auto, paras, extra = '') => `
  <div class="cm"><div class="cav${auto ? ' d' : ''}">${auto ? 'D' : ic('user', 16)}</div><div style="flex:1">
    <div class="nm">${who}${auto ? '<span class="auto">Automated</span>' : ''}${time ? `<i>${time}</i>` : ''}</div>
    ${paras.map((p) => `<p>${p}</p>`).join('')}${extra}</div></div>`;

  // btn: 'toast' (default), 'nav' (opens the dialog) or '' (no button)
  function step(n, title, time, basis, { btn = '' } = {}) {
    const b = btn === 'nav' ? nav('pill sm', 's06', 'Mark as wrong') : btn === 'toast' ? tg('pill sm', 'Mark as wrong') : '';
    return `<div class="st"><div class="n">${n}</div><div class="bd">
    <div class="tt"><b>${title}</b><span class="tm2">${time}</span>${b}</div>
    ${basis ? `<div class="on"><span>Based on</span>${basis}</div>` : ''}</div></div>`;
  }

  // ---------- chat panels (what the traveller saw) ----------
  function chat1() {
    const c = D.c1;
    return `<div class="chat"><div class="hd">Manage your trip<span class="sp">${ic('x', 16)}</span></div><div class="msgs">
    ${cm(c.who, c.chat[0], false, ['I want to cancel my flight'])}
    ${cm('Duffel Support', '', true, ['OK, let me check the conditions for cancelling your flight, this should just take a moment.'])}
    ${cm('Duffel Support', '', true, [`If you cancel, you will receive a refund of <b>${gbp(c.refund)}</b>`, 'This will be refunded to your original payment method.', 'This usually takes 5 - 7 working days, but can take longer.', 'How would you like to proceed?'],
      '<div class="cb red">Cancel flight</div><div class="cb dim">Keep flight</div><div class="cb dim">I want to speak with someone</div>')}
    ${cm(c.who, c.chat[1], false, ['Cancel flight'])}
    ${cm('Duffel Support', '', true, [`Done. Your flight is cancelled and ${gbp(c.refund)} is on its way to your original payment method.`])}
  </div></div>`;
  }
  function chat2(done) {
    const c = D.c2;
    return `<div class="chat"><div class="hd">Manage your trip<span class="sp">${ic('x', 16)}</span></div><div class="msgs">
    ${cm(c.who, c.chat, false, ['I need to cancel my flight to New York'])}
    ${cm('Duffel Support', '', true, ['OK, let me check the conditions for cancelling your flight, this should just take a moment.'])}
    ${cm('Duffel Support', '', true, [`A person at ${D.seller.name} needs to check this cancellation before I can go ahead.`, 'I have asked them. I will message you here as soon as I hear back.'])}
    ${done ? cm('Duffel Support', '', true, [`${D.seller.name} has approved your cancellation. Your flight is cancelled.`, `You will receive a refund of <b>${gbp(c.refund)}</b> to your original payment method.`, 'This usually takes 5 - 7 working days, but can take longer.']) : ''}
  </div>${done ? '' : `<div class="cnote">${ic('clock', 14)}A person is checking your request</div>`}</div>`;
  }

  // ---------- screens: each returns { page, chromeOpts, overlay } ----------
  function r02() {
    const c = D.c2;
    return `<div class="page" style="display:flex">
   <div style="flex:1;padding:40px 36px 0 80px;min-width:0">
    <div class="crumb">${tg('a', 'Orders')}${ic('chevr', 12)}<span>${c.order}</span></div>
    <div class="row" style="justify-content:space-between;margin-top:12px"><h1 style="font-size:32px">${c.order}</h1>${tg('pill', `Make changes ${ic('chevd', 13)}`, ' style="background:#e8e8ef;border-color:#e8e8ef;color:#2b2b38;border-radius:4px;height:34px"')}</div>
    <h2 style="margin-top:42px">Journey details</h2>
    <div style="display:grid;grid-template-columns:1fr 150px 150px;margin-top:26px;align-items:center;font-size:16px;color:var(--ink)">
      <div class="row" style="gap:18px"><span style="width:34px;height:34px;border-radius:8px;background:#ece9fb;color:var(--purple);font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center">MA</span><div><b style="font-weight:500">${c.dep} to ${c.arr}</b><div style="font-size:13.5px;color:var(--sub);margin-top:8px">${c.fareName} · ${D.airline}</div></div></div>
      <div><b style="font-weight:500">${c.dur}</b><div style="font-size:13.5px;color:var(--sub);margin-top:8px">MAN to JFK</div></div><div><b style="font-weight:500">Direct</b></div></div>
    <div style="margin:30px 0 0 14px;position:relative">
      <div class="row" style="gap:14px;font-size:15.5px"><span style="width:14px;height:14px;border:1px solid var(--line2);border-radius:50%;display:block"></span><b style="font-weight:500">${c.date.replace('Sat', 'Sat,')}, ${c.dep}</b><span>Depart at Manchester Airport (MAN)</span></div>
      <div style="margin:10px 0 10px 27px;font-size:14px;color:var(--text);border-left:1px dotted var(--line2);padding:12px 0 12px 14px;margin-left:6px">Flight duration: ${c.dur}</div>
      <div class="row" style="gap:14px;font-size:15.5px"><span style="width:14px;height:14px;border:1px solid var(--line2);border-radius:50%;display:block"></span><b style="font-weight:500">${c.date.replace('Sat', 'Sat,')}, ${c.arr}</b><span>Arrive at John F. Kennedy International Airport (JFK)</span></div>
      <div class="row" style="gap:16px;margin:14px 0 0 28px;font-size:12px;color:var(--sub)"><span>Economy</span><span>${D.airline}</span><span>Airbus A330</span><span>${c.flight}</span></div>
    </div>
    <h2 style="margin-top:44px">Passengers</h2>
    <div style="position:relative;margin-top:22px;border:1px solid var(--line);border-radius:8px;padding:34px 24px 20px;display:grid;grid-template-columns:1fr 1fr 1fr;row-gap:20px">
      <div class="tag2" style="position:absolute;top:-13px;left:22px;background:#f0eff5;border-color:#f0eff5;color:var(--ink)">${ic('user', 12)}&nbsp;Adult 1</div>
      <div><div style="color:var(--sub);font-size:15px">Name</div><div style="color:var(--ink);font-size:15.5px;margin-top:8px">${c.who}</div></div>
      <div><div style="color:var(--sub);font-size:15px">Date of birth</div><div style="color:var(--ink);font-size:15.5px;margin-top:8px">14/03/1991</div></div>
      <div><div style="color:var(--sub);font-size:15px">Gender</div><div style="color:var(--ink);font-size:15.5px;margin-top:8px">Female</div></div>
      <div><div style="color:var(--sub);font-size:15px">E-mail</div><div style="color:var(--ink);font-size:15.5px;margin-top:8px">amara.lewis@example.com</div></div>
      <div><div style="color:var(--sub);font-size:15px">Contact number</div><div style="color:var(--ink);font-size:15.5px;margin-top:8px">+44 7700 900431</div></div>
    </div>
   </div>
   <div style="width:526px;border-left:1px solid var(--line);background:var(--panel);padding:40px 38px 0 32px">
     <h2 style="margin-top:2px">Summary</h2>
     <div style="font-size:10.5px;letter-spacing:.04em;color:var(--sub);margin-top:10px">LAST SYNCED: <span style="color:var(--ink);margin-left:6px">26/11/2026, 09:31</span></div>
     <div style="margin-top:36px;color:var(--sub);font-size:15.5px">Status</div><div style="margin-top:8px"><span class="chip conf" style="font-size:13.5px;height:24px">Confirmed</span></div>
     <div style="display:grid;grid-template-columns:1fr 1fr;margin-top:18px;font-size:15.5px"><div style="color:var(--sub)">Airline<div style="color:var(--ink);margin-top:8px">${D.airline}</div></div><div style="color:var(--sub)">Issuing date<div style="color:var(--ink);margin-top:8px">12/10/2026</div></div></div>
     <div style="height:1px;background:var(--line);margin-top:34px"></div>
   </div></div>`;
  }

  function s01(f) {
    const c1 = D.c1, c2 = D.c2, c3 = D.c3;
    const row = (c, to, ask, did, chips, when, w = '') => `<div class="tr ${w}">
    <div><div class="who">${to ? nav('rb', to, c.who) : tg('rb', c.who)}</div></div><div class="ord">${c.order}</div>
    <div class="q">${ask}</div><div class="a">${did}</div><div>${chips}</div><div class="when">${when}</div></div>`;
    const nDone = (f.marked ? 0 : 1) + (f.approved ? 1 : 0);
    const nWait = f.approved ? 0 : 1;
    const nWrong = f.marked ? 1 : 0;
    const banner = f.approved ? '' : `<div class="banner amber" style="margin-top:20px">${ic('clock', 18)}<span><b style="font-weight:600">1 conversation is waiting for you.</b> ${c2.who} has been told a person is checking. Waiting ${c2.waited}.</span>${nav('pill', 's03', 'Review', ' style="border-color:#5e4000;color:#3d2a00;background:transparent"')}</div>`;
    const r2 = f.approved
      ? row(c2, 's04', `Cancel ${c2.short}, 19 Dec`, `Refund of ${gbp(c2.refund)} approved by ${D.viewer}. Order cancelled.`, `${chipOf('done')}<div style="margin-top:6px"><span class="tag2">Approved by a person</span></div>`, `${c2.apprDay},<br>${c2.appr[0].slice(0, 5)}`)
      : row(c2, 's03', `Cancel ${c2.short}, 19 Dec`, `Stopped at your ${gbp(D.limit)} limit and asked you. The refund would be ${gbp(c2.refund)}.`, chipOf('wait'), `${c2.day},<br>${c2.t[3].slice(0, 5)}`, 'w');
    const r1 = row(c1, f.marked ? 's07' : 's02', `Cancel ${c1.short}, 14 Dec`, `Quoted a ${gbp(c1.refund)} refund and cancelled after the traveller confirmed.`, chipOf(f.marked ? 'wrong' : 'done'), `${c1.day},<br>${c1.t[4].slice(0, 5)}`);
    const fc = (label, n, on) => tg('fc' + (on ? ' on' : ''), `${label} <em>${n}</em>`);
    return { page: `<div class="page" style="padding:34px 80px 0">
    <div class="row" style="justify-content:space-between"><div><h1>Assistant</h1><div class="meta" style="font-size:14px;color:var(--sub);margin-top:8px">Every conversation the Assistant handled for ${D.seller.name} travellers, with the reason for each step.</div></div>
      ${nav('pill', 's05', 'Rules')}</div>
    <div class="subnav"><div class="s on">Conversations</div>${nav('s', 's05', 'Rules')}</div>
    ${banner}
    <div class="chips">${fc('All', 3, true)}${fc('Waiting for you', nWait)}${fc('Done by the Assistant', nDone)}${fc('With Duffel support', 1)}${fc('Marked wrong', nWrong)}
      <div style="margin-left:auto;font-size:13.5px;color:var(--sub);align-self:center">Last 7 days</div></div>
    <div class="tbl">
      <div class="tr h"><div>Traveller</div><div>Order</div><div>What they asked</div><div>What the Assistant did</div><div>State</div><div style="text-align:right">Latest</div></div>
      ${r2}
      ${row(c3, '', `Move ${c3.short} from 8 Jan to 10 Jan`, 'Checked the fare. It cannot be changed, so it handed over with a summary.', chipOf('duf'), `${c3.day},<br>${c3.time}`)}
      ${r1}
    </div>
  </div>` };
  }

  function recHead(c, chip, extra = '', orderTo = '') {
    const ob = `View order ${c.order}`;
    return `<div class="crumb">${nav('a', 's01', 'Assistant')}${ic('chevr', 12)}<span>${c.who}</span></div>
   <div class="row" style="justify-content:space-between;margin-top:10px"><div class="row" style="gap:14px"><h1>${c.who}</h1>${chip}${extra}</div>
     ${orderTo ? nav('pill', orderTo, ob) : tg('pill', ob)}</div>`;
  }

  function s02() {
    const c = D.c1;
    const sb = (n) => `${c.day}, ${c.t[n]}`;
    return { page: `<div class="rec">${recHead(c, chipOf('done'))}
   <div class="meta">Order ${c.order} · ${c.route} · ${c.date} · Handled in 1 min 26 s</div>
   <div class="cols"><div class="l"><div class="lab">What the traveller saw</div>${chat1()}</div>
   <div class="r"><div class="lab">What the Assistant did <small>5 steps. Times are UK time.</small></div><div class="steps">
    ${step(1, 'Read the request', sb(0), `${c.who}'s message, "I want to cancel my flight", and order ${c.order} linked to their account.`, { btn: 'toast' })}
    ${step(2, 'Checked the fare conditions', sb(1), `${D.airline} conditions on order ${c.order}: ${c.fareName} fare, refundable, ${gbp(c.fee)} cancellation fee.`, { btn: 'toast' })}
    ${step(3, `Quoted a refund of ${gbp(c.refund)}`, sb(2), `Fare paid ${gbp(c.fare)} minus the ${gbp(c.fee)} fee. Goes to the original payment method, card ending ${c.card}.`, { btn: 'toast' })}
    ${step(4, 'Traveller confirmed', sb(3), 'The traveller pressed Cancel flight in the chat.', { btn: 'toast' })}
    ${step(5, `Cancelled order ${c.order}`, sb(4), `The traveller's confirmation. Your rule: cancel a refundable flight on its own up to ${gbp(D.limit)}. This refund is ${gbp(c.refund)}.`, { btn: 'nav' })}
   </div></div></div></div>` };
  }

  function s03() {
    const c = D.c2;
    const sb = (n) => `${c.day}, ${c.t[n]}`;
    return { page: `<div class="rec" style="padding-top:22px">${recHead(c, chipOf('wait'), '', 'r02')}
   <div class="meta">Order ${c.order} · ${c.route} · ${c.date} · Waiting ${c.waited}, since ${c.day} 2026 at ${c.t[3].slice(0, 5)}</div>
   <div class="cols" style="margin-top:18px"><div class="l"><div class="lab">What the traveller saw</div>${chat2(false)}</div>
   <div class="r"><div class="lab">What the Assistant did <small>4 steps so far. Times are UK time.</small></div><div class="steps">
    ${step(1, 'Read the request', sb(0), `${c.who}'s message and order ${c.order} linked to their account.`)}
    ${step(2, 'Checked the fare conditions', sb(1), `${D.airline} conditions on order ${c.order}: ${c.fareName} fare, refundable, ${gbp(c.fee)} cancellation fee.`)}
    ${step(3, `Worked out a refund of ${gbp(c.refund)}`, sb(2), `Fare paid ${gbp(c.fare)} minus the ${gbp(c.fee)} fee. Would go to card ending ${c.card}.`)}
    <div class="st stop"><div class="n">4</div><div class="bd"><div class="tt"><b>Stopped and asked you</b><span class="tm2">${sb(3)}</span></div>
      <div class="on"><span>Based on</span>Your rule: cancel a refundable flight on its own up to ${gbp(D.limit)}. ${gbp(c.refund)} is ${gbp(over)} over.</div>
      <div class="opts"><b style="font-weight:600">If you approve, the Assistant will</b><ul style="margin-top:4px"><li>Cancel order ${c.order} with ${D.airline}</li><li>Refund ${gbp(c.refund)} to the original payment method, card ending ${c.card}</li><li>Tell ${c.who} in the chat</li></ul></div>
      <div class="btns">${act('pill dark', 'approve', 'Approve cancellation')}${tg('pill', 'Decline and tell the traveller')}${tg('pill', 'Hand to Duffel support')}</div>
    </div></div>
   </div></div></div></div>` };
  }

  function s04() {
    const c = D.c2;
    const sb = (n) => `${c.day}, ${c.t[n]}`;
    const ab = (n) => `${c.apprDay}, ${c.appr[n]}`;
    // steps 5, 6 and 7 are the new ones: they carry nw and arrive one after another
    const nw = (html, i) => html.replace('<div class="st">', `<div class="st nw" style="--i:${i}">`);
    return { page: `<div class="rec" style="padding-top:22px">${recHead(c, chipOf('done'), '<span class="tag2">Approved by a person</span>', 'r02')}
   <div class="meta">Order ${c.order} · ${c.route} · ${c.date} · Refund ${gbp(c.refund)}</div>
   <div class="cols" style="margin-top:18px"><div class="l"><div class="lab">What the traveller saw</div>${chat2(true)}</div>
   <div class="r"><div class="lab">What the Assistant did <small>7 steps. Times are UK time.</small></div><div class="steps">
    ${step(1, 'Read the request', sb(0), `${c.who}'s message and order ${c.order}.`)}
    ${step(2, 'Checked the fare conditions', sb(1), `${D.airline} conditions: ${c.fareName} fare, refundable, ${gbp(c.fee)} fee.`)}
    ${step(3, `Worked out a refund of ${gbp(c.refund)}`, sb(2), `Fare paid ${gbp(c.fare)} minus the ${gbp(c.fee)} fee.`)}
    <div class="st stop"><div class="n">4</div><div class="bd"><div class="tt"><b>Stopped and asked you</b><span class="tm2">${sb(3)}</span></div><div class="on"><span>Based on</span>${gbp(c.refund)} is ${gbp(over)} over your ${gbp(D.limit)} limit.</div></div></div>
    ${nw(step(5, `Approved by ${D.viewer}`, ab(0), `${D.viewer} chose Approve cancellation.`), 0)}
    ${nw(step(6, `Cancelled order ${c.order}`, ab(1), `Your approval. ${D.airline} confirmed the cancellation.`), 1)}
    ${nw(step(7, 'Told the traveller', ab(2), `Refund of ${gbp(c.refund)} to card ending ${c.card}, usually 5 - 7 working days.`), 2)}
   </div><div style="margin:14px 0 0 44px">${nav('qlink', 's05', `See the rule that stopped this ${ic('arrow', 14)}`)}</div></div></div></div>` };
  }

  function s05(f) {
    const rule = (nm, ds, sel, limit, used = []) => {
      const seg = ['Do it', 'Ask us first', 'Hand to Duffel support'].map((o) => tg(o === sel ? 'on' : '', o)).join('');
      const lim = limit ? `<div class="lim"><small>${limit.label}</small>${tg('fld' + (limit.off ? ' off' : ''), limit.v)}</div>` : '<div></div>';
      return `<div class="rule"><div><div class="nm">${nm}</div><div class="ds">${ds}</div>${used.map((u, i) => `<div class="used${i ? ' lav' : ''}" style="display:table">${u}</div>`).join('')}</div><div class="seg">${seg}</div>${lim}</div>`;
    };
    const cancelNotes = [`Stopped 1 conversation on ${D.c2.day} 2026: order ${D.c2.order}, refund ${gbp(D.c2.refund)}`];
    if (f.marked) cancelNotes.push(`Changed on ${D.mark.day} from a step ${D.viewer} marked wrong`);
    const cancelRule = f.marked
      ? rule('Cancel a refundable flight', 'The refund goes to the original payment method.', 'Ask us first', { label: 'Refund limit, used when set to Do it', v: gbp(D.limit), off: true }, cancelNotes)
      : rule('Cancel a refundable flight', 'The refund goes to the original payment method.', 'Do it', { label: 'Refund limit', v: gbp(D.limit) }, cancelNotes);
    const foot = f.marked ? `Last changed by ${D.viewer}, ${D.mark.day}.` : `Last changed by ${D.viewer}, 2 Nov 2026.`;
    return { page: `<div class="page" style="padding:34px 80px 0">
    <div class="row" style="justify-content:space-between"><div><h1>Assistant</h1><div style="font-size:14px;color:var(--sub);margin-top:8px">What the Assistant can do on its own for ${D.seller.name} travellers.</div></div></div>
    <div class="subnav">${nav('s', 's01', 'Conversations')}<div class="s on">Rules</div></div>
    <div class="tbl" style="margin-top:22px">
      ${rule('Answer questions about a trip', 'Dates, times, baggage and fare conditions.', 'Do it', null)}
      ${cancelRule}
      ${rule('Change a flight', 'Moves the traveller to another flight that the fare allows.', 'Ask us first', { label: 'Extra cost limit, used when set to Do it', v: '£100.00', off: true })}
      ${rule("Accept an airline's schedule change", 'The airline moves or retimes a flight on an order.', 'Ask us first', null)}
      ${rule('Anything non-refundable or non-changeable', 'The fare conditions do not allow it.', 'Hand to Duffel support', null)}
    </div>
    <div class="row" style="justify-content:space-between;margin-top:20px"><div style="font-size:13.5px;color:var(--sub)">${foot} Changes apply to new conversations only.</div>${tg('pill dark', 'Save changes', ' style="opacity:.35"')}</div>
  </div>` };
  }

  function s06() {
    const c = D.c1;
    const base = s02();
    const overlay = `<div class="scrim" data-act="nav" data-to="s02"></div>
  <div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-h" tabindex="-1"><h2 id="dlg-h">Mark this step as wrong</h2>
   <div class="sub">Tell us what should have happened. The Assistant's step stays on the record.</div>
   <div class="fl">Step</div><div class="sel"><b style="font-weight:500">5. Cancelled order ${c.order}</b><br><span style="color:var(--sub)">${c.day}, ${c.t[4]}</span></div>
   <div class="fl">What should have happened</div><div class="ta">${c.who} is travelling on a client booking. We check with the client before any cancellation, whatever the amount.</div>
   <div class="tk"><div class="bx">${ic('check', 14)}</div><div><b>Fix it for this traveller</b><span>Sends the full record to Duffel travel support, who will pick up the case with ${c.who}.</span></div></div>
   <div class="tk"><div class="bx">${ic('check', 14)}</div><div><b>Ask us first next time</b><span>Changes the rule for Cancel a refundable flight from Do it up to ${gbp(D.limit)} to Ask us first.</span></div></div>
   <div class="ft">${nav('pill', 's02', 'Cancel')}${act('pill dark', 'mark', 'Mark as wrong')}</div>
  </div>`;
    return { page: base.page, overlay, inert: true };
  }

  function s07() {
    const c = D.c1, m = D.mark;
    const sb = (n) => `${c.day}, ${c.t[n]}`;
    const bst = 'margin:0;flex:1;background:#f0edff;color:#3c2c6e;border-radius:10px;padding:11px 16px;display:flex;gap:10px;align-items:center;text-align:left';
    return { page: `<div class="rec" style="padding-top:22px">${recHead(c, chipOf('wrong'))}
   <div class="meta">Order ${c.order} · ${c.route} · ${c.date} · Step 5 marked wrong by ${D.viewer}, ${m.day} at ${m.time}</div>
   <div class="row" style="gap:12px;margin-top:14px">
     <div class="banner bn" style="${bst};--d:80ms">${ic('check', 16)}<span><b style="font-weight:600">With Duffel travel support.</b> They have the full record and will pick up the case with ${c.who}.</span></div>
     ${nav('banner bn', 's05', `${ic('check', 16)}<span><b style="font-weight:600">Rule changed.</b> Cancel a refundable flight is now Ask us first. It was Do it up to ${gbp(D.limit)}.</span>`, ` style="${bst};--d:200ms"`)}</div>
   <div class="cols" style="margin-top:18px"><div class="l"><div class="lab">What the traveller saw</div>${chat1()}</div>
   <div class="r"><div class="lab">What the Assistant did <small>5 steps. Times are UK time.</small></div><div class="steps">
    ${step(1, 'Read the request', sb(0), `${c.who}'s message and order ${c.order}.`)}
    ${step(2, 'Checked the fare conditions', sb(1), `${D.airline} conditions: ${c.fareName} fare, refundable, ${gbp(c.fee)} fee.`)}
    ${step(3, `Quoted a refund of ${gbp(c.refund)}`, sb(2), `Fare paid ${gbp(c.fare)} minus the ${gbp(c.fee)} fee. Card ending ${c.card}.`)}
    ${step(4, 'Traveller confirmed', sb(3), 'The traveller pressed Cancel flight in the chat.')}
    <div class="st wrong"><div class="n">5</div><div class="bd"><div class="tt"><b>Cancelled order ${c.order}</b><span class="tm2">${sb(4)}</span><span class="chip wrong" style="margin-left:auto">Marked wrong</span></div>
      <div class="on"><span>Based on</span>The traveller's confirmation and your ${gbp(D.limit)} limit.</div>
      <div class="on note" style="background:#fdecec"><span style="color:#8b2a2a">${D.viewer}, ${m.day} at ${m.time}</span>${c.who} is travelling on a client booking. We check with the client before any cancellation, whatever the amount.</div></div></div>
   </div></div></div></div>` };
  }

  function s08() {
    const bubble = '<svg width="132" height="96" viewBox="0 0 132 96" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="8" width="84" height="46" rx="12" fill="#f0edff" stroke="#c4b9fe" stroke-width="2"/><path d="M26 54v14l16-14" fill="#f0edff" stroke="#c4b9fe" stroke-width="2"/><path d="M22 26h44M22 38h28" stroke="#7459ac" stroke-width="3"/><rect x="48" y="40" width="78" height="42" rx="12" fill="#fff" stroke="#dcdbe5" stroke-width="2"/><path d="M104 82v10l-14-10" fill="#fff" stroke="#dcdbe5" stroke-width="2"/><path d="M64 56h46M64 68h26" stroke="#8c8ca1" stroke-width="3"/></svg>';
    return { page: `<div class="page" style="padding:34px 80px 0">
    <div class="row" style="justify-content:space-between"><div><h1>Assistant</h1><div style="font-size:14px;color:var(--sub);margin-top:8px">Every conversation the Assistant handled for ${D.emptySeller.name} travellers, with the reason for each step.</div></div>${nav('pill', 's05', 'Rules')}</div>
    <div class="subnav"><div class="s on">Conversations</div>${nav('s', 's05', 'Rules')}</div>
    <div class="empty">${bubble}<h2>Nothing to review yet</h2>
      <p>When the Assistant handles a conversation with one of your travellers, it will appear here with each step and the reason for it. Anything that needs your approval will wait here too.</p>
      ${nav('lnk', 's05', `Set what the Assistant can do on its own ${ic('arrow', 15)}`)}</div>
  </div>`, team: D.emptySeller, hideBadge: true };
  }

  // ---------- state machine (pure) ----------
  // state: { screen, approved, marked, history[] }
  const SCREENS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 'r02'];
  // what a screen needs to be honest when a jump lands on it, the other flag is left as it is
  const NEEDS = { s02: { marked: false }, s03: { approved: false }, s04: { approved: true }, s06: { marked: false }, s07: { marked: true } };
  const initial = () => ({ screen: 's01', approved: false, marked: false, history: [] });
  const preset = (id, over) => {
    if (SCREENS.indexOf(id) < 0) return null;
    return { screen: id, approved: false, marked: false, ...(NEEDS[id] || {}), ...(over || {}), history: id === 's01' ? [] : ['s01'] };
  };
  const canGoBack = (s) => s.history.length > 0;

  // which clicks are allowed from where, the flag conditions are the ones the screens draw
  function canNav(s, to) {
    const sc = s.screen;
    if (sc === to || SCREENS.indexOf(to) < 0 || SCREENS.indexOf(sc) < 0) return false;
    // the tab row: Assistant to s01 and Orders to r02, from every screen
    if (to === 's01' || (to === 'r02' && sc !== 'r02')) return true;
    switch (sc) {
      case 's01':
        if (to === 's02') return !s.marked;
        if (to === 's07') return s.marked;
        if (to === 's03') return !s.approved;
        if (to === 's04') return s.approved;
        return to === 's05';
      case 's02': return to === 's06';
      case 's04': return to === 's05';
      case 's06': return to === 's02';
      case 's07': return to === 's05';
      case 's08': return to === 's05';
      default: return false;
    }
  }

  function next(s, a) {
    if (!a || typeof a !== 'object') return s;
    switch (a.type) {
      case 'nav':
        if (!canNav(s, a.to)) return s;
        return { ...s, screen: a.to, history: s.history.concat(s.screen) };
      case 'approve':
        if (s.screen !== 's03' || s.approved) return s;
        return { ...s, approved: true, screen: 's04', history: s.history.concat('s03') };
      case 'mark':
        if (s.screen !== 's06' || s.marked) return s;
        return { ...s, marked: true, screen: 's07', history: s.history.concat('s06') };
      case 'go': {
        if (SCREENS.indexOf(a.screen) < 0) return s;
        const n = { ...s, ...(NEEDS[a.screen] || {}), screen: a.screen };
        if (n.screen === s.screen && n.approved === s.approved && n.marked === s.marked) return s;
        n.history = n.screen === s.screen ? s.history : s.history.concat(s.screen);
        return n;
      }
      case 'back': {
        if (!s.history.length) return s;
        const prev = s.history[s.history.length - 1];
        return { ...s, ...(NEEDS[prev] || {}), screen: prev, history: s.history.slice(0, -1) };
      }
      case 'restart': return initial();
      default: return s;
    }
  }

  // ---------- rendering ----------
  const BUILD = { s01, s02, s03, s04, s05, s06, s07, s08, r02: () => ({ page: r02() }) };
  function renderScreen(s) {
    const o = BUILD[s.screen](s);
    const active = s.screen === 'r02' ? 'Orders' : 'Assistant';
    const inert = o.inert ? ' inert' : '';
    const cr = chrome(s, { team: o.team, active, hideBadge: o.hideBadge });
    return `${inert ? cr.replace('<div class="cr">', '<div class="cr" inert>') : cr}<div class="sc"${inert}><div class="pg">${o.page}</div></div><div class="sbar" aria-hidden="true"><i></i></div>${o.overlay || ''}`;
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, canGoBack, SCREENS, HEIGHTS, NEEDS, D };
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

  const flag = (name) => (params.has(name) ? params.get(name) === '1' : undefined);
  const over0 = {};
  if (flag('approved') !== undefined) over0.approved = flag('approved');
  if (flag('marked') !== undefined) over0.marked = flag('marked');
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
    // at exactly 1:1 an identity transform only changes how text is snapped to pixels, so drop it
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

  // changed: the screen changed, so cross-fade from a copy of the old one and play the arrival motion
  function paint(changed, focusMode) {
    const ae = doc.activeElement;
    const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act ? '[data-act="' + ae.dataset.act + '"]' + (ae.dataset.to ? '[data-to="' + ae.dataset.to + '"]' : '') : '';
    const fade = changed && !noMotion() && view.firstChild;
    let ghost = null;
    if (fade) {
      ghost = doc.createElement('div');
      ghost.className = 'scr ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      ghost.innerHTML = view.innerHTML;
      ghost.style.setProperty('--H', view.style.getPropertyValue('--H'));
      const oldSc = view.querySelector('.sc'), gSc = ghost.querySelector('.sc');
      if (oldSc && gSc) gSc.scrollTop = oldSc.scrollTop;
    }
    const h = HEIGHTS[st.screen];
    view.className = 'scr';
    view.setAttribute('data-screen', st.screen);
    view.style.setProperty('--H', h + 'px');
    rootEl.style.setProperty('--sh', designH() + 'px');
    view.innerHTML = renderScreen(st);
    if (changed && !noMotion()) { void view.offsetWidth; view.classList.add('a-screen'); }
    if (ghost) {
      scaler.insertBefore(ghost, ptoast);
      win.setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 220);
    }
    fit();
    const sc = view.querySelector('.sc');
    if (sc) { sc.scrollTop = 0; sc.addEventListener('scroll', updateBar, { passive: true }); }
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
    else dispatch({ type: a, to: t.dataset.to }, true);
  });

  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && st.screen === 's06') {
      e.preventDefault();
      dispatch({ type: 'nav', to: 's02' }, true);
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
  paint(false, '');
  post();
})(typeof window !== 'undefined' ? window : globalThis);
