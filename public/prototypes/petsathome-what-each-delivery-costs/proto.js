/* Concept prototype: what each delivery costs. Unsolicited concept, not affiliated with Pets at Home.
   Sample data and screen templates are ported from the static build (gen.mjs): every price, saving, per-kg figure and date is computed from D below.
   The state machine is a pure function, next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';
// ---------- sample data (one place) ----------
const D = {
  product: {
    name: 'AVA Veterinary Approved Optimum Health Large Breed Dry Adult Dog Food Chicken 15kg',
    crumb: 'AVA Large Breed Adult Dry Dog Food Chicken', brand: 'AVA', kg: 15, weight: '15kg', reviews: 60, stars: 4.5,
    oneTime: 5199, // pence, Pets Club price, one time, as on the live page 2 Dec 2026
    multi: { label: '2 For £85 on Selected AVA Dry Dog Food*', price: 8500, kg: 30 },
  },
  rates: { firstHome: 10, laterHome: 5, collect: 10 }, // per cent off the Pets Club price
  live: { sub: 4679, oneKg: '£3.47/kg', subKg: '£3.12/kg', multiKg: '£2.83/kg' }, // what the live page printed, used only to check the sums
  customer: { first: 'Hannah' },
  today: [2026, 12, 3],
  plan: { started: [2026, 11, 17], weeks: 4, method: 'home delivery', firstPaid: 4679 },
  // proposal, not stated by Pets at Home: the Advance Notification Email goes out 6 days before a delivery.
  // stated in the terms (clause 20.8.5): payment is taken 3 days after that email, and a paid order can no longer be skipped.
  noticeDaysBefore: 6, payAfterNoticeDays: 3,
};

// ---------- calculations ----------
const off = (p, pct) => Math.round((p * (100 - pct)) / 100);
const money = (p) => '£' + (p / 100).toFixed(2);
const perKg = (p, kg) => '£' + (Math.round(p / kg) / 100).toFixed(2) + '/kg';
const P = D.product;
const firstHome = off(P.oneTime, D.rates.firstHome), laterHome = off(P.oneTime, D.rates.laterHome), collect = off(P.oneTime, D.rates.collect);
const saveFirst = P.oneTime - firstHome, saveLater = P.oneTime - laterHome, saveCollect = P.oneTime - collect;
if (firstHome !== D.live.sub || perKg(P.oneTime, P.kg) !== D.live.oneKg || perKg(firstHome, P.kg) !== D.live.subKg || perKg(P.multi.price, P.multi.kg) !== D.live.multiKg) throw new Error('replica prices disagree with the live page');
if (money(laterHome) !== '£49.39' || money(saveFirst) !== '£5.20' || money(saveLater) !== '£2.60' || money(collect) !== '£46.79' || perKg(laterHome, P.kg) !== '£3.29/kg') throw new Error('derived prices disagree with the concept');
if (D.plan.firstPaid !== firstHome) throw new Error('first payment');

const DAY = 86400000;
const dt = (a) => new Date(Date.UTC(a[0], a[1] - 1, a[2]));
const add = (d, n) => new Date(d.getTime() + n * DAY);
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const TODAY = dt(D.today);
// weekday day month, with the year only when it is not this year (relative to the screen's today)
const dlong = (d, now = TODAY) => `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}${d.getUTCFullYear() !== now.getUTCFullYear() ? ' ' + d.getUTCFullYear() : ''}`;
const start = dt(D.plan.started);
const deliveries = [0, 1, 2, 3, 4].map((i) => add(start, i * 7 * D.plan.weeks));
const [d0, d1, d2, d3, d4] = deliveries;
const lastChange = (d) => add(d, -(D.noticeDaysBefore - D.payAfterNoticeDays) - 1); // the day before payment is taken
const payDay = (d) => add(d, -(D.noticeDaysBefore - D.payAfterNoticeDays));
const LATE = payDay(d1); // s07 is set on the day payment is taken for the next delivery
if (dlong(d0) !== 'Tuesday 17 November' || dlong(d1) !== 'Tuesday 15 December' || dlong(d2) !== 'Tuesday 12 January 2027' || dlong(d3) !== 'Tuesday 9 February 2027') throw new Error('dates disagree with the concept: ' + deliveries.map((d) => dlong(d)));
if (TODAY.getUTCDay() !== 4) throw new Error('today should be a Thursday');
if (!(TODAY < lastChange(d1))) throw new Error('today must be before the cut-off');
const tp = 'at today\'s price';

// ---------- icons (thin outline, drawn for this build) ----------
const IC = {
  search: 'M16.5 10.5a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM15 15l5 5',
  pin: 'M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11zM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  user: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM6.5 18.5c1.3-2.2 3.2-3.3 5.5-3.3s4.2 1.1 5.5 3.3',
  basket: 'M4 10h16l-1.6 9H5.6zM8 10l3-5M16 10l-3-5M3 10h18',
  chevr: 'M9.5 6l6 6-6 6', chevl: 'M14.5 6l-6 6 6 6', chevd: 'M6 9l6 6 6-6',
  zoom: 'M16.5 10.5a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM15 15l5 5M10.5 8v5M8 10.5h5',
  plus: 'M12 4v16M4 12h16', minus: 'M4 12h16',
  check: 'M5 12.5l4.5 4.5L19 7.5', menu: 'M3 6h18M3 12h18M3 18h18', close: 'M6 6l12 12M18 6L6 18',
  info: 'M12 8v.01M12 11v5.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  cal: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8.5 3v4M15.5 3v4',
  truck: 'M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5V16h-7M7.5 18a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0zM18.5 18a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0z',
  store: 'M4 9.5V20h16V9.5M3 9.5L5 4h14l2 5.5zM9.5 20v-5h5v5',
  box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  // own drawing of a repeat sign for subscribe and save, not the brand's icon
  repeat: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v3.5H16',
  leaf: 'M6 18c0-7 4-11 12-12-1 8-5 12-12 12zM6 18l6-6', gut: 'M9 5c5 0 8 3 8 7s-3 7-6 7c-2 0-3-1-3-2.5S9 14 10.5 14 13 13 13 11.5 11 9 9 9', tick: 'M8 12.5l2.7 2.7L16 10M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
  bone: 'M8 16l8-8M6.5 14.5a2 2 0 1 0 3 3M14.5 6.5a2 2 0 1 1 3 3M5 13a2 2 0 1 1 3-3M16 11a2 2 0 1 0-3-3',
};
const ic = (n, s = 20, sw = 1.6, cls = '') => `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`;
const okDot = (s = 16) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#008720"/><path d="M4.6 8.3l2.3 2.3 4.5-4.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
let starN = 0;
const star = (fill) => { const id = 'st' + (++starN); return `<svg width="15" height="15" viewBox="0 0 24 24"><defs><linearGradient id="${id}"><stop offset="${fill}" stop-color="#008720"/><stop offset="${fill}" stop-color="#fff"/></linearGradient></defs><path d="M12 2.8l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 17l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.7z" fill="url(#${id})" stroke="#008720" stroke-width="1.6" stroke-linejoin="round"/></svg>`; };
const stars = (n) => [0, 1, 2, 3, 4].map((i) => star(Math.max(0, Math.min(1, n - i)))).join('');
const go = (id) => (id ? ` data-go="${id}"` : '');
// big price: pounds large, pence raised, as on the live page
const bigP = (p, cls = '') => { const [a, b] = (p / 100).toFixed(2).split('.'); return `<span class="bp ${cls}">£${a}<sup>.${b}</sup></span>`; };

// stand-in pack: a plain bag shape, no pack artwork, no brand mark
const pack = (w, h, small = false) => `<svg width="${w}" height="${h}" viewBox="0 0 170 300" aria-label="Dry dog food 15kg">
  <path d="M14 22 L156 22 L162 286 Q162 292 156 292 L14 292 Q8 292 8 286 Z" fill="#e7e0d6"/>
  <path d="M14 22 L156 22 L157 64 L13 64 Z" fill="#d6cbbb"/>
  <path d="M10 14 h150 v10 h-150z" fill="#cbbfad"/>
  ${Array.from({ length: 15 }, (_, i) => `<path d="M${12 + i * 10} 14 l5 -6 l5 6" fill="#cbbfad"/>`).join('')}
  <path d="M14 22 L22 292" stroke="#d9d0c3" stroke-width="3"/><path d="M156 22 L148 292" stroke="#d9d0c3" stroke-width="3"/>
  ${small ? '' : `<text x="85" y="150" text-anchor="middle" font-family="Figtree" font-weight="700" font-size="17" fill="#5b5348">Dry dog food</text>
  <text x="85" y="176" text-anchor="middle" font-family="Figtree" font-weight="600" font-size="15" fill="#7a7062">15kg</text>`}
</svg>`;

// ---------- shared pieces ----------
const topbar = () => `<div class="topbar"><span style="left:16px"><b>Free Click &amp; Collect</b> in as little as 1 hour</span><span style="left:590px"><b>Free standard delivery:</b> over £40</span><span style="left:1067px"><b>Next day delivery mainland UK:</b> order by 7pm</span><span style="left:1391px;top:10px">${ic('chevd', 18, 1.8)}</span></div>`;
const header = () => `${topbar()}
<div class="hrow"><span class="logo" style="left:16px;top:20px;font-size:21px">Pets at Home</span>
  <div class="search"><span class="ph">Search for food, treats, toys &amp; more...</span><span class="btn">${ic('search', 20, 1.8)}</span></div>
  <div class="hic" style="left:1236px">${ic('pin', 22, 1.7)}<span>Find Us</span></div>
  <div class="hic" style="left:1300px">${ic('user', 22, 1.7)}<span>Sign in</span></div>
  <div class="hic" style="left:1368px">${ic('basket', 22, 1.7)}<span>Basket</span></div></div>
<div class="nav">${[['Christmas Shop', 12], ['Dog', 180], ['Cat', 286], ['Small Animal', 370], ['Fish', 516], ['Reptile', 610], ['Bird &amp; Wildlife', 706], ['Health &amp; Wellness', 843], ['Offers', 1018]].map(([t, x]) => `<span style="left:${x}px">${t}</span>`).join('')}
  <span style="left:1114px;top:27px;font-weight:700">${ic('repeat', 20, 2)}subscribe and save</span></div>`;

const leftCol = () => `<div class="lc">
  <div class="gal">
    <div class="badges"><span class="badge" style="background:var(--green)">Pets Club Price</span><span class="badge" style="background:var(--teal)">Free Delivery</span></div>
    <div class="zoomb">${ic('zoom', 20, 1.7)}</div>
    <div class="arr" style="left:17px">${ic('chevl', 20, 1.6)}</div><div class="arr" style="left:637px">${ic('chevr', 20, 1.6)}</div>
    <div class="im" style="left:250px;top:96px">${pack(194, 342)}</div>
    <div class="thumbs"><div class="th sel">${pack(26, 46, true)}</div><div class="th">${pack(22, 40, true)}</div><div class="th"><div style="width:52px;height:52px;background:#cfe3dc;border-radius:2px"></div></div><div class="th"><div style="width:52px;height:52px;background:#e2e5ea;border-radius:2px"></div></div><div class="th more">+1</div></div>
  </div>
  <div class="lede">Digestible chicken protein with omega 3 &amp; 6, a hypoallergenic recipe, and unique vitamins blend. Tailored kibble for oral health and mobility while supporting digestion, skin, coat, immunity, and wellbeing.</div>
  <div class="feats">${[['leaf', 'Hypoallergenic'], ['gut', 'Supports digestion'], ['tick', 'Includes Omega-3 fatty acids'], ['tick', 'Includes omega-6'], ['bone', 'Joint care']].map(([i, t]) => `<div class="feat"><span class="c">${ic(i, 20, 1.5)}</span>${t}</div>`).join('')}</div>
  <div class="desc">A kibble specifically formulated with large breed dogs in mind, packed with high-quality proteins, essential vitamins, and minerals to give your dog the nutrition they deserve. At AVA they know that a healthy digestion and skin and coat condition are important signs of overall animal wellbeing. That's...</div>
  <div style="margin-top:16px;font-size:15px"><span class="lnk">Read more</span></div>
  <div style="margin-top:42px">${['About the brand', 'Ingredients', 'Feeding guide', 'Care and safety'].map((t) => `<div class="acc"><span>${t}</span>${ic('plus', 20, 1.6)}</div>`).join('')}
  <div class="acc" style="border:0"><span>Offer Terms &amp; Conditions</span>${ic('minus', 20, 1.6)}</div>
  <div class="accb"><h4>2 For £85 on Selected AVA Dry Dog Food</h4><p>The promotion is available in Pets at Home stores &amp; online</p><p>This promotion is valid until midnight on 25th March 2027</p><p>Pets Club Prices and Offers are available only to Pets Club members. Not available on guest checkout. Sign into your account to redeem. T&amp;Cs apply.</p><p><span class="lnk">Full Terms &amp; Conditions apply</span></p>
  <h4 style="padding-top:2px">subscribe and save introductory offer</h4><p>10% off your first subscribe and save order when you sign up for a new subscribe and save plan and choose home delivery on select SKUs. 5% off home delivery subscribe and save orders thereafter. Not available on Click &amp; Collect. Offer only applicable on select subscribe and save eligible products where home delivery is available. Cannot be used in conjunction with any other offers. Terms and conditions apply <u style="border-bottom-width:1px">here</u>.</p></div>
  <div class="acc" style="border-top:0;margin-top:14px"><span>Reviews</span>${ic('plus', 20, 1.6)}</div></div>
</div>`;

const titleBlock = (crumbTop = 30) => `<div class="crumb" style="margin-top:${crumbTop}px"><u>Home</u>${ic('chevr', 12, 1.6)}<u>Dog</u>${ic('chevr', 12, 1.6)}<span>${P.crumb}</span></div>
  <h1 class="pt">${P.name.replace('Large Breed', 'Large<br>Breed')}</h1>
  <div class="by">by <u style="font-weight:700">${P.brand}</u><span class="st">${stars(P.stars)}</span><u style="font-weight:700;font-size:14px;margin-left:2px">${P.reviews} reviews</u></div>
  <div class="lbl" style="margin-top:20px">Weight:</div><div class="wbox">${P.weight}</div>
  <div class="lbl" style="margin-top:17px">Purchase type:</div>`;

const oneTimeCard = (on, goId) => `<div class="pt-card${on ? ' sel' : ''}"${go(goId)}><div class="bd"><div class="rad"><i></i>One time</div><div class="prow">${bigP(P.oneTime)}<span class="kg">(${perKg(P.oneTime, P.kg)})</span></div></div><div class="bar g">Pets Club price</div></div>`;

// today's subscribe and save card, as live
const subCardLive = (on, goId) => `<div class="pt-card${on ? ' sel' : ''}"${go(goId)}><div class="bd"><div class="rad"><i></i>Subscribe and save</div><div class="prow">${bigP(firstHome)}<span class="kg">(${perKg(firstHome, P.kg)})</span></div></div><div class="bar p">Save ${D.rates.firstHome}%</div></div>`;

// new: the card keeps the live size and names which delivery its price is for
const subCardNew = (mode) => {
  const home = mode === 'home';
  const p = home ? firstHome : collect;
  return `<div class="pt-card sel"><div class="bd"><div class="rad"><i></i>Subscribe and save</div><div class="prow" style="margin-bottom:0">${bigP(p)}<span class="kg">(${perKg(p, P.kg)})</span></div><div class="cap">${home ? 'first delivery' : 'every collection'}</div></div><div class="bar p">${home ? `Save ${D.rates.firstHome}%, then ${D.rates.laterHome}%` : `Save ${D.rates.collect}% every time`}</div></div>`;
};

// new: the lilac panel under the two cards, in the place of the introductory offer note
const subPanel = (mode, phone = false) => {
  const home = mode === 'home';
  const pay = home ? firstHome : collect;
  if (P.oneTime - (home ? saveFirst : saveCollect) !== pay) throw new Error('panel does not add up');
  const rows = home
    ? [['Pets Club price', null, P.oneTime], ['First delivery', D.rates.firstHome, firstHome], ['Every delivery after', D.rates.laterHome, laterHome]]
    : [['Pets Club price', null, P.oneTime], ['Every collection', D.rates.collect, collect]];
  for (const [, r, v] of rows) if (r !== null && off(P.oneTime, r) !== v) throw new Error('panel row');
  return `<div class="spanel${phone ? ' phn' : ''}">
    <div class="seg" role="group" aria-label="Delivery method"><button type="button" class="${home ? 'sel' : ''}" data-act="mode" data-mode="home" aria-pressed="${home}">Home delivery</button><button type="button" class="${home ? '' : 'sel'}" data-act="mode" data-mode="collect" aria-pressed="${!home}">Click &amp; Collect</button></div>
    <div class="tbl">${rows.map(([k, r, v]) => `<span class="k">${k}</span><span class="pc">${r === null ? '' : `<span class="pill">${r}% off</span>`}</span><span class="v">${money(v)}</span>`).join('')}
    <span class="rule"></span><span class="k t">You pay today</span><span></span><span class="v t">${money(pay)}</span></div>
    <div class="sm">${home ? 'Later deliveries are charged at the price on the day, so this can change.' : 'Click &amp; Collect is always free.'}</div></div>`;
};

const strip = (left = 101) => `<div class="strip" style="--l:${left}px"><span class="dot"></span>${P.multi.label} (${perKg(P.multi.price, P.multi.kg)})${ic('chevr', 16, 1.6)}</div>`;
const buy = (goId) => `<div class="buy"><div class="qty"><span>${ic('minus', 20, 1.4)}</span><span>1</span><span>${ic('plus', 20, 1.4)}</span></div><button type="button" class="add" data-act="add">Add to basket</button></div>`;
const snp = () => `<div class="snp"><div class="hd">${ic('repeat', 22, 2)}subscribe and save<span class="lm">Learn more</span></div><ul>
  ${['Save 10% on your first home delivery or 10% with Click &amp; Collect', 'Save 5% on subsequent home deliveries or 10% with Click &amp; Collect', 'Add, swap, skip or cancel your subscription at anytime', 'Choose a frequency that suits you'].map((t) => `<li>${ic('check', 14, 2.8)}${t}</li>`).join('')}</ul></div>`;
const fulfil = () => `<div class="fr" style="margin-top:22px"><div class="t">${okDot()}Click &amp; Collect<span class="r">Check availability</span></div><div class="x">Click &amp; Collect is always <b>free</b></div></div>
  <div style="border-top:1px solid var(--line2);margin:20px 0 18px 0"></div>
  <div class="fr"><div class="t">${okDot()}Home Delivery<span class="r">View options</span></div><div class="x">Free standard delivery on one-time orders over <b>£40</b> and on subscribe and save orders over <b>£25</b></div></div>`;

const scr = (id, w, h, inner, cls = '') => ({ id, w, h, inner, cls });


// ---------- s01 / s02: purchase choice with both prices ----------
const pdpNew = (id, mode) => {
  const home = mode === 'home';
  const pay = home ? firstHome : collect;
  return scr(id, 1440, 1480, `${header()}<div class="pg"><div class="vline"></div>${leftCol()}
<div class="rc">${titleBlock()}
  <div class="ptypes">${oneTimeCard(false, null)}${subCardNew(mode)}</div>
  ${subPanel(mode)}
  ${strip()}
  <div class="bigprice">${bigP(pay)}<span class="kg">(${perKg(pay, P.kg)})</span><span class="forwhich">${home ? 'for your first delivery' : 'for each collection'}</span></div>
  ${buy()}${snp()}${fulfil()}
</div></div>`);
};
const s01 = () => pdpNew('s01', 'home');
const s02 = () => pdpNew('s02', 'collect');


// ---------- phone parts ----------
const phHead = (signedIn) => `<div class="topbar"><span><b>Free Click &amp; Collect</b> in as little as 1 hour</span></div>
<div class="phd"><div class="mn">${ic('menu', 26, 1.6)}<span>Menu</span></div><span class="logo" style="left:50%;transform:translateX(-50%);top:16px;font-size:20px">Pets at Home</span>
  <div class="rt"><div>${ic('user', 24, 1.6)}<span>${signedIn ? 'Account' : 'Sign in'}</span></div><div>${ic('basket', 24, 1.6)}<span>Basket</span></div></div>
  <div class="search"><span class="ph" style="font-size:14px">Search for food, treats, toys &amp; more...</span><span class="btn">${ic('search', 20, 1.8)}</span></div></div>`;

// ---------- s03: the purchase choice at phone width ----------
const s03 = (mode = 'home') => scr('s03', 360, 1490, `${phHead(true)}<div class="pc">
  <div class="badges" style="margin-top:16px"><span class="badge" style="background:var(--green)">Pets Club Price</span><span class="badge" style="background:var(--teal)">Free Delivery</span></div>
  <div style="display:flex;justify-content:center;margin-top:8px">${pack(120, 212)}</div>
  <div style="display:flex;justify-content:center;gap:6px;margin-top:10px">${[1, 0, 0, 0, 0].map((a) => `<span style="width:8px;height:8px;border-radius:50%;background:${a ? 'var(--teal)' : '#c8cfcf'}"></span>`).join('')}</div>
  <div class="crumb" style="margin-top:18px"><u>Home</u>${ic('chevr', 12, 1.6)}<u>Dog</u>${ic('chevr', 12, 1.6)}<span>AVA Large Breed Adult Dry...</span></div>
  <h1 class="pt" style="font-size:19px;line-height:26px;margin-top:10px">${P.name}</h1>
  <div class="by">by <u style="font-weight:700">${P.brand}</u><span class="st">${stars(P.stars)}</span><u style="font-weight:700;font-size:14px;margin-left:2px">${P.reviews} reviews</u></div>
  <div class="lbl" style="margin-top:16px">Weight:</div><div class="wbox" style="margin-top:10px;height:48px">${P.weight}</div>
  <div class="lbl" style="margin-top:16px">Purchase type:</div>
  <div class="ptypes" style="flex-direction:column;gap:10px">${`<div class="pt-card"><div class="bd" style="display:flex;align-items:center;justify-content:space-between;padding:12px"><div class="rad"><i></i>One time</div><div class="prow" style="margin:0">${bigP(P.oneTime)}<span class="kg">(${perKg(P.oneTime, P.kg)})</span></div></div><div class="bar g">Pets Club price</div></div>`}${subCardNew(mode)}</div>
  ${subPanel(mode, true)}
  ${strip()}
  <div class="bigprice" style="flex-wrap:wrap">${bigP(mode === 'home' ? firstHome : collect)}<span class="kg">(${perKg(mode === 'home' ? firstHome : collect, P.kg)})</span><span class="forwhich">${mode === 'home' ? 'for your first delivery' : 'for each collection'}</span></div>
  <div class="buy" style="gap:12px">${'<div class="qty" style="width:130px"><span>' + ic('minus', 20, 1.4) + '</span><span>1</span><span>' + ic('plus', 20, 1.4) + '</span></div>'}<button type="button" class="add" data-act="add">Add to basket</button></div>
</div>`, 'ph');

// ---------- account screens ----------
const acctTop = () => `<div class="crumb"><u>Home</u>${ic('chevr', 12, 1.6)}<u>My account</u>${ic('chevr', 12, 1.6)}<span>My subscription plans</span></div>
  <h1 class="ttl">My subscription plans</h1><div class="sub">Hi ${D.customer.first}, you have 1 active plan.</div>`;
const planTop = () => `<div class="top"><div style="flex:none;width:56px;height:72px;background:var(--panel);border-radius:4px;display:flex;align-items:center;justify-content:center">${pack(36, 64, true)}</div>
  <div><div class="nm">${P.name}</div><div class="q">Quantity 1</div><span class="chip">${ic('repeat', 16, 2)}Every ${D.plan.weeks} weeks, ${D.plan.method}</span></div></div>`;
const why = () => `<div class="why">${ic('info', 18, 1.7)}<span>Your first delivery on ${dlong(d0)} was ${money(D.plan.firstPaid)} with the ${D.rates.firstHome}% introductory saving. Later home deliveries save ${D.rates.laterHome}%.</span></div>`;
const altRoute = () => `<div class="alt">${ic('store', 20, 1.6)}<span><a href="#" role="button" class="a" data-act="collect">Collect in store and pay ${money(collect)}</a><span style="display:block;font-size:13px;color:var(--grey);margin-top:3px">Click &amp; Collect saves ${D.rates.collect}% on every collection</span></span></div>`;
const upRow = (d, now, cls = '', extra = '') => `<div class="ur ${cls}"><span class="dd">${dlong(d, now)}</span><span class="pr">${money(laterHome)}<small>${tp}</small></span>${extra}</div>`;
const foot = () => `<div class="foot"><span><u>Change frequency</u></span><span><u>Cancel plan</u></span></div>`;

const nextBlock = (d, now, acts) => `<div class="nx"><div class="k">Next delivery</div><div class="d" data-roll>${dlong(d, now)}</div>
  <div class="p">${bigP(laterHome)}<span class="tp">${tp}, ${D.rates.laterHome}% off</span></div>
  ${why()}${altRoute()}${acts}</div>`;

const s04body = () => `${phHead(true)}<div class="pc">${acctTop()}
  <div class="card">${planTop()}
  ${nextBlock(d1, TODAY, `<div class="acts col"><button type="button" class="b sec" data-act="open-sheet" aria-haspopup="dialog">Skip this delivery</button><span class="b ghost">Edit delivery date</span></div>
  <div class="cut">You can skip or edit this delivery until ${dlong(lastChange(d1))}.</div>`)}
  <div class="up"><div class="k">Coming up</div>${upRow(d2, TODAY)}${upRow(d3, TODAY)}</div>
  ${foot()}</div></div>`;
const s04 = () => scr('s04', 360, 1120, s04body(), 'ph');

const s05over = () => `<div class="dim" data-act="close" aria-hidden="true"></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-h" tabindex="-1"><button type="button" class="x" data-act="close" aria-label="Close">${ic('close', 22, 1.8)}</button>
  <h2 id="sheet-h">Skip the delivery on ${dlong(d1)}?</h2>
  <p>We will not charge you for this delivery. Your plan stays active and nothing else changes.</p>
  <div class="nbox">${ic('cal', 24, 1.6)}<div><div style="font-size:13px;font-weight:600">Your next delivery will be</div><div style="font-size:17px;font-weight:700;margin-top:2px">${dlong(d2)}</div><div style="font-size:14px;margin-top:2px">${money(laterHome)} ${tp}</div></div></div>
  <button type="button" class="b pri" style="margin-top:20px" data-act="skip">Skip this delivery</button>
  <button type="button" class="b sec" data-act="close">Keep it</button></div>`;
const s05 = () => ({ ...scr('s05', 360, 1120, s04body(), 'ph'), over: s05over() });

const s06 = () => scr('s06', 360, 1260, `${phHead(true)}<div class="pc">${acctTop()}
  <div class="done" role="status" data-xp="banner">${okDot(20)}<span>The delivery on ${dlong(d1)} is skipped. Your plan is still active.</span></div>
  <div class="card">${planTop()}
  <div class="nx" data-xp="row" style="padding-bottom:4px"><div class="ur sk" style="min-height:44px;font-size:15px"><span class="dd">${dlong(d1)}, skipped</span><a href="#" role="button" class="undo" data-act="undo">Undo</a></div></div>
  ${nextBlock(d2, TODAY, `<div class="acts col"><span class="b sec">Skip this delivery</span><span class="b ghost">Edit delivery date</span></div>
  <div class="cut">You can skip or edit this delivery until ${dlong(lastChange(d2))}.</div>`).replace('class="nx"', 'class="nx" style="border-top:0;padding-top:4px"')}
  <div class="up"><div class="k">Coming up</div>${upRow(d3, TODAY)}${upRow(d4, TODAY)}</div>
  ${foot()}</div></div>`, 'ph');

const s07 = () => scr('s07', 360, 1080, `${phHead(true)}<div class="pc">${acctTop()}
  <div class="card">${planTop()}
  <div class="nx"><div class="k">Next delivery</div><div class="d">${dlong(d1, LATE)}</div>
  <div class="p">${bigP(laterHome)}<span class="tp">paid today, ${D.rates.laterHome}% off</span></div>
  <div class="prep">${ic('box', 20, 1.6)}<span>This delivery is being prepared and can no longer be skipped. You can still skip the one after it.</span></div>
  ${why()}
  <div class="acts" style="margin-top:12px"><span class="b sec" style="flex:1">Skip ${dlong(d2, LATE)} instead</span></div></div>
  <div class="up"><div class="k">Coming up</div>${upRow(d2, LATE)}${upRow(d3, LATE)}</div>
  ${foot()}</div></div>`, 'ph');
if (LATE.getUTCDate() !== 12 || WD[LATE.getUTCDay()] !== 'Saturday') throw new Error('s07 day');



// ---------- the prototype: pages, state machine, browser view ----------
// Everything above is the static build's data and templates, with the controls turned into real buttons and links.
// The state machine below is a pure function, next(state, action) -> state, exported on window.ConceptProto (and usable from Node).
const WIDE_FROM = 700; // the viewport width from which the product page is the desktop page
const SCREENS = ['s01', 's02', 'bridge', 's04', 's05', 's06', 's07'];
const ALIAS = { s03: 's01' }; // s03 is s01 at phone width, which the layout picks by itself
const PH_H = { s04: 1120, s05: 1120, s06: 1260, s07: 1080, bridge: 760, pdp: 1490, pdpCollect: 1445 };
const bridgeLine = `${dlong(TODAY)}. Her first delivery was on ${dlong(d0)}.`;
const bridgeHead = `Later, in ${D.customer.first}'s account`;

function metaOf(screen, narrow) {
  if (screen === 's01' || screen === 's02') return narrow ? { kind: 'col', w: 360, h: screen === 's02' ? PH_H.pdpCollect : PH_H.pdp } : { kind: 'desk', w: 1440, h: 1480 };
  return { kind: 'col', w: 360, h: PH_H[screen] };
}

function build(screen, narrow) {
  starN = 0;
  const m = metaOf(screen, narrow);
  if (screen === 's01' || screen === 's02') {
    const mode = screen === 's01' ? 'home' : 'collect';
    const o = narrow ? s03(mode) : pdpNew(screen, mode);
    return { meta: m, inner: o.inner, over: '', cls: narrow ? 'ph' : 'dk' };
  }
  if (screen === 'bridge') {
    return { meta: m, cls: 'ph br', over: '', inner: `<div class="bridge"><h1>${bridgeHead}</h1><p>${bridgeLine}</p><button type="button" class="b pri" data-act="continue">Continue</button></div>` };
  }
  const o = { s04, s05, s06, s07 }[screen]();
  return { meta: m, inner: o.inner, over: o.over || '', cls: 'ph' };
}

function renderView(screen, narrow) {
  const b = build(screen, narrow);
  const html = `<div class="lay ${narrow ? 'nar' : 'wid'}"><div class="sc"><div class="page ${b.cls}" style="--H:${b.meta.h}px">${b.inner}</div></div><div class="sbar" aria-hidden="true"><i></i></div>${b.over}</div>`;
  return { html, meta: b.meta };
}

// ---------- state ----------
// state: { screen, history[] }. history holds earlier screens, for the page's Back and for the way back from a jump.
const initial = () => ({ screen: 's01', history: [] });
const canGoBack = (s) => s.history.length > 0;
const snap = (s) => ({ screen: s.screen });
const resolve = (id) => { const r = ALIAS[id] || id; return SCREENS.indexOf(r) >= 0 ? r : null; };
// what the history looks like when a screen is reached by a jump: the same as having walked the main path to it
function pathTo(id) {
  switch (id) {
    case 'bridge': return [snap({ screen: 's01' })];
    case 's04': return ['s01', 'bridge'].map((x) => ({ screen: x }));
    case 's05': case 's06': case 's07': return ['s01', 'bridge', 's04'].map((x) => ({ screen: x }));
    default: return [];
  }
}
const preset = (id) => { const r = resolve(id); return r ? { screen: r, history: pathTo(r) } : null; };
const push = (s, screen) => ({ screen, history: s.history.concat([snap(s)]) });
// back to an earlier screen when it is in the history, otherwise a step forward
function toScreen(s, screen) {
  for (let i = s.history.length - 1; i >= 0; i--) if (s.history[i].screen === screen) return { screen, history: s.history.slice(0, i) };
  return push(s, screen);
}
function next(s, a) {
  if (!a || typeof a !== 'object') return s;
  const sc = s.screen;
  switch (a.type) {
    case 'mode': { // the control in the panel: same page, so no history
      if (sc !== 's01' && sc !== 's02') return s;
      const to = a.mode === 'home' ? 's01' : a.mode === 'collect' ? 's02' : null;
      return !to || to === sc ? s : { screen: to, history: s.history };
    }
    case 'add': return sc === 's01' || sc === 's02' ? push(s, 'bridge') : s;
    case 'continue': return sc === 'bridge' ? push(s, 's04') : s;
    case 'open-sheet': return sc === 's04' ? push(s, 's05') : s;
    case 'close': return sc === 's05' ? toScreen(s, 's04') : s;
    case 'skip': return sc === 's05' ? { screen: 's06', history: s.history } : s;
    case 'undo': return sc === 's06' ? toScreen(s, 's04') : s;
    case 'collect': return sc === 's04' || sc === 's06' ? push(s, 's02') : s;
    case 'go': {
      const r = typeof a.screen === 'string' ? resolve(a.screen) : null;
      return !r || r === sc ? s : { screen: r, history: pathTo(r) };
    }
    case 'back': return s.history.length ? { screen: s.history[s.history.length - 1].screen, history: s.history.slice(0, -1) } : s;
    case 'restart': return initial();
    default: return s;
  }
}
const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

const api = { next, initial, preset, resolve, snapshot, canGoBack, metaOf, renderView, SCREENS, D, money, perKg, dlong, deliveries, LATE, lastChange, bridgeHead, bridgeLine, figures: { firstHome, laterHome, collect, saveFirst, saveLater, saveCollect } };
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
const chrome = doc.getElementById('chrome');
let st = preset(params.get('screen') || 's01') || initial();
let narrow = win.innerWidth < WIDE_FROM;
let meta = metaOf(st.screen, narrow);
let ghosts = [];
const E = 'ease-out';

function fit() {
  const w = win.innerWidth, vh = win.innerHeight;
  const chromeOn = !framed && !staticMode;
  const ch = chromeOn ? chrome.offsetHeight : 0;
  let s, x, sh;
  if (staticMode) { s = 1; sh = meta.h; x = 0; }
  else {
    s = meta.kind === 'desk' ? w / 1440 : narrow ? Math.min(w / 360, 1.5) : 1;
    sh = (vh - ch) / s;
    x = (w - meta.w * s) / 2;
  }
  const r = rootEl.style;
  r.setProperty('--s', String(s));
  r.setProperty('--x', x + 'px');
  r.setProperty('--dw', meta.w + 'px');
  r.setProperty('--sh', sh + 'px');
  r.setProperty('--ch', ch + 'px');
  rootEl.setAttribute('data-kind', meta.kind);
  // the hint layer sizes itself by the kind of screen it sits on
  if (win.ConceptGuide) win.ConceptGuide.parts().layer.setAttribute('data-size', meta.kind === 'desk' ? 'desktop' : 'phone');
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

function updateChrome() {
  if (!chrome) return;
  const late = chrome.querySelector('[data-chrome="late"]');
  const back = chrome.querySelector('[data-chrome="back"]');
  late.hidden = st.screen === 's07';
  back.hidden = st.screen !== 's07';
  chrome.inert = st.screen === 's05';
}

// ---------- motion ----------
const px = (n) => n + 'px';
function anim(el, frames, opts) {
  if (!el || !el.animate) return null;
  return el.animate(frames, Object.assign({ fill: 'backwards', easing: E }, opts));
}
const ZERO = { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px', borderTopWidth: '0px', borderBottomWidth: '0px', opacity: 0 };
function natural(el) {
  const cs = win.getComputedStyle(el);
  return { height: px(el.offsetHeight), paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom, borderTopWidth: cs.borderTopWidth, borderBottomWidth: cs.borderBottomWidth, opacity: 1 };
}
function grow(el, delay, dur) {
  el.style.overflow = 'hidden';
  const a = anim(el, [ZERO, natural(el)], { delay, duration: dur });
  if (a) a.onfinish = a.oncancel = () => { el.style.overflow = ''; };
}
function shrink(el, dur) {
  el.style.overflow = 'hidden';
  const a = anim(el, [natural(el), ZERO], { duration: dur, fill: 'forwards' });
  if (a) a.onfinish = () => { if (el.parentNode) el.parentNode.removeChild(el); }; else if (el.parentNode) el.parentNode.removeChild(el);
}
// the date line rolls inside a clipped line box: the old text leaves, the new one comes in from the other side
function roll(el, oldText, dir, delay) {
  const now = el.innerHTML;
  el.classList.add('rolling');
  el.innerHTML = `<span class="rn">${now}</span><span class="ro" aria-hidden="true">${oldText}</span>`;
  const rn = el.querySelector('.rn'), ro = el.querySelector('.ro');
  const d = 24 * dir;
  anim(rn, [{ transform: `translateY(${d}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { delay, duration: 240 });
  const a = anim(ro, [{ transform: 'none', opacity: 1 }, { transform: `translateY(${-d}px)`, opacity: 0 }], { delay, duration: 240, fill: 'forwards' });
  const done = () => { el.classList.remove('rolling'); el.innerHTML = now; };
  if (a) { a.onfinish = done; a.oncancel = done; } else done();
}
function fade(el, delay, dur) { anim(el, [{ opacity: 0 }, { opacity: 1 }], { delay, duration: dur }); }

function ghostOf(nodes) {
  const g = doc.createElement('div');
  g.className = 'pghost';
  g.setAttribute('aria-hidden', 'true');
  g.setAttribute('inert', '');
  nodes.forEach((n) => g.appendChild(n.cloneNode(true)));
  view.appendChild(g);
  ghosts.push(g);
  return g;
}
function sheetOut(g) {
  const sheet = g.querySelector('.sheet'), dim = g.querySelector('.dim');
  anim(sheet, [{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 200, fill: 'forwards' });
  anim(dim, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
  win.setTimeout(() => { if (g.parentNode) g.parentNode.removeChild(g); }, 260);
}

// what plays when the screen changes, by the move
function play(prev, how) {
  const mo = !noMotion();
  const page = view.querySelector('.page');
  if (how === 'open') {
    if (!mo) return;
    anim(view.querySelector('.dim'), [{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
    anim(view.querySelector('.sheet'), [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 220 });
  } else if (how === 'skip') {
    // 1. sheet down and dim out, 2. the date rolls up, 3. the skipped row and the confirmation open
    const row = view.querySelector('[data-xp="row"]'), banner = view.querySelector('[data-xp="banner"]');
    const rd = view.querySelector('[data-roll]');
    const nxt = rd && rd.closest('.nx');
    if (!mo) { anim(view.querySelector('.card'), [{ opacity: 0.4 }, { opacity: 1 }], { duration: 100 }); anim(banner, [{ opacity: 0 }, { opacity: 1 }], { duration: 100 }); return; }
    if (prev.ghost) sheetOut(prev.ghost);
    roll(rd, dlong(d1, TODAY), 1, 0);
    fade(view.querySelector('.cut'), 0, 240);
    fade(view.querySelector('.up'), 0, 240);
    grow(row, 240, 160);
    grow(banner, 240, 160);
    if (nxt) anim(nxt, [{ paddingTop: '16px', borderTopWidth: '1px' }, { paddingTop: win.getComputedStyle(nxt).paddingTop, borderTopWidth: '0px' }], { delay: 240, duration: 160 });
  } else if (how === 'undo') {
    // the skipped row and the confirmation close first, then the date rolls back
    const rd = view.querySelector('[data-roll]');
    const nxt = rd && rd.closest('.nx');
    if (!mo) { anim(view.querySelector('.card'), [{ opacity: 0.4 }, { opacity: 1 }], { duration: 100 }); return; }
    const card = view.querySelector('.card'), sub = view.querySelector('.sub');
    const bannerG = prev.bannerNode, rowG = prev.rowNode;
    if (bannerG && sub) { sub.parentNode.insertBefore(bannerG, sub.nextSibling); shrink(bannerG, 160); }
    if (rowG && nxt) { nxt.parentNode.insertBefore(rowG, nxt); shrink(rowG, 160); }
    if (nxt) anim(nxt, [{ paddingTop: '4px', borderTopWidth: '0px' }, { paddingTop: win.getComputedStyle(nxt).paddingTop, borderTopWidth: win.getComputedStyle(nxt).borderTopWidth }], { duration: 160 });
    if (card) roll(rd, dlong(d2, TODAY), -1, 160);
    fade(view.querySelector('.cut'), 160, 240);
    fade(view.querySelector('.up'), 160, 240);
  } else if (how === 'close') {
    if (mo && prev.ghost) sheetOut(prev.ghost);
  } else if (how === 'screen') {
    if (mo) anim(view.querySelector('.lay'), [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  }
}

// ---------- painting ----------
const groupOf = (screen) => (screen === 's01' || screen === 's02' ? 'pdp' : screen === 's05' ? 's04' : screen);

function paint(prev, how, focusMode) {
  // stop whatever is still moving from the last change
  ghosts.forEach((g) => { if (g.parentNode) g.parentNode.removeChild(g); });
  ghosts = [];
  if (view.getAnimations) view.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  const ae = doc.activeElement;
  const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act ? `[data-act="${ae.dataset.act}"]` + (ae.dataset.mode ? `[data-mode="${ae.dataset.mode}"]` : '') : '';
  const oldSc = view.querySelector('.sc');
  const oldTop = oldSc ? oldSc.scrollTop : 0;
  const carry = {};
  if (how === 'skip' || how === 'close') { const o = [view.querySelector('.dim'), view.querySelector('.sheet')].filter(Boolean); if (o.length && !noMotion()) carry.ghost = o; }
  if (how === 'undo') { carry.bannerNode = view.querySelector('[data-xp="banner"]'); carry.rowNode = view.querySelector('[data-xp="row"]'); }
  const sameGroup = !!prev && groupOf(prev.screen) === groupOf(st.screen);
  meta = metaOf(st.screen, narrow);
  view.setAttribute('data-screen', st.screen);
  fit();
  const r = renderView(st.screen, narrow);
  if (carry.ghost) { carry.ghost = ghostOf(carry.ghost); }
  view.querySelectorAll(':scope > .lay').forEach((n) => n.remove());
  view.insertAdjacentHTML('afterbegin', r.html);
  fit();
  const sc = view.querySelector('.sc');
  if (sc) {
    sc.scrollTop = how === 'skip' || how === 'undo' ? 0 : sameGroup ? oldTop : 0;
    sc.addEventListener('scroll', updateBar, { passive: true });
    if (st.screen === 's05') sc.setAttribute('inert', '');
  }
  if (carry.bannerNode) carry.bannerNode = carry.bannerNode.cloneNode(true);
  if (carry.rowNode) carry.rowNode = carry.rowNode.cloneNode(true);
  if (prev) play(carry, how);
  updateBar();
  updateChrome();
  // focus
  if (focusMode === 'dialog') { const d = view.querySelector('.sheet'); if (d) d.focus({ preventScroll: true }); }
  else if (focusMode === 'opener') { const o = view.querySelector('[data-act="open-sheet"]'); if (o) o.focus({ preventScroll: true }); else view.focus({ preventScroll: true }); }
  else if (focusMode === 'banner') { const b = view.querySelector('[data-xp="banner"]'); if (b) { b.tabIndex = -1; b.focus({ preventScroll: true }); } else view.focus({ preventScroll: true }); }
  else if (focusMode === 'view') view.focus({ preventScroll: true });
  else if (keep) { const el = view.querySelector(keep); if (el) el.focus({ preventScroll: true }); }
}

function post() {
  if (!framed) return;
  try { win.parent.postMessage(snapshot(st), win.location.origin); } catch (e) { /* origin not postable */ }
}

