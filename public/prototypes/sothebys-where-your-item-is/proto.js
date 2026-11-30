/* Concept prototype: seller updates for selling with Sotheby's online. Unsolicited concept, not affiliated with Sotheby's.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- dates, computed in code ----------
  const BANK_HOLIDAYS = new Set(['2026-12-25', '2026-12-28']); // England and Wales
  const iso = (d) => d.toISOString().slice(0, 10);
  const day = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
  const isBD = (d) => d.getUTCDay() % 6 !== 0 && !BANK_HOLIDAYS.has(iso(d));
  const addBD = (d, n) => { const x = new Date(d); let k = 0; while (k < n) { x.setUTCDate(x.getUTCDate() + 1); if (isBD(x)) k++; } return x; };
  const bdBetween = (a, b) => { let k = 0; const x = new Date(a); while (x < b) { x.setUTCDate(x.getUTCDate() + 1); if (isBD(x)) k++; } return k; };
  const f = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(d);
  const nc = (s) => s.replace(/^(\w+), /, '$1 ');
  const long = (d) => nc(f(d, { weekday: 'long', day: 'numeric', month: 'long' }));
  const longY = (d) => nc(f(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
  const dmY = (d) => f(d, { day: 'numeric', month: 'long', year: 'numeric' });
  const short = (d) => nc(f(d, { weekday: 'short', day: 'numeric', month: 'short' }));
  const SLA = 15; // business days: the low end of the 15 to 20 business days Sotheby's publishes

  // ---------- sample data (one place, all made up) ----------
  const TODAY = day(2026, 12, 2);
  const W = { // the watch
    title: 'Steel chronograph wristwatch, circa 1965', ref: '2611-48213', dept: 'Watches', spec: 'Tobias',
    submitted: day(2026, 11, 27), sentToDept: day(2026, 11, 30), asked: day(2026, 12, 1), added: TODAY, decided: TODAY,
    est: [4000, 6000], cur: 'GBP', sale: 'Fine Watches, London, March 2027', photos: 4,
    desc: ['My father bought this chronograph in about 1965. Steel case, cream dial with two small dials, and the original box.', 'It was left to me this year. It runs, and I have not had it serviced. There is no strap.'],
    seller: 'M.A.',
  };
  W.due = addBD(W.submitted, SLA);
  W.photoDeadline = day(2026, 12, 4);
  const T = { // the tea set
    title: 'Silver-plated tea set, circa 1930', ref: '2611-47790', dept: 'Silver', spec: 'Imogen',
    submitted: day(2026, 11, 9), sentToDept: day(2026, 11, 10), decided: day(2026, 11, 30), photos: 3,
    reason: 'Our Silver sales take pieces with an estimate above the level this is likely to reach.',
    desc: ['A tall pot with a lid and six cups on a round tray, all with the same engraved pattern. Some wear to the plating on the tray. Bought at a house sale many years ago.'],
  };
  T.due = addBD(T.submitted, SLA);
  const fe = (e) => `${e[0].toLocaleString('en-GB')} - ${e[1].toLocaleString('en-GB')} ${W.cur}`;

  // the queue (Watches), invented, sorted by due date, overdue first
  const Q = [
    ['Steel moon-phase wristwatch, circa 1952', 'R.H.', day(2026, 10, 28), 'Reviewing', 'Callum', 'q-moonphase'],
    ['Gold chronograph wristwatch, circa 1972', 'D.K.', day(2026, 11, 3), 'Not started', null, 'q-rosegold'],
    ['Steel wristwatch with date, circa 1968', 'S.P.', day(2026, 11, 12), 'Waiting for seller', 'Dominic', 'q-steel-books'],
    ['Three chronograph wristwatches, 1960s to 1980s', 'J.O.', day(2026, 11, 16), 'Reviewing', 'Callum', 'q-three'],
    ['Gold wristwatch on leather strap, circa 1960', 'A.M.', day(2026, 11, 19), 'Answer drafted', 'Tobias', 'q-gold-roses'],
    ['Steel chronograph with tachymeter, circa 1978', 'T.B.', day(2026, 11, 23), 'Reviewing', 'Dominic', 'q-orange'],
    ['Steel wristwatch with white dial, circa 1985', 'L.N.', day(2026, 11, 25), 'Waiting for seller', 'Callum', 'q-ferns'],
    [W.title, W.seller, W.submitted, 'Seller replied', 'Tobias', 'watch-front', true],
    ['Wristwatch with presentation box, circa 1990', 'K.W.', day(2026, 12, 1), 'Not started', null, 'box-leather'],
  ].map((r) => ({ title: r[0], ini: r[1], sub: r[2], due: addBD(r[2], SLA), state: r[3], who: r[4], img: r[5], ours: !!r[6] }))
    .sort((a, b) => a.due - b.due);
  Q.forEach((q) => { q.late = q.due < TODAY; q.lateBy = q.late ? bdBetween(q.due, TODAY) : 0; });
  const stateCount = (s) => Q.filter((q) => q.state === s).length;

  const D = { W, T, Q, TODAY };

  // design height of each screen in px (taller than 900 scrolls inside the stage). s08 is the phone frame.
  const HEIGHTS = { s01: 860, s02: 1120, s03: 1440, s04: 1300, s05: 1110, s06: 820, s07: 830, s08: 1650 };
  const FRAME_PAD = 24; // s08: space above and below the phone frame

  // ---------- the two messages the specialist writes once (seller screens and the staff preview use these) ----------
  const msg = {
    ask: () => `<h2 class="serif h-msg">Two more photographs would help</h2>
<p class="lead">Two more photographs would help: the movement and a close view of the balance.</p>
<p class="muted">If they reach us by ${long(W.photoDeadline)}, your answer date stays ${long(W.due)}.</p>`,
    propose: () => `<div class="lbl">Estimate</div>
<div class="val big">${fe(W.est)}</div>
<div class="rule"></div>
<div class="lbl">Proposed sale</div>
<div class="val">${W.sale}</div>
<div class="rule"></div>
<p class="body">The watch is a good fit for our March sale. Thank you for the clear photographs.</p>
<p class="body">This estimate is preliminary and non-binding. You do not have to sell with us. A reserve price will be set at or below the low estimate and stays confidential.</p>
<div class="lbl" style="margin-top:22px">What happens next</div>
<ol class="steps"><li>Accept or decline the estimate.</li><li>Sign the Consignment Agreement with ${W.spec}.</li><li>Arrange delivery of the watch and its box.</li></ol>`,
    decline: () => `<h2 class="serif h-msg">We are not able to offer this at auction</h2>
<div class="lbl" style="margin-top:20px">Reason</div>
<p class="lead" style="margin-top:4px">${T.reason}</p>`,
  };

  // ---------- parts (the things a person clicks are real buttons, data-act says what they do) ----------
  const tg = (cls, inner, extra = '') => `<button type="button"${cls ? ` class="${cls}"` : ''} data-act="toast"${extra}>${inner}</button>`;
  const act = (cls, a, inner, extra = '') => `<button type="button" class="${cls}" data-act="${a}"${extra}>${inner}</button>`;
  const nav = (cls, to, inner, extra = '') => `<button type="button" class="${cls}" data-act="nav" data-to="${to}"${extra}>${inner}</button>`;

  const I = {
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.500 4.500"/></svg>',
    heart: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.7" aria-hidden="true"><path d="M12 20s-7.500-4.700-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.300-7.500 10-7.500 10z"/></svg>',
    bag: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.7" aria-hidden="true"><path d="M5 9h14l-1.200 11H6.200z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="1.8" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    up: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#00253e" stroke-width="1.6" aria-hidden="true"><path d="M12 16V5M7.500 9.500 12 5l4.500 4.500M5 19h14"/></svg>',
    menu: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  };
  const img = (n, st = '', cls = 'ph') => `<img class="${cls}" src="img/${n}.webp" style="${st}" alt="">`;

  const topbar = () => `<div class="top">${tg('', '<b>My account</b>')}${['Preferred access', 'About', 'Restaurants', 'Stories', 'How to buy &amp; sell'].map((n) => tg('', n)).join('')}${tg('', `Language ${I.chev}`, ' style="display:flex;align-items:center;gap:6px"')}</div>`;
  const header = () => `${topbar()}<div class="hdr">${tg('mark', "Sotheby's")}
<div class="nav">${['Auctions', 'Shop', 'Private sales', 'Sell', 'Finance'].map((n) => tg('', n)).join('')}</div>
${tg('srch', `Search Sotheby's${I.search}`)}${tg('ico', I.heart, ' style="left:1308px" aria-label="Saved items"')}${tg('ico', I.bag, ' style="left:1362px" aria-label="Bag"')}</div>`;

  // parts: [label, true when it goes to s01]
  const crumb = (parts) => `<div class="sub">${parts.map((p, i) => i < parts.length - 1
    ? `${p[1] ? nav('lnk', 's01', p[0]) : tg('lnk', p[0])}<i>/</i>` : `<span>${p[0]}</span>`).join('')}</div>`;
  // home: false (toast), 'portal' (only Seller Portal goes to s01) or true (both go to s01)
  const acctCrumb = (last, home) => crumb([['My account', home === true], ['Seller Portal', !!home], [last]]);

  const record = (items) => `<ul class="rec">${items.map((e) => `<li class="${e.s || ''}"><b>${e.t}</b><small>${e.d}</small></li>`).join('')}</ul>`;

  // ---------- screens: each takes the state and returns the html of the page ----------
  const S = {};

  // what the watch row on s01 shows for each stage. photosSent has no drawn page, so it reads like reviewing
  const WATCH_ROW = {
    reviewing: { chip: '<span class="chip"><i></i>With a Watches specialist</span>', line: true, to: 's02' },
    asked: { chip: '<span class="chip amber"><i></i>Two more photographs needed</span>', line: true, to: 's03' },
    photosSent: { chip: '<span class="chip"><i></i>With a Watches specialist</span>', line: true, to: '' },
    estimate: { chip: '<span class="chip green"><i></i>Estimate ready</span>', line: false, to: 's04' },
  };

  const lotRow = (o) => `<div style="display:flex;gap:32px;padding:30px 0;border-bottom:1px solid var(--g2)">
 <div style="width:168px;height:168px;overflow:hidden;background:#f4f4f4;flex:none">${img(o.img, 'width:168px;height:168px;object-position:' + (o.pos || 'center'))}</div>
 <div style="flex:1"><div class="serif" style="font-size:24px;line-height:1.25;color:#000">${o.title}</div>
  <div class="muted" style="font-size:15px;margin-top:8px">Reference ${o.ref} | Submitted ${dmY(o.sent)} | ${o.dept}</div>
  <div style="margin-top:16px">${o.chip}</div>
  ${o.line ? `<div style="font-size:17px;margin-top:10px;line-height:1.45">${o.line}</div>` : ''}</div>
 <div style="width:210px;display:flex;align-items:flex-start;justify-content:flex-end">${o.cta}</div></div>`;

  S.s01 = (st) => {
    const w = WATCH_ROW[st.stage] || WATCH_ROW.reviewing;
    const est = st.stage === 'estimate';
    const nSpec = est ? 0 : 1;
    const nAns = est ? 2 : 1;
    const cta = w.to ? nav('btn o dk vs', w.to, 'View submission') : tg('btn o dk vs', 'View submission');
    return `${header()}${acctCrumb('Your submissions', false)}
<div style="padding:44px 64px 0"><div style="display:flex;justify-content:space-between;align-items:flex-end"><div><h1 class="h1 serif">Your submissions</h1><div class="muted" style="font-size:16px;margin-top:10px">Status updates and messages from our specialists.</div></div>${tg('btn f', 'Submit another item')}</div>
<div class="tabs" style="margin-top:34px">${tg('on', 'All submissions<em>2</em>')}${tg('', `With a specialist<em>${nSpec}</em>`)}${tg('', `Answered<em>${nAns}</em>`)}</div>
${lotRow({ img: 'watch-front', title: W.title, ref: W.ref, sent: W.submitted, dept: W.dept, chip: w.chip, line: w.line ? `You will hear by ${long(W.due)}.` : '', cta, pos: 'center 40%' })}
${lotRow({ img: 'tea-set', title: T.title, ref: T.ref, sent: T.submitted, dept: T.dept, chip: '<span class="chip grey"><i></i>Not suited for sale</span>', line: `Answered ${long(T.decided)}. Read the reason and what you can do next.`, cta: nav('btn o dk va', 's05', 'View answer'), pos: 'center 30%' })}
</div>`;
  };

  const gallery = (names, big, bigPos) => `<div style="display:flex;gap:18px"><div style="width:108px;display:flex;flex-direction:column;gap:12px">${names.map((n, i) => tg(`thumb${i === 0 ? ' on' : ''}`, `<img src="img/${n[0]}.webp" style="object-position:${n[1]}" alt="">`, ` aria-label="Photograph ${i + 1}"`)).join('')}</div>
<div style="flex:1;height:520px;background:#f7f7f7;display:flex;align-items:center;justify-content:center;overflow:hidden">${img(big, `width:100%;height:520px;object-position:${bigPos || 'center'}`)}</div></div>`;
  const WG = [['watch-front', 'center 40%'], ['watch-crown', 'center'], ['watch-lug', 'center'], ['watch-subdial', 'center']];

  const detailPage = (o) => `${header()}${acctCrumb(o.crumb, o.home)}
${o.banner || ''}
<div style="display:flex;padding:36px 64px 0;gap:96px">
 <div style="width:820px">${o.gallery}
  <div style="border-top:1px solid var(--g2);margin-top:34px;padding-top:30px"><div class="detail">Submission details</div>
   <div class="dh">Your description</div>${o.desc.map((p) => `<p class="body" style="margin-top:8px">${p}</p>`).join('')}
   <div class="dh">Photographs submitted</div><div class="muted" style="font-size:15px">${o.photoLine}</div></div></div>
 <div style="width:477px;padding-top:6px">${o.right}</div></div>`;

  const watchRight = (state) => `<div class="serif" style="font-size:30px;line-height:1.2;color:#000">${W.title}</div>
<div class="muted" style="font-size:16px;margin-top:10px">Reference ${W.ref} | Submitted ${dmY(W.submitted)}</div>
<div style="margin-top:20px">${state.chip}</div>
<div class="rule" style="margin-top:24px"></div>
<div class="lbl">Department and specialist</div><div class="val">${W.dept}, ${W.spec}</div><div class="rule"></div>
<div class="lbl">Answer due</div><div class="val">${longY(W.due)}</div><div class="rule"></div>
<div class="lbl" style="margin-bottom:8px">Record</div>${record(state.rec)}
<div style="display:flex;gap:12px;margin-top:6px">${tg('btn o dk', `Message ${W.spec}`)}${state.extra || ''}</div>
<div class="muted" style="font-size:14px;margin-top:20px;line-height:1.5">Most answers arrive within 15 to 20 business days of submitting an item. Your date is set when you submit.</div>`;

  S.s02 = () => detailPage({
    crumb: W.title, home: 'portal', gallery: gallery(WG, 'watch-front', 'center 40%'), desc: W.desc, photoLine: `${W.photos} photographs submitted ${dmY(W.submitted)}`,
    right: watchRight({
      chip: '<span class="chip"><i></i>With a Watches specialist</span>',
      rec: [
        { t: 'Received', d: longY(W.submitted) },
        { t: 'Sent to Watches', d: longY(W.sentToDept) },
        { t: 'Specialist reviewing', d: `${W.spec} has your submission`, s: 'now' },
        { t: 'Answer due', d: longY(W.due), s: 'next' },
      ],
      extra: act('lnk u', 'check', 'Check for updates', ' style="align-self:center;font-size:15px"'),
    }),
  });

  S.s03 = () => detailPage({
    crumb: W.title, home: 'portal', gallery: gallery(WG, 'watch-front', 'center 40%'), desc: W.desc, photoLine: `${W.photos} photographs submitted ${dmY(W.submitted)}`,
    banner: `<div style="padding:32px 64px 0"><div class="noteb" style="display:flex;gap:56px;align-items:flex-start;padding:28px 32px">
   <div style="width:560px"><div class="lbl muted" style="font-weight:400;font-size:14px">From ${W.spec}, ${W.dept} | ${longY(W.asked)}</div><div style="margin-top:8px">${msg.ask()}</div></div>
   <div style="flex:1"><div class="upl">${I.up}<div>${tg('lnk u', 'Choose photographs')} or drop them here</div><div class="muted" style="font-size:14px">JPEG or PNG, up to 20 MB each</div></div>
   <div style="display:flex;justify-content:flex-end;margin-top:16px">${act('btn f', 'sendPhotos', 'Send photographs')}</div></div></div></div>`,
    right: watchRight({
      chip: '<span class="chip amber"><i></i>Two more photographs needed</span>',
      rec: [
        { t: 'Received', d: longY(W.submitted) },
        { t: 'Sent to Watches', d: longY(W.sentToDept) },
        { t: 'Photographs requested', d: `${W.spec} asked for the movement and a close view of the balance | ${longY(W.asked)}`, s: 'now' },
        { t: 'Answer due', d: `${longY(W.due)}. This date has not changed.`, s: 'next' },
      ],
    }),
  });

  S.s04 = () => detailPage({
    crumb: W.title, home: 'portal', gallery: gallery([...WG, ['watch-movement', 'center'], ['watch-balance', 'center']], 'watch-front', 'center 40%'), desc: W.desc, photoLine: `${W.photos + 2} photographs: ${W.photos} submitted ${dmY(W.submitted)} and 2 added ${dmY(W.added)}`,
    right: `<div class="serif" style="font-size:30px;line-height:1.2;color:#000">${W.title}</div>
<div class="muted" style="font-size:16px;margin-top:10px">Reference ${W.ref} | Submitted ${dmY(W.submitted)}</div>
<div style="margin-top:20px"><span class="chip green"><i></i>Estimate ready</span></div>
<div class="rule" style="margin-top:24px"></div>
<div class="lbl muted" style="font-weight:400;font-size:14px;margin-bottom:12px">From ${W.spec}, ${W.dept} | ${longY(W.decided)}</div>
${msg.propose()}
<div style="display:flex;gap:12px;margin-top:28px">${tg('btn f', 'Accept estimate', ' style="flex:1"')}${tg('btn o dk', 'Decline estimate', ' style="flex:1"')}</div>
<div style="margin-top:14px">${tg('btn o dk', `Message ${W.spec}`, ' style="width:100%"')}</div>`,
  });

  S.s05 = () => detailPage({
    crumb: T.title, home: true,
    gallery: gallery([['tea-set', 'center 30%'], ['tea-set', 'center 12%'], ['tea-set', 'center 78%']], 'tea-set', 'center 30%'), desc: T.desc, photoLine: `${T.photos} photographs submitted ${dmY(T.submitted)}`,
    right: `<div class="serif" style="font-size:30px;line-height:1.2;color:#000">${T.title}</div>
<div class="muted" style="font-size:16px;margin-top:10px">Reference ${T.ref} | Submitted ${dmY(T.submitted)}</div>
<div style="margin-top:20px"><span class="chip grey"><i></i>Not suited for sale</span></div>
<div class="rule" style="margin-top:24px"></div>
<div class="lbl muted" style="font-weight:400;font-size:14px;margin-bottom:10px">From ${T.spec}, ${T.dept} | ${longY(T.decided)}</div>
${msg.decline()}
<div class="rule" style="margin-top:26px"></div>
<div class="lbl">What you can do next</div>
<ul style="margin:10px 0 0;padding-left:20px;font-size:16px;line-height:1.55">
<li>Send ${T.spec} more details or photographs if you think something was missed.</li>
<li>Ask for a formal valuation for insurance, tax or estate purposes through our Valuation Services.</li>
<li>Submit another item for review.</li></ul>
<div style="display:flex;gap:12px;margin-top:28px">${tg('btn f', 'Submit another item', ' style="flex:1.2"')}${tg('btn o dk', `Message ${T.spec}`, ' style="flex:1"')}</div>
<div style="margin-top:20px">${nav('lnk u back', 's01', 'Back to your submissions', ' style="font-size:15px"')}</div>`,
  });

  // ---------- staff screens (invented internal tool) ----------
  const stChip = (s) => ({ 'Not started': 'grey', Reviewing: '', 'Waiting for seller': 'amber', 'Seller replied': 'green', 'Answer drafted': '' }[s] ?? '');
  const staffTop = () => `<div class="stop">${tg('mark', "Sotheby's")}<div class="tool">Specialist workspace</div>${tg('tab on', 'Submissions')}${tg('tab', 'Messages')}${tg('tab', 'Sales')}<div class="me">${W.spec} | Watches</div></div>`;

  S.s06 = () => `${staffTop()}<div class="sbody">
<div class="crumbs">Submissions / <b style="color:#000;font-weight:500">Watches</b></div>
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:8px"><h1 class="serif" style="font-size:34px;margin:0;line-height:1.1">Watches submissions</h1><div class="muted" style="font-size:14px">${Q.length} open | ${Q.filter((q) => q.late).length} past their due date | Today is ${long(TODAY)} ${TODAY.getUTCFullYear()}</div></div>
<div class="fil">${tg('on', `All <b>${Q.length}</b>`)}${tg('', `Past due <b>${Q.filter((q) => q.late).length}</b>`)}${tg('', `Not started <b>${stateCount('Not started')}</b>`)}${tg('', `Reviewing <b>${stateCount('Reviewing')}</b>`)}${tg('', `Waiting for seller <b>${stateCount('Waiting for seller')}</b>`)}${tg('', `Seller replied <b>${stateCount('Seller replied')}</b>`)}${tg('', `Answer drafted <b>${stateCount('Answer drafted')}</b>`)}</div>
<table class="q"><thead><tr><th style="width:430px">Item<span class="ar">&#8597;</span></th><th style="width:90px">Seller<span class="ar">&#8597;</span></th><th style="width:150px">Submitted<span class="ar">&#8597;</span></th><th class="sorted" style="width:240px">Due<span class="ar">&#9650;</span></th><th style="width:200px">State<span class="ar">&#8597;</span></th><th>Who has it<span class="ar">&#8597;</span></th></tr></thead><tbody>
${Q.map((q) => `<tr class="${q.late ? 'late' : ''} ${q.ours ? 'ours' : ''}"><td>${(q.ours ? nav : tg.bind(null))('rowbtn', ...(q.ours ? ['s07'] : []), `<span class="ti"><img src="img/${q.img}.webp" style="object-position:center" alt=""><span>${q.title}</span></span>`)}</td><td>${q.ini}</td><td>${short(q.sub)}</td><td><div style="font-weight:${q.late ? 500 : 400};color:${q.late ? 'var(--red)' : 'inherit'}">${short(q.due)}</div>${q.late ? `<div style="font-size:13px;color:var(--red)">${q.lateBy} business days past due</div>` : ''}</td><td><span class="chip ${stChip(q.state)}"><i></i>${q.state}</span></td><td>${q.who ?? '<span class="muted">No one yet</span>'}</td></tr>`).join('')}
</tbody></table></div>`;

  S.s07 = () => `${staffTop()}<div class="sbody" style="padding-top:20px">
<div class="crumbs">${tg('lnk', 'Watches submissions')} / <b style="color:#000;font-weight:500">${W.ref}</b></div>
<div style="display:flex;gap:28px;margin-top:12px">
 <div style="width:520px"><div style="background:#fff;border:1px solid var(--g2);padding:14px">
   <div style="height:340px;background:#f7f7f7;overflow:hidden">${img('watch-front', 'width:100%;height:340px;object-position:center 40%')}</div>
   <div style="display:flex;gap:8px;margin-top:10px;align-items:flex-start">${[['watch-crown', 'Crown'], ['watch-lug', 'Lug'], ['watch-subdial', 'Subdial'], ['watch-movement', 'Movement', 1], ['watch-balance', 'Balance', 1]].map((t) => tg('', `<span style="display:block;width:86px;height:70px;border:1px solid var(--g2);overflow:hidden"><img src="img/${t[0]}.webp" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block" alt=""></span><span style="display:block;font-size:13px;margin-top:3px;color:${t[2] ? 'var(--green)' : '#4a4a4a'}">${t[1]}${t[2] ? ' (new)' : ''}</span>`, ' style="display:block;width:86px;text-align:left;vertical-align:top"')).join('')}</div></div>
  <div style="background:#fff;border:1px solid var(--g2);padding:16px 20px;margin-top:16px"><div class="serif" style="font-size:22px;line-height:1.2">${W.title}</div>
   <div class="muted" style="font-size:14px;margin-top:6px">Reference ${W.ref} | Seller ${W.seller} | Submitted ${short(W.submitted)} | Due ${short(W.due)}</div>
   <div class="lbl" style="margin-top:12px">Seller's description</div><div style="font-size:15px;line-height:1.5;margin-top:3px">${W.desc.join(' ')}</div></div></div>
 <div style="width:372px"><div style="background:#fff;border:1px solid var(--g2);padding:20px">
   <div style="font-size:18px;font-weight:500;color:#000;margin-bottom:12px">Your decision</div>
   <div class="seg">${tg('', 'Ask for more')}${tg('on', 'Propose')}${tg('', 'Decline')}</div>
   <div style="display:flex;gap:10px"><div class="fld" style="flex:1"><div class="flab">Estimate low</div>${tg('inp', W.est[0].toLocaleString('en-GB'))}</div><div class="fld" style="flex:1"><div class="flab">Estimate high</div>${tg('inp', W.est[1].toLocaleString('en-GB'))}</div><div class="fld" style="width:76px"><div class="flab">Currency</div>${tg('inp', W.cur)}</div></div>
   <div class="fld"><div class="flab">Proposed sale</div>${tg('inp', `${W.sale}${I.chev}`, ' style="justify-content:space-between"')}</div>
   <div class="fld"><div class="flab">Note to the seller</div>${tg('tarea', 'The watch is a good fit for our March sale. Thank you for the clear photographs.')}</div>
   <div class="fld"><div class="flab">If you decline, choose a reason</div>${tg('inp muted', `Not needed when proposing${I.chev}`, ' style="justify-content:space-between;color:var(--g4)"')}</div>
   <div style="display:flex;gap:10px;margin-top:20px">${tg('btn o dk', 'Save draft', ' style="flex:0 0 130px"')}${act('btn f', 'sendEstimate', 'Send to seller', ' style="flex:1"')}</div></div></div>
 <div style="flex:1"><div class="pv"><div class="pvh"><span><b style="font-weight:500;color:#000">What the seller will read</b></span><span>Seller screen</span></div>
   <div style="padding:22px 26px 26px"><div class="serif" style="font-size:22px;line-height:1.2;color:#000">${W.title}</div><div style="margin-top:10px"><span class="chip green"><i></i>Estimate ready</span></div><div class="rule" style="margin-top:16px"></div>
    <div class="lbl muted" style="font-weight:400;font-size:14px;margin-bottom:12px">From ${W.spec}, ${W.dept} | ${longY(W.decided)}</div>${msg.propose()}</div></div></div>
</div></div>`;

  // s08: the seller's view on a phone (390 wide)
  S.s08 = () => `<div class="m"><div class="hdr" style="padding-right:20px">${tg('mark', "Sotheby's")}<div class="tools">${tg('', I.search, ' aria-label="Search"')}${tg('', I.heart, ' aria-label="Saved items"')}${tg('', I.menu, ' aria-label="Menu"')}</div></div>
<div class="crumbline">${tg('lnk', 'My account')}<i>/</i>${tg('lnk', 'Seller Portal')}<i>/</i><span>Submission</span></div>
<div style="padding:20px 20px 0"><div style="height:290px;background:#f7f7f7;overflow:hidden">${img('watch-front', 'width:100%;height:290px;object-position:center 40%')}</div>
 <div style="display:flex;gap:10px;margin-top:12px">${WG.map((n, i) => tg(`thumb${i === 0 ? ' on' : ''}`, `<img src="img/${n[0]}.webp" style="object-position:${n[1]}" alt="">`, ` style="width:78px;height:78px" aria-label="Photograph ${i + 1}"`)).join('')}</div>
 <div class="serif" style="font-size:26px;line-height:1.2;margin-top:22px;color:#000">${W.title}</div>
 <div class="muted" style="font-size:14px;margin-top:8px">Reference ${W.ref} | Submitted ${dmY(W.submitted)}</div>
 <div style="margin-top:16px"><span class="chip"><i></i>With a Watches specialist</span></div>
 <div class="rule" style="margin-top:20px"></div>
 <div class="lbl">Department and specialist</div><div class="val">${W.dept}, ${W.spec}</div><div class="rule"></div>
 <div class="lbl">Answer due</div><div class="val">${longY(W.due)}</div><div class="rule"></div>
 <div class="lbl" style="margin-bottom:8px">Record</div>${record([{ t: 'Received', d: longY(W.submitted) }, { t: 'Sent to Watches', d: longY(W.sentToDept) }, { t: 'Specialist reviewing', d: `${W.spec} has your submission`, s: 'now' }, { t: 'Answer due', d: longY(W.due), s: 'next' }])}
 ${tg('btn o dk', `Message ${W.spec}`, ' style="width:100%;margin-top:6px"')}
 <div class="muted" style="font-size:14px;margin-top:16px;line-height:1.5">Most answers arrive within 15 to 20 business days of submitting an item. Your date is set when you submit.</div>
 <div style="border-top:1px solid var(--g2);margin-top:26px;padding-top:22px"><div class="detail" style="font-size:24px">Submission details</div>
 <div class="dh" style="margin-top:20px">Your description</div>${W.desc.map((p) => `<p class="body" style="margin-top:8px">${p}</p>`).join('')}
 <div class="dh">Photographs submitted</div><div class="muted" style="font-size:14px;padding-bottom:36px">${W.photos} photographs submitted ${dmY(W.submitted)}</div></div></div></div>`;

  // ---------- state machine (pure) ----------
  // state: { screen, stage, history[] }. stage: reviewing | asked | photosSent | estimate
  const SCREENS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08'];
  const STAGES = ['reviewing', 'asked', 'photosSent', 'estimate'];
  // what a screen needs to be honest when a jump lands on it. s01, s05 and s08 keep the stage as it is
  const NEEDS = { s02: { stage: 'reviewing' }, s03: { stage: 'asked' }, s04: { stage: 'estimate' }, s06: { stage: 'photosSent' }, s07: { stage: 'photosSent' } };
  const initial = () => ({ screen: 's01', stage: 'reviewing', history: [] });
  const preset = (id, over) => {
    if (SCREENS.indexOf(id) < 0) return null;
    const o = over && STAGES.indexOf(over.stage) >= 0 ? { stage: over.stage } : {};
    return { screen: id, stage: 'reviewing', ...o, ...(NEEDS[id] || {}), history: id === 's01' ? [] : ['s01'] };
  };
  const canGoBack = (s) => s.history.length > 0;

  // the page "View submission" opens for each stage. photosSent has none
  const PAGE_OF = { reviewing: 's02', asked: 's03', estimate: 's04' };

  function canNav(s, to) {
    if (s.screen === to || SCREENS.indexOf(to) < 0) return false;
    switch (s.screen) {
      case 's01': return to === 's05' || PAGE_OF[s.stage] === to;
      case 's02': case 's03': case 's04': case 's05': return to === 's01';
      case 's06': return to === 's07';
      default: return false;
    }
  }

  const step = (s, screen, patch) => ({ ...s, ...patch, screen, history: s.history.concat(s.screen) });

  function next(s, a) {
    if (!a || typeof a !== 'object') return s;
    switch (a.type) {
      case 'nav':
        if (!canNav(s, a.to)) return s;
        return step(s, a.to, {});
      case 'check': // s02: Check for updates
        if (s.screen !== 's02' || s.stage !== 'reviewing') return s;
        return step(s, 's03', { stage: 'asked' });
      case 'sendPhotos': // s03: Send photographs
        if (s.screen !== 's03' || s.stage !== 'asked') return s;
        return step(s, 's04', { stage: 'estimate' });
      case 'sendEstimate': // s07: Send to seller
        if (s.screen !== 's07' || s.stage !== 'photosSent') return s;
        return step(s, 's04', { stage: 'estimate' });
      case 'go': {
        if (SCREENS.indexOf(a.screen) < 0) return s;
        const n = { ...s, ...(NEEDS[a.screen] || {}), screen: a.screen };
        if (n.screen === s.screen && n.stage === s.stage) return s;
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
  function renderScreen(s) {
    const page = S[s.screen](s);
    const phone = s.screen === 's08';
    return `<div class="sc${phone ? ' s8' : ''}"><div class="pg">${page}</div></div><div class="sbar" aria-hidden="true"><i></i></div>`;
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, canGoBack, SCREENS, STAGES, HEIGHTS, NEEDS, D };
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

  let st = preset(params.get('screen') || 's01', { stage: params.get('stage') }) || initial();
  let toastTimer = 0;

  // static mode shows the whole screen at its design height. s08 sits in a frame with space above and below
  const pageH = () => (st.screen === 's08' ? HEIGHTS.s08 : staticMode ? HEIGHTS[st.screen] : Math.max(HEIGHTS[st.screen], 900));
  const stageH = () => (staticMode ? (st.screen === 's08' ? HEIGHTS.s08 + FRAME_PAD * 2 : HEIGHTS[st.screen]) : 900);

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

  // changed: the screen changed, so cross-fade from a copy of the old one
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
      ghost.setAttribute('data-screen', view.getAttribute('data-screen') || '');
      ghost.style.setProperty('--H', view.style.getPropertyValue('--H'));
      ghost.innerHTML = view.innerHTML;
      const oldSc = view.querySelector('.sc'), gSc = ghost.querySelector('.sc');
      if (oldSc && gSc) gSc.scrollTop = oldSc.scrollTop;
    }
    view.className = 'scr';
    view.setAttribute('data-screen', st.screen);
    view.style.setProperty('--H', pageH() + 'px');
    rootEl.style.setProperty('--sh', stageH() + 'px');
    view.innerHTML = renderScreen(st);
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
    else dispatch({ type: a, to: t.dataset.to }, true);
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
