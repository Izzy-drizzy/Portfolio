/* Concept prototype: Blacklane chauffeur status. Unsolicited concept for the Blacklane app, not affiliated with Blacklane.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data, written once. Everything below is invented except the airport. ----------
  const hm = (h, m = 0) => h * 60 + m;
  const D = {
    guest: 'Jordan', guestFull: 'Jordan Ellis',
    dateLong: 'Saturday, 12 December', dateShort: 'Saturday 12 December', dayName: 'Saturday',
    deadlineDay: 'Friday 11 December',
    airport: 'London Heathrow', terminal: 'Terminal 5',
    dest1: 'The Aldermere', dest2: '22 Carrow Street, Mayfair', destStreet: '22 Carrow Street',
    flight: 'ZZ 482', origin: 'Lisbon',
    landSched: hm(18, 40), landActual: hm(18, 32), offset: 30, drive: 55,
    klass: 'Business Class', car: 'Mercedes E-Class or similar', price: 148, card: '4821',
    chauffeur: { name: 'Daniel K.', ini: 'DK' }, chauffeur2: { name: 'Tomas R.', ini: 'TR' },
    confirmedAt: hm(14, 5), checkedS01: hm(14, 20), checkedS02: hm(10, 12),
    hereSince: hm(18, 20), s03Now: hm(18, 52),
    changeAt: hm(16, 10), changeWindow: 60, newConfirmedAt: hm(16, 34), lockNow: hm(19, 12),
    waitMins: 60, trackLead: 20, freeLead: 60, detailsLeadFrom: 90, detailsLeadTo: 60,
    // heights of the static pictures, in px. Static mode draws a screen at its full height.
    heights: { r01: 780, r02: 780, s01: 1250, s02: 1185, s03: 1062, s04: 1064, s05: 1119, s06: 1079, s07: 780 },
  };
  D.pickupPlanned = D.landSched + D.offset;
  D.pickupActual = D.landActual + D.offset;
  D.deadline = D.landSched;
  D.arrivePlanned = D.pickupPlanned + D.drive;
  D.detailsFrom = D.pickupPlanned - D.detailsLeadFrom; D.detailsTo = D.pickupPlanned - D.detailsLeadTo;
  D.trackAt = D.pickupPlanned - D.trackLead;
  D.freeUntil = D.pickupPlanned - D.freeLead;
  D.waitEnd = D.pickupActual + D.waitMins;
  D.newBy = D.changeAt + D.changeWindow;
  D.waitLeft = D.waitEnd - D.lockNow;
  const NB = ' ';
  const t12 = (m) => { const h = Math.floor(m / 60) % 24, mi = m % 60; return `${h % 12 || 12}:${String(mi).padStart(2, '0')}${NB}${h < 12 ? 'am' : 'pm'}`; };
  const gbp = (n) => '£' + n.toFixed(2);
  D.deadlineTxt = `${D.deadlineDay.replace('11 December', '11' + NB + 'December')}, ${t12(D.deadline)}`;
  D.price$ = gbp(D.price);

  // who the chauffeur is right now, from the flag
  const chauffeurOf = (replaced) => (replaced ? D.chauffeur2 : D.chauffeur);
  const firstName = (c) => c.name.split(' ')[0];
  // the status bar shows the time without am or pm
  const sbTime = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`;

  // ---------- icons ----------
  const P = {
    back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>', chev: '<path d="m6 9 6 6 6-6"/>', chevr: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', checkc: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.8L16 9.5"/>',
    userc: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="9.8" r="3"/><path d="M6.6 18.2c1.2-2.4 3.1-3.5 5.4-3.5s4.2 1.1 5.4 3.5"/>',
    plane: '<path d="M10.5 19.5 12 14l-6.5-2.8v-1.7L12 11V6.2c0-1 .5-1.7 1-1.7s1 .7 1 1.7V11l6.5 0v1.7L14 14l1.5 5.5-1.5.6-2-2-2 2z" transform="rotate(90 12 12)"/>',
    car: '<path d="M5 15.5v-3l1.8-4.5c.3-.8 1-1.2 1.8-1.2h6.8c.8 0 1.5.4 1.8 1.2L19 12.5v3M5 15.5h14M5 15.5v2.2M19 15.5v2.2"/><circle cx="8" cy="13.4" r=".6"/><circle cx="16" cy="13.4" r=".6"/>',
    msg: '<path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v7.5A1.5 1.5 0 0 1 19 17h-7l-4 3v-3H5a1.5 1.5 0 0 1-1.5-1.5V8A1.5 1.5 0 0 1 5 6.5z"/>',
    phone: '<path d="M6.5 4.5h3l1.3 3.6-1.9 1.4a11 11 0 0 0 5.6 5.6l1.4-1.9 3.6 1.3v3c0 .8-.7 1.5-1.5 1.5A13.5 13.5 0 0 1 5 6c0-.8.7-1.5 1.5-1.5z"/>',
    warn: '<path d="M12 4.2 21 19.5H3z"/><path d="M12 10v4.6M12 17v.1"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.4l3.4 2"/>',
    doc: '<path d="M7 4.5h7.5L18 8v11.5H7z"/><path d="M14.5 4.5V8H18M9.5 12h5.5M9.5 15h5.5"/>', menu: '<path d="M4 8h16M4 12.5h16M4 17h16"/>',
    down: '<path d="M12 5v14M6 13.5l6 6 6-6"/>', pin: '<path d="M12 20.5s6-5.6 6-10.3A6 6 0 0 0 6 10.2c0 4.7 6 10.3 6 10.3z"/><circle cx="12" cy="10" r="2.2"/>',
    lock: '<rect x="6" y="10.5" width="12" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    cardi: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17"/>', swap: '<path d="M5 9h13l-3-3M19 15H6l3 3"/>',
  };
  const ic = (n, s = 20, w = 1.6) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  // ---------- parts. Everything a person can tap carries data-act ----------
  const nowhere = 'data-act="nowhere"';
  const statusbar = (time, dark = false) => `<div class="sb${dark ? ' dk' : ''}" aria-hidden="true"><span class="tm">${time}</span><span class="sbi">
  <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg>
  <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M1.2 4.3a10.5 10.5 0 0 1 14.6 0M3.8 7a6.8 6.8 0 0 1 9.4 0"/><circle cx="8.5" cy="10" r="1.2" fill="currentColor" stroke="none"/></svg>
  <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".6" y=".6" width="22.8" height="11.8" rx="3.6" stroke="currentColor" opacity=".4"/><rect x="2.2" y="2.2" width="19.6" height="8.6" rx="2.4" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2z" fill="currentColor" opacity=".45"/></svg></span></div>`;
  const backBtn = () => `<button type="button" class="rnd back" data-act="back" aria-label="Back">${ic('back', 20, 1.8)}</button>`;
  const nav = (title) => `<div class="nav">${backBtn()}<h1 class="ttl">${title}</h1></div>`;
  const top = (time, title) => `<div class="stick">${statusbar(time)}${nav(title)}</div>`;
  const chip = (kind, icon, word) => `<span class="chip ${kind}">${ic(icon, 16, 2)}${word}</span>`;
  // prototype-only chips. Hidden in static mode (CSS), shown small and dashed in the live prototype
  const proto = (items) => `<div class="proto">${items.map(([act, txt]) => `<button type="button" class="pchip" data-act="${act}">${txt}</button>`).join('')}</div>`;
  const photoCar = (h = 168) => `<div class="photo car" style="height:${h}px" role="img" aria-label="A black saloon car"></div>`;
  const hair = '<div class="hair"></div>';

  const routeBlock = () => `<div class="rt">
  <button type="button" class="rt-top" ${nowhere}><span>${D.dateLong}</span><span class="who">${ic('userc', 18, 1.5)}For myself</span></button>
  ${hair}
  <div class="rt-cols">
    <div class="pl"><b>Heathrow ${D.terminal}</b><span>${t12(D.pickupPlanned)}</span></div>
    <div class="mid"><em>${D.drive} min</em><div class="line"><i></i>${ic('car', 18, 1.5)}<i></i></div></div>
    <div class="pl r"><b>${D.destStreet}</b><span>${t12(D.arrivePlanned)}</span></div>
  </div></div>`;

  const rideCard = () => `<section class="card">
  <h2 class="h2">Your ride</h2>
  <div class="kv"><span>${ic('plane', 18, 1.5)}</span><div><b>Flight ${D.flight} from ${D.origin}</b><small>Due ${t12(D.landSched)}, ${D.terminal}</small></div></div>
  <div class="kv"><span>${ic('pin', 18, 1.5)}</span><div><b>Pickup ${t12(D.pickupPlanned)}</b><small>${D.airport} ${D.terminal}</small></div></div>
  <div class="kv"><span>${ic('pin', 18, 1.5)}</span><div><b>${D.dest1}</b><small>${D.dest2}</small></div></div>
  <div class="kv"><span>${ic('car', 18, 1.5)}</span><div><b>${D.klass}</b><small>${D.car}</small></div><strong class="pr">${D.price$}</strong></div>
  <div class="kv last"><span>${ic('cardi', 18, 1.5)}</span><div><b>Card ending ${D.card}</b></div></div>
</section>`;

  const comingUp = (items) => `<section class="card">
  <h2 class="h2">Still to come</h2>
  <ol class="steps">${items.map(([a, b]) => `<li><i></i><div><b>${a}</b><small>${b}</small></div></li>`).join('')}</ol></section>`;
  const stepsStd = [
    ['Chauffeur details', `${D.dayName}, between ${t12(D.detailsFrom)} and ${t12(D.detailsTo)}. Phone number and car details arrive 60 to 90 minutes before pickup.`],
    ['Live tracking opens', `${D.dayName}, ${t12(D.trackAt)}, 20 minutes before pickup.`],
    ['Meet your chauffeur', 'At the exit after baggage claim, with a pickup sign.'],
    ['Complimentary wait time', '1 hour, starting at your pickup time.'],
  ];
  const freeNote = `<p class="note">Change or cancel free of charge until ${t12(D.freeUntil)} on ${D.dayName}, 1 hour before pickup.</p>`;

  // ---------- the quiet map (own drawing, no map tiles) ----------
  const mapSvg = (pts, label1, label2, w = 360, h = 541) => {
    const blocks = [[196, 276, 70, 36, -6], [118, 232, 40, 30, -8], [248, 210, 62, 34, -4], [30, 330, 44, 26, -10], [300, 360, 54, 40, -4], [150, 400, 90, 36, -3], [30, 430, 60, 38, 0], [262, 440, 70, 32, -2], [60, 190, 42, 30, 6], [320, 150, 34, 30, 4], [190, 130, 56, 26, 0], [96, 300, 38, 26, -6], [220, 330, 70, 30, -6]];
    const roads = ['M-10 150 C60 160 110 190 170 175 S300 160 370 120', 'M-10 300 C70 270 120 270 200 280 S320 300 370 250', 'M60 -10 C80 80 70 160 110 230 S190 380 210 560', 'M250 -10 C260 90 250 190 270 260 S330 430 340 560', 'M-10 440 C80 420 170 470 260 440 S340 420 370 430', 'M170 175 L200 280', 'M110 230 L40 330', 'M300 150 L270 260'];
    return `<svg class="map" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <rect width="${w}" height="${h}" fill="#f1f1f0"/>
    <path d="M-10 360 C20 340 50 360 70 400 S110 470 150 520 L150 560 L-10 560z" fill="#dedfe0"/>
    ${blocks.map(([x, y, bw, bh, r]) => `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="#e3e3e1" transform="rotate(${r} ${x + bw / 2} ${y + bh / 2})"/>`).join('')}
    <ellipse cx="238" cy="395" rx="62" ry="12" fill="#e3e3e1" transform="rotate(-4 238 395)"/>
    ${roads.map((d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`).join('')}
    ${roads.map((d) => `<path d="${d}" fill="none" stroke="#e6e6e3" stroke-width="1" stroke-linecap="round" opacity=".7"/>`).join('')}
    <text x="14" y="${h - 160}" font-family="Geist" font-size="12" font-style="italic" fill="#aeaeae" transform="rotate(30 14 ${h - 160})">River</text>
    <path d="${pts}" fill="none" stroke="#5c5c60" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    <g transform="translate(43 118)"><path d="M0 0v28" stroke="#0f63bd" stroke-width="3"/><circle cx="0" cy="-2" r="11" fill="#0f63bd" opacity=".18"/><circle cx="0" cy="-2" r="7.6" fill="#fff" stroke="#0f63bd" stroke-width="4"/></g>
    <text x="60" y="144" font-family="Geist" font-size="12" font-weight="500" letter-spacing="1.4" fill="#5f5f64">${label1}</text>
    <g transform="translate(296 310)"><circle r="14" fill="#0f63bd" opacity=".2"/><circle r="9" fill="#0f63bd" stroke="#fff" stroke-width="2.4"/></g>
    <text x="344" y="294" text-anchor="end" font-family="Geist" font-size="12" font-weight="500" letter-spacing="1.4" fill="#5f5f64">${label2}</text>
  </svg>`;
  };
  const ROUTE = 'M43 150 L56 164 L60 178 L90 230 L120 258 L262 252 L264 262 L262 292 L296 310';

  // ---------- screens ----------
  const S = {};
  const body = (inner, extra = '') => `<div class="body ${extra}">${inner}</div>`;

  S.r01 = () => `<div class="home">
  <div class="hphoto"></div><div class="hshade"></div>
  ${statusbar('9:41', true)}
  <div class="htop"><span>Welcome, ${D.guest}</span><button type="button" class="menu" data-act="menu" aria-label="Menu">${ic('menu', 24, 1.6)}<i class="dot"></i></button></div>
  <div class="hbot">
    <h1 class="hl">Let’s start<br>your journey</h1>
    <button type="button" class="dest" data-act="enter">Enter your destination</button>
    <button type="button" class="expl" data-act="explore">${ic('down', 16, 1.5)}Explore journeys &amp; services</button>
  </div></div>`;

  S.r02 = () => `<div class="r02">
  ${mapSvg(ROUTE, 'HEATHROW', 'MAYFAIR')}
  <div class="mapfade"></div>
  ${statusbar('9:41')}
  <div class="nav left">${backBtn()}<h1 class="ttl">Confirm reservation</h1></div>
  <div class="floatcard">${routeBlock()}</div>
  <div class="panel">
    <h2 class="cls">${D.klass}</h2>
    <button type="button" class="payrow" ${nowhere} aria-label="Payment card"><span class="mc"><i></i><i></i></span><span>···· ${D.card}</span>${ic('chev', 16, 1.8)}</button>
    ${hair}
    <div class="prow"><button type="button" class="lnk" ${nowhere}>${ic('doc', 18, 1.5)}Pickup notes${ic('chev', 14, 1.8)}</button><button type="button" class="lnk" ${nowhere}>${ic('plus', 18, 1.5)}Apply promotion</button></div>
    <div class="totrow"><span>Total</span><b>${D.price$}</b></div>
    <button type="button" class="btn primary" data-act="book">Book now</button>
  </div></div>`;

  // s01: the chauffeur is confirmed. After a replacement it shows the new chauffeur and the new time.
  S.s01 = (rep) => {
    const c = chauffeurOf(rep);
    const checked = rep ? D.newConfirmedAt : D.checkedS01;
    const since = rep ? `Confirmed ${D.dateShort}, ${t12(D.newConfirmedAt)}` : `Confirmed ${D.deadlineDay}, ${t12(D.confirmedAt)}`;
    const chips = [];
    // the 4:10 pm moment has passed once the chauffeur was replaced
    if (!rep) chips.push(['tos04', `Prototype: skip to ${D.dayName} ${t12(D.changeAt)}`]);
    chips.push(['tos03', `Prototype: skip to ${D.dayName} ${t12(D.s03Now)}`]);
    return `${top(rep ? sbTime(D.newConfirmedAt) : '2:20', 'Your ride')}
${body(`
 <section class="card status">
   ${photoCar(150)}
   <div class="sp">
     <div class="srow">${chip('ok', 'checkc', 'Chauffeur confirmed')}<span class="chk">Checked ${t12(checked)}</span></div>
     <h2 class="big">${c.name}</h2>
     <p class="sub">${D.car}</p>
     <div class="since">${since}</div>
   </div>
 </section>
 ${comingUp(stepsStd)}
 ${rideCard()}
 ${freeNote}
 ${proto(chips)}
`)}`;
  };

  S.s02 = () => `${top('10:12', 'Your ride')}
${body(`
 <section class="card status">
   <div class="sp t">
     <div class="srow">${chip('wait', 'clock', 'Not confirmed yet')}<span class="chk">Checked ${t12(D.checkedS02)}</span></div>
     <h2 class="big m">Your chauffeur will be confirmed by ${D.deadlineTxt}</h2>
     <p class="sub">Your ride is booked. A chauffeur has not been assigned yet.</p>
   </div>
 </section>
 <section class="card">
   <h2 class="h2">If that time passes</h2>
   <p class="p">If we have not confirmed a chauffeur by then, we tell you here and by text message at once. You then choose what to do:</p>
   <ul class="opts">
     <li>${ic('clock', 18, 1.5)}<span>Keep your ride and wait for a chauffeur</span></li>
     <li>${ic('swap', 18, 1.5)}<span>Choose another class that is available now</span></li>
     <li>${ic('x', 18, 1.5)}<span>Cancel at no charge</span></li>
   </ul>
 </section>
 <section class="card">
   <h2 class="h2">When a chauffeur is confirmed</h2>
   <p class="p">The name and car appear on this screen. We also send you an email and a text message.</p>
 </section>
 ${rideCard()}
 ${freeNote}
 ${proto([['tos01', `Prototype: skip to ${D.deadlineDay} ${t12(D.checkedS01)}`]])}
`)}`;

  S.s03 = (rep) => {
    const c = chauffeurOf(rep);
    return `${top('6:52', 'Your ride')}
${body(`
 <section class="card status">
   ${photoCar(150)}
   <div class="sp">
     <div class="srow">${chip('ok', 'checkc', 'Waiting for you')}<span class="chk">Checked ${t12(D.s03Now)}</span></div>
     <h2 class="big">${c.name}</h2>
     <p class="sub">${D.car}</p>
     <div class="since">At the pickup point since ${t12(D.hereSince)}</div>
   </div>
 </section>
 <section class="card">
   <div class="kv"><span>${ic('plane', 18, 1.5)}</span><div><b>Flight ${D.flight} landed at ${t12(D.landActual)}</b><small>Pickup time moved from ${t12(D.pickupPlanned)} to ${t12(D.pickupActual)}</small></div></div>
   <div class="kv last"><span>${ic('clock', 18, 1.5)}</span><div><b>Complimentary wait time</b><small>1 hour, ${t12(D.pickupActual)} to ${t12(D.waitEnd)}</small>
     <div class="bar"><i style="width:0%"></i></div></div></div>
 </section>
 <section class="card">
   <h2 class="h2">Where to walk</h2>
   <ol class="steps walk">
     <li><i></i><div><b>Collect your bags</b><small>${D.terminal} baggage claim</small></div></li>
     <li><i></i><div><b>Walk to the exit after baggage claim</b><small>Follow the signs for arrivals</small></div></li>
     <li class="now"><i></i><div><b>Look for your name</b><small>${c.name} holds a pickup sign</small></div></li>
   </ol>
   <div class="signbox"><small>Pickup sign</small><b>${D.guestFull}</b></div>
 </section>
 <div class="btns"><button type="button" class="btn ghost" ${nowhere}>${ic('msg', 20, 1.6)}Message</button><button type="button" class="btn primary" ${nowhere}>${ic('phone', 20, 1.6)}Call ${firstName(c)}</button></div>
 ${proto([['tos07', `Prototype: lock screen, ${t12(D.lockNow)}`]])}
`)}`;
  };

  S.s04 = () => `${top('4:12', 'Your ride')}
${body(`
 <section class="card status warn">
   <div class="sp t">
     <div class="srow">${chip('bad', 'warn', 'Chauffeur change')}<span class="chk">Checked ${t12(D.changeAt + 2)}</span></div>
     <h2 class="big m">Your chauffeur is no longer available</h2>
     <p class="lead">We are confirming a new one by ${t12(D.newBy)}.</p>
     <p class="sub">Your ride is still booked. The class and price stay the same: ${D.klass}, ${D.price$}.</p>
   </div>
 </section>
 <h2 class="h2 sec">Your choices</h2>
 <section class="card choice first">
   <b class="ct">Keep my ride and wait</b>
   <p class="p">We tell you here and by text message as soon as a new chauffeur is confirmed.</p>
   <button type="button" class="btn primary" data-act="keep">Keep my ride and wait</button>
 </section>
 <section class="card choice">
   <b class="ct">Choose another class</b>
   <p class="p">See the classes available now. The price may change.</p>
   <button type="button" class="btn ghost" ${nowhere}>Choose another class</button>
 </section>
 <section class="card choice last">
   <button type="button" class="rowbtn" ${nowhere}><span><b class="ct">Cancel at no charge</b><small>Free of charge until ${t12(D.freeUntil)}, 1 hour before pickup</small></span>${ic('chevr', 18, 1.8)}</button>
 </section>
 ${proto([['tos06', `Prototype: skip to ${D.dayName} ${t12(D.newBy)}`]])}
 <section class="card sum">
   <div class="kv last"><span>${ic('pin', 18, 1.5)}</span><div><b>${D.dateShort}, pickup ${t12(D.pickupPlanned)}</b><small>${D.airport} ${D.terminal} to ${D.dest1}</small></div></div>
 </section>
`)}`;

  S.s05 = () => `${top('4:34', 'Your ride')}
${body(`
 <section class="card status">
   ${photoCar(150)}
   <div class="sp">
     <div class="srow">${chip('ok', 'checkc', 'Chauffeur confirmed')}<span class="chk">Checked ${t12(D.newConfirmedAt)}</span></div>
     <h2 class="big">${D.chauffeur2.name}</h2>
     <p class="sub">${D.car}</p>
     <div class="since">New chauffeur confirmed ${t12(D.newConfirmedAt)}, before ${t12(D.newBy)}, the time we gave you</div>
   </div>
 </section>
 <section class="card same">
   <div class="same-h">${ic('check', 18, 2)}<b>Nothing else has changed</b></div>
   <div class="kv"><span></span><div><b>${D.klass}</b><small>Same class as you booked</small></div></div>
   <div class="kv last"><span></span><div><b>${D.price$}</b><small>Same price, card ending ${D.card}</small></div></div>
 </section>
 ${comingUp(stepsStd)}
 <button type="button" class="btn primary mt" data-act="ride">Back to your ride</button>
`)}`;

  S.s06 = () => `${top('5:10', 'Your ride')}
${body(`
 <section class="card status warn">
   <div class="sp t">
     <div class="srow">${chip('bad', 'warn', 'Ride cancelled')}<span class="chk">Checked ${t12(D.newBy)}</span></div>
     <h2 class="big m">We could not find a chauffeur for you</h2>
     <p class="lead">Blacklane has cancelled this ride. You have not been charged.</p>
     <p class="sub">We are sorry. We said we would confirm a chauffeur by ${t12(D.newBy)} and we did not.</p>
   </div>
 </section>
 <section class="card">
   <div class="kv"><span>${ic('cardi', 18, 1.5)}</span><div><b>Charged: ${gbp(0)}</b><small>Nothing is taken from your card ending ${D.card}</small></div></div>
   <div class="kv last"><span>${ic('pin', 18, 1.5)}</span><div><b>${D.dateShort}, pickup ${t12(D.pickupPlanned)}</b><small>${D.airport} ${D.terminal} to ${D.dest1}</small></div></div>
 </section>
 <h2 class="h2 sec">What you can do now</h2>
 <section class="card choice first">
   <b class="ct">Chat with Care Team</b>
   <p class="p">Open 24 hours. They can help you find another way to your hotel.</p>
   <button type="button" class="btn primary" ${nowhere}>${ic('msg', 20, 1.6)}Chat with Care Team</button>
 </section>
 <section class="card choice">
   <b class="ct">Call Care Team</b>
   <p class="p">Speak to someone straight away.</p>
   <button type="button" class="btn ghost" ${nowhere}>${ic('phone', 20, 1.6)}Call Care Team</button>
 </section>
 <section class="card choice last">
   <button type="button" class="rowbtn" data-act="newride"><span><b class="ct">Book a new ride</b><small>Start again from the home screen</small></span>${ic('chevr', 18, 1.8)}</button>
 </section>
`)}`;

  S.s07 = (rep) => {
    const c = chauffeurOf(rep);
    return `<div class="lock">
  ${statusbar('7:12', true)}
  <div class="lk">${ic('lock', 18, 1.8)}</div>
  <div class="lday">${D.dateShort}</div>
  <div class="ltime">7:12</div>
  <div class="notes">
    <button type="button" class="note-card" data-act="notif">
      <div class="nh"><span class="app"><i></i>Blacklane</span><span>now</span></div>
      <b>${c.name} is waiting at the exit</b>
      <p>${D.car}. Complimentary wait time left: ${D.waitLeft} min, until ${t12(D.waitEnd)}.</p>
      <div class="bar dark"><i style="width:${Math.round((D.waitMins - D.waitLeft) / D.waitMins * 100)}%"></i></div>
      <div class="nb"><span>${t12(D.pickupActual)}</span><span>${t12(D.waitEnd)}</span></div>
    </button>
  </div>
</div>`;
  };

  // ---------- state machine (pure) ----------
  const SCREENS = ['r01', 'r02', 's01', 's02', 's03', 's04', 's05', 's06', 's07'];
  const START = 'r01';
  const initial = () => ({ screen: START, booked: false, replaced: false, history: [] });
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const isBool = (v) => v === true;

  // what a jump from the page implies. booked: set by the target. replaced: true, false, or 'keep' (leave as it is)
  const GO_FLAGS = {
    r01: { booked: false, replaced: false }, r02: { booked: false, replaced: false },
    s02: { booked: true, replaced: false }, s01: { booked: true, replaced: 'keep' },
    s03: { booked: true, replaced: 'keep' }, s07: { booked: true, replaced: 'keep' },
    s04: { booked: true, replaced: false }, s05: { booked: true, replaced: true }, s06: { booked: true, replaced: false },
  };
  // action type -> { from screen: to screen }. Anything else is a no-op.
  const T = {
    enter: { r01: 'r02' },
    explore: { r01: 'r02' },
    book: { r02: 's02' },
    tos01: { s02: 's01' },
    tos04: { s01: 's04' },
    tos03: { s01: 's03' },
    tos07: { s03: 's07' },
    tos06: { s04: 's06' },
    keep: { s04: 's05' },
    ride: { s05: 's01' },
    notif: { s07: 's03' },
  };
  // the Back control of each screen
  const BACK = { r02: 'r01', s02: 'r02', s01: 's02', s03: 's01', s04: 's01', s05: 's04', s06: 's04', s07: 's03' };

  const canGoBack = (s) => s.screen !== START || (Array.isArray(s.history) && s.history.length > 0);

  // move to a screen with flags. Nothing changed means the same object comes back.
  function moveTo(s, screen, booked, replaced) {
    if (screen === s.screen && booked === s.booked && replaced === s.replaced) return s;
    const hist = Array.isArray(s.history) ? s.history : [];
    return { screen, booked, replaced, history: screen === s.screen ? hist : hist.concat(s.screen) };
  }

  function next(s, a) {
    if (!s || typeof s.screen !== 'string' || !a || typeof a.type !== 'string') return s;
    const booked = isBool(s.booked), replaced = isBool(s.replaced);
    if (a.type === 'go') {
      if (SCREENS.indexOf(a.screen) < 0) return s;
      const f = GO_FLAGS[a.screen];
      return moveTo(s, a.screen, f.booked, f.replaced === 'keep' ? replaced : f.replaced);
    }
    if (a.type === 'restart') {
      const i = initial();
      return s.screen === i.screen && !s.booked && !s.replaced && Array.isArray(s.history) && s.history.length === 0 ? s : i;
    }
    if (a.type === 'back') {
      const to = has(BACK, s.screen) ? BACK[s.screen] : null;
      if (!to) return s;
      // going back to an earlier moment (s02, r02, r01) or undoing the replacement (s05 to s04) clears the replacement
      const clear = to === 's02' || to === 'r02' || to === 'r01' || s.screen === 's05';
      return moveTo(s, to, booked, clear ? false : replaced);
    }
    if (a.type === 'newride' && s.screen === 's06') return initial();
    if (a.type === 'menu') return s.screen === 'r01' && booked ? moveTo(s, 's02', true, false) : s;
    const row = has(T, a.type) ? T[a.type] : null;
    const to = row && has(row, s.screen) ? row[s.screen] : null;
    if (!to) return s;
    // the chip to 4:10 pm is hidden once the chauffeur is replaced, so it does nothing then
    if (a.type === 'tos04' && replaced) return s;
    return moveTo(s, to, a.type === 'book' ? true : booked, a.type === 'keep' ? true : replaced);
  }

  const renderScreen = (id, replaced) => (S[id] || S.r01)(replaced);
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, canGoBack, snapshot, renderScreen, SCREENS, data: D, t12, chauffeurOf, timing: null };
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

  const TM = { fadeCleanup: 200, toast: 1600 };
  api.timing = TM;

  const want = params.get('screen');
  let st = initial();
  if (SCREENS.indexOf(want) >= 0 && want !== START) st = next(st, { type: 'go', screen: want });
  if (staticMode && params.get('replaced') === '1' && (want === 's01' || want === 's03' || want === 's07')) st = Object.assign({}, st, { replaced: true });

  let toastTimer = 0, cleanTimer = 0;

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

  // kind: 'fade' (new layer fades in over the old one), 'inplace' (same screen, markup swapped)
  function paint(kind, user) {
    if (cleanTimer) { win.clearTimeout(cleanTimer); cleanTimer = 0; }
    Array.prototype.forEach.call(view.querySelectorAll('.scr.out'), (n) => n.remove());
    const live = !isStatic();
    const old = view.querySelector('.scr');
    const hadFocus = !!(old && old.contains(doc.activeElement));
    let layer;
    if (kind === 'inplace' && old) {
      const topPos = old.scrollTop;
      layer = old;
      layer.setAttribute('data-screen', st.screen);
      layer.innerHTML = renderScreen(st.screen, st.replaced);
      layer.scrollTop = topPos;
    } else {
      layer = doc.createElement('div');
      layer.className = 'scr' + (live ? ' live' : '');
      layer.setAttribute('data-screen', st.screen);
      layer.tabIndex = -1;
      layer.innerHTML = renderScreen(st.screen, st.replaced);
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
    phone.setAttribute('data-replaced', st.replaced ? '1' : '0');
    if (staticMode) {
      // static pictures are drawn at their full height, as in the PNGs. A variant with no PNG is measured.
      let h = D.heights[st.screen] || 780;
      if (st.replaced && (st.screen === 's01' || st.screen === 's03')) {
        phone.style.height = '780px';
        scaler.style.height = '780px';
        h = Math.max(780, Math.ceil(layer.scrollHeight));
      }
      phone.style.height = h + 'px';
      scaler.style.height = h + 'px';
    }
    if ((user || hadFocus) && kind !== 'inplace') layer.focus({ preventScroll: true });
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return false;
    if (st.screen === prev.screen) { paint('inplace', user); return true; }
    paint('fade', user);
    post();
    return true;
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
    if (act === 'nowhere') showToast();
    else if (!dispatch({ type: act }, true) && act === 'menu') showToast();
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
