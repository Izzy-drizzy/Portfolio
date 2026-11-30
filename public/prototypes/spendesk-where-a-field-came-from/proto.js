/* Concept prototype: where a field came from, in Spendesk accounts payable. Unsolicited concept, not affiliated with Spendesk.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- money in pence, formatted in one place ----------
  const gbp = (p) => '£' + (p / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = (p) => (p / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // ---------- sample data (one place, all made up) ----------
  const D = {
    company: 'Halden & Pryce Ltd',
    reviewer: 'Dana Whitlock',
    supplier: {
      name: 'Tarnbrook Print Ltd', addr1: 'Unit 4, Alder Mill Estate', addr2: 'Ashford Road, Tarnbrook', vat: 'GB 318 4402 71',
      iban: 'GB37 OAKD 4012 7600 1234 56', bic: 'OAKDGB2L',
    },
    invoice: {
      number: 'TP-20418', issue: '30/11/2026', issueLong: '30 November 2026', due: '30/12/2026', dueLong: '30 December 2026',
      vatRate: 20, by: 'Tom Ashby', received: '30 Nov 2026',
      description: 'Banners for the spring conference',
      lines: [
        { text: 'Roll-up banner, 850 x 2000 mm, printed one side, spring conference artwork', qty: 6, unit: 18500 },
        { text: 'Carry case for roll-up banner', qty: 5, unit: 4500 },
        { text: 'Delivery to conference venue', qty: 1, unit: 20000 },
      ],
    },
    fields: {
      supplier: { label: 'Supplier', source: 'Read from the invoice' },
      invoiceNumber: { label: 'Invoice number', source: 'Read from the invoice' },
      issue: { label: 'Issue date', source: 'Read from the invoice' },
      due: { label: 'Due date', source: 'Read from the invoice' },
      amount: { label: 'Amount (including taxes)', source: 'Read from the invoice' },
      vat: { label: 'VAT rate', source: 'Read from the invoice' },
      account: { label: 'Expense account', value: 'Printing and marketing materials', source: 'Same as all of the last 6 from this supplier' },
      cost: { label: 'Cost center', value: 'Marketing', source: 'Same as 5 of the last 6 from this supplier' },
    },
    newCost: 'Events',
    past: [
      { date: '18 Mar 2026', desc: 'Business cards, two designs', amt: 26400, cost: 'Marketing' },
      { date: '21 May 2026', desc: 'Leaflets, spring range', amt: 91800, cost: 'Marketing' },
      { date: '25 Jun 2026', desc: 'Programme booklets for the summer conference', amt: 129600, cost: 'Events' },
      { date: '14 Aug 2026', desc: 'Product flyers', amt: 38400, cost: 'Marketing' },
      { date: '17 Sep 2026', desc: 'Brochure reprint', amt: 73200, cost: 'Marketing' },
      { date: '22 Oct 2026', desc: 'Stickers and labels', amt: 55800, cost: 'Marketing' },
    ],
    matchWord: 'conference',
    scheduleCount: 4,
    queue: [
      { id: 'tp', supplier: 'Tarnbrook Print Ltd', by: 'Tom Ashby', date: '30 Nov 2026', month: 'NOV 2026', verdict: 'attn', field: 'Cost center', why: '5 of the last 6 used Marketing, 1 used Events' },
      { id: 'cc', supplier: 'Calder Cloud Hosting Ltd', by: 'Aisha Karim', date: '29 Nov 2026', month: 'NOV 2026', amt: 276000, verdict: 'attn', field: 'VAT rate', why: 'Invoice shows 0%, the last 4 showed 20%' },
      { id: 'bc', supplier: 'Brightside Cleaning Services', by: 'Luke Pearce', date: '28 Nov 2026', month: 'NOV 2026', amt: 48600, verdict: 'pass' },
      { id: 'os', supplier: 'Oakhurst Stationery', by: 'Megan Doyle', date: '27 Nov 2026', month: 'NOV 2026', amt: 21480, verdict: 'pass' },
      { id: 'nc', supplier: 'Northgate Couriers', by: 'Tom Ashby', date: '26 Nov 2026', month: 'NOV 2026', amt: 9720, verdict: 'pass' },
      { id: 'wl', supplier: 'Whitby Legal Partners', by: 'Ravi Menon', date: '24 Nov 2026', month: 'NOV 2026', amt: 198000, verdict: 'pass' },
      { id: 'pf', supplier: 'Pennine Office Furniture', by: 'Megan Doyle', date: '21 Nov 2026', month: 'NOV 2026', amt: 342000, verdict: 'pass' },
      { id: 'kt', supplier: 'Kestrel Telecom', by: 'Aisha Karim', date: '31 Oct 2026', month: 'OCT 2026', amt: 31260, verdict: 'pass' },
      { id: 'lc', supplier: 'Lowther Catering', by: 'Luke Pearce', date: '28 Oct 2026', month: 'OCT 2026', amt: 52800, verdict: 'pass' },
    ],
    taught: [
      { sentence: 'When an invoice from Tarnbrook Print Ltd mentions a conference, fill in Cost center as Events.', by: 'Dana Whitlock', when: '30 Nov 2026, 11:26', touched: 0, isNew: true },
      { sentence: 'For invoices from Calder Cloud Hosting Ltd, fill in Expense account as Software and hosting.', by: 'Dana Whitlock', when: '12 Oct 2026, 16:03', touched: 3 },
      { sentence: 'When an invoice from Oakhurst Stationery mentions the warehouse, fill in Cost center as Operations.', by: 'Marcus Ellery', when: '3 Sep 2026, 09:41', touched: 5 },
    ],
    record: { filledAt: '30 Nov 2026 08:52', changedAt: '30 Nov 2026 11:26' },
  };
  const inv = D.invoice;
  inv.net = inv.lines.reduce((s, l) => s + l.qty * l.unit, 0);
  inv.vat = Math.round(inv.net * inv.vatRate / 100);
  inv.total = inv.net + inv.vat;
  D.queue.find((q) => q.id === 'tp').amt = inv.total;
  D.fields.amount.value = num(inv.total);
  D.fields.vat.value = inv.vatRate + '%';

  // after the correction the Tarnbrook payable passes review, so the counts are worked out from the queue
  const count = (corrected) => {
    const attn = D.queue.filter((q) => (q.id === 'tp' && corrected ? false : q.verdict === 'attn')).length;
    return { attn, pass: D.queue.length - attn, all: D.queue.length };
  };
  // the corrections the agent has been taught: the new one is there only when it was saved for future invoices
  const taughtList = (st) => D.taught.filter((t) => !t.isNew || st.scope === 'future');

  // design height of each screen in px (the stage is 900 tall, taller screens scroll inside it)
  const HEIGHTS = { s01: 900, s02: 1160, s03: 1160, s04: 1160, s05: 960, s06: 900, s07: 900 };

  // ---------- icons ----------
  const P = {
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    bag: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
    case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.1M12 12h.1M16 12h.1M8 16h.1M12 16h.1M16 16h.1"/>',
    card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/>',
    cart: '<path d="M3 4h2l2.5 11h10l2-8H6.5"/><circle cx="9" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
    pie: '<path d="M12 3v9h9A9 9 0 1 1 12 3z"/>',
    cog: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17v.1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chevd: '<path d="m7 10 5 5 5-5"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M8 14h.1M12 14h.1M16 14h.1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.1"/>',
    robot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V5.5M3 13v2M21 13v2"/><circle cx="12" cy="4.5" r="1"/><path d="M9.5 13v1M14.5 13v1"/>',
    sparkle: '<path d="M10 4l1.8 5.2L17 11l-5.2 1.8L10 18l-1.8-5.2L3 11l5.2-1.8zM18 3v4M16 5h4M18 16v4M16 18h4"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    filter: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    back: '<path d="M19 12H5M10 7l-5 5 5 5"/>',
    shop: '<path d="M4 9l1-4h14l1 4M5 9v10h14V9M9 19v-5h6v5M4 9h16"/>',
    warn: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4.5M12 17.2v.1"/>',
    doc: '<path d="M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6"/>',
    undo: '<path d="M9 7 4 12l5 5M4 12h10a5 5 0 0 1 0 10h-3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    empty: '<circle cx="12" cy="12" r="6"/><path d="M7.5 16.5l9-9"/>',
    past: '<path d="M4 6h16M4 12h8M4 18h6"/><circle cx="18" cy="16" r="3.5"/><path d="M18 14.3V16l1 .8"/>',
  };
  const ic = (n, s = 18, extra = '') =>
    `<svg class="ic ${extra}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const fillSvg = (n, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${n}</svg>`;
  const greenCheck = (s = 20) => fillSvg('<circle cx="12" cy="12" r="10" fill="#237a3f"/><path d="m7.5 12.3 3 3 6-6.3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>', s);
  const amberWarn = (s = 20) => fillSvg('<path d="M12 3.5 2 20.5h20z" fill="#8a5200"/><path d="M12 9.5v5M12 17.3v.1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>', s);

  // ---------- parts (the things a person clicks are real buttons, data-act says what they do) ----------
  const nav = (cls, to, inner, extra = '') => `<button type="button" class="${cls}" data-act="nav" data-to="${to}"${extra}>${inner}</button>`;
  const tg = (cls, inner, extra = '') => `<button type="button" class="${cls}" data-act="toast"${extra}>${inner}</button>`;
  const act = (cls, a, inner, extra = '') => `<button type="button" class="${cls}" data-act="${a}"${extra}>${inner}</button>`;

  const RAIL = [['shop', 'box', 'Shop'], ['plus', 'plus', 'New'], ['home', '', 'Home'], ['bag', '', 'Bag'], ['case', '', 'Briefcase'], ['calc', 'on', 'Accounts payable'], ['card', '', 'Card'], ['cart', '', 'Cart'], ['wallet', '', 'Wallet'], ['pie', '', 'Chart'], ['cog', '', 'Settings']];
  const rail = (active) => `
<div class="rail">
  <svg class="mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 8h9a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h9"/></svg>
  ${RAIL.map(([i, c, l]) => {
    const on = i === 'calc' ? (active === 'ap' ? 'on' : '') : (i === 'cog' && active === 'set' ? 'on' : '');
    const cls = 'rb ' + (i === 'shop' ? 'box' : i === 'plus' ? 'plus' : on);
    return tg(cls, ic(i, 20), ` aria-label="${l}"`);
  }).join('')}
  <div class="sp"></div>
  ${tg('rb ok', ic('check', 20), ' aria-label="Done"')}
  ${tg('rb', ic('bell', 20), ' aria-label="Notifications"')}
  ${tg('rb', ic('help', 20), ' aria-label="Help"')}
  ${tg('av', 'DW', ' aria-label="Account"')}
</div>`;

  const apTabs = (active, corrected) => {
    const c = count(corrected);
    const t = (name, n, key) => {
      const inner = `${name}${n === null ? '' : `<span class="badge">${n}</span>`}`;
      return active === key ? `<div class="tab on" aria-current="page">${inner}</div>` : tg('tab', inner);
    };
    return `<div class="tabs">${t('Review', c.all, 'review')}${t('Schedule', D.scheduleCount, 'schedule')}${t('Confirm', 0, 'confirm')}${t('History', null, 'history')}
  <div class="rt">${tg('btn s', `${ic('filter', 18)}Filter`)}</div></div>`;
  };
  const supIcon = () => `<div class="sq40">${ic('shop', 20)}</div>`;

  const fieldInp = (label, value, o = {}) => `
<div class="fl" style="${o.mt === 0 ? 'margin-top:0' : ''}">
  <div class="lb">${label}${o.opt ? '<span class="opt">Optional</span>' : ''}${o.mark ? `<span class="mk" title="Filled by automation">${ic('robot', 16)}</span>` : ''}</div>
  <div class="inp ${o.cls || ''} ${o.ta ? 'ta' : ''}">${value}${o.end ? `<span class="end">${o.end}</span>` : ''}</div>
  ${o.src ? `<div class="src">${o.srcIcon || ic('doc', 14)}<span>${o.src}</span></div>` : ''}
</div>`;

  // each screen returns { body (scrolls), overlay (sits on the stage), active (rail), inert (overlay open), ovl (animates in) }

  // ---------- s01 and s05: Review sorted by what needs a person ----------
  function queueTable(corrected) {
    const c = count(corrected);
    const rowOf = (q) => {
      const isTp = q.id === 'tp';
      const passes = q.verdict === 'pass' || (isTp && corrected);
      const why = passes
        ? (isTp && corrected ? `<span>Cost center changed to ${D.newCost} by ${D.reviewer}</span>` : '<span class="pill grn">Passes review</span>')
        : `<div><div style="font-weight:600">${q.field}</div><div style="font-size:13px;color:var(--mute);margin-top:2px">${q.why}</div></div>`;
      let action = '';
      if (isTp && corrected) action = tg('btn s p', 'Move to Schedule');
      else if (!passes) action = isTp ? nav('btn s l', 's02', 'Review') : tg('btn s l', 'Review');
      const lk = isTp && !corrected ? ' lk' : '';
      return `<div class="tr${lk} ${isTp && corrected ? 'on' : ''}" style="grid-template-columns: 52px 1fr 360px 130px 150px; height:${passes ? 56 : 72}px">
      ${supIcon()}<div style="min-width:0"><div style="font-size:15px;font-weight:500">${q.supplier}</div><div style="font-size:13px;color:var(--mute);margin-top:2px">${q.by}</div></div>
      <div>${why}</div>
      <div style="text-align:right"><div class="money" style="font-size:15px;font-weight:600">${gbp(q.amt)}</div><div style="font-size:13px;color:var(--mute);margin-top:2px">${q.date}</div></div>
      <div style="text-align:right">${action}</div></div>`;
    };
    const isPass = (q) => q.verdict === 'pass' || (q.id === 'tp' && corrected);
    const attn = D.queue.filter((q) => !isPass(q));
    const pass = D.queue.filter(isPass);
    return `
  <div class="row" style="margin-top:18px; margin-bottom:12px; gap:10px"><span style="font-size:18px;font-weight:600;color:var(--ink)">Invoices</span><span class="badge" style="background:var(--tint2);color:var(--purple-d)">${c.all}</span><span style="margin-left:auto;font-size:14px;color:var(--mute);display:flex;gap:8px;align-items:center">Credit notes <span class="badge">0</span></span></div>
  <div class="wt">
    <div class="th" style="grid-template-columns: 52px 1fr 360px 130px 150px"><span></span><span>Supplier</span><span>Bookkeeping agent</span><span style="text-align:right">Amount</span><span></span></div>
    <div class="grp">${ic('warn', 18)}Needs attention <span class="badge">${c.attn}</span></div>${attn.map(rowOf).join('')}
    <div class="grp" style="border-top:1px solid var(--line)">${greenCheck(18)}Passes review <span class="badge">${c.pass}</span></div>${pass.map(rowOf).join('')}
  </div>`;
  }
  function s01() {
    return { body: `<div class="title hd">Accounts payable</div>${apTabs('review', false)}${queueTable(false)}`, active: 'ap' };
  }
  function s05(st) {
    const bar = st.bar ? `<div class="dbar">${greenCheck(20)}<span>Cost center changed to ${D.newCost}. ${D.supplier.name} now passes review.</span>${nav('', 's06', 'What the agent has learned')}${nav('', 's07', 'Record')}</div>` : '';
    return { body: `<div class="title hd">Accounts payable</div>${apTabs('review', true)}${queueTable(true)}`, overlay: bar, active: 'ap' };
  }

  // ---------- s02: one invoice ----------
  function invoiceDoc() {
    const s = D.supplier, L = inv.lines;
    return `<div class="viewer" style="height:100%"><div class="paper">
    <div class="co">${s.name}</div><div class="addr">${s.addr1}<br>${s.addr2}<br>VAT number ${s.vat}</div>
    <div class="big">Invoice</div>
    <div class="meta"><div><div class="k">Bill to</div>${D.company}<br>Accounts payable</div>
      <div><div class="k">Invoice number</div>${inv.number}<div class="k" style="margin-top:8px">Invoice date</div>${inv.issueLong}<div class="k" style="margin-top:8px">Payment due</div>${inv.dueLong}</div></div>
    <table><tr><th>Description</th><th class="r">Qty</th><th class="r">Unit price</th><th class="r">Amount</th></tr>
      ${L.map((l) => `<tr><td>${l.text.replace('spring conference', '<mark>spring conference</mark>')}</td><td class="r">${l.qty}</td><td class="r">${num(l.unit)}</td><td class="r">${num(l.qty * l.unit)}</td></tr>`).join('')}
    </table>
    <div class="tot"><div><span>Net</span><span>${gbp(inv.net)}</span></div><div><span>VAT at ${inv.vatRate}%</span><span>${gbp(inv.vat)}</span></div><div class="g"><span>Total due</span><span>${gbp(inv.total)}</span></div></div>
    <div style="margin-top:34px">Job reference: banners for the spring conference.</div>
    <div class="foot">Payment terms: 30 days from invoice date. Thank you for your order.</div>
  </div></div>`;
  }
  function s02Panel() {
    const F = D.fields;
    const costSrc = `${F.cost.source}. ${nav('lnk u', 's03', 'See the 6')}`;
    return `
  <div class="verdict attn">
    <div class="vt">${amberWarn(20)}Needs attention: 1 field<span class="chip">${ic('sparkle', 20)}Bookkeeping agent</span></div>
    <p><b>Cost center</b> was filled in as ${F.cost.value}, as on 5 of the last 6 payables from this supplier. The other one used ${D.newCost} and its invoice also mentioned a conference, as this one does. The agent is unsure which applies.</p>
  </div>
  <div class="det" style="margin-top:16px">
    <div class="head" style="padding:16px 20px 18px">
      <div class="t">${supIcon()}<span class="nm">${D.supplier.name}</span><span class="am money">${gbp(inv.total)}</span></div>
      <div class="src" style="margin-top:10px">${ic('doc', 14)}<span>${F.supplier.source}</span></div>
    </div>
    ${fieldInp('Description', D.invoice.description, {})}
    <div class="g2">
      ${fieldInp(F.amount.label, F.amount.value, { end: 'GBP', mark: 1, src: F.amount.source })}
      ${fieldInp(F.invoiceNumber.label, inv.number, { mark: 1, src: F.invoiceNumber.source })}
    </div>
    <div class="g2">
      ${fieldInp(F.issue.label, inv.issue, { end: ic('cal', 18), mark: 1, src: F.issue.source })}
      ${fieldInp(F.due.label, inv.due, { end: ic('cal', 18), mark: 1, src: F.due.source })}
    </div>
    <div class="allocbox"><h3>Accounting and analytical allocation</h3><div class="sm">Fields have been filled by automation ${ic('info', 14)}</div></div>
    <div class="g2" style="margin-top:-6px">
      ${fieldInp(F.vat.label, F.vat.value, { end: ic('chevd', 16), mark: 1, src: F.vat.source })}
      ${fieldInp(F.account.label, F.account.value, { end: ic('chevd', 16), mark: 1, src: F.account.source, srcIcon: ic('past', 14) })}
    </div>
    <div class="fl">
      <div class="lb">${F.cost.label}<span class="look-tag" style="margin-left:6px">${ic('warn', 14)}Check this one</span><span class="mk" title="Filled by automation">${ic('robot', 16)}</span></div>
      ${nav('inp look', 's03', `${F.cost.value}<span class="end">${ic('chevd', 16)}</span>`)}
      <div class="src">${ic('past', 14)}<span>${costSrc}</span></div>
    </div>
  </div>`;
  }
  function s02Body() {
    return `
  <div class="row" style="padding-top:26px; gap:16px; height:84px">${nav('btn sq', 's01', ic('back', 18), ' aria-label="Back"')}<div class="hd" style="font-size:32px">Invoice ${inv.number}</div>${nav('btn sq', 's01', ic('x', 18), ' aria-label="Close" style="margin-left:auto"')}</div>
  <div style="display:flex; gap:32px; position:absolute; left:40px; right:40px; top:100px; bottom:0">
    <div style="flex:1; margin-bottom:24px">${invoiceDoc()}</div>
    <div style="width:600px; flex-shrink:0; position:relative; padding-bottom:104px; overflow:hidden">${s02Panel()}</div>
  </div>
  <div style="position:absolute; right:40px; width:600px; bottom:0; height:84px; background:#fff; border-top:1px solid var(--line); display:flex; gap:16px; align-items:center">${tg('btn', 'Delete', ' style="flex:1"')}${tg('btn p', 'Mark as ready', ' style="flex:1"')}</div>`;
  }
  const s02 = () => ({ body: s02Body(), active: 'ap' });

  // ---------- s03: where a value came from ----------
  function s03() {
    const pastRows = D.past.slice().reverse().map((p) => {
      const hit = p.cost === 'Events';
      const desc = p.desc.replace(D.matchWord, `<span class="hl">${D.matchWord}</span>`);
      return `<tr class="${hit ? 'pick' : ''}"><td style="white-space:nowrap">${p.date}</td><td>${desc}${hit ? '<div style="margin-top:4px"><span class="look-tag">Also mentions a conference</span></div>' : ''}</td><td class="r money" style="white-space:nowrap">${gbp(p.amt)}</td><td style="white-space:nowrap">${hit ? `<b>${p.cost}</b>` : p.cost}</td></tr>`;
    }).join('');
    const drawer = `<div class="dim"></div><div class="drawer" role="dialog" aria-modal="true" aria-labelledby="dr-h" tabindex="-1">
    <div class="dh"><div class="hd" id="dr-h">Where ${D.fields.cost.value} came from</div>${nav('btn sq x', 's02', ic('x', 18), ' aria-label="Close"')}</div>
    <div class="db">
      <div class="note">${ic('info', 18)}<div>${D.fields.cost.label} was filled in as <b>${D.fields.cost.value}</b>. It is the value on 5 of the last 6 payables from ${D.supplier.name}. One used <b>${D.newCost}</b>.</div></div>
      <div style="margin-top:22px;font-size:16px;font-weight:600;color:var(--ink)">The last 6 payables from this supplier</div>
      <table class="tbl"><tr><th>Date</th><th>Description</th><th class="r">Amount</th><th>${D.fields.cost.label}</th></tr>${pastRows}</table>
      <div style="margin-top:24px;font-size:16px;font-weight:600;color:var(--ink)">Words on this invoice that match</div>
      <div style="margin-top:10px;font-size:15px;line-height:23px;color:var(--ink)">The description on this invoice says <span class="inp" style="display:inline-flex;height:auto;padding:2px 10px;margin:0 2px;font-size:15px">Banners for the spring <span class="hl">${D.matchWord}</span></span>. The payable that used ${D.newCost} also has <span class="hl">${D.matchWord}</span> in its description.</div>
    </div>
    <div class="df">${nav('btn', 's02', `Keep ${D.fields.cost.value}`)}${nav('btn p', 's04', `Change ${D.fields.cost.label.toLowerCase()}`)}</div>
  </div>`;
    return { body: s02Body(), overlay: drawer, active: 'ap', inert: true, ovl: true };
  }

  // ---------- s04: correct it, and choose the scope ----------
  function s04(st) {
    const one = st.scope === 'one';
    const choice = (scope, on, inner) => `<button type="button" class="choice${on ? ' on' : ''}" role="radio" aria-checked="${on}" data-act="choose" data-scope="${scope}"><span class="rd${on ? ' on' : ''}"></span><span class="cx">${inner}</span></button>`;
    const drawer = `<div class="dim"></div><div class="drawer" role="dialog" aria-modal="true" aria-labelledby="dr-h" tabindex="-1">
    <div class="dh"><div class="hd" id="dr-h">Change ${D.fields.cost.label.toLowerCase()}</div>${nav('btn sq x', 's02', ic('x', 18), ' aria-label="Close"')}</div>
    <div class="db">
      <div class="lab">${D.fields.cost.label}</div>
      ${tg('sel', `${D.newCost}<span class="end">${ic('chevd', 16)}</span>`)}
      <div class="src" style="margin-top:8px">${ic('robot', 14)}<span>Was ${D.fields.cost.value}, filled in by the agent</span></div>
      <div id="scope-h" style="margin-top:28px;font-size:16px;font-weight:600;color:var(--ink)">Apply this change to</div>
      <div role="radiogroup" aria-labelledby="scope-h">
      ${choice('one', one, `<span class="ct">This invoice only</span><span class="cd">Only ${inv.number} changes. The agent fills in future invoices as it did before.</span>`)}
      ${choice('future', !one, `<span class="ct">This invoice and future invoices from ${D.supplier.name} that mention a conference</span><span class="cd">Next time an invoice from this supplier mentions a conference, the agent fills in ${D.newCost} and says why. You can undo this in Accounting setup, under <span style="font-weight:500;color:var(--ink)">What the agent has learned</span>.</span>`)}
      </div>
    </div>
    <div class="df">${nav('btn', 's03', 'Cancel')}${act('btn p', 'save', 'Save')}</div>
  </div>`;
    return { body: s02Body(), overlay: drawer, active: 'ap', inert: true };
  }

  // ---------- s06: what the agent has been taught ----------
  function s06(st) {
    const list = taughtList(st);
    const rows = list.map((t) => `<div class="tr ${t.isNew ? 'on' : ''}" style="grid-template-columns: 1fr 170px 190px 150px 90px; min-height:84px; padding-top:14px; padding-bottom:14px">
    <div style="font-size:15px;line-height:22px;color:var(--ink)">${t.sentence}${t.isNew ? ' <span class="pill new" style="margin-left:6px">New</span>' : ''}${t.isNew ? `<div style="margin-top:6px">${nav('lnk u', 's07', `See the record for ${inv.number}`, ' style="font-size:14px"')}</div>` : ''}</div>
    <div>${t.by}</div><div>${t.when}</div><div class="money" style="text-align:right">${t.touched}</div><div style="text-align:right">${tg('btn s', `${ic('undo', 16)}Undo`)}</div></div>`).join('');
    return { body: `
  <div class="title hd">Accounting setup</div>
  <div class="tabs">${tg('tab', 'Rule-based automation')}<div class="tab on" aria-current="page">What the agent has learned<span class="badge">${list.length}</span></div></div>
  <div style="margin-top:28px; max-width:1080px">
    <div style="font-size:15px;line-height:23px;color:#3d3f3f;max-width:760px">Each line is a correction a person chose to apply to future payables. The agent follows it when it fills in a payable. Undo stops the agent applying it from now on. Payables it has already filled stay as they are.</div>
    <div class="wt" style="margin-top:24px">
      <div class="th" style="grid-template-columns: 1fr 170px 190px 150px 90px"><span>Correction</span><span>Made by</span><span>When</span><span style="text-align:right">Payables touched since</span><span></span></div>
      ${rows}
    </div>
  </div>`, active: 'set' };
  }

  // ---------- s07: the record for one invoice ----------
  function s07(st) {
    const R = D.record, F = D.fields;
    const dtp = (t) => t.replace(' 2026 ', ' 2026, ');
    const ag = `<span class="us"><span class="ua">${ic('sparkle', 16)}</span>Bookkeeping agent</span>`;
    const me = `<span class="us"><span class="ua p">DW</span>${D.reviewer}</span>`;
    const fillRow = (name, val, src) => `<div class="ar"><span class="dt">${dtp(R.filledAt)}</span>${ag}<div><span class="chp">${name}</span> filled in (${ic('empty', 14, 'inl')} → <span class="nv">${val}</span>) <span class="why in">${src}</span></div></div>`;
    const reach = st.scope === 'one' ? 'Applies to this invoice only.' : `Applies to this invoice and future invoices from ${D.supplier.name} that mention a conference.`;
    const rows = [
      `<div class="ar"><span class="dt">${dtp(R.filledAt)}</span>${ag}<div><span class="chp g">Verdict</span> Needs attention: 1 field (Cost center)</div></div>`,
      fillRow(F.supplier.label, D.supplier.name, F.supplier.source),
      fillRow(F.invoiceNumber.label, inv.number, F.invoiceNumber.source),
      fillRow(F.issue.label, inv.issue, F.issue.source),
      fillRow(F.due.label, inv.due, F.due.source),
      fillRow(F.amount.label, gbp(inv.total), F.amount.source),
      fillRow(F.vat.label, F.vat.value, F.vat.source),
      fillRow(F.account.label, F.account.value, F.account.source),
      fillRow(F.cost.label, F.cost.value, F.cost.source),
      `<div class="ar" style="background:var(--sel)"><span class="dt">${dtp(R.changedAt)}</span>${me}<div><span class="chp">${F.cost.label}</span> updated (<span class="old">${F.cost.value}</span> → <span class="nv">${D.newCost}</span>)<span class="why">${reach} ${nav('lnk u', 's06', 'See what the agent has learned')}</span></div></div>`,
      `<div class="ar"><span class="dt">${dtp(R.changedAt)}</span>${ag}<div><span class="chp g">Verdict</span> updated (<span class="old">Needs attention: 1 field</span> → <span class="nv">Passes review</span>)</div></div>`,
    ].join('');
    const rowOfPast = (p, i) => `<div class="tr" style="grid-template-columns:52px 1fr 220px 140px 150px;height:64px">${supIcon()}<span>${D.supplier.name}</span><span>TP-${20388 - i * 6}</span><span class="money" style="text-align:right">${gbp(p.amt)}</span><span style="text-align:right"><span class="pill">Paid</span></span></div>`;
    const base = `<div class="title hd">Accounts payable</div>${apTabs('history', true)}
   <div style="margin-top:24px" class="wt"><div class="th" style="grid-template-columns:52px 1fr 220px 140px 150px"><span></span><span>Supplier</span><span>Invoice number</span><span style="text-align:right">Amount</span><span style="text-align:right">Status</span></div>
   <div class="tr" style="grid-template-columns:52px 1fr 220px 140px 150px;height:64px">${supIcon()}<span>${D.supplier.name}</span><span>${inv.number}</span><span class="money" style="text-align:right">${gbp(inv.total)}</span><span style="text-align:right"><span class="pill grn">Ready</span></span></div>
   ${D.past.slice().reverse().map(rowOfPast).join('')}</div>`;
    const overlay = `<div class="dim wide"></div>
  <div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dr-h" tabindex="-1"><div class="dh"><div class="hd" id="dr-h">Record for invoice ${inv.number}</div>${nav('btn sq x', 's05', ic('x', 18), ' aria-label="Close"')}</div>
   <div class="dbody"><div class="at"><div class="ah"><span>Date</span><span>User</span><span>Audit log</span></div>${rows}</div></div></div>`;
    return { body: base, overlay, active: 'ap', inert: true, ovl: true };
  }

  // ---------- state machine (pure) ----------
  // state: { screen, corrected, scope: 'future' | 'one', bar, history[] }
  // bar: the dark notification bar on s05, shown only when the visitor arrives by pressing Save (or a go message)
  const SCREENS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07'];
  const SCOPES = ['future', 'one'];
  const BEFORE = ['s01', 's02', 's03', 's04'];
  const initial = () => ({ screen: 's01', corrected: false, scope: 'future', bar: false, history: [] });
  const snap = (s) => ({ screen: s.screen, corrected: s.corrected, scope: s.scope, bar: s.bar });
  const canGoBack = (s) => s.history.length > 0;

  // what a jump (or a link with ?screen) needs to be honest: s01 to s04 come before the correction, s05 to s07 after it.
  // A fixed story means scope 'future' unless the visitor really saved a scope.
  function fixStory(id, s, over) {
    const n = { ...s, screen: id, bar: false };
    if (BEFORE.indexOf(id) >= 0) {
      if (s.corrected) { n.corrected = false; n.scope = 'future'; }
    } else {
      if (!s.corrected) n.scope = 'future';
      n.corrected = true;
      if (id === 's05') n.bar = true;
    }
    return { ...n, ...(over || {}) };
  }
  const preset = (id, over) => {
    if (SCREENS.indexOf(id) < 0) return null;
    const o = { ...(over || {}) };
    if (SCOPES.indexOf(o.scope) < 0) delete o.scope;
    const base = initial();
    const n = fixStory(id, base, null);
    if (o.scope) n.scope = o.scope;
    if (id === 's05' && o.bar === false) n.bar = false;
    n.history = id === 's01' ? [] : [snap(base)];
    return n;
  };

  // which clicks are allowed from where
  function navTarget(s, to) {
    const sc = s.screen;
    switch (sc) {
      case 's01': return to === 's02' ? to : null;
      case 's02':
        if (to === 's03') return to;
        if (to === 's01') return s.corrected ? 's05' : 's01'; // the Review tab shows the list as it stands
        return null;
      case 's03': return to === 's02' || to === 's04' ? to : null;
      case 's04': return to === 's02' || to === 's03' ? to : null;
      case 's05': return s.bar && (to === 's06' || to === 's07') ? to : null;
      case 's06': return to === 's07' ? to : null;
      case 's07': return to === 's05' || to === 's06' ? to : null;
      default: return null;
    }
  }

  function next(s, a) {
    if (!a || typeof a !== 'object') return s;
    switch (a.type) {
      case 'nav': {
        const to = navTarget(s, a.to);
        if (!to) return s;
        return { ...s, screen: to, bar: false, history: s.history.concat([snap(s)]) };
      }
      case 'choose':
        if (s.screen !== 's04' || SCOPES.indexOf(a.scope) < 0 || a.scope === s.scope) return s;
        return { ...s, scope: a.scope };
      case 'save':
        if (s.screen !== 's04') return s;
        return { ...s, screen: 's05', corrected: true, bar: true, history: s.history.concat([snap(s)]) };
      case 'go': {
        if (SCREENS.indexOf(a.screen) < 0) return s;
        const n = fixStory(a.screen, s, null);
        if (n.screen === s.screen && n.corrected === s.corrected && n.scope === s.scope && n.bar === s.bar) return s;
        n.history = n.screen === s.screen ? s.history : s.history.concat([snap(s)]);
        return n;
      }
      case 'back': {
        if (!s.history.length) return s;
        const prev = s.history[s.history.length - 1];
        return { ...prev, bar: false, history: s.history.slice(0, -1) };
      }
      case 'restart': return initial();
      default: return s;
    }
  }

  // ---------- rendering ----------
  const BUILD = { s01, s02, s03, s04, s05, s06, s07 };
  function renderScreen(s) {
    const o = BUILD[s.screen](s);
    const inert = o.inert ? ' inert' : '';
    return `${rail(o.active).replace('<div class="rail">', `<div class="rail"${inert}>`)}<div class="sc"${inert}><div class="pg"><div class="main">${o.body}</div></div></div><div class="sbar" aria-hidden="true"><i></i></div>${o.overlay ? `<div class="ov">${o.overlay}</div>` : ''}`;
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, canGoBack, count, taughtList, SCREENS, HEIGHTS, D };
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

  const over0 = {};
  if (params.has('scope')) over0.scope = params.get('scope');
  if (params.get('bar') === '0') over0.bar = false;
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

  const BASE = ['s02', 's03', 's04'];
  // changed: the screen changed, so cross-fade from a copy of the old one. prev: the screen id it came from
  function paint(changed, focusMode, prev) {
    const ae = doc.activeElement;
    const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act
      ? '[data-act="' + ae.dataset.act + '"]' + (ae.dataset.to ? '[data-to="' + ae.dataset.to + '"]' : '') + (ae.dataset.scope ? '[data-scope="' + ae.dataset.scope + '"]' : '') : '';
    const fade = changed && !noMotion() && view.firstChild;
    const oldSc = view.querySelector('.sc');
    const oldTop = oldSc ? oldSc.scrollTop : 0;
    let ghost = null;
    if (fade) {
      ghost = doc.createElement('div');
      ghost.className = 'scr ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      ghost.innerHTML = view.innerHTML;
      ghost.style.setProperty('--H', view.style.getPropertyValue('--H'));
      const gSc = ghost.querySelector('.sc');
      if (oldSc && gSc) gSc.scrollTop = oldTop;
    }
    const h = HEIGHTS[st.screen];
    view.className = 'scr';
    view.setAttribute('data-screen', st.screen);
    view.style.setProperty('--H', h + 'px');
    rootEl.style.setProperty('--sh', designH() + 'px');
    view.innerHTML = renderScreen(st);
    const o = BUILD[st.screen](st);
    if (changed && !noMotion()) {
      void view.offsetWidth;
      view.classList.add('a-screen');
      if (o.ovl && prev !== 's04') view.classList.add('ovl');
    }
    if (ghost) {
      scaler.insertBefore(ghost, ptoast);
      win.setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 220);
    }
    fit();
    const sc = view.querySelector('.sc');
    if (sc) {
      // the invoice page and the drawers on top of it are one page, so the scroll position stays
      sc.scrollTop = changed && prev && BASE.indexOf(prev) >= 0 && BASE.indexOf(st.screen) >= 0 ? oldTop : (changed ? 0 : oldTop);
      sc.addEventListener('scroll', updateBar, { passive: true });
    }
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
    paint(changed, user ? (changed ? 'move' : 'keep') : '', prev.screen);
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
    else dispatch({ type: a, to: t.dataset.to, scope: t.dataset.scope }, true);
  });

  doc.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const sc = st.screen;
    const to = sc === 's03' || sc === 's04' ? 's02' : sc === 's07' ? 's05' : '';
    if (!to) return;
    e.preventDefault();
    dispatch({ type: 'nav', to }, true);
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
