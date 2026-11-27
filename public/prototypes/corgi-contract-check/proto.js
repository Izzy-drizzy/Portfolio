/* Concept prototype: contract check. Unsolicited concept, not affiliated with Corgi.
   Screens are the static build's templates, with the clickable parts turned into buttons.
   All names, companies, policy numbers, dates and prices are made up.
   The state machine (next) is pure; the browser part at the bottom only paints and listens. */
(function (root) {
  'use strict';

  // ---------- sample data ----------
  const D = {
    co: 'Fieldnote Software, Inc.', coShort: 'Fieldnote Software', coAddr: '88 Alder Street, Suite 4, Denver, CO 80202',
    viewer: 'Dana Whitfield', ini: 'DW',
    client: 'Harbor Ridge Health', clientAddr: '400 Lakeshore Drive, Suite 1200, Columbus, OH 43215',
    reviewer: 'Rosa Delgado', checkedAt: '2:09 pm', raisedAt: '2:13 pm', doneAt: '2:41 pm',
    today: 'Nov 26, 2026', eff: 'Nov 27, 2026', period: 'Mar 1, 2026 to Mar 1, 2027',
    price: { gl: 310, cyber: 185, cyberNew: 327, eo: 420, delta: 142 },
    pol: {
      gl: { name: 'General liability', no: 'GL-4417-26' },
      cy: { name: 'Cyber', no: 'CY-2208-26' },
      eo: { name: 'Tech E&amp;O', no: 'EO-3391-26' },
    },
  };
  const total0 = D.price.gl + D.price.cyber + D.price.eo; // 915
  const total1 = D.price.gl + D.price.cyberNew + D.price.eo; // 1057
  const $ = (n) => n.toLocaleString('en-US');

  const CLAUSE = [
    ['14.2', 'Insurance. Throughout the term of this Agreement, Vendor will maintain, at its own cost:'],
    ['(a)', 'commercial general liability insurance with limits of not less than $1,000,000 each occurrence and $2,000,000 general aggregate,'],
    ['(b)', 'cyber liability insurance with limits of not less than $2,000,000 each claim, and'],
    ['(c)', 'technology errors and omissions insurance with limits of not less than $2,000,000 each claim.'],
    ['14.3', `Vendor's commercial general liability policy will name ${D.client} as an additional insured, will include a waiver of subrogation in favor of ${D.client}, and will be primary and non-contributory to any insurance ${D.client} maintains.`],
    ['14.4', `Each policy will require the insurer to give ${D.client} at least 30 days' written notice of cancellation.`],
  ];

  const R = [
    { n: 1, title: 'General liability limits', plain: 'Each occurrence and general aggregate limits', ref: 'Section 14.2(a)',
      quote: 'limits of not less than $1,000,000 each occurrence and $2,000,000 general aggregate', pol: '$1,000,000 each occurrence<br>$2,000,000 general aggregate', polSub: `${D.pol.gl.name} ${D.pol.gl.no}` },
    { n: 2, title: 'Cyber liability limit', plain: 'The most the policy pays for one claim', ref: 'Section 14.2(b)',
      quote: 'cyber liability insurance with limits of not less than $2,000,000 each claim', pol: '$1,000,000 each claim', polSub: `${D.pol.cy.name} ${D.pol.cy.no}`,
      pol2: '$2,000,000 each claim', polSub2: `${D.pol.cy.name} ${D.pol.cy.no}, from ${D.eff}` },
    { n: 3, title: 'Tech E&amp;O limit', plain: 'The most the policy pays for one claim', ref: 'Section 14.2(c)',
      quote: 'technology errors and omissions insurance with limits of not less than $2,000,000 each claim', pol: '$2,000,000 each claim', polSub: `${D.pol.eo.name} ${D.pol.eo.no}` },
    { n: 4, title: 'Additional insured', plain: `${D.client} is named on your general liability policy`, ref: 'Section 14.3',
      quote: `will name ${D.client} as an additional insured`, pol: 'Additional insured endorsement', polSub: 'Applies where a written contract requires it' },
    { n: 5, title: 'Waiver of subrogation', plain: `Your insurer gives up the right to recover from ${D.client}`, ref: 'Section 14.3',
      quote: `will include a waiver of subrogation in favor of ${D.client}`, pol: 'Waiver of subrogation endorsement', polSub: 'Applies where a written contract requires it' },
    { n: 6, title: 'Primary and non-contributory', plain: `Your policy pays first and does not ask ${D.client}'s insurance to share a loss`, ref: 'Section 14.3',
      quote: `will be primary and non-contributory to any insurance ${D.client} maintains`, pol: 'Other insurance wording on file', polSub: 'This wording needs a person to read it' },
    { n: 7, title: 'Notice of cancellation', plain: `${D.client} is warned before a policy ends`, ref: 'Section 14.4',
      quote: `to give ${D.client} at least 30 days' written notice of cancellation`, pol: '30 days written notice', polSub: 'To the certificate holder' },
  ];

  // ---------- icons ----------
  const P = {
    arrow: '<path d="M4 12h15M14 7l5 5-5 5"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', chevr: '<path d="m10 7 5 5-5 5"/>',
    doc: '<path d="M7 3.500h7l4 4V20.500H7z"/><path d="M14 3.500v4h4M9.500 12h6M9.500 15.500h6"/>',
    up: '<path d="M12 16V5M7.500 9.500 12 5l4.500 4.500M5 19h14"/>', dl: '<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 19h14"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.600 0l3-3a4 4 0 0 0-5.600-5.600l-1 1M14 10a4 4 0 0 0-5.600 0l-3 3a4 4 0 0 0 5.600 5.600l1-1"/>',
    user: '<circle cx="12" cy="8" r="3.800"/><path d="M5 20c.8-3.500 3.600-5.200 7-5.200s6.200 1.700 7 5.200"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', mail: '<rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
    shield: '<path d="M12 3.500 5 6.500v5c0 4.200 2.800 7.200 7 9 4.200-1.800 7-4.800 7-9v-5z"/>',
  };
  const ic = (n, s, c) =>
    `<svg class="ic ${c || ''}" width="${s || 16}" height="${s || 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n].replace(/(\d)\.(\d)00/g, '$1.$2')}</svg>`;

  // ---------- controls: every clickable part is a button; data-act says what it does ----------
  const lab = (l) => (l ? ` aria-label="${l}"` : '');
  const T = (cls, inner, label) => `<button type="button" class="${cls}" data-act="toast"${lab(label)}>${inner}</button>`;
  const NAV = (to, cls, inner, label) => `<button type="button" class="${cls}" data-act="nav" data-to="${to}"${lab(label)}>${inner}</button>`;
  const HOME = (cls, inner) => `<button type="button" class="${cls}" data-act="home">${inner}</button>`;
  // a drawn text box: not a control, a mouse click only shows the toast
  const BOX = (cls, inner, style) => `<div class="${cls}" data-act="toast"${style ? ` style="${style}"` : ''}>${inner}</div>`;

  // ---------- shared parts ----------
  const pill = (s) => ({
    met: `<span class="pill gn">${ic('check', 14)}Met</span>`,
    not: `<span class="pill rd">${ic('x', 14)}Not met</span>`,
    per: `<span class="pill am">${ic('user', 14)}Needs a person</span>`,
  }[s]);
  // old state fades out while the new one fades in (opacity and transform only; the end state is the plain one)
  const swap = (oldHtml, newHtml) => `<span class="swap"><span class="so">${oldHtml}</span><span class="sn">${newHtml}</span></span>`;

  const shell = (tab, inner, o) => {
    o = o || {};
    return `${o.inert ? '<div class="mc" inert>' : ''}
<div class="top"><span class="logo">Corgi</span>
<div class="tabs">${HOME(tab === 'home' ? 'on' : '', 'Home')}${T('', 'Policies')}${T(tab === 'cert' ? 'on' : '', 'Certificates')}</div>
<div class="me">${D.coShort}<div class="av">${D.ini}</div></div></div>${inner}${o.inert ? '</div>' : ''}`;
  };
  const crumb = (...p) => `<div class="crumb">${p.map((x, i) => (i === p.length - 1 ? `<b>${x}</b>` : `<span>${x}</span>${ic('chevr', 11)}`)).join('')}</div>`;

  const row = (r, o, i) => `<div class="rw ${o.cls || ''}" style="--i:${i}">
<div class="c1"><b>${r.n}. ${r.title}</b><span>${r.plain}</span></div>
<div class="c2"><div class="q"><em>${r.ref}</em>${r.quote}</div></div>
<div class="c3">${o.pol}${o.sub ? `<small>${o.sub}</small>` : ''}${o.link || ''}</div>
<div class="c4">${o.pillHtml || pill(o.state)}</div>
<div class="c5">${T('wrong', 'This is wrong', `This is wrong, ${r.title}`)}</div></div>`;
  const head = '<div class="h"><span>Requirement</span><span>Sentence in the contract</span><span>Your policy</span><span>Result</span><span></span></div>';
  const rowsFor = (stage, fx) => R.map((r, i) => {
    const base = { pol: r.pol, sub: r.polSub, state: 'met' };
    if (r.n === 2) {
      if (stage === 'first') return row(r, { ...base, state: 'not', cls: 'go', link: NAV('s04', 'lk fix', `Fix this ${ic('arrow', 13)}`) }, i);
      const o = { ...base, pol: r.pol2, sub: r.polSub2 };
      if (fx === 'cyber') o.pillHtml = swap(pill('not'), pill('met'));
      return row(r, o, i);
    }
    if (r.n === 6) {
      if (stage === 'first') return row(r, { ...base, state: 'per', sub: `Sent to our operations team at ${D.checkedAt}` }, i);
      return row(r, { ...base, state: 'per', sub: `With ${D.reviewer} since ${D.checkedAt}` }, i);
    }
    return row(r, base, i);
  }).join('');

  // ---------- screens ----------
  const S = {};
  const H = { s01: 900, s02: 1010, s03: 1120, s04: 900, s05: 1550, s06: 1440, s07: 900, s08: 900, s09: 900 };

  const home = (after) => shell('home', `<div class="pg"><h1 class="t" style="margin-top:6px">${D.coShort}</h1>
<div class="lead">Your policies, ${D.period}.</div>
<div class="pcs">
${[['General liability', D.pol.gl.no, '$1,000,000', 'each occurrence', [['General aggregate', '$2,000,000'], ['Monthly price', '$' + D.price.gl]]],
   ['Cyber', D.pol.cy.no, after ? '$2,000,000' : '$1,000,000', 'each claim', [['Next renewal', 'Mar 1, 2027'], ['Monthly price', '$' + (after ? D.price.cyberNew : D.price.cyber)]]],
   ['Tech E&amp;O', D.pol.eo.no, '$2,000,000', 'each claim', [['Next renewal', 'Mar 1, 2027'], ['Monthly price', '$' + D.price.eo]]]]
    .map((p) => `<div class="card pc"><div class="nm"><span>${p[0]}</span><span class="mono" style="font-size:12px">${p[1]}</span></div><div class="big">${p[2]}</div><div class="bs">${p[3]}</div><div style="margin-top:18px">${p[4].map((l) => `<div class="ln"><span>${l[0]}</span><span>${l[1]}</span></div>`).join('')}</div></div>`).join('')}
</div>
<div class="tot">Monthly total $${$(after ? total1 : total0)}</div>
<div class="card cert"><div class="ci">${ic('doc', 24)}</div><div style="flex:1"><h3>Certificates</h3><p>Send us the insurance clause from a client's contract and we will check your policies against it.</p>${after ? `<div class="crow"><b>${NAV('s06', 'crowopen', D.client)}</b><span>7 of 7 requirements met</span><span>${D.today}</span>${T('btn w sm', 'Download')}</div>` : '<p class="quiet">No certificates yet.</p>'}</div>${NAV('s02', 'btn p', 'Check a contract')}</div>
</div>`);
  S.s01 = () => home(false);
  S.s09 = () => home(true);

  S.s02 = () => shell('cert', `<div class="pg">${crumb('Certificates', 'Check a contract')}<h1 class="t">Check a contract</h1>
<div class="lead">Paste the insurance clause. We will list each requirement beside the sentence it came from.</div>
<div class="two2"><div>
<div class="card sec"><h3>Who needs the certificate</h3>
<div style="display:grid;grid-template-columns:1fr 1.6fr;gap:16px"><div><span class="lbl">Company name</span>${BOX('fld', D.client)}</div><div><span class="lbl">Address</span>${BOX('fld', D.clientAddr)}</div></div></div>
<div class="card sec"><h3>Insurance clause from the contract</h3>
${BOX('ta', CLAUSE.map((c) => `<div class="cl ${/^\(/.test(c[0]) ? 's' : ''}"><b>${c[0]}</b><span>${c[1]}</span></div>`).join(''))}
<div class="up">${ic('up', 16)}<span>Have a PDF instead? ${NAV('s08', 'lk', 'Upload a PDF')}</span></div></div></div>
<div class="card nx"><h4>What happens next</h4>
<div class="st"><i>1</i>We list each requirement beside the sentence it came from.</div>
<div class="st"><i>2</i>We compare each one with your policies.</div>
<div class="st"><i>3</i>Anything we cannot judge goes to a person on our operations team.</div></div></div></div>
<div class="foot">${NAV('s01', 'btn w', 'Cancel')}${NAV('s03', 'btn p', `Check requirements ${ic('arrow', 15)}`)}</div>`);

  const checklistPage = (stage, extra, fx) => {
    const first = stage === 'first';
    return `<div class="pg">${crumb('Certificates', 'Check a contract', D.client)}<h1 class="t">${D.client}</h1>
<div class="lead">${first ? 'We read 7 requirements in the clause you pasted.' : '7 requirements, 6 of them settled.'}</div>
<div class="sum">${first ? `<span class="pill gn">${ic('check', 14)}5 met</span><span class="pill rd">${ic('x', 14)}1 not met</span><span class="pill am">${ic('user', 14)}1 needs a person</span>` : `<span class="pill gn">${ic('check', 14)}6 met</span><span class="pill am">${ic('user', 14)}1 needs a person</span>`}</div>
${extra || ''}
<div class="card cl2">${head}${rowsFor(stage, fx)}</div></div>`;
  };

  S.s03 = () => shell('cert', checklistPage('first') + `<div class="foot"><span class="l">If we misread a sentence, choose This is wrong on that row.</span>${NAV('s02', 'btn w', 'Back')}</div>`);

  S.s04 = () => shell('cert', checklistPage('first'), { inert: true }) + `<div class="ov"></div>
<div class="dr" role="dialog" aria-modal="true" aria-labelledby="dr-h" tabindex="-1">${NAV('s03', 'x', ic('x', 16), 'Close')}
${pill('not')}<h2 id="dr-h">Cyber liability limit</h2>
<div class="lead" style="font-size:14.5px">Your contract needs a higher limit than your cyber policy has today.</div>
<div class="rw" style="display:block;margin-top:18px;padding:0"><div class="q"><em>Section 14.2(b)</em>cyber liability insurance with limits of not less than $2,000,000 each claim</div></div>
<div class="cmp"><div>Contract needs<b>$2,000,000</b><small>each claim</small></div><div>Your policy has<b>$1,000,000</b><small>each claim, ${D.pol.cy.no}</small></div></div>
<div class="chg"><div class="ln"><span>Cyber limit</span><b>$1,000,000 to $2,000,000</b></div><div class="ln"><span>Change in monthly price</span><b>+$${D.price.delta} a month</b></div><div class="ln"><span>Cyber monthly price</span><b>$${D.price.cyber} to $${D.price.cyberNew}</b></div><div class="ln"><span>Takes effect</span><b>${D.eff}</b></div></div>
<div style="font-size:13px;color:var(--sub);margin-top:14px;line-height:1.5">Your monthly total goes from $${$(total0)} to $${$(total1)}.</div>
<div class="acts">${NAV('s05', 'btn p', 'Raise the limit')}${NAV('s03', 'btn w', 'Leave it and tell my client')}</div></div>`;

  S.s05 = (s) => {
    const rosa = D.reviewer.split(' ')[0];
    return shell('cert', checklistPage('second', `<div class="two3">
<div class="card who"><h3>With a person</h3>
<div class="nm"><div class="av2">RD</div><div><b>${D.reviewer}</b><span>Operations team</span></div></div>
<div class="kv">${ic('shield', 16)}<span>Checking row 6, primary and non-contributory wording against your policy.</span></div>
<div class="kv">${ic('clock', 16)}<span>Reached ${rosa} at ${D.checkedAt} today.</span></div>
<div class="kv">${ic('mail', 16)}<span>We will email ${D.viewer} when the row is settled.</span></div></div>
<div class="card who"><h3>Certificate for the 6 settled rows</h3>
<div style="font-size:14px;color:var(--tx);line-height:1.5;margin:14px 0 16px">Download a certificate now. It covers requirements 1 to 5 and 7 and leaves out requirement 6, primary and non-contributory.</div>
<div class="cs"><div><span>Certificate holder</span>${D.client}</div><div><span>Cyber limit</span>$2,000,000 from ${D.eff}</div></div>
<div style="margin-top:20px">${T('btn w', `${ic('dl', 16)}Download partial certificate`)}</div></div></div>`, s.fx) + `
<div class="pg" style="padding-top:0"><div class="proto"><div class="l"><b>Prototype control.</b> In the live product, ${D.reviewer} settles the row on her own screen.</div>${NAV('s07', 'btn w sm', `Open ${rosa}'s screen`)}${NAV('s06', 'btn d sm', `${rosa} confirms the wording`)}</div></div>
<div style="height:110px"></div><div class="foot"><span class="l">The cyber limit was raised at ${D.raisedAt}, from $1,000,000 to $2,000,000.</span>${NAV('s04', 'btn w', 'Back')}</div>`);
  };

  S.s06 = (s) => {
    const by = ['Checked automatically', 'You raised the limit', 'Checked automatically', 'Checked automatically', 'Checked automatically', D.reviewer, 'Checked automatically'];
    const at = ['Nov 26, 2:09 pm', 'Nov 26, ' + D.raisedAt, 'Nov 26, 2:09 pm', 'Nov 26, 2:09 pm', 'Nov 26, 2:09 pm', 'Nov 26, ' + D.doneAt, 'Nov 26, 2:09 pm'];
    const okp = `<span class="ok">${ic('check', 14)}Met</span>`;
    return shell('cert', `<div class="pg">${crumb('Certificates', 'Check a contract', D.client)}
<div style="display:flex;align-items:center;gap:14px;margin:14px 0 6px"><h1 class="t" style="margin:0">Certificate ready</h1><span class="pill gn">${ic('check', 14)}7 met</span></div>
<div class="lead">All 7 requirements from ${D.client}'s contract are met.</div>
<div class="two3" style="grid-template-columns:1.5fr 1fr;align-items:start">
<div class="card who"><h3>Certificate summary</h3>
<div class="cs" style="margin:18px 0 22px"><div><span>Certificate holder</span>${D.client}<br>${D.clientAddr}</div><div><span>Insured</span>${D.co}<br>${D.coAddr}</div><div><span>Issued</span>${D.today}</div><div><span>Notice of cancellation</span>30 days written notice to the certificate holder</div></div>
<table class="t"><tr><th>Coverage</th><th>Policy number</th><th>Period</th><th>Limits</th></tr>
<tr><td>General liability</td><td class="mono" style="font-size:12.5px">${D.pol.gl.no}</td><td>${D.period}</td><td>$1,000,000 each occurrence<br>$2,000,000 general aggregate</td></tr>
<tr><td>Cyber</td><td class="mono" style="font-size:12.5px">${D.pol.cy.no}</td><td>${D.eff} to Mar 1, 2027</td><td>$2,000,000 each claim</td></tr>
<tr><td>Tech E&amp;O</td><td class="mono" style="font-size:12.5px">${D.pol.eo.no}</td><td>${D.period}</td><td>$2,000,000 each claim</td></tr></table>
<div style="margin-top:20px;border-top:1px solid #f0f0f0;padding-top:16px;font-size:13.5px;line-height:1.7;color:var(--tx)">On general liability: ${D.client} is an additional insured. Waiver of subrogation applies in favor of ${D.client}. The policy is primary and non-contributory.</div></div>
<div class="card who"><h3>Send it to your client</h3>
<div style="font-size:14px;color:var(--sub);line-height:1.5;margin:10px 0 20px">The link shows the certificate and the record of the check.</div>
<div style="display:flex;flex-direction:column;gap:12px">${T('btn p', `${ic('dl', 16)}Download certificate`)}${T('btn w', `${ic('link', 16)}Copy link for your client`)}</div></div></div>
<div class="card who" style="margin-top:20px"><h3>Record of the check</h3><div style="height:12px"></div>
<table class="t rec"><tr><th style="width:40px">No.</th><th style="width:220px">Requirement</th><th>Sentence in the contract</th><th style="width:230px">Confirmed by</th><th style="width:96px">Result</th></tr>
${R.map((r, i) => `<tr><td>${r.n}</td><td>${r.title}</td><td>${r.ref}: ${r.quote}</td><td>${by[i]}<small>${at[i]}</small></td><td>${i === 5 && s.fx === 'last' ? swap(pill('per'), okp) : okp}</td></tr>`).join('')}</table></div>
<div style="height:120px"></div></div><div class="foot">${NAV('s05', 'btn w', 'Back')}${NAV('s09', 'btn p', 'Back to home')}</div>`);
  };

  S.s07 = () => {
    const clause = CLAUSE.map((c) => {
      const hl = c[0] === '14.3';
      let t = c[1];
      if (hl) t = t.replace(`will be primary and non-contributory to any insurance ${D.client} maintains`, `<mark>will be primary and non-contributory to any insurance ${D.client} maintains</mark>`);
      return `<div class="cl ${hl ? 'hl' : ''}"><b>${c[0]}</b><span>${t}</span></div>`;
    }).join('');
    const strip = R.map((r) => {
      const st = r.n === 6 ? 'per' : 'met';
      return `<div class="sr ${r.n === 6 ? 'sel' : ''}"><span>${r.n}</span><span style="font-weight:600">${r.title}</span><span class="qt">${r.quote}</span><span class="qt">${r.n === 2 ? '$2,000,000 each claim' : r.n === 1 ? '$1M occurrence, $2M aggregate' : r.n === 5 ? 'Waiver endorsement' : r.pol.replace('<br>', ', ')}</span><span>${pill(st)}</span></div>`;
    }).join('');
    const q = [['Redwood Pediatrics', 'Kestrel Robotics, 2 rows, 11:15 am'], [D.client, `${D.coShort}, 1 row, ${D.checkedAt}`, true], ['Lantern Foods', 'Plover Analytics, 1 row, 1:42 pm'], ['Cedar Valley Credit Union', 'Oakline Labs, 3 rows, 2:20 pm']];
    return `<div class="i7"><div class="bar"><span class="lg">Corgi</span>${T('tb', 'Contract checks')}${T('', 'Claims')}${T('', 'Policy admin')}<span class="mm">${D.reviewer}, Operations</span></div>
<div class="q"><h5>Waiting for a person (4)</h5>${q.map((x) => T('qi' + (x[2] ? ' on' : ''), `<b>${x[0]}</b><span>${x[1]}</span>`)).join('')}</div>
<div class="mn"><div class="hdr"><div><h2>${D.client}</h2><p>Contract check CC-1042 for ${D.coShort}. 6 met, 1 with a person.</p></div><div class="r">Reached the queue ${D.checkedAt}<br>Assigned to ${D.reviewer}</div></div>
<div class="pn strip"><div class="sr hd2"><span>No.</span><span>Requirement</span><span>Sentence in the contract</span><span>Policy value</span><span>Result</span></div>${strip}</div>
<div class="panes"><div class="pn"><div class="ph">Contract clause<span>Section 14, sentence for row 6 marked</span></div><div class="bd">${clause}</div></div>
<div class="pn"><div class="ph">Policy wording on file<span>${D.pol.gl.name} ${D.pol.gl.no}</span></div><div class="bd">
<div class="pw"><b>Endorsement 6 of 9, other insurance</b>Where a written contract requires this insurance to be primary and non-contributory, this policy applies first and we will not ask the other party's insurance to share the loss.</div>
<div class="pw"><b>Endorsement 4 of 9, additional insured</b>Any person or organization the insured has agreed in writing to add is an additional insured for covered liability.</div>
<div class="pw"><b>Why a person is needed</b>This wording is free text. A system can find it but cannot judge whether it matches the contract.</div></div></div></div>
<div class="bot"><div class="pn"><h6>Customer corrections so far</h6>None. ${D.viewer} has not marked any row as wrong.</div>
<div class="pn"><h6>Activity</h6>${D.checkedAt}  Check run, 5 met, 1 not met, 1 with a person<br>${D.raisedAt}  Customer raised the cyber limit to $2,000,000</div></div></div>
<div class="acts">${BOX('nt', 'Add a note for the customer')}${NAV('s05', 'btn w', 'Back')}${T('btn w', 'Ask the customer')}${T('btn w', 'Needs an endorsement')}${NAV('s06', 'btn p', 'Wording matches')}</div></div>`;
  };

  S.s08 = () => shell('cert', `<div class="pg">${crumb('Certificates', 'Check a contract', 'Document')}<h1 class="t">We could not read this document</h1>
<div class="lead">The text in the file is too faint to read. You can paste the clause or pick the requirements from a list.</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:28px;align-items:start">
<div class="card sec" style="margin:0"><h3>Paste the text</h3>
<div class="fl"><div class="fi">${ic('doc', 20)}</div><div><b>Harbor Ridge vendor agreement, scan.pdf</b><span>22 pages. Pages 13 to 15 look like a photo of paper.</span></div></div>
<span class="lbl">Insurance clause</span>${BOX('ta', 'Paste section 14 or the page that lists the insurance requirements.', 'height:200px;color:var(--mute)')}
<div style="margin-top:20px">${NAV('s03', 'btn p', `Check requirements ${ic('arrow', 15)}`)}</div></div>
<div class="card sec" style="margin:0"><h3>Or pick the requirements</h3>
<div style="font-size:13.5px;color:var(--sub);line-height:1.5;margin-bottom:6px">Rows you pick here show Picked by you where the contract sentence would be.</div>
${[['General liability limits', 1], ['Cyber liability limit', 1], ['Tech E&amp;O limit', 1], ['Additional insured', 1], ['Waiver of subrogation', 1], ['Primary and non-contributory', 1], ['Notice of cancellation', 1], ['Umbrella or excess limit', 0]].map((x) => T('chk', `<span class="cb ${x[1] ? 'on' : ''}">${x[1] ? ic('check', 13) : ''}</span>${x[0]}`)).join('')}
<div style="margin-top:18px">${NAV('s03', 'btn w', 'Use this list')}</div></div></div></div>
<div class="foot">${NAV('s02', 'btn w', 'Back')}</div>`);

  // ---------- state machine (pure) ----------
  // state: { screen, fx }   fx names the small motion on arrival: 'rows' (s03), 'cyber' (s05), 'last' (s06) or ''
  const SCREENS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09'];
  const ALLOWED = {
    s01: ['s02'],
    s02: ['s01', 's03', 's08'],
    s03: ['s02', 's04'],
    s04: ['s03', 's05'],
    s05: ['s04', 's06', 's07'],
    s06: ['s05', 's09'],
    s07: ['s05', 's06'],
    s08: ['s02', 's03'],
    s09: ['s02', 's06'],
  };
  const mk = (screen, fx) => ({ screen, fx: fx || '' });
  const initial = () => mk('s01');
  const preset = (id) => (SCREENS.indexOf(id) < 0 ? null : mk(id));
  const canGoBack = (s) => s.screen !== 's01';
  const fxFor = (from, to) => (from === 's04' && to === 's05' ? 'cyber'
    : to === 's06' && (from === 's05' || from === 's07') ? 'last'
      : to === 's03' && (from === 's02' || from === 's08') ? 'rows' : '');

  function next(s, a) {
    switch (a && a.type) {
      case 'nav': {
        if ((ALLOWED[s.screen] || []).indexOf(a.to) < 0) return s;
        return mk(a.to, fxFor(s.screen, a.to));
      }
      case 'home': {
        const to = s.screen === 's05' || s.screen === 's06' ? 's09' : 's01';
        return to === s.screen || s.screen === 's04' || s.screen === 's07' ? s : mk(to);
      }
      case 'restart': return initial();
      case 'go': return preset(a.screen) || s;
      default: return s;
    }
  }

  // ---------- rendering ----------
  const renderScreen = (s) => {
    const h = H[s.screen] || 900;
    return `<div class="scr${h > 900 ? ' tall' : ''}" id="${s.screen}" style="height:${h}px">${(S[s.screen] || S.s01)(s)}</div>`;
  };
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, SCREENS, ALLOWED, H, canGoBack };
  root.ConceptProto = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  // ---------- browser view ----------
  if (typeof document === 'undefined' || typeof window === 'undefined' || root !== window) return;

  const win = window;
  const doc = document;
  const params = new URLSearchParams(win.location.search);
  const framed = win.self !== win.top;
  const root_el = doc.documentElement;
  root_el.classList.add(framed ? 'framed' : 'standalone');
  if (params.get('static') === '1') root_el.classList.add('static');
  const isStatic = () => params.get('static') === '1' || (win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const view = doc.getElementById('view');
  const sbar = doc.getElementById('sbar');
  const thumb = sbar.firstElementChild;
  const ptoast = doc.getElementById('ptoast');

  let st = preset(params.get('screen') || 's01') || initial();
  let toastTimer = 0;

  function fit() {
    const w = win.innerWidth, h = win.innerHeight;
    let s, x = 0, y = 0;
    if (framed) { s = w / 1440; } else {
      s = Math.min(w / 1440, (h - 40) / 900);
      x = (w - 1440 * s) / 2;
      y = Math.max(0, (h - 40 - 900 * s) / 2);
    }
    const r = root_el.style;
    r.setProperty('--s', String(s));
    r.setProperty('--x', x + 'px');
    r.setProperty('--y', y + 'px');
  }

  function post() {
    if (!framed) return;
    try { win.parent.postMessage(snapshot(st), win.location.origin); } catch (e) { /* origin not postable */ }
  }

  // a thin position marker on the right edge when the screen is taller than the stage
  function bar() {
    const ch = view.clientHeight, sh = view.scrollHeight;
    if (sh <= ch + 1) { sbar.classList.remove('on'); return; }
    const th = Math.max(36, Math.round(ch * ch / sh));
    const y = Math.round((view.scrollTop / (sh - ch)) * (ch - th));
    thumb.style.height = th + 'px';
    thumb.style.transform = 'translateY(' + y + 'px)';
    sbar.classList.add('on');
  }

  function paint(anim, focusMode) {
    const ae = doc.activeElement;
    view.className = 'vw';
    view.innerHTML = renderScreen(st);
    view.scrollTop = 0;
    if (anim && !isStatic()) { void view.offsetWidth; view.classList.add(anim); }
    if (focusMode === 'move') {
      const target = view.querySelector('[role="dialog"]') || view;
      target.focus({ preventScroll: true });
    } else if (focusMode === 'keep' && ae && ae !== doc.body && !view.contains(ae)) {
      view.focus({ preventScroll: true });
    }
    bar();
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    const changed = st.screen !== prev.screen;
    const anim = changed ? (st.fx === 'rows' ? 'a-rows' : st.fx ? 'a-fx' : '') : '';
    paint(anim, user ? (changed ? 'move' : 'keep') : '');
    if (changed || action.type === 'go' || action.type === 'restart') post();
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
    const act = t.dataset.act;
    if (act === 'toast') showToast();
    else dispatch({ type: act, to: t.dataset.to }, true);
  });
  view.addEventListener('scroll', bar, { passive: true });

  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && st.screen === 's04') {
      e.preventDefault();
      dispatch({ type: 'nav', to: 's03' }, true);
    }
  });

  win.addEventListener('message', (e) => {
    if (e.origin !== win.location.origin) return;
    if (e.source !== win.parent && e.source !== win) return;
    const d = e.data;
    if (!d || typeof d !== 'object' || d.target !== 'concept-proto') return;
    if (d.type === 'go' && typeof d.screen === 'string' && SCREENS.indexOf(d.screen) >= 0) {
      dispatch({ type: 'go', screen: d.screen }, false);
    } else if (d.type === 'restart') {
      dispatch({ type: 'restart' }, false);
    }
  });

  win.addEventListener('resize', () => { fit(); bar(); });
  fit();
  paint('');
  post();
})(typeof window !== 'undefined' ? window : globalThis);
