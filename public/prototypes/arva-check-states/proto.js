/* Concept prototype: one check, every state, on a customer profile. Unsolicited concept, not affiliated with Arva AI.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data (one place, all made up) ----------
  const D = {
    bank: 'Acme Bank',
    me: { name: 'Imogen Clarke', first: 'Imogen', ini: 'I' },
    flow: 'UK Full Business Onboarding',
    agent: 'Agent v4.2.1',
    cust: { name: 'Tamarind Row Trading Ltd', num: '15204871', inc: '12 Jun 2023', domain: 'tamarindrow.example' },
    other: { name: 'Fenwick Provisions Ltd' },
    owners: [['Daniel Okoye', '60%'], ['Sarah Whitlow', '40%']],
    day: '27 Nov 2026',
    urls: { registry: 'registry.example/company/15204871', site: 'tamarindrow.example/services', domain: 'whois.example/tamarindrow.example' },
    domainReg: 'Sun 8 Nov 2026', domainUpd: 'Tue 24 Nov 2026', domainGap: 19,
    said: 'Wholesale of coffee, tea and cocoa to cafes and restaurants.',
    found: 'Online payment services for gaming operators. The site describes deposit and withdrawal processing for gaming platforms.',
    sic1: 'SIC 46370 - Wholesale of coffee, tea, cocoa and spices',
    sic2: 'SIC 66190 - Activities auxiliary to financial intermediation',
    reason: 'The website describes payment services for online gaming. The customer says it sells coffee wholesale. The domain was registered 19 days before the application.',
    docs: [['certificate-of-incorporation.pdf', 'Read'], ['proof-of-address.pdf', 'Reading'], ['director-id-scan.pdf', 'Waiting']],
    score: { inc: 97, biz: 62, own: 94, docs: 96, sanc: 99 },
    t: { start: '09:40:02', decided: '09:44', retry: '09:46', confirm: '09:48' },
  };

  // design height of each screen in px, from the static build. The stage is 900 tall, taller screens scroll inside it.
  const HEIGHTS = { s01: 900, s02: 1483, s03: 1435, s03b: 1435, s03c: 1435, s04: 1261, s04b: 1261, s05: 907, s06: 1265, s07: 900, s08: 1254, s09: 900 };

  // ---------- icons (drawn for this build, 24 grid, stroke) ----------
  const P = {
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    checks: '<path d="M2.500 12.500l4 4 8.500-9M12.500 14.500l2.500 2.500 6.500-9"/>',
    x: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',
    warn: '<path d="M12 4 2.500 20h19z"/><path d="M12 10v4.500M12 17.300v.1"/>',
    spin: '<path d="M12 3.500a8.500 8.500 0 1 0 8.500 8.500"/>',
    off: '<circle cx="12" cy="12" r="8.500"/><path d="m6 6 12 12"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.500-4M4 5v3.500h3.500M4 13a8 8 0 0 0 14.500 4M20 19v-3.500h-3.500"/>',
    help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.700a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .9-1 1.700M12 16.800v.1"/>',
    chevd: '<path d="m7 10 5 5 5-5"/>', chevu: '<path d="m7 14 5-5 5 5"/>', chevr: '<path d="m10 7 5 5-5 5"/>',
    build: '<rect x="5" y="3.500" width="14" height="17" rx="1.500"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 20.500v-4h4v4"/>',
    gauge: '<path d="M4 17a8 8 0 1 1 16 0M12 17l4-5"/>',
    users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.6-3.500 3-5.500 6.500-5.500s5.900 2 6.500 5.500M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.800c2 .6 3.200 2.300 3.500 5.200"/>',
    spark: '<path d="M12 3.500l1.800 5.200L19 10.500l-5.200 1.800L12 17.500l-1.800-5.200L5 10.500l5.200-1.800z"/><path d="M18.500 16v4M16.500 18h4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l3 3M14 9l2 2"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.500 3.500 5.500 3.500 8.500s-1 6-3.500 8.500c-2.500-2.500-3.500-5.500-3.500-8.500s1-6 3.500-8.500z"/>',
    dns: '<rect x="4" y="4" width="16" height="6" rx="1.500"/><rect x="4" y="14" width="16" height="6" rx="1.500"/><path d="M8 7h.1M8 17h.1"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5.500H4.500V6H10"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500"/>',
    msg: '<path d="M4 5h16v11H9l-5 4z"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.800v.1"/>',
    neq: '<path d="M5 9h14M5 15h14M16 5 8 19"/>',
    list: '<path d="M8 6.500h12M8 12h12M8 17.500h12M4 6.500h.1M4 12h.1M4 17.500h.1"/>',
    file: '<path d="M6 3.500h8l4 4v13H6z"/><path d="M14 3.500v4h4M9 12h6M9 16h6"/>',
    bot: '<rect x="4.500" y="8" width="15" height="11" rx="2.500"/><path d="M12 8V4.500M9 13h.1M15 13h.1M9.500 16.500h5"/>',
    inbox: '<path d="M4 13.500 6.500 5h11L20 13.500V19H4zM4 13.500h5l1 2.500h4l1-2.500h5"/>',
    lock: '<rect x="5" y="10.500" width="14" height="9.500" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
    unlink: '<circle cx="12" cy="12" r="8.500" stroke-dasharray="3 3"/><path d="M12 8v4.500M12 15.800v.1"/>',
  };
  const ic = (n, s = 14, extra = '') =>
    `<svg class="ic ${n === 'spin' ? 'spin ' : ''}${extra}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n].replace(/(\d)\.(\d)00/g, '$1.$2')}</svg>`;

  // ---------- parts: things a person clicks are real buttons, data-act says what they do ----------
  const q = (s) => String(s).replace(/"/g, '&quot;');
  const nav = (cls, to, inner, extra = '') => `<button type="button" class="${cls}" data-act="nav" data-to="${to}"${extra}>${inner}</button>`;
  const tg = (cls, inner, extra = '') => `<button type="button" class="${cls}" data-act="toast"${extra}>${inner}</button>`;
  const act = (cls, a, inner, extra = '') => `<button type="button" class="${cls}" data-act="${a}"${extra}>${inner}</button>`;
  // a tab or link target: { to } opens a screen, { profile: true } is the Profile tab on s08, null shows the toast
  const target = (cls, t, inner, extra = '') => (t && t.to ? nav(cls, t.to, inner, extra) : t && t.profile ? act(cls, 'profile', inner, extra) : tg(cls, inner, extra));

  const NAVITEMS = [['gauge', 'Dashboard'], ['users', 'Customers'], ['spark', 'Agents'], ['key', 'API keys']];
  const sidebar = (inert) => `<div class="side"${inert}><div class="brand">Arva</div><div class="nav">${NAVITEMS.map(([i, n]) => tg(n === 'Customers' ? 'on' : '', `${ic(i, 18)}${n}`)).join('')}</div>
<div class="me"><div class="av">${D.me.ini}</div><div><b>${D.me.first}</b><span>${D.bank}</span></div></div></div>`;

  // headHtml stays in place while the body scrolls
  const chrome = (headHtml, bodyHtml, crumbName, { inert = false } = {}) => {
    const i = inert ? ' inert' : '';
    return `${sidebar(i)}<div class="main"${i}><div class="crumb">${tg('', 'Customers')}<span>${ic('chevr', 12)}</span><b>${crumbName}</b></div><div class="card"><div class="chead">${headHtml}</div><div class="cbody">${bodyHtml}</div></div></div>`;
  };

  const head = (name, by, tab, tabs) => `<div class="head"><div><div class="nm">${ic('build', 18)}${name}</div><div class="by">${by}</div></div>${tg('flow', D.flow)}</div>
<div class="tabs">${[['Profile', tabs.profile], ['Documents', tabs.docs], ['Audit log', tabs.log]].map(([n, t]) => target(n === tab ? 'on' : '', t, n, n === tab ? ' aria-current="page"' : '')).join('')}</div>`;

  // tab targets: Audit log opens s08 from the screens that list it, everything else shows the toast
  const LOG = { log: { to: 's08' } };
  const profileHead = (tabs) => head(D.cust.name, `Created today by ${D.me.first}`, 'Profile', tabs);

  // states
  const ST = {
    ok: { c: 'ok', ic: 'check', w: 'Accepted' },
    rev: { c: 'rev', ic: 'warn', w: 'Needs review' },
    run: { c: 'run', ic: 'spin', w: 'Running' },
    bad: { c: 'bad', ic: 'off', w: 'Could not run' },
    rej: { c: 'human', ic: 'x', w: 'Rejected' },
  };
  const chip = (k, extra = '') => `<span class="chip ${ST[k].c} ${extra}">${ic(ST[k].ic, 12)}${ST[k].w}</span>`;
  const pill = (n, cls = '') => `<span class="pill ${cls}">${n === null ? 'No score' : n + '%'}</span>`;
  const leadIc = (k) => `<div class="lead ${ST[k].c}">${ic(k === 'ok' ? 'checks' : ST[k].ic, 16)}</div>`;
  const nextLine = (k, text) => `<div class="next ${ST[k].c}">${ic(ST[k].ic === 'check' ? 'check' : 'info', 12)}${text}</div>`;

  // the chevron: a decoration under the row button when the row opens something, otherwise a button that shows the toast
  const chevOf = (open, opens) => (opens
    ? `<div class="chev ${open ? 'on' : ''}" aria-hidden="true">${ic(open ? 'chevu' : 'chevd', 16)}</div>`
    : tg(`chev ${open ? 'on' : ''}`, ic(open ? 'chevu' : 'chevd', 16), ` aria-label="${open ? 'Hide details' : 'Show details'}"`));

  // one check row. opts: k state, name, why, next, pct, go, open (html), pillCls, settle (index, for the rows that change on s07)
  const crow = (o) => `<div class="crow${o.open ? ' open' : ''}${o.settle !== undefined ? ' settle' : ''}"${o.settle !== undefined ? ` style="--i:${o.settle}"` : ''}><div class="h">${o.lead || leadIc(o.k)}<div class="tx"><div class="nmr">${o.go ? nav('rb', o.go, o.name, ` aria-expanded="${o.open ? 'true' : 'false'}"`) : o.name}</div><div class="why">${o.why}</div>${o.next ? nextLine(o.k, o.next) : ''}</div>
<div class="rt">${pill(o.pct, o.pillCls)}${chip(o.k)}${chevOf(o.open, !!o.go)}</div></div>${o.open ? `<div class="body">${o.open}</div>` : ''}</div>`;

  const sc = D.score;
  const ROW = {
    inc: (go) => crow({ k: 'ok', name: 'Incorporation', pct: sc.inc, why: `The registry record matches the provided business name and company number ${D.cust.num}.`, go }),
    own: (go) => crow({ k: 'ok', name: 'Ownership', pct: sc.own, why: `Two owners found in the registry, ${D.owners[0][1]} and ${D.owners[1][1]}, matching the details provided.`, go }),
    biz: (o = {}) => crow({ k: 'rev', name: 'Business activities', pct: sc.biz, why: 'The user-provided business activities and those found on the website are not similar.', next: o.nonext ? null : 'Blocks Confirm. Open the row to see the evidence and decide.', go: o.go === undefined ? 's02' : o.go, open: o.open }),
    docsRun: (o = {}) => crow({ k: 'run', name: 'Documents', pct: null, pillCls: 'none', why: 'Reading 3 documents. The result appears here when it finishes.', next: 'Blocks Confirm. Nothing to do, this finishes on its own.', go: o.go === undefined ? 's06' : o.go, open: o.open }),
    sancFail: (o = {}) => crow({ k: 'bad', name: 'Sanctions screening', pct: null, pillCls: 'none', why: 'The screening provider did not respond after 30 seconds.', next: 'Blocks Confirm. Open the row and retry.', go: o.go === undefined ? 's06' : o.go, open: o.open }),
    docsOk: () => crow({ k: 'ok', name: 'Documents', pct: sc.docs, why: 'All 3 documents were read. Names and addresses match the registry record.', settle: 0 }),
    sancOk: () => crow({ k: 'ok', name: 'Sanctions screening', pct: sc.sanc, why: `No matches for ${D.cust.name} or its 2 owners.`, settle: 1 }),
  };

  // the decided row is written by hand (clearer than patching a string)
  const bizDecidedRow = () => `<div class="crow"><div class="h"><div class="lead human">${ic('x', 16)}</div><div class="tx"><div class="nmr">Business activities</div>
<div class="why" style="color:var(--ink);font-weight:500">Rejected by ${D.me.name}, ${D.day} ${D.t.decided}</div>
<div class="why" style="margin-top:4px">Reason: ${D.reason}</div>
<div class="agentres"><b>Agent result, kept in the record</b>${chip('rev')}${pill(sc.biz, 'mute')}<span>${D.agent}. Your decision sits beside it and does not replace it.</span></div></div>
<div class="rt">${chip('rej')}${chevOf(false, false)}</div></div></div>`;

  const statusRow = (v) => {
    const counts = {
      review: [['rev', 'warn', '1 needs review'], ['bad', 'off', '1 could not run'], ['run', 'spin', '1 still running']],
      waiting: [['bad', 'off', '1 could not run'], ['run', 'spin', '1 still running'], ['human', 'user', '1 decided by you']],
      ready: [['ok', 'check', '4 accepted'], ['human', 'x', '1 rejected by you']],
    };
    const res = v.result ? `<span class="chip human" style="margin-left:8px">${ic('x', 12)}Result if confirmed: Rejected</span>` : '';
    const cs = (counts[v.counts] || []).map(([c, i, t]) => `<span class="chip ${c}">${ic(i, 12)}${t}</span>`).join('');
    const lead = v.ic === 'warn' ? `<span style="color:var(--rev)">${ic('warn', 20)}</span>` : v.ic === 'ok' ? `<span style="color:var(--ok)">${ic('checks', 20)}</span>` : `<span style="color:var(--run)">${ic('spin', 20)}</span>`;
    const confirm = v.ready ? nav('btn p', 's08', 'Confirm') : tg('btn off', 'Confirm', ' aria-disabled="true"');
    return `<div class="status"><div class="st">${lead}${v.text}</div>${cs ? `<div class="counts">${cs}${res}</div>` : ''}${v.why ? `<div class="why">${ic('lock', 14)}${v.why}</div>` : ''}
<div class="tools ${v.why ? '' : 'x'}" style="${v.why ? '' : 'margin-left:auto'}">${tg('', ic('refresh', 18), ' aria-label="Refresh"')}${tg('', ic('help', 18), ' aria-label="Help"')}${confirm}</div></div>`;
  };
  const SR = {
    s01: { ic: 'warn', text: 'Needs your review', counts: 'review', why: 'Confirm is off until every check is accepted or decided' },
    s05: { ic: 'run', text: 'Waiting on 2 checks', counts: 'waiting', why: 'Confirm is off while 2 checks are open', result: true },
    s07: { ic: 'ok', text: 'Ready to confirm', counts: 'ready', why: null, ready: true, result: true },
  };

  const rowsWrap = (...r) => `<div class="rows">${r.join('')}</div>`;

  // source chips
  const SRCC = {
    registry: () => nav('src', 's03b', `${ic('build', 12)}<b>Company registry</b><span>read ${D.day}</span>`),
    site: () => nav('src', 's03', `${ic('globe', 12)}<b>Company website</b><span>read ${D.day}</span>`),
    domain: () => nav('src', 's03c', `${ic('dns', 12)}<b>Domain record</b><span>read ${D.day}</span>`),
    none: () => `<span class="src none">${ic('unlink', 12)}No source, inferred from the website text</span>`,
  };
  const differs = (n) => `<span class="chip rev">${ic('neq', 12)}Differs</span><span class="pairrow"><span class="pair">${n}</span><span style="font-size:11px;color:var(--rev);font-weight:500">Pair ${n}</span></span>`;
  const matches = () => `<span class="chip ok">${ic('check', 12)}Matches</span>`;

  const evidence = (withAct) => `<div class="whystrip">${ic('info', 16)}<div><b>Why 62%</b><ol><li>The website describes payment services for online gaming. The customer says it sells coffee wholesale.</li><li>The domain was registered ${D.domainGap} days before the application, but the customer says it has traded since June 2023.</li></ol></div></div>
<div class="cmp">
<div class="lab">User-provided</div><div class="lab">Agent-inferred</div>
<div class="cell l"><div class="k">Description</div>${D.said}<div class="tags">${differs(1)}</div></div>
<div class="cell r"><div class="k">Description</div>${D.found}<div class="tags">${SRCC.site()}${differs(1)}</div></div>
<div class="cell l"><div class="k">Industry codes</div>${D.sic1}<div class="tags">${matches()}</div></div>
<div class="cell r"><div class="k">Industry codes</div>${D.sic1}<div class="tags">${SRCC.registry()}${matches()}</div><div style="margin-top:12px">${D.sic2}</div><div class="tags">${SRCC.none()}</div></div>
<div class="cell l"><div class="k">Trading since</div>June 2023<div class="tags">${differs(2)}</div></div>
<div class="cell r"><div class="k">Domain registration</div>First registered ${D.domainReg}<br>Last updated ${D.domainUpd}<div class="tags">${SRCC.domain()}${differs(2)}</div></div>
</div>
${withAct ? `<div class="act">${nav('btn o', 's04', `${ic('user', 14)}Decide on this check`)}<span>Accept, reject or ask the customer for more. Your decision is saved beside the agent result.</span></div>` : ''}`;

  // ---------- screens: each returns the html of the whole screen. o: { motion, staticMode } ----------
  const S = {};

  S.s01 = () => chrome(profileHead({ profile: null, docs: null, ...LOG }), `${statusRow(SR.s01)}${rowsWrap(ROW.inc(), ROW.biz(), ROW.own(), ROW.docsRun(), ROW.sancFail())}`, D.cust.name);

  // s02 and the panels share one body. In static mode the panel screens leave out the "Decide" line to match the picture.
  const s02rows = (withAct, goRow) => rowsWrap(ROW.inc(), ROW.biz({ go: goRow, open: evidence(withAct) }), ROW.own(), ROW.docsRun({ go: null }), ROW.sancFail({ go: null }));
  S.s02 = () => chrome(profileHead({ profile: null, docs: null, ...LOG }), `${statusRow(SR.s01)}${s02rows(true, 's01')}`, D.cust.name);

  // s03, s03b, s03c: one side panel, three sources
  const SOURCES = {
    site: {
      title: 'Company website', ic: 'globe', addr: D.urls.site, at: '09:40:25', used: 'Business activities, Description (agent-inferred)', pages: 'Page 1 of 4 read',
      body: `<h3>Tamarind Row</h3><div style="color:var(--mute);margin-bottom:12px">Home    Services    Partners    Contact</div>
<div style="font-weight:500;color:var(--ink);margin-bottom:4px">Payments built for gaming operators</div>
<span class="hl">Tamarind Row provides deposit and withdrawal processing for online gaming platforms.</span> Settlement in one working day. Fraud tools are included. Talk to our partnerships team about going live.
<div style="margin-top:12px;color:var(--sub)">Contact: partners@tamarindrow.example</div>`,
      note: 'Searched all 4 pages read for "coffee" and "wholesale". Found on 0 pages.', used_line: 'The sentence the agent used',
    },
    registry: {
      title: 'Company registry', ic: 'build', addr: D.urls.registry, at: '09:40:08', used: 'Business activities (Industry codes), Incorporation, Ownership', pages: 'Registry record',
      body: `<h3>TAMARIND ROW TRADING LTD</h3>
<div class="rrow"><span>Company number</span>${D.cust.num}</div><div class="rrow"><span>Status</span>Active</div><div class="rrow"><span>Incorporated on</span>${D.cust.inc}</div><div class="rrow"><span>Type</span>Private limited company</div>
<div class="rrow hl2"><span>Nature of business</span><i class="hl">SIC 46370 - Wholesale of coffee, tea, cocoa and spices</i></div>
<div class="rrow"><span>Persons with significant control</span>${D.owners[0][0]} ${D.owners[0][1]}, ${D.owners[1][0]} ${D.owners[1][1]}</div>`,
      note: 'The code on the record is the one the customer gave. It does not say what the website sells.', used_line: 'The line the agent used',
    },
    domain: {
      title: 'Domain record', ic: 'dns', addr: D.urls.domain, at: '09:40:27', used: 'Business activities, Domain registration', pages: 'Domain record',
      body: `<h3>${D.cust.domain}</h3>
<div class="rrow hl2"><span>First registered</span><i class="hl">${D.domainReg}</i></div><div class="rrow"><span>Last updated</span>${D.domainUpd}</div><div class="rrow"><span>Expires</span>Sun 8 Nov 2027</div><div class="rrow"><span>Registrar</span>Example Registrar Ltd</div><div class="rrow"><span>Name servers</span>ns1.dns.example, ns2.dns.example</div>`,
      note: `The domain was registered ${D.domainGap} days before the application on ${D.day}.`, used_line: 'The line the agent used',
    },
  };
  const drawer = (k) => {
    const x = SOURCES[k];
    return `<div class="scrim" data-act="nav" data-to="s02" aria-hidden="true"></div><div class="drawer" role="dialog" aria-modal="true" aria-labelledby="drw-h" tabindex="-1">
<div class="dh"><span class="chip mute">${ic(x.ic, 12)}Source</span>${nav('btn g sm', 's02', `${ic('x', 16)}Close`)}</div>
<h2 id="drw-h">${x.title}</h2>
<div class="kv"><div class="k">Address</div><div class="v mono">${x.addr}</div><div class="k">Captured</div><div class="v">${D.day} ${x.at}</div><div class="k">Read by</div><div class="v">${D.agent}</div><div class="k">Used for</div><div class="v">${x.used}</div></div>
<div class="legend"><i></i>${x.used_line}</div>
<div class="paper"><div class="u"><span>Captured text</span><span>${x.pages}</span></div>${x.body}</div>
<div class="fhelp" style="margin-top:0">${ic('info', 14)}${x.note}</div>
<div style="margin-top:auto;display:flex;gap:12px;justify-content:space-between;align-items:center">${tg('btn o', `${ic('ext', 14)}Open the original`)}${nav('btn p', 's02', 'Back to the check')}</div>
</div>`;
  };
  const panel = (k) => (o) => chrome(profileHead({ profile: null, docs: null, ...LOG }), `${statusRow(SR.s01)}${s02rows(!o.staticMode, 's01')}`, D.cust.name, { inert: true }) + drawer(k);
  S.s03 = panel('site');
  S.s03b = panel('registry');
  S.s03c = panel('domain');

  // s04 / s04b
  const decision = (err, o) => {
    const idle = err && o.motion; // before the reason arrives, Save is held back
    const save = nav(`btn p${idle ? ' idle' : ''}`, err ? 's05' : 's04b', 'Save decision', idle ? ' aria-disabled="true" data-idle="1"' : '');
    return `<div class="dec"><h3>Your decision on Business activities</h3>
<div class="opts">${tg('opt', `<span class="rad"></span>${ic('check', 16)}Accept`, ' aria-pressed="false"')}${tg('opt on', `<span class="rad"></span>${ic('x', 16)}Reject`, ' aria-pressed="true"')}${tg('opt', `<span class="rad"></span>${ic('msg', 16)}Ask the customer for more`, ' aria-pressed="false"')}</div>
<div class="fld"><label>Reason <span>Required</span></label><div class="ta ${err ? 'err' : ''}" id="reason">${err ? '' : 'Say why you agree or disagree with the agent'}</div>${err ? `<div class="ferr" id="reason-note">${ic('warn', 14)}Add a reason before you save. It goes to the audit log.</div>` : `<div class="fhelp">${ic('lock', 14)}Your decision and reason go to the audit log with your name and the time. The agent result stays in the record.</div>`}</div>
<div class="foot">${nav('btn g', 's02', 'Cancel')}${save}</div></div>`;
  };
  const decBody = (err, o) => `<div class="sumline">${ic('list', 14)}3 sources read, 2 differences found. ${nav('lk', 's02', 'Show the evidence')}</div><div style="margin-top:16px">${decision(err, o)}</div>`;
  const s04 = (err) => (o) => chrome(profileHead({ profile: null, docs: null, log: null }), `${statusRow(SR.s01)}${rowsWrap(ROW.inc(), ROW.biz({ go: null, nonext: true, open: decBody(err, o) }), ROW.own(), ROW.docsRun({ go: null }), ROW.sancFail({ go: null }))}`, D.cust.name);
  S.s04 = s04(false);
  S.s04b = s04(true);

  S.s05 = () => chrome(profileHead({ profile: null, docs: null, ...LOG }), `${statusRow(SR.s05)}${rowsWrap(ROW.inc(), bizDecidedRow(), ROW.own(), ROW.docsRun(), ROW.sancFail())}`, D.cust.name);

  // s06
  const docsOpen = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:32px"><div><div class="failbox" style="grid-template-columns:1fr"><div><h4>Reading 3 documents</h4><p>Started ${D.t.start.slice(0, 5)}. Each document is read for names, addresses and dates, then compared with the registry record.</p></div></div>
<div style="margin-top:12px">${D.docs.map(([n, s]) => `<div class="drow">${ic('file', 14)}<span class="nmf">${n}</span><span class="chip ${s === 'Read' ? 'ok' : s === 'Reading' ? 'run' : 'mute'}">${ic(s === 'Read' ? 'check' : s === 'Reading' ? 'spin' : 'clock', 12)}${s}</span></div>`).join('')}</div></div>
<div><h4 style="font-size:11px;font-weight:600;color:var(--sub);margin-bottom:8px">What it will say</h4><div class="sk" style="width:90%"></div><div class="sk" style="width:70%;margin-top:8px"></div><div class="sk" style="width:80%;margin-top:8px"></div><div class="sk" style="width:45%;margin-top:8px"></div>
<div class="fhelp" style="margin-top:16px">${ic('info', 14)}Confirm stays off until this check finishes.</div></div></div>`;
  const sancOpen = `<div class="failbox"><div><h4>What failed</h4><p>The sanctions screening provider did not respond after 30 seconds. Tried once at 09:40. No result was recorded, so none is shown as clear.</p></div>
<div><h4>What it blocks</h4><p>The profile cannot be confirmed without this check. Confirm stays off until it is accepted.</p></div></div>
<div class="act">${nav('btn p', 's07', `${ic('refresh', 14)}Retry`)}<span>The retry is written to the audit log with your name.</span></div>`;
  S.s06 = () => chrome(profileHead({ profile: null, docs: null, ...LOG }), `${statusRow(SR.s05)}${rowsWrap(ROW.inc(), bizDecidedRow(), ROW.own(), ROW.docsRun({ go: null, open: docsOpen }), ROW.sancFail({ go: null, open: sancOpen }))}`, D.cust.name);

  S.s07 = () => chrome(profileHead({ profile: null, docs: null, ...LOG }), `${statusRow(SR.s07)}${rowsWrap(ROW.inc(), bizDecidedRow(), ROW.own(), ROW.docsOk(), ROW.sancOk())}`, D.cust.name);

  // s08
  const ag = (t, ev, sub) => `<div class="le"><div class="tm">${t}</div><div><span class="who ag"><span class="av2">${ic('bot', 14)}</span>${D.agent}</span></div><div class="ev">${ev}${sub ? `<small>${sub}</small>` : ''}</div></div>`;
  const me = (t, ev, sub) => `<div class="le me"><div class="tm">${t}</div><div><span class="who me2"><span class="av2">${D.me.ini}</span>${D.me.name}</span></div><div class="ev">${ev}${sub ? `<small>${sub}</small>` : ''}</div></div>`;
  S.s08 = () => chrome(head(D.cust.name, `Created today by ${D.me.first}`, 'Audit log', { profile: { profile: true }, docs: null, log: null }), `<div class="logtop"><span>14 entries on ${D.day}, oldest first</span><span class="key"><span><i style="background:var(--well);border:1px solid var(--line2)"></i>Agent</span><span><i style="background:var(--teal)"></i>Analyst</span></span></div>
<div class="log"><div class="lh"><div>Time</div><div>Who</div><div>What happened</div></div>
${ag(D.t.start, 'Run started', `${D.flow}, application received`)}
${ag('09:40:08', 'Source captured: Company registry', `<span class="mono">${D.urls.registry}</span>`)}
${ag('09:40:09', `Incorporation: Accepted, ${sc.inc}%`, 'Uses the registry capture')}
${ag('09:40:21', `Ownership: Accepted, ${sc.own}%`, 'Uses the registry capture')}
${ag('09:40:25', 'Source captured: Company website', `<span class="mono">${D.urls.site}</span>`)}
${ag('09:40:27', 'Source captured: Domain record', `<span class="mono">${D.urls.domain}</span>`)}
${ag('09:40:34', `Business activities: Needs review, ${sc.biz}%`, 'Website and customer description differ. Domain registered 19 days before the application.')}
${ag('09:40:36', 'Sanctions screening: Could not run', 'The provider did not respond after 30 seconds')}
${ag('09:40:37', 'Documents: Running', 'Reading 3 documents')}
${me(`${D.t.decided}:18`, 'Rejected Business activities', `Reason: ${D.reason} Agent result kept: Needs review, ${sc.biz}%.`)}
${me(`${D.t.retry}:05`, 'Retried Sanctions screening')}
${ag(`${D.t.retry}:11`, `Sanctions screening: Accepted, ${sc.sanc}%`, 'No matches for the company or its 2 owners')}
${ag('09:47:12', `Documents: Accepted, ${sc.docs}%`, 'All 3 documents read')}
${me(`${D.t.confirm}:30`, 'Confirmed the profile as Rejected', '4 checks accepted, 1 rejected by the analyst. Result: Rejected.')}
</div>`, D.cust.name);

  // s09: another customer, reached only by a jump from the page
  S.s09 = () => chrome(head(D.other.name, `Created today by ${D.me.first}`, 'Documents', { profile: { to: 's01' }, docs: null, log: { to: 's08' } }), `<div class="dochead"><h3>Documents</h3></div>
<div class="empty"><div class="ico">${ic('inbox', 28)}</div><h3>No documents yet</h3><p>Documents appear here when the customer uploads them in the onboarding form or when you ask for more on a check.</p></div>`, D.other.name);

  // ---------- state machine (pure) ----------
  // state: { screen, history[] }. The screens carry their own state in order, so no flags are needed.
  const SCREENS = ['s01', 's02', 's03', 's03b', 's03c', 's04', 's04b', 's05', 's06', 's07', 's08', 's09'];
  const PANELS = ['s03', 's03b', 's03c'];
  const PROFILE = ['s01', 's05', 's07']; // before the decision, after it, after the retry
  // what a click on the page may open from each screen
  const NAV = {
    s01: ['s02', 's06', 's08'],
    s02: ['s03', 's03b', 's03c', 's01', 's04', 's08'],
    s03: ['s02'], s03b: ['s02'], s03c: ['s02'],
    s04: ['s02', 's04b'],
    s04b: ['s02', 's05'],
    s05: ['s06', 's08'],
    s06: ['s07', 's08'],
    s07: ['s08'],
    s08: [],
    s09: ['s01', 's08'],
  };
  const initial = () => ({ screen: 's01', history: [] });
  const preset = (id) => (SCREENS.indexOf(id) < 0 ? null : { screen: id, history: id === 's01' ? [] : ['s01'] });
  const canGoBack = (s) => s.history.length > 0 || s.screen !== 's01';
  // the latest profile screen the person reached, worked out from the history. With none, the run is over, so s07.
  const profileOf = (history) => {
    for (let i = history.length - 1; i >= 0; i--) if (PROFILE.indexOf(history[i]) >= 0) return history[i];
    return 's07';
  };

  function next(s, a) {
    if (!a || typeof a !== 'object' || !s) return s;
    switch (a.type) {
      case 'nav':
        if (!NAV[s.screen] || NAV[s.screen].indexOf(a.to) < 0) return s;
        return { screen: a.to, history: s.history.concat(s.screen) };
      case 'profile': // the Profile tab on the audit log
        if (s.screen !== 's08') return s;
        return { screen: profileOf(s.history), history: s.history.concat('s08') };
      case 'go': {
        if (SCREENS.indexOf(a.screen) < 0 || a.screen === s.screen) return s;
        // a jump to the audit log from the untouched start leaves no profile screen behind, so Profile returns to s07
        if (a.screen === 's08' && s.history.length === 0) return { screen: 's08', history: [] };
        return { screen: a.screen, history: s.history.concat(s.screen) };
      }
      case 'back': {
        if (!s.history.length) return s.screen === 's01' ? s : { screen: 's01', history: [] };
        return { screen: s.history[s.history.length - 1], history: s.history.slice(0, -1) };
      }
      case 'restart': return initial();
      default: return s;
    }
  }

  // ---------- rendering ----------
  function renderScreen(s, o) {
    return S[s.screen](o || {}) + '<div class="sbar" aria-hidden="true"><i></i></div>';
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, canGoBack, profileOf, SCREENS, PANELS, NAV, HEIGHTS, D };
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

  let st = preset(params.get('screen') || 's01') || initial();
  let toastTimer = 0;
  let reasonTimer = 0;

  const designH = () => (staticMode ? HEIGHTS[st.screen] : 900);
  const cardOf = (el) => el.querySelector('.card');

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
    const card = cardOf(view);
    const bar = view.querySelector('.sbar');
    if (!card || !bar) return;
    const over = card.scrollHeight - card.clientHeight;
    if (over <= 1) { bar.classList.remove('on'); return; }
    bar.classList.add('on');
    const track = bar.clientHeight;
    const th = Math.max(40, track * card.clientHeight / card.scrollHeight);
    const i = bar.firstChild;
    i.style.height = th + 'px';
    i.style.top = (card.scrollTop / over) * (track - th) + 'px';
  }

  const isPanelPair = (a, b) => (a === 's02' && PANELS.indexOf(b) >= 0) || (b === 's02' && PANELS.indexOf(a) >= 0);

  // the reason arrives in the box on s04b, the error clears, Save becomes the main action
  function arriveReason() {
    const ta = view.querySelector('#reason');
    const note = view.querySelector('#reason-note');
    const save = view.querySelector('[data-idle]');
    if (!ta || !note || !save) return;
    ta.className = 'ta val reason-in';
    ta.textContent = D.reason;
    note.className = 'fhelp reason-in';
    note.innerHTML = `${ic('lock', 14)}Your decision and reason go to the audit log with your name and the time. The agent result stays in the record.`;
    note.removeAttribute('id');
    save.classList.remove('idle');
    save.removeAttribute('aria-disabled');
    save.removeAttribute('data-idle');
  }

  // prev: the screen before the change (or null). Cross-fades from a copy of the old screen and plays the arrival motion.
  function paint(prev, focusMode) {
    const changed = !!prev && prev !== st.screen;
    const motion = !noMotion();
    const ae = doc.activeElement;
    const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act ? '[data-act="' + ae.dataset.act + '"]' + (ae.dataset.to ? '[data-to="' + ae.dataset.to + '"]' : '') : '';
    const keepScroll = changed && isPanelPair(prev, st.screen);
    const oldCard = view.firstChild ? cardOf(view) : null;
    const oldTop = oldCard ? oldCard.scrollTop : 0;
    if (reasonTimer) { win.clearTimeout(reasonTimer); reasonTimer = 0; }
    // opening a panel keeps the page behind it as it is, so only closing it needs the fade
    const fade = changed && motion && view.firstChild && !(isPanelPair(prev, st.screen) && PANELS.indexOf(st.screen) >= 0);
    let ghost = null;
    if (fade) {
      ghost = doc.createElement('div');
      ghost.className = 'scr ghost' + (view.classList.contains('has-panel') ? ' has-panel' : '');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      ghost.innerHTML = view.innerHTML;
      const gCard = cardOf(ghost);
      if (gCard) gCard.scrollTop = oldTop;
    }
    view.className = 'scr on-' + st.screen + (PANELS.indexOf(st.screen) >= 0 ? ' has-panel' : '');
    view.setAttribute('data-screen', st.screen);
    rootEl.style.setProperty('--sh', designH() + 'px');
    view.innerHTML = renderScreen(st, { motion, staticMode });
    if (changed && motion) { void view.offsetWidth; view.classList.add('a-screen'); }
    if (ghost) {
      scaler.insertBefore(ghost, ptoast);
      win.setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 220);
    }
    fit();
    const card = cardOf(view);
    if (card) {
      card.scrollTop = keepScroll ? oldTop : 0;
      card.addEventListener('scroll', updateBar, { passive: true });
    }
    updateBar();
    if (st.screen === 's04b' && motion) reasonTimer = win.setTimeout(() => { reasonTimer = 0; arriveReason(); }, 600);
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
    paint(prev.screen, user ? (changed ? 'move' : 'keep') : '');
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
    if (!t || !view.contains(t) || t.closest('[inert]')) return;
    const a = t.dataset.act;
    if (a === 'toast') showToast();
    else if (t.getAttribute('aria-disabled') === 'true') return;
    else dispatch({ type: a, to: t.dataset.to }, true);
  });

  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && PANELS.indexOf(st.screen) >= 0) {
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
  paint(null, '');
  post();
})(typeof window !== 'undefined' ? window : globalThis);
