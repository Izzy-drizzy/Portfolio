/* Concept prototype: "Abandon feature" in Pipelines. Unsolicited concept, not affiliated with Gearset.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data (one place, all made up) ----------
  const D = {
    pipeline: 'Brightwave Salesforce',
    envs: {
      INT: { login: 'int-pipelines@brightwave.example', branch: 'INT' },
      UAT: { login: 'uat-pipelines@brightwave.example', branch: 'UAT' },
      Prod: { login: 'prod-pipelines@brightwave.example', branch: 'main' },
    },
    f: {
      name: 'Loyalty tier on Account', num: 214, branch: 'feature/loyalty-tier', promo: 'gs-pipeline/loyalty-tier_-_Prod',
      ticket: 'LOY-482', by: 'Priya Raman', ini: 'PR', opened: '9 Nov 2026', int: '12 Nov 2026', uat: '16 Nov 2026',
      starter: 'Mara Okafor', started: '23 Nov 2026', uatDone: '24 Nov 2026', sandbox: 'dev-priya-loyalty',
      removalNum: 221, removalBranch: 'fix/remove-loyalty-tier',
    },
    g: { name: 'Case escalation rules', num: 209, branch: 'feature/case-escalation', ticket: 'SUP-1190', by: 'Tomasz Wrona', ini: 'TW', opened: '4 Nov 2026', removalNum: 220, started: '23 Nov 2026' },
    never: { name: 'Renewal reminders', num: 218, branch: 'feature/renewal-reminders', by: 'Sam Whitcombe', ini: 'SW', opened: '20 Nov 2026' },
    inRel: { name: 'Partner portal links', num: 216, branch: 'feature/partner-links', by: 'Aiko Brandt', ini: 'AB', opened: '17 Nov 2026', release: 'Release-2026-12-03', relNum: 217, relBy: 'Mara Okafor', relOpened: '18 Nov 2026' },
    deleted: [
      ['Custom field', 'Account.Loyalty_Tier__c'], ['Custom field', 'Account.Loyalty_Points__c'], ['Custom field', 'Account.Tier_Updated_On__c'],
      ['Apex class', 'LoyaltyTierService'], ['Apex class', 'LoyaltyTierServiceTest'], ['Flow', 'Loyalty_Tier_Recalculate'],
      ['Lightning web component', 'loyaltyTierBadge'], ['Permission set', 'Loyalty_Tier_Viewer'],
    ],
    restored: [
      ['Page layout', 'Account-Account Layout'], ['Lightning page', 'Account_Record_Page'], ['Apex trigger', 'AccountTrigger'],
      ['Apex class', 'AccountTriggerHandler'], ['Profile', 'Sales_Standard'],
    ],
    manual: ['Record type', 'Account.Loyalty_Member'],
  };

  // ---------- icons (drawn for the static build) ----------
  const P = {
    pr: '<circle cx="6" cy="6" r="2.200"/><circle cx="6" cy="18" r="2.200"/><circle cx="18" cy="18" r="2.200"/><path d="M6 8.200v7.600M18 15.800V9a3 3 0 0 0-3-3h-2.500M14.500 3.800 12.300 6l2.200 2.200"/>',
    branch: '<circle cx="6" cy="5.500" r="2.200"/><circle cx="6" cy="18.500" r="2.200"/><circle cx="18" cy="8.500" r="2.200"/><path d="M6 7.700v8.600M18 10.700c0 4.500-5 4.800-11 6.500"/>',
    cloud: '<path d="M7 18h10.300a4 4 0 0 0 .5-7.900A5.600 5.600 0 0 0 7.200 9.300 4.400 4.400 0 0 0 7 18z"/>',
    warn: '<path d="M12 4 2.500 20h19z"/><path d="M12 10v4.500M12 17.300v.1"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    x: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
    chevd: '<path d="m7 10 5 5 5-5"/>', chevu: '<path d="m7 14 5-5 5 5"/>', chevl: '<path d="m14 7-5 5 5 5"/>', chevr: '<path d="m10 7 5 5-5 5"/>',
    cog: '<path d="M12.220 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.730.73l-.22.38a2 2 0 0 0 .73 2.730l.15.1a2 2 0 0 1 1 1.720v.51a2 2 0 0 1-1 1.740l-.15.09a2 2 0 0 0-.73 2.730l.22.38a2 2 0 0 0 2.730.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.730V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.730l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.730-.73l.22-.39a2 2 0 0 0-.73-2.730l-.15-.08a2 2 0 0 1-1-1.740v-.5a2 2 0 0 1 1-1.740l.15-.09a2 2 0 0 0 .73-2.730l-.22-.38a2 2 0 0 0-2.730-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.730V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    feat: '<path d="M7 4h10v16l-5-4-5 4z"/>',
    rel: '<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/>',
    env: '<circle cx="6" cy="12" r="2.200"/><circle cx="18" cy="6" r="2.200"/><circle cx="18" cy="18" r="2.200"/><path d="M8.200 12h3.300l4.400-5M11.500 12l4.400 5"/>',
    perf: '<rect x="3.500" y="3.500" width="17" height="17" rx="2"/><path d="M8 17v-5M12 17V8M16 17v-3"/>',
    bin: '<path d="M4.500 7h15M9 7V4.500h6V7M6.500 7l1 13h9l1-13M10 11v6M14 11v6"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5.500H4.500V6H10"/>',
    dots: '<circle cx="12" cy="5.500" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="12" cy="18.500" r="1.300"/>',
    arrowr: '<path d="M4 12h15M14 7l5 5-5 5"/>',
    menu: '<path d="M4 6.500h16M4 12h16M4 17.500h16"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    swap: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
    rocket: '<path d="M12 3c3.500 2 5 5.500 5 9l-2.500 3h-5L7 12c0-3.500 1.500-7 5-9z"/><circle cx="12" cy="10" r="1.500"/><path d="M9.500 15 8 19M14.500 15 16 19"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.800v.1"/>',
    ticket: '<path d="M4 8a2 2 0 0 0 0 4v3.500h16V12a2 2 0 0 1 0-4V4.500H4z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
  };
  const ic = (n, s = 14, extra = '') =>
    `<svg class="ic ${extra}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n].replace(/(\d)\.(\d)00/g, '$1.$2')}</svg>`;
  const okc = (s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#2fb36d"/><path d="m6.800 12.500 3.700 3.700 6.800-7.200" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  // ---------- parts (the things a person clicks are real buttons; data-act says what they do) ----------
  const btn = (cls, act, inner, extra = '') => `<button type="button" class="${cls}" data-act="${act}"${extra}>${inner}</button>`;
  const navb = (cls, to, inner, extra = '') => btn(cls, 'nav', inner, ` data-to="${to}"${extra}`);
  const tg = (inner, cls, extra = '') => btn(cls, 'toast', inner, extra);
  const NB = ' ';

  const chrome = (tab, inner, opts = {}) => `
<div class="top"><div class="tl">${tg(ic('menu', 16), '', ' aria-label="Main menu"')}<span class="sep"></span><span>CONTINUOUS DELIVERY</span></div>
<div class="tabs">${tg('PIPELINES', 'tb on')}${tg('CI JOBS', 'tb')}</div>
<div class="rt">${tg(ic('user', 15), '', ' aria-label="Profile"')}${tg('MO', 'orb', ' aria-label="Account menu"')}</div></div>
${opts.banner || ''}
<div class="sub">${tg(`<span>${D.pipeline}</span>${ic('chevd', 13)}`, 'sel')}${tg(ic('cog', 17), 'cog', ' aria-label="Pipeline settings"')}<span class="vs"></span>
${navb('stab' + (tab === 'env' ? ' on' : ''), 'r01', `${ic('env', 14)}Environments`)}${navb('stab' + (tab === 'feat' ? ' on' : ''), 's01', `${ic('rel', 14)}Features`)}
${tg(`${ic('perf', 14)}Performance`, 'perf')}</div>
<div class="body" ${opts.bodyTop ? `style="top:${opts.bodyTop}px"` : ''}>${inner}</div>`;

  const lnav = (active, counts) => `
<div class="lnav">${tg(ic('chevl', 11), 'coll', ' aria-label="Collapse menu"')}
${tg(`${ic('feat', 14)}Features<span class="n">${counts[0]}</span>`, 'it ' + (active === 'all' ? 'on' : ''))}
${tg(`${ic('pr', 14)}Open features<span class="n">${counts[1]}</span>`, 'it ' + (active === 'open' ? 'on' : ''))}
${tg(`${ic('rel', 14)}Releases<span class="n">${counts[2]}</span>`, 'it ' + (active === 'rel' ? 'on' : ''))}
<div class="sv">My saved views</div>
<div class="card"><b>My Saved Views</b>Save the views you use the most so you're not rebuilding filters each visit. These are not team-shared.</div></div>`;

  const filters = () => `
${tg(`${ic('search', 14)}Search features...`, 'search', ' style="width:100%"')}
<div class="filters"><span class="lab">Filter by</span>
${tg(`${ic('rocket', 14)}Status ${ic('chevd', 10)}`, 'f')}${tg(`${ic('cloud', 14)}Environment ${ic('chevd', 10)}`, 'f')}
${tg(`${ic('user', 14)}User ${ic('chevd', 10)}`, 'f')}${tg(`${ic('clock', 14)}Age ${ic('chevd', 10)}`, 'f')}${tg(`${ic('swap', 14)}Type ${ic('chevd', 10)}`, 'f')}
<span class="sort">Sort by ${tg(`Newest ${ic('chevd', 10)}`, 'sb')}</span></div>`;

  const nextPill = (env, kind = 'rd') => `<span class="nx">Next: <span class="pill ${kind}">${env} ${kind === 'rd' ? ic('x', 10) : kind === 'am' ? ic('warn', 11) : ''}</span></span>`;
  const item = (o) => `
<div class="fi ${o.cls || ''}"><div class="av">${o.ini}</div><div style="flex:1;min-width:0">
${o.tag ? `<div class="tag">${ic('rel', 12)}${o.tag}</div>` : ''}
<div class="t">${o.go ? navb('fi-open', o.go, o.name) : tg(o.name, 'fi-open')} <span>#${o.num}</span></div><div class="m">${o.meta}</div>
${(o.lines || []).map((l) => `<div class="iss ${l[0]}">${ic(l[0] === 'bad' ? 'x' : l[0] === 'w' ? 'warn' : l[0] === 'ok' ? 'check' : 'info', 12)}${l[1]}</div>`).join('')}
</div>${o.next || ''}</div>`;

  const sec = (label, right = '') => tg(`${label}<span class="r">${right}</span>`, 'sec');
  const secOpen = (label, right, body) => `<div class="sec open">${tg(`${label}<span class="r" style="margin-left:auto;display:flex;gap:10px;align-items:center">${right}</span>`, 'hd')}<div class="bd">${body}</div></div>`;
  const addStep = tg(ic('plus', 11) + 'Add step', 'link');
  const okk = `<span class="okk">${ic('check', 15)}</span>`;
  const cv = ic('chevd', 13);
  const cu = ic('chevu', 13);

  // menu: pass the menu markup in o.menu; the dots button toggles it
  const panel = (o) => `
<div class="panel"><div class="xrow">${tg(ic('x', 14), '', ' aria-label="Close panel"')}</div>
<div class="ph"><div class="ti">${ic('pr', 15)}<span>${o.title}</span></div>
<div class="br">${o.promo}<br>(${o.branch})</div>
<div class="acts">${tg(ic('bin', 15), 'bin', ' aria-label="Delete pull request"')}${tg(ic('ext', 15), '', ' aria-label="Open in Git"')}${o.dots ? btn('', 'menu', ic('dots', 16), ` aria-label="More actions" aria-haspopup="menu" aria-expanded="${o.menu ? 'true' : 'false'}"`) : '<span></span>'}</div></div>
${o.menu || ''}${o.banner}
${o.secs}</div>`;

  const bigPanelSecs = (o = {}) => `
${secOpen('Pre-deployment steps', `<span class="cnt">0</span>${cu}`, addStep)}
${sec('Merge checks', okk + cv)}${sec('Metadata validation', okk + cv)}${sec('Testing', okk + cv)}${sec('Automated Code Review', cv)}${sec('Reviewers and other checks', okk + cv)}${sec('Post-deployment steps', `<span class="cnt">0</span>${cv}`)}
${secOpen('Tickets', `<span class="cnt">1</span>${cu}`, `<span class="tkt">${ic('ticket', 14)}${o.ticket || D.f.ticket} <span style="color:var(--sub)">${o.tname || D.f.name}</span></span>`)}`;

  const fListBase = (sel, extra = {}) => {
    const f = D.f, g = D.g, n = D.never, r = D.inRel;
    return [
      item({ ini: n.ini, name: n.name, num: n.num, meta: `Opened ${n.opened} by ${n.by}`, lines: [['w', 'Validation pending']], next: nextPill('INT', 'am'), go: extra.goNever }),
      item({ ini: 'MO', tag: 'Release', name: D.inRel.release, num: r.relNum, meta: `Opened ${r.relOpened} by ${r.relBy}`, next: nextPill('UAT', 'am') }),
      item({ ini: r.ini, name: r.name, num: r.num, meta: `Opened ${r.opened} by ${r.by}`, lines: [['i', `Part of ${r.release}`]], next: nextPill('UAT', 'am'), go: extra.goRel }),
      item({ ini: f.ini, name: f.name, num: f.num, meta: `Opened ${f.opened} by ${f.by}`, lines: [['ok', 'Ready to promote']], next: nextPill('Prod', 'am'), cls: sel === 'f' ? 'on' : '' }),
      item({ ini: g.ini, name: g.name, num: g.num, meta: `Opened ${g.opened} by ${g.by}`, lines: [['ok', 'Ready to promote']], next: nextPill('Prod', 'am') }),
      item({ ini: 'RM', name: 'Address cleanup job', num: 207, meta: 'Opened 2 Nov 2026 by Ravi Menon', lines: [['w', '1 pre-deployment step incomplete']], next: nextPill('UAT', 'am') }),
      item({ ini: 'AB', name: 'Pricing rule fixes', num: 205, meta: 'Opened 28 Oct 2026 by Aiko Brandt', lines: [['ok', 'Ready to promote']], next: nextPill('INT', 'am') }),
    ];
  };

  const feat = (o) => chrome('feat', `${lnav('open', o.counts || [19, 7, 2])}
<div class="main"><div class="mh"><h1>Open features</h1>${tg('Add to release', 'btn-o')}</div>${filters()}<div class="list">${o.items.join('')}</div></div>${o.panel}${o.over || ''}`);

  const pillConn = (n, cls = '', first = false) => `<div class="conn ${first ? 'first' : ''}"><div class="cpill ${cls}"><div class="a">${ic('pr', 13)}${n}</div><div class="b">${ic('arrowr', 12)}</div></div></div>`;
  const ecard = (name, e, mark = '') => `<div class="ecard"><h3>${name}${okc(18)}</h3><div class="ln">${ic('cloud', 15)}${D.envs[name].login}</div><div class="ln">${ic('branch', 15)}${D.envs[name].branch}</div>${mark}</div>`;

  // page frame for the abandon screens
  const stepper = (i) => ['Where it is', 'What will be removed', 'Tell the team'].map((t, k) => `<div class="st ${k === i ? 'on' : k < i ? 'dn' : ''}"><span class="no">${k < i ? ic('check', 11) : k + 1}</span>${t}</div>${k < 2 ? '<span class="ln"></span>' : ''}`).join('');
  const pageFrame = (o) => `${lnav('open', o.counts || [19, 7, 2])}<div class="page">
<div class="crumbs">${navb('a', 's01', 'Open features')}${ic('chevr', 11)}<span>${o.crumb}</span>${ic('chevr', 11)}<b>${o.crumbLast}</b></div>
<div class="ph1"><div><h1>${o.h1}</h1><div class="sub2">${o.sub}</div></div></div>
${o.stepper != null ? `<div class="steps">${stepper(o.stepper)}</div>` : '<div style="height:16px"></div>'}
${o.content}</div>
<div class="foot">${o.footL ? `<span class="l">${o.footL}</span>` : ''}${o.foot}</div>`;
  const fsub = (ff, extra = '') => `<span class="mono">${ff.branch}</span> ${NB}·${NB} #${ff.num} opened ${ff.opened} by ${ff.by}${extra}`;

  // ---------- screens (state: s = { menu, comment, todos }) ----------
  const S = {};

  // r01: Environments tab
  S.r01 = () => chrome('env', `<div class="canvas"><div class="graph">${pillConn(2, '', true)}${ecard('INT')}${pillConn(3)}${ecard('UAT')}${pillConn(2)}${ecard('Prod')}</div></div>`);

  // s01: menu open, new item
  S.s01 = (s) => feat({
    items: fListBase('f', { goNever: 's08', goRel: 's09' }),
    panel: panel({
      title: D.f.name, promo: D.f.promo, branch: D.f.branch, dots: true,
      banner: `<div class="pban g">${ic('check', 15)}Ready to promote${tg('Promote changes', 'go')}</div>`, secs: bigPanelSecs(),
      menu: s.menu ? `<div class="menu" role="menu" style="right:12px;top:80px">${tg(`${ic('rel', 14)}Add to release`, 'mi', ' role="menuitem"')}<div class="sp"></div>${navb('mi new', 's02', `${ic('bin', 14)}Abandon feature`, ' role="menuitem"')}</div>` : '',
    }),
  });

  // s02: where the feature is
  S.s02 = () => {
    const f = D.f;
    return chrome('feat', pageFrame({
      crumb: `${f.name} #${f.num}`, crumbLast: 'Abandon feature', h1: `Abandon ${f.name}`, sub: fsub(f), stepper: 0,
      content: `<div style="display:flex;gap:20px;align-items:flex-start"><div style="flex:1.12">
<div class="box"><div class="bh">Where the feature is</div>
<div class="erow"><span class="en">INT</span><span class="dotc" style="background:#e0a21b"></span><div class="est">In INT<small>Promoted ${f.int} by ${f.by}</small></div></div>
<div class="erow"><span class="en">UAT</span><span class="dotc" style="background:#e0a21b"></span><div class="est">In UAT<small>Promoted ${f.uat} by ${f.by}</small></div></div>
<div class="erow"><span class="en">Prod</span><span class="dotc" style="background:#b8bfc9"></span><div class="est">Waiting in front of Prod<small>Not promoted</small></div></div></div>
<div class="note">${ic('warn', 16)}<div>Closing pull request #${f.num} would leave these changes in INT and UAT, and in their environment branches.</div></div>
<div class="note info" style="margin-top:10px">${ic('info', 16)}<div>All 3 commits were made in Gearset, so Gearset can undo them. It touches 14 components.</div></div></div>
<div style="flex:1"><div class="box"><div class="bh">What happens next</div><div class="plan">
<div class="pl"><span class="n">1</span>Gearset undoes the feature's 3 commits on ${f.branch}</div>
<div class="pl"><span class="n">2</span>Gearset opens a removal pull request</div>
<div class="pl"><span class="n">3</span>You promote it through INT and UAT with the usual checks</div>
<div class="pl"><span class="n">4</span>Gearset deletes pull request #${f.num} and its branch</div></div></div>
<div style="font-size:12px;color:var(--sub);margin-top:12px;line-height:1.5">Nothing is promoted without a passing validation, and nothing reaches Prod.</div></div></div>`,
      foot: `${navb('btn-g', 's01', 'Cancel')}${navb('btn-p', 's03', `Review what will be removed ${ic('arrowr', 14)}`)}`,
    }));
  };

  // s03: what will be removed
  const compRows = () => D.deleted.map((c) => `<div class="tr"><span class="c1">${c[0]}</span><span class="c2">${c[1]}</span><span class="c3"><span class="tg del">Deleted</span></span></div>`).join('') +
    D.restored.map((c) => `<div class="tr"><span class="c1">${c[0]}</span><span class="c2">${c[1]}</span><span class="c3"><span class="tg res">Put back to main</span></span></div>`).join('');
  const opt = (on, title, small, act) => btn('opt', act, `<span class="rad${on ? ' on' : ''}"></span><span style="display:block">${title}<small>${small}</small></span>`, ` role="radio" aria-checked="${on ? 'true' : 'false'}"`);
  S.s03 = () => {
    const f = D.f;
    return chrome('feat', pageFrame({
      crumb: `${f.name} #${f.num}`, crumbLast: 'Abandon feature', h1: 'What will be removed', sub: `${f.name} has 14 components. The removal handles 13 of them. One needs a person.`, stepper: 1,
      content: `<div style="display:flex;gap:20px;align-items:flex-start"><div class="box tbl" style="flex:1.2"><div class="bh">The removal handles these <span class="cnt">13</span></div>
<div class="tr h"><span class="c1">Type</span><span class="c2" style="font-family:Inter;font-size:11px">Component</span><span class="c3">What the removal does</span></div>${compRows()}</div>
<div style="flex:1"><div class="box" style="border-color:var(--amber-l)"><div class="bh" style="background:#fdf3e3;border-radius:8px 8px 0 0;border-color:var(--amber-l)">${ic('warn', 15)}Needs a person <span class="cnt" style="background:#f7e2b4;color:#6e4600">1</span></div>
<div style="padding:14px 18px 8px"><div style="font-size:11.5px;color:var(--sub)">${D.manual[0]}</div><div class="mono" style="font-size:12.5px;color:var(--ink);margin:3px 0 10px">${D.manual[1]}</div>
<div style="font-size:12.5px;line-height:1.55;color:var(--ink)">Salesforce does not delete record types through a deployment. It has to be removed by hand in these orgs.</div>
<div style="margin:12px 0 4px;display:flex;flex-direction:column;gap:8px">
<div class="row" style="gap:8px;font-size:12.5px;color:var(--ink)">${ic('cloud', 15)}<span>${D.envs.INT.login}</span><span style="margin-left:auto;color:var(--sub)">INT</span></div>
<div class="row" style="gap:8px;font-size:12.5px;color:var(--ink)">${ic('cloud', 15)}<span>${D.envs.UAT.login}</span><span style="margin-left:auto;color:var(--sub)">UAT</span></div></div></div>
<div style="border-top:1px solid var(--line);padding:12px 18px 10px"><div class="lbl" id="handle-h">How do you want to handle it</div>
<div role="radiogroup" aria-labelledby="handle-h">
${opt(true, 'I will remove it by hand', 'It will be listed as a job for a person when the removal finishes.', 'none')}
${opt(false, 'Add it as a pre-deployment step', 'A step on the removal pull request that someone ticks off before each promotion.', 'toast')}
${opt(false, 'Add it as a post-deployment step', 'A step that someone ticks off after each promotion.', 'toast')}</div></div></div></div></div>`,
      footL: 'The removal is a pull request. It goes through the same checks as any other.',
      foot: `${navb('btn-g', 's02', 'Back')}${navb('btn-p', 's04', `Continue ${ic('arrowr', 14)}`)}`,
    }));
  };

  // s04: tell the team and start
  S.s04 = (s) => {
    const f = D.f;
    const cbox = btn('opt', 'comment', `<span class="cbx${s.comment ? ' on' : ''}">${s.comment ? ic('check', 12) : ''}</span><span style="display:block">Post this comment on pull request #${f.num} and on ${f.ticket}<small>The ticket is linked to the pull request in Jira.</small></span>`, ` role="checkbox" aria-checked="${s.comment ? 'true' : 'false'}" style="padding-top:0"`);
    return chrome('feat', pageFrame({
      crumb: `${f.name} #${f.num}`, crumbLast: 'Abandon feature', h1: 'Tell the team and start', sub: 'Nobody should promote the feature while it is being removed.', stepper: 2,
      content: `<div style="display:flex;gap:20px;align-items:flex-start"><div class="box" style="flex:1.3"><div class="bh">Comment</div><div style="padding:16px 18px 18px">
${cbox}
<div class="lbl" style="margin-top:12px">Comment text</div>
<div class="ta">${f.name} is being abandoned because the work was stopped. ${f.starter} is removing it from INT and UAT. Please do not promote this pull request or add commits to ${f.branch}.</div>
<div style="font-size:11.5px;color:var(--mute);margin-top:6px">You can edit the text before it is posted.</div></div></div>
<div class="box" style="flex:1"><div class="bh">When you select Create removal</div><div class="plan">
<div class="pl"><span class="n">1</span>Gearset undoes the feature's 3 commits on ${f.branch}</div>
<div class="pl"><span class="n">2</span>Gearset opens a removal pull request</div>
<div class="pl"><span class="n">3</span>You promote it through INT and UAT with the usual checks</div>
<div class="pl"><span class="n">4</span>Gearset deletes pull request #${f.num} and its branch</div></div>
<div style="padding:4px 18px 16px;font-size:12px;color:var(--sub);line-height:1.5">Nothing is promoted until you press Promote changes for each environment.</div></div></div>`,
      foot: `${navb('btn-g', 's03', 'Back')}${navb('btn-p', 's05', 'Create removal')}`,
    }));
  };

  // s05: part-way
  S.s05 = () => {
    const f = D.f;
    const tracker = `<div class="box" style="margin-bottom:12px"><div class="bh" style="padding:10px 16px">${ic('pr', 14)}Abandoning ${f.name}<span style="margin-left:auto;font-weight:400;font-size:11.5px;color:var(--sub)">Started by ${f.starter} on ${f.started}</span></div>
<div class="stat3"><div class="sc"><div class="e"><span class="dotc" style="background:#2fb36d"></span>INT</div><div class="s">Removed</div><div class="d">Promoted ${f.started}</div></div>
<div class="sc"><div class="e"><span class="dotc" style="background:#e0a21b"></span>UAT</div><div class="s">Still in UAT</div><div class="d">Removal is ready to promote</div></div>
<div class="sc"><div class="e"><span class="dotc" style="background:#b8bfc9"></span>Prod</div><div class="s">Not reached</div><div class="d">#${f.num} is blocked until the removal reaches UAT</div></div></div></div>`;
    const items = [
      item({ ini: 'MO', name: `Remove ${f.name}`, num: f.removalNum, meta: `Opened ${f.started} by ${f.starter}`, tag: 'Removal for #214', lines: [['ok', 'Ready to promote']], next: nextPill('UAT', 'am'), cls: 'on' }),
      item({ ini: f.ini, name: f.name, num: f.num, meta: `Opened ${f.opened} by ${f.by}`, lines: [['w', 'Blocked until the removal reaches UAT']], next: nextPill('Prod', 'am'), cls: 'blocked' }),
      ...fListBase('x').filter((_, k) => k !== 3),
    ];
    const secs = `${secOpen('Pre-deployment steps', `<span class="cnt">0</span>${cu}`, addStep)}${sec('Merge checks', okk + cv)}
${sec('Metadata validation', okk + cv)}${sec('Testing', okk + cv)}${sec('Reviewers and other checks', okk + cv)}${sec('Post-deployment steps', `<span class="cnt">0</span>${cv}`)}
${secOpen('Tickets', `<span class="cnt">1</span>${cu}`, `<span class="tkt">${ic('ticket', 14)}${f.ticket} <span style="color:var(--sub)">${f.name}</span></span>`)}`;
    return chrome('feat', `${lnav('open', [20, 8, 2])}
<div class="main"><div class="mh"><h1>Open features</h1>${tg('Add to release', 'btn-o')}</div>${tracker}${filters()}<div class="list">${items.join('')}</div></div>
${panel({ title: `Remove ${f.name}`, promo: 'gs-pipeline/remove-loyalty-tier_-_UAT', branch: f.removalBranch, banner: `<div class="pban g">${ic('check', 15)}Ready to promote${navb('go', 's06', 'Promote changes')}</div>`, secs })}`);
  };

  // s06: finished
  S.s06 = (s) => {
    const f = D.f;
    const left = s.todos.filter((t) => !t).length;
    const todo = (t, sm, i) => btn('todo', 'todo', `<span class="cbx${s.todos[i] ? ' on' : ''}">${s.todos[i] ? ic('check', 12) : ''}</span><span style="display:block">${t}<small>${sm}</small></span>`, ` role="checkbox" aria-checked="${s.todos[i] ? 'true' : 'false'}" data-i="${i}"`);
    return chrome('feat', pageFrame({
      crumb: `${f.name} #${f.num}`, crumbLast: 'Abandoned', h1: `${f.name} has been abandoned`, sub: `Removed from INT and UAT. Started by ${f.starter} on ${f.started}.`, stepper: null,
      content: `<div style="display:flex;gap:20px;align-items:flex-start"><div style="flex:1.05">
<div class="box"><div class="bh">Where the feature is now</div>
<div class="erow"><span class="en">INT</span>${okc(16)}<div class="est">Removed<small>${f.started}, removal pull request #${f.removalNum}</small></div></div>
<div class="erow"><span class="en">UAT</span>${okc(16)}<div class="est">Removed<small>${f.uatDone}, removal pull request #${f.removalNum}</small></div></div>
<div class="erow"><span class="en">Prod</span><span class="dotc" style="background:#b8bfc9;margin:0 3px"></span><div class="est">Never reached<small>Nothing to remove</small></div></div></div>
<div class="note info" style="margin-top:14px">${ic('info', 16)}<div>Pull request #${f.num} showed no changes, so it was deleted with ${f.branch}.${s.comment ? ` A comment was posted on ${f.ticket}.` : ''}</div></div></div>
<div class="box" style="flex:1"><div class="bh">Left for a person <span class="cnt">${left}</span></div>
${todo(`Remove record type ${D.manual[1]} in INT`, D.envs.INT.login, 0)}
${todo(`Remove record type ${D.manual[1]} in UAT`, D.envs.UAT.login, 1)}
${todo(`Delete the feature's components in the sandbox`, `${f.sandbox}, 14 components`, 2)}
${todo(`Close or update ${f.ticket}`, 'In Jira', 3)}</div></div>`,
      foot: navb('btn-p', 'end', 'Back to open features'),
    }));
  };

  // s07: a removal left part-way, seen on the pipeline overview
  S.s07 = () => {
    const g = D.g;
    const banner = `<div class="nban">${ic('warn', 17)}<span><b>1 removal is part-way.</b> ${g.name} is removed from INT and still in UAT. Started by ${g.by} on ${g.started}.</span>${tg('Continue removal', 'btn-o')}</div>`;
    const intMark = `<div class="mark gn">${ic('check', 13)}${g.name} removed</div>`;
    const uatMark = `<div class="mark am">${ic('warn', 13)}Still holds ${g.name}</div>`;
    return chrome('env', `<div class="canvas"><div class="graph">${pillConn(2, '', true)}${ecard('INT', 0, intMark)}${pillConn(4, 'am')}${ecard('UAT', 0, uatMark)}${pillConn(1)}${ecard('Prod')}</div></div>`, { banner, bodyTop: 144 });
  };

  // s08: never promoted
  S.s08 = () => {
    const n = D.never;
    return chrome('feat', pageFrame({
      crumb: `${n.name} #${n.num}`, crumbLast: 'Abandon feature', h1: `Abandon ${n.name}`, sub: fsub(n), stepper: null,
      content: `<div style="max-width:760px"><div class="box"><div class="bh">Where the feature is</div>
<div class="erow"><span class="en">INT</span><span class="dotc" style="background:#b8bfc9"></span><div class="est">Waiting in front of INT<small>Not promoted</small></div></div>
<div class="erow"><span class="en">UAT</span><span class="dotc" style="background:#b8bfc9"></span><div class="est">Not reached</div></div>
<div class="erow"><span class="en">Prod</span><span class="dotc" style="background:#b8bfc9"></span><div class="est">Not reached</div></div></div>
<div class="note info" style="margin-top:14px">${ic('info', 16)}<div><b>Closing the pull request is enough.</b> Nothing from this feature is in any org or environment branch, so there is nothing to remove.</div></div>
<div class="note">${ic('warn', 16)}<div>Auto-delete feature branches is on for this pipeline. Closing the pull request may also delete ${n.branch}, so keep a copy if you might reuse the work.</div></div>
<div style="font-size:12.5px;color:var(--sub);margin-top:14px;line-height:1.5">If you no longer need the components, delete them from the developer sandbox afterwards.</div></div>`,
      foot: `${navb('btn-g', 's01', 'Cancel')}${navb('btn-p', 'end', 'Close the PR')}`,
    }));
  };

  // s09: in a release
  S.s09 = () => {
    const r = D.inRel;
    return chrome('feat', pageFrame({
      crumb: `${r.name} #${r.num}`, crumbLast: 'Abandon feature', h1: `Abandon ${r.name}`, sub: fsub(r), stepper: null,
      content: `<div style="max-width:760px"><div class="box"><div class="bh">Where the feature is</div>
<div class="erow"><span class="en">Release</span>${ic('rel', 18)}<div class="est">Part of ${r.release} #${r.relNum}<small>Opened ${r.relOpened} by ${r.relBy}</small></div></div>
<div class="erow"><span class="en">INT</span><span class="dotc" style="background:#b8bfc9"></span><div class="est">Waiting in front of INT with the release<small>Not promoted</small></div></div></div>
<div class="note">${ic('warn', 16)}<div><b>This feature has to come out of the release first.</b> Ask whoever manages releases to remove it from <span style="white-space:nowrap">${r.release}</span>. Then come back and abandon it here.</div></div>
<div style="margin-top:14px">${tg(`${ic('rel', 14)}Open ${r.release}`, 'btn-o', ' style="height:32px"')}</div></div>`,
      foot: `${navb('btn-g', 's01', 'Cancel')}${tg('Review what will be removed', 'btn-p off', ' aria-disabled="true"')}`,
    }));
  };

  // end card, over the screen the visitor came from
  const endView = (s) => `<div class="under" inert>${renderBase(Object.assign({}, s, { screen: s.under || 's06' }))}</div>
<div class="endscrim"></div>
<div class="endcard" role="dialog" aria-modal="true" aria-labelledby="end-h" tabindex="-1"><p id="end-h">That is the end of the concept.</p>${btn('btn-p', 'restart', 'Start again')}</div>`;

  // ---------- state machine (pure) ----------
  // state: { screen, menu, comment, todos[4], under }
  const SCREENS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 'r01', 'end'];
  // where each screen can go with a click (the Environments tab goes to r01 from every screen but end)
  const ALLOWED = {
    s01: ['s02', 's08', 's09', 'r01'],
    s02: ['s01', 's03', 'r01'],
    s03: ['s01', 's02', 's04', 'r01'],
    s04: ['s01', 's03', 's05', 'r01'],
    s05: ['s01', 's06', 'r01'],
    s06: ['s01', 'end', 'r01'],
    s07: ['s01', 'r01'],
    s08: ['s01', 'end', 'r01'],
    s09: ['s01', 'r01'],
    r01: ['s01'],
    end: [],
  };
  const initial = () => ({ screen: 's01', menu: true, comment: true, todos: [false, false, false, false], under: null });
  const preset = (id) => (SCREENS.indexOf(id) < 0 ? null : { ...initial(), screen: id, menu: id === 's01', under: id === 'end' ? 's06' : null });
  const canGoBack = (s) => s.screen !== 's01';

  function next(s, a) {
    switch (a.type) {
      case 'nav': {
        if ((ALLOWED[s.screen] || []).indexOf(a.to) < 0) return s;
        return { ...s, screen: a.to, menu: false, under: a.to === 'end' ? s.screen : null };
      }
      case 'menu': return s.screen === 's01' ? { ...s, menu: !s.menu } : s;
      case 'menu-close': return s.screen === 's01' && s.menu ? { ...s, menu: false } : s;
      case 'comment': return s.screen === 's04' ? { ...s, comment: !s.comment } : s;
      case 'todo': {
        const i = Number(a.i);
        if (s.screen !== 's06' || !(i >= 0 && i < 4) || i !== Math.floor(i)) return s;
        const todos = s.todos.slice(); todos[i] = !todos[i];
        return { ...s, todos };
      }
      case 'restart': return initial();
      case 'go': return preset(a.screen) || s;
      default: return s;
    }
  }

  // ---------- rendering ----------
  function renderBase(s) {
    switch (s.screen) {
      case 'r01': return S.r01(s);
      case 's02': return S.s02(s);
      case 's03': return S.s03(s);
      case 's04': return S.s04(s);
      case 's05': return S.s05(s);
      case 's06': return S.s06(s);
      case 's07': return S.s07(s);
      case 's08': return S.s08(s);
      case 's09': return S.s09(s);
      default: return S.s01(s);
    }
  }
  const renderScreen = (s) => (s.screen === 'end' ? endView(s) : renderBase(s));
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, SCREENS, ALLOWED, D };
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
  const ptoast = doc.getElementById('ptoast');

  let st = preset(params.get('screen') || 's01') || initial();
  if (params.get('menu') === '0' && st.screen === 's01') st = { ...st, menu: false };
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

  // anim: '' (none), 'screen' (page change) or 'end'
  function paint(anim, focusMode) {
    const ae = doc.activeElement;
    const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act ? '[data-act="' + ae.dataset.act + '"]' + (ae.dataset.i ? '[data-i="' + ae.dataset.i + '"]' : '') : '';
    view.className = 'scr';
    view.setAttribute('data-screen', st.screen);
    view.innerHTML = renderScreen(st);
    if (anim && !isStatic()) { void view.offsetWidth; view.classList.add('a-' + anim); }
    if (keep) {
      const el = view.querySelector(keep);
      if (el) { el.focus({ preventScroll: true }); return; }
    }
    if (focusMode === 'move') {
      const target = view.querySelector('[role="dialog"]') || view;
      target.focus({ preventScroll: true });
    }
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    const changed = st.screen !== prev.screen;
    const anim = changed ? (st.screen === 'end' ? 'end' : 'screen') : '';
    paint(anim, user ? (changed ? 'move' : 'keep') : '');
    post();
  }

  function showToast() {
    ptoast.textContent = 'Not part of this prototype';
    ptoast.classList.add('show');
    if (toastTimer) win.clearTimeout(toastTimer);
    toastTimer = win.setTimeout(() => { ptoast.classList.remove('show'); toastTimer = 0; }, 1600);
  }

  view.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-act]') : null;
    const act = t && view.contains(t) ? t.dataset.act : '';
    const to = t ? t.dataset.to : '';
    const idx = t ? t.dataset.i : '';
    // a click anywhere outside the menu and its button closes the menu
    if (st.menu && st.screen === 's01' && !(e.target.closest && e.target.closest('.menu')) && act !== 'menu') dispatch({ type: 'menu-close' }, true);
    if (!act || act === 'none') return;
    if (act === 'toast') showToast();
    else dispatch({ type: act, to, i: idx }, true);
  });

  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && st.menu && st.screen === 's01') {
      e.preventDefault();
      dispatch({ type: 'menu-close' }, false);
      const b = view.querySelector('[data-act="menu"]');
      if (b) b.focus({ preventScroll: true });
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

  win.addEventListener('resize', fit);
  fit();
  paint('');
  post();
})(typeof window !== 'undefined' ? window : globalThis);