// the move a change is, for the motion and for where focus goes
function howOf(prev, now) {
  if (prev.screen === 's04' && now.screen === 's05') return 'open';
  if (prev.screen === 's05' && now.screen === 's04') return 'close';
  if (prev.screen === 's05' && now.screen === 's06') return 'skip';
  if (prev.screen === 's06' && now.screen === 's04') return 'undo';
  if (groupOf(prev.screen) === groupOf(now.screen) && prev.screen !== now.screen) return 'same';
  return 'screen';
}
function dispatch(action, user) {
  const prev = st;
  st = next(st, action);
  if (st === prev) return;
  const how = howOf(prev, st);
  const changed = st.screen !== prev.screen;
  let focus = '';
  if (user) focus = how === 'open' ? 'dialog' : how === 'close' ? 'opener' : how === 'skip' ? 'banner' : how === 'same' ? 'keep' : 'view';
  paint(prev, how, focus);
  if (changed || canGoBack(st) !== canGoBack(prev)) post();
}

view.addEventListener('click', (e) => {
  const t = e.target.closest ? e.target.closest('[data-act]') : null;
  if (!t || !view.contains(t)) return;
  if (t.tagName === 'A') e.preventDefault();
  dispatch({ type: t.dataset.act, mode: t.dataset.mode }, true);
});
// links that act as buttons answer to Space as well
view.addEventListener('keydown', (e) => {
  const t = e.target;
  if (e.key === ' ' && t && t.tagName === 'A' && t.getAttribute('role') === 'button') { e.preventDefault(); t.click(); }
});
function focusables() {
  const d = view.querySelector('.sheet');
  return d ? Array.prototype.slice.call(d.querySelectorAll('button:not([disabled])')) : [];
}
doc.addEventListener('keydown', (e) => {
  if (st.screen !== 's05') return;
  if (e.key === 'Escape') { e.preventDefault(); dispatch({ type: 'close' }, true); return; }
  if (e.key !== 'Tab') return;
  const list = focusables();
  if (!list.length) return;
  const i = list.indexOf(doc.activeElement);
  const first = list[0], last = list[list.length - 1];
  if (i < 0) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  else if (e.shiftKey && i === 0) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && i === list.length - 1) { e.preventDefault(); first.focus(); }
});

