/* Concept prototype: an outfit in your size. Unsolicited concept, not affiliated with ASOS.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data, written once. Every person, price, size and stock figure is invented. ----------
  const gbp = (n) => '£' + n.toFixed(2);
  const D = {
    sizes: { top: 'M', trousers: 'W32 L32', shoes: 'UK 8' },
    outfitName: 'Saturday dinner',
    request: 'Smart for a friend’s birthday dinner on Saturday, not a suit',
    pieces: {
      overshirt: { name: 'Overshirt', kind: 'overshirt', color: '#76846f', size: 'M', price: 42, stock: 'in' },
      polo: { name: 'Knitted polo', kind: 'polo', color: '#3d4a5e', size: 'M', price: 28, stock: 'in', byPrice: { S: 32, M: 28, L: 28, XL: 28 }, sizeStock: { XS: false, S: true, M: true, L: true, XL: true } },
      trousers: { name: 'Tailored trousers', kind: 'trousers', color: '#8b8272', size: 'W32 L32', price: 38, stock: 'out' },
      loafers: { name: 'Loafers', kind: 'loafers', color: '#5a3a2c', size: 'UK 8', price: 55, stock: 'low', left: 2 },
    },
    swaps: [
      { id: 'sw1', name: 'Tailored trousers, slate', kind: 'trousers', color: '#566370', size: 'W32 L32', price: 40, stock: 'in', act: 'choose', note: 'Closest match' },
      { id: 'sw2', name: 'Pleated trousers, charcoal', kind: 'trousers', color: '#3c3c40', size: 'W32 L32', price: 46, stock: 'in' },
      { id: 'sw3', name: 'Wide leg trousers, stone', kind: 'trousers', color: '#b0a692', size: 'W32 L32', price: 35, stock: 'in' },
    ],
    history: { tops: { kept: 4, keptSize: 'M', returned: 1, returnedSize: 'L', since: 'March 2026' } },
    clock: { s01: '12:05', s02: '12:06', s03: '12:07', s04: '12:08', s05: '12:09', s06: '12:10', s07: '12:05', s08: '16:40' },
    backInStock: { size: 'W32 L32', time: '16:40' },
  };
  const P = D.pieces;
  const SW = D.swaps[0];
  const buyable = (list) => list.filter((p) => p.stock !== 'out');
  const sum = (list) => list.reduce((a, p) => a + p.price, 0);
  const before = [P.overshirt, P.polo, P.trousers, P.loafers];
  const buyBefore = buyable(before);                         // 3 pieces
  const totalBefore = sum(buyBefore);                        // 125
  const afterList = [P.overshirt, P.polo, SW, P.loafers];
  const totalAfter = sum(afterList);                         // 165
  const totalWithOriginal = totalBefore + P.trousers.price;  // 163, shown on s08
  if (totalBefore !== 125 || totalAfter !== 165 || totalAfter - totalBefore !== SW.price || totalWithOriginal !== 163) throw new Error('sum mismatch');
  const poloS = P.polo.byPrice.S;
  const swapGap = (o) => sum([P.overshirt, P.polo, o, P.loafers]);
  const totals = { totalBefore, totalAfter, totalWithOriginal };

  // ---------- icons ----------
  const I = {
    back: '<path d="M19 12H5M11 5l-7 7 7 7"/>', down: '<path d="M6 9l6 6 6-6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', send: '<path d="M12 19V5M6 11l6-6 6 6"/>', bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15zM10 21h4"/>',
  };
  const ic = (n, s = 20, sw = 2) => `<svg class="ic" viewBox="0 0 24 24" style="width:${s}px;height:${s}px" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
  const tryIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9.5" cy="9" r="4"/><path d="M2.5 21c0-4.2 3-7 7-7s7 3 7 7z"/><path d="M19 1.5l1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1z"/></svg>';

  // ---------- flat garments: one colour each, same stroke on every piece ----------
  const DET = 'fill="none" stroke="rgba(0,0,0,.34)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  const SIL = 'stroke="rgba(0,0,0,.20)" stroke-width="1.2" stroke-linejoin="round"';
  const LIGHT = 'fill="rgba(255,255,255,.17)" stroke="rgba(0,0,0,.30)" stroke-width="1.4" stroke-linejoin="round"';
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="1.5" fill="rgba(0,0,0,.4)"/>`;
  const dk = (h, f) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
  const G = {
    overshirt: (c) => `<path ${SIL} fill="${c}" d="M43 18 28 25 10 80l15 6 10-32v50h50V54l10 32 15-6L92 25 77 18 60 26z"/>
    <polygon ${LIGHT} points="43,18 60,27 52,37"/><polygon ${LIGHT} points="77,18 60,27 68,37"/>
    <path ${DET} d="M60 27v77M13.7 68.6l15 6M106.3 68.6l-15 6M35 54l.5 0"/>
    <rect ${DET} x="40" y="52" width="14" height="14" rx="2"/><rect ${DET} x="66" y="52" width="14" height="14" rx="2"/><path ${DET} d="M40 56h14M66 56h14"/>
    ${[44, 58, 72, 86, 99].map((y) => dot(60, y)).join('')}`,
    polo: (c) => `<path ${SIL} fill="${c}" d="M43 18 26 27 10 54l16 9 9-13v50h50V50l9 13 16-9L94 27 77 18 60 28z"/>
    <polygon ${LIGHT} points="43,18 60,28 50,37"/><polygon ${LIGHT} points="77,18 60,28 70,37"/>
    <path ${DET} d="M60 28v28M13.6 46.9l16 9M106.4 46.9l-16 9M35 92h50M42 92v7M50 92v7M58 92v7M66 92v7M74 92v7M82 92v7"/>${dot(60, 40)}${dot(60, 50)}`,
    trousers: (c) => `<path ${SIL} fill="${c}" d="M34 12h52l6 94H64L60 48l-4 58H28z"/>
    <path ${DET} d="M34 22h52M60 22v26M36 25Q46 30 46 42M84 25Q74 30 74 42M45 52 42 103M75 52l3 51M28 99.5h28M64 99.5h28"/>${dot(60, 17)}`,
    loafers: (c) => `<path ${SIL} fill="${c}" d="M14 84V64Q14 59 20 59h20Q48 59 54 64Q62 68 70 65Q88 64 100 73Q112 77 112 84z"/>
    <path fill="rgba(0,0,0,.34)" d="M16 61Q16 59 21 59h19Q47 59 52 63Q36 62 16 63z"/>
    <path ${LIGHT} d="M54 65Q62 70 70 66L72 73Q62 76 52 70z"/>
    <path fill="${dk(c, 0.5)}" stroke="rgba(0,0,0,.2)" stroke-width="1.2" stroke-linejoin="round" d="M13 84H113V89Q113 91 110 91H38V96H16Q13 96 13 93z"/>
    <path ${DET} stroke-dasharray="3 2.6" d="M76 68Q92 70 102 78"/>`,
  };
  const VB = (k) => (k === 'loafers' ? '-6 40 132 62' : '6 8 108 102');
  const art = (kind, color) => `<svg viewBox="${VB(kind)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${G[kind](color)}</svg>`;
  const tile = (p, w, h, out) => `<div class="tile${out ? ' out' : ''}" style="width:${w}px;height:${h}px" aria-hidden="true">${art(p.kind, p.color)}</div>`;

  // everything a person can tap carries data-act and acts as a button. 'nowhere' shows the toast.
  const act = (a, label) => `data-act="${a}" role="button" tabindex="0"${label ? ` aria-label="${label}"` : ''}`;

  // ---------- parts ----------
  const status = (time) => `<div class="sb" aria-hidden="true"><span>${time}</span><span class="r"><span class="sig"><i></i><i></i><i></i><i></i></span><span class="bat"><i></i></span></span></div>`;
  const stk = (p) => {
    if (p.stock === 'out') return '<div class="stk out"><i></i>Sold out in your size</div>';
    if (p.stock === 'low') return `<div class="stk low"><i></i>${p.left} left in your size</div>`;
    return '<div class="stk in"><i></i>In your size</div>';
  };
  const topBar = (title, backAct) => `<div class="top"><div class="rbtn" ${backAct ? act(backAct, 'Back') : ''}>${ic('back', 20, 2)}</div><div class="ttl">${title}</div></div>`;
  const inbar = () => `<div class="inbar"><div class="f" ${act('nowhere')}><span>Ask the Stylist</span><span class="snd">${ic('send', 17, 2.2)}</span></div></div>`;
  const bubMe = (top, text, left = 90, w = 256) => `<div class="bub me" style="top:${top}px;left:${left}px;width:${w}px">${text}</div>`;
  const bubBot = (top, text, left = 14, w = 262) => `<div class="bub bot" style="top:${top}px;left:${left}px;width:${w}px">${text}</div>`;
  const pieceCell = (p, out) => `<div class="pc">${tile(p, 142, 80, out)}<div class="nm">${p.name}</div><div class="pr">${out ? `<s>${gbp(p.price)}</s> in ${p.size}` : `${gbp(p.price)} in ${p.size}`}</div>${stk(p)}</div>`;

  // ---------- screens. A screen is a function of the flag: swapped is true once the slate trousers are chosen. ----------
  const S = {};
  const H = { s01: 810, s02: 780, s03: 780, s04: 780, s04b: 780, s05: 780, s06: 780, s07: 780, s08: 780 };

  // s01: the Stylist suggests an outfit. With the flag, the same card shows the slate trousers in stock.
  S.s01 = (swapped) => {
    const list = swapped ? afterList : before;
    const buy = swapped ? afterList : buyBefore;
    const tot = swapped ? totalAfter : totalBefore;
    return `<div class="sc"><div class="tall">${status(D.clock.s01)}${topBar('Stylist', 'nowhere')}
  ${bubMe(98, D.request, 74, 272)}
  ${bubBot(166, 'Here is an outfit for Saturday, checked in your sizes.', 14, 270)}
  <div class="ocard" style="top:244px">
    <div class="hd"><span class="cap">${D.outfitName}</span><span class="sub">${list.length} pieces</span></div>
    <div class="grid2">${list.map((p) => pieceCell(p, p.stock === 'out')).join('')}</div>
    <div class="tot"><b>${gbp(tot)}</b><span class="sub">${swapped ? `for ${buy.length} pieces, all in your size` : `for ${buy.length} pieces you can buy`}</span></div>
    ${swapped ? '' : `<div class="tnote">Tailored trousers left out, sold out in ${D.sizes.trousers}.</div>`}
    <div class="btn k" style="margin-top:10px" ${act('pieces')}>See the pieces</div>
    <div class="btn o" style="margin-top:8px" ${act(swapped ? 'add-outfit' : 'nowhere')}>${swapped ? 'Add outfit to bag' : `Add ${buy.length} pieces to bag`}</div></div>
  <div class="try" style="left:20px;top:752px" ${act('nowhere')}>Try on ${tryIcon}</div></div></div>`;
  };

  // pieces sheet rows
  const sizeChip = (p, a) => `<span class="chip" ${act(a || 'nowhere')}>Size ${p.size}${ic('down', 10, 2.6)}</span>`;
  const sheetRow = (p, o = {}) => `<div class="row${o.cls ? ' ' + o.cls : ''}">${tile(p, 62, 62, p.stock === 'out')}
  <div class="mid"><div class="lbl">ASOS DESIGN</div><div class="nm">${p.name}</div><div>${sizeChip(p, o.sizeAct)}</div>${stk(p)}</div>
  <div class="rt"><div class="p">${p.stock === 'out' ? `<s style="color:#999;font-weight:400">${gbp(p.price)}</s>` : gbp(p.price)}</div>${o.swap ? `<div class="mini" ${act('swap')}>Swap</div>` : ''}</div></div>`;

  // chat behind the sheets
  const chatBehind = (t) => `${status(t)}${topBar('Stylist')}${bubMe(98, D.request, 74, 272)}${bubBot(166, 'Here is an outfit for Saturday, checked in your sizes.', 14, 270)}<div class="scrim"></div>`;
  const sheetOpen = (title, closeAct) => `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="grab"></div>
    <div class="sh-hd"><span class="cap" id="sheet-title" style="font-size:14px">${title}</span><div class="x" ${act(closeAct, 'Close')}>${ic('x', 15, 2.4)}</div></div>`;

  // s02 and s05: the pieces sheet, one function
  const piecesSheet = (swapped) => {
    const t = swapped ? 's05' : 's02';
    return `${chatBehind(D.clock[t])}
  ${sheetOpen('The pieces', 'close')}
    <div class="note"><b>Sizes from orders you kept.</b> Change any of them.</div>
    ${sheetRow(P.overshirt)}${sheetRow(P.polo, { sizeAct: 'size-polo' })}${sheetRow(swapped ? SW : P.trousers, { swap: true, cls: swapped ? 'sw' : '' })}${sheetRow(P.loafers)}
    <div class="foot"><div class="tot"><b data-total>${gbp(swapped ? totalAfter : totalBefore)}</b><span class="sub">${swapped ? `for ${afterList.length} pieces, all in your size` : `for ${buyBefore.length} pieces you can buy`}</span></div>
      ${swapped ? `<div class="btn k" ${act('add-outfit')}>Add outfit to bag</div>` : `<div class="tnote" style="margin:0"><span class="link" style="font-size:12px" ${act('swap')}>Swap the trousers</span> to buy all four.</div>`}</div></div>`;
  };
  S.s02 = () => piecesSheet(false);
  S.s05 = () => piecesSheet(true);

  // s03: swap a piece
  S.s03 = () => `${chatBehind(D.clock.s03)}
  ${sheetOpen('Swap the trousers', 'close')}
    <div class="note">Similar trousers that are in stock in <b>${D.sizes.trousers}</b>. Choose one and the outfit total updates.</div>
    ${D.swaps.map((o) => `<div class="row" ${o.act ? act('choose') : ''}>${tile(o, 62, 62)}
      <div class="mid">${o.note ? `<div class="lbl" style="color:#000">${o.note}</div>` : '<div class="lbl">ASOS DESIGN</div>'}<div class="nm">${o.name}</div><div class="stk in" style="margin-top:3px"><i></i>In your size, ${o.size}</div><div class="sub" style="margin-top:1px">Outfit total ${gbp(swapGap(o))}</div></div>
      <div class="rt"><div class="p">${gbp(o.price)}</div><div class="mini${o.act ? ' k' : ''}" ${o.act ? '' : act('nowhere')}>Choose</div></div></div>`).join('')}
    <div style="height:34px"></div></div>`;

  // s04 and s04b: why this size. One function, the selected size is the only difference.
  const sizeNote = (sel) => {
    const pp = P.polo;
    return sel === 'S'
      ? `<b>S is ${gbp(poloS)}.</b> ${pp.size}, your usual size, is ${gbp(pp.price)}. Nothing is added until you choose.`
      : `<b>${pp.size} is ${gbp(pp.price)}.</b> Prices can change with size, so each size shows its own.`;
  };
  const sizeSheet = (sel) => {
    const t = D.history.tops;
    const pp = P.polo;
    return `${chatBehind(D.clock.s04)}
  ${sheetOpen(`Why size ${pp.size}`, 'close')}
    <div class="row" style="border:0;padding-top:4px">${tile(pp, 62, 62)}<div class="mid"><div class="lbl">ASOS DESIGN</div><div class="nm">${pp.name}</div><div class="sub">Sizes in tops</div></div></div>
    <div class="hist">You kept <b>${t.keptSize}</b> in <b>${t.kept} orders</b> and sent back <b>${t.returnedSize}</b> once. This comes from the tops you have ordered since ${t.since}.</div>
    <div class="cap" style="font-size:11.5px;margin:4px 0 6px">Choose a size</div>
    <div class="pick">${['XS', 'S', 'M', 'L', 'XL'].map((z) => {
      const ok = pp.sizeStock[z];
      const a = sel === 'M' && z === 'S' ? 'pick-s' : (sel === 'S' && z === 'M' ? 'pick-m' : 'nowhere');
      return `<div class="pk${z === sel ? ' sel' : ''}${!ok ? ' dis' : ''}" ${act(a)} aria-pressed="${z === sel ? 'true' : 'false'}"${!ok ? ' aria-disabled="true"' : ''}><b>${z}</b><span>${ok ? gbp(pp.byPrice[z]) : 'Sold out'}</span></div>`;
    }).join('')}</div>
    <div class="note price-line" style="padding-top:8px">${sizeNote(sel)}</div>
    ${sel === 'S' ? `<div class="btn k use-s" ${act('nowhere')}>Use S, ${gbp(poloS)}</div>` : ''}
    <div class="btn ${sel === 'S' ? 'o' : 'k'}" style="margin-top:${sel === 'S' ? 8 : 0}px" ${act('keep')}>Keep ${pp.size}, ${gbp(pp.price)}</div>
    <div style="height:34px"></div></div>`;
  };
  S.s04 = () => sizeSheet('M');
  S.s04b = () => sizeSheet('S');

  // s06: in the bag
  S.s06 = () => `${status(D.clock.s06)}${topBar('My bag', 'back')}
  <div class="note" style="padding:6px 18px 12px;font-size:13px;color:#555">${afterList.length} items</div>
  <div class="bag-grp"><div class="bag-hd"><span class="cap">${D.outfitName} outfit</span><span class="sub">${afterList.length} pieces</span></div>
    ${afterList.map((p) => `<div class="brow">${tile(p, 56, 64)}<div class="mid"><div class="nm">${p.name}</div><div class="sz">Size ${p.size}</div><div class="rm" ${act('nowhere')}>Remove</div></div><div class="p">${gbp(p.price)}</div></div>`).join('')}</div>
  <div style="padding:16px 18px 0"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="cap" style="font-size:13px">Sub-total</span><b style="font:600 20px var(--sans)">${gbp(totalAfter)}</b></div>
    <div class="sub" style="margin-top:4px">Every piece is in your size and in stock when added.</div>
    <div class="btn k" style="margin-top:18px" ${act('nowhere')}>Checkout</div></div>`;

  // s07: nothing similar in stock in the customer's size. Reached only by a jump from the page.
  S.s07 = () => `${status(D.clock.s07)}${topBar('Stylist', 'nowhere')}
  ${bubMe(100, 'Can you swap the trousers?', 140, 206)}
  ${bubBot(176, `I looked for similar trousers in ${D.sizes.trousers} and everything close is sold out today. I can still send you the rest of the outfit, or tell you when your size is back.`, 14, 300)}
  <div class="ocard" style="top:318px">
    <div class="hd"><span class="cap">${D.outfitName}, without trousers</span></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${buyBefore.map((p) => `<div class="pc">${tile(p, 92, 62)}<div class="nm" style="font-size:12px">${p.name}</div><div class="pr" style="font-size:12px">${gbp(p.price)} in ${p.size}</div></div>`).join('')}</div>
    <div class="tot"><b>${gbp(totalBefore)}</b><span class="sub">for ${buyBefore.length} pieces, all in your size</span></div>
    <div class="btn k" style="margin-top:10px" ${act('nowhere')}>Add ${buyBefore.length} pieces to bag</div>
    <div class="btn o" style="margin-top:8px" ${act('tell-me')}>${ic('bell', 16, 2)}Tell me when ${D.sizes.trousers} is back</div></div>
  ${inbar()}`;

  // s08: back in your size, later in the same chat
  S.s08 = () => `${status(D.clock.s08)}${topBar('Stylist', 'back')}
  <div style="position:absolute;top:100px;left:0;right:0;text-align:center;font-size:12px;color:#8d8d8d;letter-spacing:.6px">Today ${D.clock.s08}</div>
  ${bubBot(128, `Good news. The tailored trousers are back in ${D.backInStock.size}. I checked stock at ${D.backInStock.time}, when I sent this.`, 14, 300)}
  <div class="ocard" style="top:236px">
    <div class="hd"><span class="cap">Back in your size</span></div>
    <div style="display:flex;gap:12px;align-items:center">${tile(P.trousers, 78, 84)}
      <div><div class="nm" style="font:600 14px/1.15 var(--sans)">${P.trousers.name}</div><div class="pr" style="font-size:13px;margin-top:2px">${gbp(P.trousers.price)} in ${P.trousers.size}</div><div class="stk in" style="margin-top:3px"><i></i>In your size, checked ${D.backInStock.time}</div></div></div>
    <div class="tot"><b>${gbp(totalWithOriginal)}</b><span class="sub">outfit with these, ${before.length} pieces</span></div>
    <div class="btn k" style="margin-top:10px" ${act('nowhere')}>Add to outfit</div></div>
  ${inbar()}`;

  // ---------- state machine (pure) ----------
  const SCREENS = ['s01', 's02', 's03', 's04', 's04b', 's05', 's06', 's07', 's08'];
  const SHEETS = ['s02', 's03', 's04', 's04b', 's05'];
  const initial = () => ({ screen: 's01', swapped: false, history: [] });
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const piecesOf = (s) => (s.swapped ? 's05' : 's02');

  // what a jump from the page does to the flag: false, true, or leave alone
  const GO_FLAG = { s01: false, s02: false, s03: false, s05: true, s06: true };

  // action type -> { from screen: to screen, or a function of the state }. Anything else is a no-op.
  const T = {
    pieces: { s01: piecesOf },
    'add-outfit': { s05: 's06' },
    swap: { s02: 's03', s05: 's03' },
    'size-polo': { s02: 's04', s05: 's04' },
    'pick-s': { s04: 's04b' },
    'pick-m': { s04b: 's04' },
    keep: { s04: piecesOf, s04b: piecesOf },
    close: { s02: 's01', s05: 's01', s03: piecesOf, s04: piecesOf, s04b: piecesOf },
    back: { s06: 's05', s08: 's07' },
    'tell-me': { s07: 's08' },
  };

  const canGoBack = (s) => !(s.screen === 's01' && s.history.length === 0);

  const to = (s, screen, swapped) => ({
    screen,
    swapped: typeof swapped === 'boolean' ? swapped : s.swapped,
    history: s.history.concat(s.screen),
  });

  function next(s, a) {
    if (!a || typeof a.type !== 'string') return s;
    const t = a.type;
    if (t === 'go') {
      if (SCREENS.indexOf(a.screen) < 0) return s;
      const flag = has(GO_FLAG, a.screen) ? GO_FLAG[a.screen] : s.swapped;
      if (a.screen === s.screen) return flag === s.swapped ? s : { screen: s.screen, swapped: flag, history: s.history };
      return to(s, a.screen, flag);
    }
    if (t === 'restart') {
      const quiet = s.screen === 's01' && !s.swapped && s.history.length === 0;
      return quiet ? s : initial();
    }
    if (t === 'choose') return s.screen === 's03' ? to(s, 's05', true) : s;
    if (t === 'add-outfit' && s.screen === 's01') return s.swapped ? to(s, 's06') : s;
    const row = has(T, t) ? T[t] : null;
    let dest = row && has(row, s.screen) ? row[s.screen] : null;
    if (typeof dest === 'function') dest = dest(s);
    return dest ? to(s, dest) : s;
  }

  const renderScreen = (id, swapped) => (S[id] || S.s01)(!!swapped);
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, canGoBack, snapshot, renderScreen, SCREENS, SHEETS, HEIGHT: H, data: D, totals, timing: null, pending: () => 0 };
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
  const scaler = doc.getElementById('scaler');
  const view = doc.getElementById('view');
  const toast = doc.getElementById('toast');

  // timings, in ms
  const TM = { fade: 160, fadeCleanup: 220, sheet: 220, count: 400, countDelay: 40, priceOut: 70, priceHold: 20, priceIn: 90, toast: 1600 };
  api.timing = TM;

  const want = params.get('screen');
  let st = SCREENS.indexOf(want) >= 0 ? next(initial(), { type: 'go', screen: want }) : initial();
  // ?swapped=1 in static mode shows a screen with the flag set. s02 is the unswapped pieces sheet, so it is left alone.
  if (forcedStatic && params.get('swapped') === '1' && st.screen !== 's02') st = { screen: st.screen, swapped: true, history: st.history };

  const timers = new Set();
  const rafs = new Set();
  let toastTimer = 0, cleanTimer = 0;
  const later = (fn, ms) => { const id = win.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  function stopMotion() {
    timers.forEach((id) => win.clearTimeout(id)); timers.clear();
    rafs.forEach((id) => win.cancelAnimationFrame(id)); rafs.clear();
  }
  api.pending = () => timers.size + rafs.size;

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

  // the total counts up from the old figure to the new one
  function countUp(el, from, toVal) {
    el.textContent = gbp(from);
    later(() => {
      const t0 = win.performance.now();
      const step = (now) => {
        rafs.clear();
        const k = Math.min(1, (now - t0) / TM.count);
        const e = 1 - Math.pow(1 - k, 3);
        el.textContent = gbp(k >= 1 ? toVal : from + (toVal - from) * e);
        if (k < 1) rafs.add(win.requestAnimationFrame(step));
      };
      rafs.add(win.requestAnimationFrame(step));
    }, TM.countDelay);
  }

  // the price line on the size sheet fades from one size to the other
  function priceFade(layer, fromSel) {
    const el = layer.querySelector('.price-line');
    if (!el) return;
    const toHtml = el.innerHTML;
    el.innerHTML = sizeNote(fromSel);
    later(() => { el.style.transition = 'opacity ' + TM.priceOut + 'ms ease-out'; el.style.opacity = '0'; }, TM.priceHold);
    later(() => {
      el.innerHTML = toHtml;
      el.style.transition = 'opacity ' + TM.priceIn + 'ms ease-in';
      el.style.opacity = '1';
    }, TM.priceHold + TM.priceOut);
  }

  // kind: 'fade' (new layer fades in over the old one), 'rise' (a sheet comes up over the chat), 'swap' (sheet to sheet) or 'none'
  function paint(kind, user, prev) {
    stopMotion();
    if (cleanTimer) { win.clearTimeout(cleanTimer); cleanTimer = 0; }
    Array.prototype.forEach.call(view.querySelectorAll('.scr.out'), (n) => n.remove());
    const live = !isStatic();
    const old = view.querySelector('.scr');
    const hadFocus = !!(old && old.contains(doc.activeElement));
    const layer = doc.createElement('div');
    layer.className = 'scr' + (st.screen === 's06' ? ' light' : '') + (live ? ' live' : '');
    layer.setAttribute('data-screen', st.screen);
    layer.tabIndex = -1;
    layer.innerHTML = renderScreen(st.screen, st.swapped);
    const sizePair = prev && (prev.screen === 's04' || prev.screen === 's04b') && (st.screen === 's04' || st.screen === 's04b');
    if (live && kind === 'rise') layer.classList.add('rise');
    if (live && kind === 'swap') layer.classList.add('swap');
    if (live && kind === 'swap' && sizePair) layer.classList.add('same');
    const justSwapped = live && !!prev && st.screen === 's05' && !prev.swapped && st.swapped;
    if (justSwapped) layer.classList.add('settle');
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
    if (justSwapped) {
      const el = layer.querySelector('[data-total]');
      if (el) countUp(el, totalBefore, totalAfter);
    }
    if (live && kind === 'swap' && sizePair) priceFade(layer, prev.screen === 's04b' ? 'S' : 'M');
    const h = forcedStatic ? H[st.screen] : 780;
    phone.style.height = h + 'px';
    scaler.style.height = h + 'px';
    phone.setAttribute('data-screen', st.screen);
    if (user || hadFocus) layer.focus({ preventScroll: true });
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    const moved = st.screen !== prev.screen;
    const flagged = st.swapped !== prev.swapped;
    if (moved || flagged) {
      let kind = 'fade';
      if (moved) {
        const a = SHEETS.indexOf(prev.screen) >= 0, b = SHEETS.indexOf(st.screen) >= 0;
        kind = b ? (a ? 'swap' : 'rise') : 'fade';
      }
      paint(kind, user, prev);
    }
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
  paint('none', false, null);
  post();
})(typeof window !== 'undefined' ? window : globalThis);