// the same checks as the sister prototypes: same origin, from the parent page or this window
win.addEventListener('message', (e) => {
  if (e.origin !== win.location.origin) return;
  if (e.source !== win.parent && e.source !== win) return;
  const d = e.data;
  if (!d || typeof d !== 'object' || d.target !== 'concept-proto') return;
  if (d.type === 'go' && typeof d.screen === 'string') dispatch({ type: 'go', screen: d.screen }, false);
  else if (d.type === 'restart') dispatch({ type: 'restart' }, false);
  else if (d.type === 'back') dispatch({ type: 'back' }, false);
});

// the small controls under the page, when it is opened on its own
if (chrome) {
  chrome.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-chrome]') : null;
    if (!t) return;
    const k = t.dataset.chrome;
    const msg = k === 'restart' ? { type: 'restart' } : k === 'late' ? { type: 'go', screen: 's07' } : { type: 'back' };
    win.postMessage(Object.assign({ target: 'concept-proto' }, msg), win.location.origin);
    if (k !== 'restart') view.focus({ preventScroll: true });
  });
}

win.addEventListener('resize', () => {
  const n = win.innerWidth < WIDE_FROM;
  if (n !== narrow) { narrow = n; const sc = view.querySelector('.sc'); const top = sc ? sc.scrollTop : 0; paint(null, 'none', ''); const sc2 = view.querySelector('.sc'); if (sc2) sc2.scrollTop = top; post(); }
  else { meta = metaOf(st.screen, narrow); fit(); }
  updateBar();
});
win.addEventListener('load', () => { fit(); updateBar(); });
if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => { fit(); updateBar(); });
paint(null, 'none', '');
post();
})(typeof window !== 'undefined' ? window : globalThis);
