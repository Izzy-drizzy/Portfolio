/* Concept prototype: what the research assumed, a Deep Research idea for AlphaSense. Unsolicited concept, not affiliated with AlphaSense.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data (one place, all made up) ----------
  const c = (l, d) => ({ l, d });
  const D = {
    analyst: { name: 'Imogen Farrow', ini: 'IF', firm: 'Calder Lane Partners' },
    question: 'How are European grocery retailers talking about own-label pricing over the last two quarters?',
    today: '9 Feb 2027',
    t: { start: '09:12', a4found: '09:19', a5found: '09:22', answered: '09:24', defaultAt: '09:30', done: '09:34', read: '09:41', change: '09:52', reMid: '09:54', reDone: '09:58' },
    mins: { full: 22, partial: 6, partialLeft: 4, fullLeft: 15, leftAtAnswer: 10 },
    companies: ['Brannock Stores', 'Hartwell Fresh', 'Oakvale Grocers', 'Tillingham Food', 'Pellam Foods', 'Westerby Market'],
    noCall: [{ name: 'Pellam Foods', last: '17 June' }, { name: 'Westerby Market', last: '24 June' }],
    q4Held: ['Brannock Stores', 'Hartwell Fresh', 'Oakvale Grocers'],
    assumptions: [
      { n: 1, title: 'Period', found: '09:13', chose: 'Q2 and Q3 2026', instead: ['Q3 and Q4 2026', 'Q4 2026 only'],
        why: 'The question says the last two quarters. Only 3 of the 6 companies had held a Q4 2026 call by 9 February, so the run took the last two quarters that the companies with calls have all reported.',
        next: 'Q3 and Q4 2026' },
      { n: 2, title: 'Peer set', found: '09:15', chose: 'Six companies', instead: ['The ten largest on the coverage list', 'A list you choose'],
        why: 'The question says European grocery retailers without naming them. The run used the six largest grocery retailers on your firm’s coverage list.' },
      { n: 3, title: 'Sources', found: '09:16', chose: 'Earnings calls and broker research', instead: ['Add expert call transcripts', 'Earnings calls only'],
        why: 'Expert call transcripts were left out because the question did not ask for them.' },
      { n: 4, title: 'Companies with no recent call', found: '09:19', chose: 'Leave Pellam Foods and Westerby Market out', instead: ['Use their older calls, from 17 June and 24 June'],
        why: 'Neither company has held an earnings call since June, so neither has a call in the period. This is the one choice the run asked about.',
        asked: true, runDefault: 'Use their older calls', answer: 'Leave both out' },
      { n: 5, title: 'Meaning of own-label', found: '09:22', chose: 'Own-label includes private label and own brand', instead: ['Own-label only, as the question words it', 'Also count premium ranges sold under a sub-brand'],
        why: 'Companies use the three terms for the same ranges, so counting them together avoids missing a call that used a different word.' },
    ],
    sections: [
      { n: 1, title: 'How retailers describe own-label pricing', paras: [
        { t: 'All four companies describe own-label as the way they keep shelf prices down for shoppers. None said it was raising own-label prices faster than branded prices.', on: [2, 3, 5], cites: [c('Brannock call', '21 Oct'), c('Oakvale call', '28 Oct')] },
        { t: 'Hartwell Fresh and Tillingham Food use “private label” and “own brand” for the same ranges, so this report counts them together. Neither gave a separate price figure.', on: [5], cites: [c('Hartwell call', '22 Oct'), c('Tillingham call', '4 Nov')] },
      ] },
      { n: 2, title: 'Price changes quarter on quarter',
        paras: [{ t: 'Own-label prices were held by two of the four companies in Q3. Hartwell Fresh rolled back two lines and Oakvale Grocers raised prices on some lines.', on: [1, 2, 4], cites: [c('Brannock call', '22 Jul'), c('Hartwell call', '22 Oct'), c('Oakvale call', '28 Oct'), c('Tillingham call', '4 Nov')] }],
        table: { head: ['Company', 'Q2 2026', 'Q3 2026'], rows: [['Brannock Stores', 'Held', 'Held'], ['Hartwell Fresh', 'Held', 'Rolled back two lines'], ['Oakvale Grocers', 'Held', 'Raised on some lines'], ['Tillingham Food', 'Raised on some lines', 'Held']] },
        v2: {
          paras: [{ t: 'Between Q3 and Q4, Brannock Stores raised own-label prices on some lines. Hartwell Fresh and Oakvale Grocers held theirs. Tillingham Food has not reported Q4 yet.', on: [1, 2, 4], cites: [c('Brannock call', '3 Feb'), c('Hartwell call', '4 Feb'), c('Oakvale call', '5 Feb'), c('Tillingham call', '4 Nov')] }],
          table: { head: ['Company', 'Q3 2026', 'Q4 2026'], rows: [['Brannock Stores', 'Held', 'Raised on some lines'], ['Hartwell Fresh', 'Rolled back two lines', 'Held'], ['Oakvale Grocers', 'Raised on some lines', 'Held'], ['Tillingham Food', 'Held', 'Not reported yet']] },
        } },
      { n: 3, title: 'Gap to branded products', paras: [
        { t: 'Three of the four said the gap between own-label and branded prices widened, because branded prices rose faster. Hartwell Fresh, Oakvale Grocers and Tillingham Food all said so.', on: [2, 3, 4, 5], cites: [c('Hartwell call', '22 Oct'), c('Oakvale call', '28 Oct'), c('Tillingham call', '4 Nov')] },
        { t: 'Brannock Stores did not comment on the gap. A broker note on Brannock Stores called it unchanged.', on: [3], cites: [c('Brannock broker note', '9 Nov')] },
      ] },
      { n: 4, title: 'Supplier costs and pass-through', paras: [
        { t: 'All four said supplier cost increases are being passed on only in part, mostly through smaller pack sizes and fewer promotions rather than shelf price changes.', on: [3], cites: [c('Brannock call', '21 Oct'), c('Hartwell call', '22 Oct'), c('Oakvale call', '28 Oct'), c('Tillingham call', '4 Nov')] },
        { t: 'No expert call transcripts were read for this report. Supplier negotiations are where they would add most, so treat this section as what the companies said about themselves.', on: [3], cites: [] },
      ] },
      { n: 5, title: 'Outlook for the next two quarters',
        paras: [
          { t: 'Three of the four expect to keep own-label prices flat over the next two quarters. Oakvale Grocers expects further rises on some lines if supplier costs hold.', on: [1, 2, 4], cites: [c('Brannock call', '21 Oct'), c('Hartwell call', '22 Oct'), c('Oakvale call', '28 Oct')] },
          { t: 'Hartwell Fresh and Tillingham Food both said they would look at own-label prices again after their next results.', on: [1], cites: [c('Hartwell call', '22 Oct'), c('Tillingham call', '4 Nov')] },
        ],
        v2: { paras: [
          { t: 'For the first half of 2027, Hartwell Fresh and Oakvale Grocers expect to keep own-label prices flat. Brannock Stores expects further rises on some lines.', on: [1, 2, 4], cites: [c('Brannock call', '3 Feb'), c('Hartwell call', '4 Feb'), c('Oakvale call', '5 Feb')] },
          { t: 'Tillingham Food has not yet said how it will price its own-label ranges after its Q4 results.', on: [1], cites: [c('Tillingham call', '4 Nov')] },
        ] } },
    ],
    other: {
      question: 'What did Brannock Stores say about own-label pricing on its 21 October call?', start: '10:05', done: '10:16', mins: 11,
      section: { title: 'Own-label pricing on the 21 October call', t: 'Brannock Stores said it held own-label prices through Q3 and described own-label as the way it keeps shelf prices down. It did not comment on the gap to branded prices.', cites: [c('Brannock call', '21 Oct')] },
    },
  };
  // ---- derived counts ----
  const A = D.assumptions, S = D.sections;
  const secsFor = (n) => S.filter((s) => s.paras.some((p) => p.on.includes(n))).map((s) => s.n);
  const nA = A.length, nS = S.length;
  const aff = (n) => secsFor(n);
  const list = (arr) => (arr.length < 3 ? arr.join(' and ') : arr.slice(0, -1).join(', ') + ' and ' + arr.slice(-1));
  const mm = (t) => parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(3), 10);
  const aff1 = aff(1), aff4 = aff(4), untouched1 = S.map((s) => s.n).filter((n) => aff1.indexOf(n) < 0);
  const kept = D.companies.length - D.noCall.length;
  const foundBy = (t) => A.filter((a) => mm(a.found) <= mm(t));

  // design height of each screen in px, from the static build (the stage is 900 tall, taller screens scroll inside it)
  const HEIGHTS = { r01: 900, s01: 900, s02: 900, s03: 900, s04: 1733, s05: 1994, s06: 1797, s07: 1962, s08: 2049, s09: 900 };

  // ---------- icons (drawn for this build, 24 grid, stroke) ----------
  const P = {
    spark: '<path d="M10 3c.7 5 3 7.300 8 8-5 .7-7.300 3-8 8-.7-5-3-7.300-8-8 5-.7 7.300-3 8-8z" fill="currentColor"/><path d="M19 15c.3 2 1.200 2.900 3 3.200-1.800.3-2.700 1.200-3 3-.3-1.800-1.200-2.700-3-3 1.800-.3 2.700-1.200 3-3.200z" fill="currentColor" stroke-width="1"/>',
    assumed: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500a8.500 8.500 0 0 0 0 17z" fill="currentColor"/>',
    needs: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.500a2.600 2.600 0 1 1 3.700 2.400c-.8.400-1.200 1-1.200 1.800M12 16.800v.1"/>',
    person: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="10" r="2.600"/><path d="M7 17c1-2 2.900-3 5-3s4 1 5 3"/>',
    updating: '<path d="M12 3.500a8.500 8.500 0 1 0 8.500 8.500"/><path d="M12 3.500l3 2.500M12 3.500l3-2.500"/>',
    updated: '<path d="M20 12a8 8 0 1 1-2.400-5.700"/><path d="M20 4v4h-4"/><path d="m9 12.200 2.200 2.200L15.400 10"/>',
    checkc: '<circle cx="12" cy="12" r="8.500"/><path d="m8 12.200 2.800 2.800L16 9.500"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    doc: '<path d="M7 3.500h7l4 4v13H7z"/><path d="M14 3.500v4h4M9.500 12h5M9.500 15.500h5"/>',
    docplus: '<path d="M7 3.500h7l4 4v13H7z"/><path d="M14 3.500v4h4M12.500 11v5M10 13.500h5"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.500 3.500 5.300 3.500 8.500S14.500 18 12 20.500C9.500 18 8.500 15.200 8.500 12S9.500 6 12 3.500z"/>',
    flask: '<path d="M9.500 3.500h5M10.500 3.500v6L5 19.200a1.200 1.200 0 0 0 1 1.800h12a1.200 1.200 0 0 0 1-1.800L13.500 9.500v-6"/><path d="M7.800 15h8.400"/>',
    bulb: '<path d="M9 17.500h6M10 20.500h4M12 3.500a5.500 5.500 0 0 0-3.300 9.900c.6.500 1 1.200 1 2v.1h4.600v-.1c0-.8.400-1.500 1-2A5.500 5.500 0 0 0 12 3.500z"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    chevr: '<path d="m10 7 5 5-5 5"/>',
    back: '<path d="M19 12H5M10 7l-5 5 5 5"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    layers: '<path d="m12 3.500 8.500 4.500-8.500 4.500L3.500 8z"/><path d="m3.500 12.500 8.500 4.500 8.500-4.500M3.500 16.500l8.500 4.500 8.500-4.500"/>',
    compare: '<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500"/>',
    list: '<path d="M8 6.500h12M8 12h12M8 17.500h12M4 6.500h.1M4 12h.1M4 17.500h.1"/>',
  };
  const ic = (n, s = 16, extra = '') => `<svg class="ic ${extra}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  // ---------- parts ----------
  // Things a person clicks are real buttons. Cards and rows that hold other content are div role="button" with a keyboard handler.
  // Whole-card clicks that repeat a real button inside the card have data-act only, so the keyboard has one stop, not two.
  const NAV = (to) => `data-act="nav" data-to="${to}"`;
  const TOAST = 'data-act="toast"';
  const bt = (cls, act, inner, extra = '') => `<button type="button" class="${cls}" ${act}${extra ? ' ' + extra : ''}>${inner}</button>`;
  const dv = (cls, act, inner, extra = '') => `<div class="${cls}" role="button" tabindex="0" ${act}${extra ? ' ' + extra : ''}>${inner}</div>`;
  const lab = (s) => `aria-label="${s}"`;

  const pill = (k, label, icon) => `<span class="pill st-${k}">${ic(icon, 14)}${label}</span>`;
  const STATE = {
    assumed: () => pill('assumed', 'Assumed', 'assumed'),
    needs: () => pill('needs', 'Needs your answer', 'needs'),
    answered: () => pill('answered', 'Answered by a person', 'person'),
    updating: () => pill('updating', 'Updating', 'updating'),
    updated: (t) => pill('updated', `Updated ${t}`, 'updated'),
    unchanged: () => pill('unchanged', 'Unchanged', 'checkc'),
  };
  const stateOf = (n, scr) => {
    if (n === 4) return ['s01', 's02'].indexOf(scr) >= 0 ? 'needs' : 'answered';
    if (n === 1) return scr === 's07' ? 'updating' : scr === 's08' ? 'updated' : 'assumed';
    return 'assumed';
  };
  const statePill = (k) => (k === 'updated' ? STATE.updated(D.t.reDone) : STATE[k]());
  const cite = (x) => bt('cite', TOAST, `${ic('doc', 13)}${x.l} · ${x.d}${ic('chevr', 11)}`);
  const topbar = () => `<header class="top"><span class="brand">AlphaSense</span><span class="vs"></span>${bt('where', TOAST, 'Generative Search')}<span class="rt">${D.analyst.name}${bt('avatar', TOAST, D.analyst.ini, lab('Account'))}</span></header>`;

  const stageList = (rows) => rows.map((r) => `<div class="stage ${r.k === 'wait' ? 'wait' : ''}"><span class="dot ${r.k === 'done' ? 'done' : r.k === 'run' ? 'run' : ''}">${r.k === 'done' ? ic('check', 14) : r.k === 'run' ? ic('updating', 14) : ''}</span><div><div class="nm">${r.nm}</div><div class="dt">${r.dt}</div></div></div>`).join('');
  const runHeader = (meta) => `<div class="runhead">${ic('spark', 20)}Deep Research</div><h1 class="t-title rtitle">${D.question}</h1><div class="runmeta">${meta}</div>`;
  const metaSpan = (i, t) => `<span>${ic(i, 14)}${t}</span>`;

  // rail cards
  const aBrief = (a, scr) => {
    const k = stateOf(a.n, scr);
    const ask = k === 'needs';
    const body = ask ? `${D.noCall.map((x) => x.name).join(' and ')} have held no call since June.` : a.chose + '.';
    const head = `<div class="ahead"><span class="anum">${a.n}</span><span class="atitle">${a.title}</span>${statePill(k)}</div><div class="abody">${body}</div>`;
    if (ask) {
      return `<div class="acard ask" ${NAV('s02')}>${head}<div class="afoot"><span>The run asks only when the answer changes the result.</span>${bt('btn btn-p btn-s', NAV('s02'), 'Answer', lab('Answer assumption 4'))}</div></div>`;
    }
    return dv('acard', TOAST, head);
  };
  const secChips = (arr) => `<div class="secchips">${arr.map((n) => `<span class="sc">${ic('list', 12)}Section ${n}</span>`).join('')}</div>`;
  const aFull = (a, scr) => {
    const k = stateOf(a.n, scr);
    const secs = aff(a.n);
    const late = a.n === 1 && (scr === 's07' || scr === 's08');
    const chose = late ? a.next : a.chose;
    const instead = late ? [a.chose, 'Q4 2026 only'] : a.instead;
    let foot = '';
    if (a.n === 4) foot = `<div class="by">${ic('user', 14)}${D.analyst.name}, ${D.t.answered}</div><span class="mute">The run asked at ${a.found}</span>`;
    else if (a.n === 1 && scr === 's07') foot = `<div class="by">${ic('user', 14)}Set by ${D.analyst.name}, ${D.t.change}</div><span class="mute">Re-running ${aff1.length} sections</span>`;
    else if (a.n === 1 && scr === 's08') foot = `<div class="by">${ic('user', 14)}Set by ${D.analyst.name}, ${D.t.change}</div><span class="mute">Applied ${D.t.reDone}</span>`;
    else foot = `<span>Found by the run at ${a.found}</span>${a.n === 1 && scr === 's05' ? bt('btn btn-o btn-s', NAV('s06'), 'Change', lab('Change assumption 1')) : bt('btn btn-g btn-s', TOAST, 'Change', lab('Change assumption ' + a.n))}`;
    const why = late ? `Set by ${D.analyst.name}. The run had taken ${a.chose}. Only ${D.q4Held.length} of the ${D.companies.length} companies had held a Q4 2026 call at the time.` : a.n === 4 ? `${a.why} You chose to ${a.answer.toLowerCase()}. The run would otherwise have taken: ${a.runDefault.toLowerCase()}.` : a.why;
    return `<div class="acard"><div class="ahead"><span class="anum">${a.n}</span><span class="atitle">${a.title}</span>${statePill(k)}</div>
<div class="abody"><b style="font-weight:600">${chose}</b></div>
<div class="arow"><b>Instead of</b>${instead.map((x, i) => (i && !/^.\d/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(' or ')}</div>
<div class="arow"><b>Why</b>${why}</div>
<div class="arow"><b>${secs.length} of ${nS} sections rest on this</b>${secChips(secs)}</div>
<div class="afoot">${foot}</div></div>`;
  };
  const countWord = (n) => `${n} assumption${n === 1 ? '' : 's'}`;
  const assumptionsRail = (scr) => {
    const nAns = A.filter((a) => stateOf(a.n, scr) === 'answered').length;
    return `<aside class="rail"><div class="rail-h"><span class="t-h3">Assumptions</span><span class="mute t-small">${countWord(nA)}</span></div>
<div class="rail-sub">What the run chose where your question did not settle it. ${nAns} answered by a person, ${nA - nAns} assumed.</div>
${A.map((a) => aFull(a, scr)).join('')}</aside>`;
  };

  // report pieces
  const markerLabel = (on) => `Rests on ${on.length === 1 ? 'assumption' : 'assumptions'} ${on.join(', ')}`;
  const markerOf = (on, flat) => (flat
    ? `<span class="mk" style="position:static" title="${markerLabel(on)}">${ic('layers', 13)}${on.length}</span>`
    : bt('mk', TOAST, `${ic('layers', 13)}${on.length}`, `${lab(markerLabel(on))} title="${markerLabel(on)}"`));
  const secContent = (s, ver) => (ver === 2 && s.v2 ? { paras: s.v2.paras, table: s.v2.table } : { paras: s.paras, table: s.table });
  const secHtml = (s, o = {}) => {
    const { paras, table } = secContent(s, o.ver);
    const rests = [...new Set(paras.flatMap((p) => p.on))].sort();
    const tbl = table ? `<table class="tbl"><tr>${table.head.map((h) => `<th>${h}</th>`).join('')}</tr>${table.rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>` : '';
    const body = paras.map((p, i) => `<div class="para">${markerOf(p.on)}${p.t}${p.cites.length && !table ? ` <span class="cites">${p.cites.map(cite).join(' ')}</span>` : ''}</div>${i === 0 ? tbl : ''}${i === 0 && table ? `<div class="src"><span>Source:</span>${p.cites.map(cite).join(' ')}</div>` : ''}`).join('');
    return `<section class="sec ${o.cls || ''}"><div class="gut"></div><div><h3>${s.n}. ${s.title}${o.pill || ''}</h3><div class="rests">Rests on ${rests.length === 1 ? 'assumption' : 'assumptions'} ${list(rests)}</div>${body}${o.extra || ''}</div></section>`;
  };
  const reportHeader = (extraMeta, btn) => `<div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="runhead">${ic('spark', 20)}Deep Research</div></div>${btn || ''}</div><h1 class="t-title rtitle">${D.question}</h1><div class="runmeta">${extraMeta}</div>`;
  // the "5 assumptions" button: outlined when closed, filled when pressed. pressed = true goes back to the report
  const asBtn = (look, act, pressed) => bt(`btn btn-${look}`, act, `${ic('layers', 16)}${countWord(nA)}${ic('chevr', 14)}`, pressed ? 'aria-pressed="true"' : '');

  // ---------- screens: each returns { body, overlay } ----------
  const BUILD = {};

  // r01: today's Generative Search box
  const searchBox = (live) => {
    const chip = (cls, act, inner, extra) => (live ? bt(cls, act, inner, extra) : `<span class="${cls}">${inner}</span>`);
    return `<div class="gs-box" ${TOAST}>${bt('ph', TOAST, '<span class="caret" aria-hidden="true"></span>Ask AlphaSense...')}
<div class="gs-tools">${chip('gs-chip fill', TOAST, `${ic('docplus', 16)}Select Docs`)}${chip('gs-chip icn', TOAST, ic('globe', 18), lab('Web search'))}${chip('gs-chip', TOAST, `${ic('doc', 16)}All sources`)}<span class="gs-sep"></span>${chip('gs-chip out', TOAST, `${ic('bulb', 16)}Think Longer`)}<span style="flex:1"></span>${chip('gs-chip out', live ? NAV('s01') : '', `${ic('flask', 16)}Deep Research`)}${chip('gs-send', live ? NAV('s01') : '', ic('up', 18), lab('Send'))}</div></div>`;
  };
  BUILD.r01 = () => ({ body: `<div class="gs">${searchBox(true)}
<div class="gs-start"><i></i>Get started with Generative Search<i></i></div>
<div class="gs-cards">${bt('gs-card', TOAST, '<b>Company Information</b><span>What is Caterpillar’s AI strategy?</span>')}${bt('gs-card', TOAST, '<b>Industry Information</b><span>What are airlines saying about GTF engines?</span>')}${bt('gs-card', TOAST, '<b>Macro, Regulatory, ESG</b><span>What impact would an EU oil embargo on crude flows?</span>')}</div></div>` });

  // s01: a run in progress, with "Assumed so far"
  const reasonLog = (upto) => {
    const rows = [
      ['09:13', 'Read the question as own-label pricing at grocery retailers, over two quarters.', null],
      ['09:13', `Took the last two quarters as Q2 and Q3 2026. Only ${D.q4Held.length} of ${D.companies.length} companies had held a Q4 call.`, 1],
      ['09:15', 'Chose the six largest grocery retailers on your coverage list.', 2],
      ['09:16', 'Left out expert call transcripts, because the question did not ask for them.', 3],
      ['09:19', `${D.noCall.map((x) => x.name).join(' and ')} have held no call since June. Needs your answer.`, 4],
      ['09:22', 'Read own-label as including private label and own brand.', 5],
    ].filter((r) => mm(r[0]) <= mm(upto));
    return `<div class="log">${rows.map(([t, tx, n]) => {
      const act = n === 4 ? NAV('s02') : TOAST;
      return `<div class="le ${n === 4 ? 'flag' : ''}"${n ? ' ' + act : ''}><span class="tm">${t}</span><span class="tx">${tx}</span>${n ? bt(`tag ${n === 4 && upto === D.t.a4found ? 'nd' : ''}`, act, `Assumption ${n}`) : '<span></span>'}</div>`;
    }).join('')}</div>`;
  };
  BUILD.s01 = () => {
    const sl = stageList([
      { k: 'done', nm: 'Planning', dt: `Split the question into ${nS} report sections.` },
      { k: 'run', nm: 'Searching and iterating', dt: `Reading calls and broker notes. ${kept} of ${D.companies.length} companies have a call in the period.` },
      { k: 'run', nm: 'Reasoning', dt: 'Shown below as it goes.' },
      { k: 'wait', nm: 'Reporting', dt: `${nS} sections to write.` },
      { k: 'wait', nm: 'Reviewing', dt: 'Checking each citation against its source.' },
    ]);
    const found = foundBy(D.t.a4found);
    const nNeeds = found.filter((a) => stateOf(a.n, 's01') === 'needs').length;
    return { body: `<div class="cols"><div class="main">${runHeader(`${metaSpan('clock', `Started ${D.t.start}`)}${metaSpan('updating', `About ${D.mins.fullLeft} minutes left, finishing about ${D.t.done}`)}`)}
<div class="card"><div class="card-h">Plan<span class="t-small mute">Estimate only. The whole run takes about ${D.mins.full} minutes.</span></div>${sl}</div>
<div class="card"><div class="card-h">Reasoning so far</div>${reasonLog(D.t.a4found)}</div></div>
<aside class="rail"><div class="rail-h"><span class="t-h3">Assumed so far</span><span class="mute t-small">${found.length} so far</span></div>
<div class="rail-sub">${found.length - nNeeds} assumed, ${nNeeds} needs your answer. The run keeps working while you decide.</div>${found.map((a) => aBrief(a, 's01')).join('')}</aside></div>` };
  };

  // s02: the question
  BUILD.s02 = () => {
    const a = A[3];
    const found = foundBy(D.t.a4found);
    const sl = stageList([
      { k: 'done', nm: 'Planning', dt: `Split the question into ${nS} report sections.` },
      { k: 'run', nm: 'Searching and iterating', dt: `Reading calls and broker notes for ${kept} of ${D.companies.length} companies.` },
      { k: 'run', nm: 'Reasoning', dt: 'Shown below as it goes.' },
      { k: 'run', nm: 'Reporting', dt: `Writing sections ${list(S.map((s) => s.n).filter((n) => aff4.indexOf(n) < 0))} now. They do not depend on this answer.` },
      { k: 'wait', nm: 'Reviewing', dt: 'Checking each citation against its source.' },
    ]);
    return { body: `<div class="cols"><div class="main">${runHeader(`${metaSpan('clock', `Started ${D.t.start}`)}${metaSpan('updating', `About ${D.mins.fullLeft - 1} minutes left, finishing about ${D.t.done}`)}`)}
<div class="card"><div class="card-h">Plan<span class="t-small mute">Estimate only. The whole run takes about ${D.mins.full} minutes.</span></div>${sl}</div>
<div class="card"><div class="card-h">Reasoning so far</div>${reasonLog(D.t.a4found)}</div></div>
<aside class="rail"><div class="rail-h"><span class="t-h3">Assumed so far</span><span class="mute t-small">${found.length} so far</span></div>
<div class="rail-sub">The run is still working. Answer when you are ready.</div>
${found.filter((x) => x.n !== 4).map((x) => dv('acard', TOAST, `<div class="ahead"><span class="anum">${x.n}</span><span class="atitle">${x.title}</span>${statePill('assumed')}</div>`)).join('')}
<div class="acard ask"><div class="ahead"><span class="anum">${a.n}</span><span class="atitle">${a.title}</span>${statePill('needs')}</div>
<div class="abody" style="margin-left:0;margin-top:12px;font-weight:600">${D.noCall.map((x) => x.name).join(' and ')} have held no earnings call since June.</div>
<div class="arow" style="margin-left:0">Last calls were on ${D.noCall.map((x) => `${x.last} (${x.name})`).join(' and ')}. Neither falls in the period, so the run needs to know what to do.</div>
${dv('opt', NAV('s03'), `<span class="radio"></span><div><div class="on1">Leave both out</div><div class="on2">The report covers ${kept} companies and says which two were left out.</div></div>`)}
${dv('opt', TOAST, `<span class="radio"></span><div><div class="on1">Use their older calls <span class="dflt">Run’s default</span></div><div class="on2">The report marks anything taken from them as older than the period.</div></div>`)}
<div class="note nd">${ic('clock', 16)}<div>If you do not answer, the run uses their older calls at ${D.t.defaultAt}, when it starts writing section ${Math.min.apply(null, aff4)}. This changes ${aff4.length} of ${nS} sections: ${list(aff4)}.</div></div></div></aside></div>` };
  };

  // s03: answered, left running
  BUILD.s03 = () => ({
    body: `<div class="gs">${searchBox(false)}</div>`,
    overlay: `<div class="float"><div class="fh">${ic('spark', 18)}Deep Research<span style="flex:1"></span>${STATE.answered()}</div>
<div class="fq">${D.question}</div>
<div class="fs"><b>Reporting</b><span class="sub">About ${D.mins.leftAtAnswer} minutes left, finishing about ${D.t.done}</span></div>
<div class="bar"><i style="width:${Math.round(((mm(D.t.answered) - mm(D.t.start)) / D.mins.full) * 100)}%"></i></div>
<div class="note" style="margin-top:16px">${ic('person', 16)}<div>You chose to leave out ${D.noCall.map((x) => x.name).join(' and ')} at ${D.t.answered}. ${nA} assumptions so far, ${A.filter((a) => stateOf(a.n, 's03') === 'answered').length} answered by a person.</div></div>
${dv('ready', NAV('s04'), `<span class="dot done">${ic('check', 14)}</span><div class="rt"><b>Section 1 is ready to read</b>${S[0].title}</div>${ic('chevr', 16)}`)}
<div class="row" style="justify-content:flex-end;margin-top:16px">${bt('btn btn-p btn-s', NAV('s04'), 'Open report')}</div></div>`,
  });

  // s04: the finished report
  BUILD.s04 = () => {
    const rows = S.map((s) => bt('row', TOAST, `<span>${s.n}. ${s.title}</span>${markerOf([...new Set(s.paras.flatMap((p) => p.on))], true)}`, 'style="justify-content:space-between;padding:12px 0;border-top:1px solid var(--line);font-size:14px"')).join('');
    const rail = `<aside class="rail"><div class="rail-h"><span class="t-h3">This report</span></div><div class="rail-sub">Finished at ${D.t.done}. Read at ${D.t.read}.</div>
<div class="stat" style="margin-top:0"><div><b>${nS}</b><span>sections</span></div><div><b>${kept}</b><span>companies</span></div></div>
<div class="stat"><div><b>${nA}</b><span>assumptions</span></div><div><b>${A.filter((a) => stateOf(a.n, 's04') === 'answered').length}</b><span>answered by a person</span></div></div>
<div class="note" style="margin-top:16px">${ic('layers', 16)}<div>The blue marker beside a paragraph shows how many assumptions it rests on.</div></div>
<div style="margin-top:24px" class="t-h3">Sections</div>
${rows}</aside>`;
    return { body: `<div class="cols"><div class="main">${reportHeader(`${metaSpan('clock', `Started ${D.t.start}, finished ${D.t.done}`)}${metaSpan('updated', `Took ${D.mins.full} minutes`)}${metaSpan('list', `${nS} sections`)}`, asBtn('o', NAV('s05')))}
${S.map((s) => secHtml(s)).join('')}</div>${rail}</div>` };
  };

  // s05: the assumptions
  BUILD.s05 = () => ({ body: `<div class="cols"><div class="main">${reportHeader(`${metaSpan('clock', `Finished ${D.t.done}`)}${metaSpan('list', `${nS} sections`)}`, asBtn('p', NAV('s04'), true))}
${S.map((s) => secHtml(s)).join('')}</div>${assumptionsRail('s05')}</div>` });

  // s06: change one
  BUILD.s06 = () => {
    const a = A[0];
    const radio = (sel, act, inner) => `<div class="opt${sel ? ' sel' : ''}" role="radio" aria-checked="${sel ? 'true' : 'false'}" tabindex="0"${act ? ' ' + act : ''}><span class="radio"></span><div>${inner}</div></div>`;
    const rail = `<aside class="rail">${bt('row t-small sub', NAV('s05'), `${ic('back', 14)}All assumptions`, 'style="gap:8px;margin-bottom:16px;font-weight:600;width:auto"')}
<div class="rail-h"><span class="t-h3">1. ${a.title}</span>${statePill('assumed')}</div>
<div class="rail-sub">The run took the last two quarters as ${a.chose}. Pick another reading and see what it costs before you start.</div>
<div role="radiogroup" aria-label="${a.title}">${radio(false, TOAST, `<div class="on1">${a.chose} <span class="dflt">Current reading</span></div><div class="on2">The last two quarters that the companies with calls have all reported.</div>`)}
${radio(true, '', `<div class="on1">${a.next}</div><div class="on2">Q4 calls have been held by ${D.q4Held.length} of the ${D.companies.length} companies so far.</div>`)}
${radio(false, TOAST, `<div class="on1">${a.instead[1]}</div><div class="on2">One quarter. Fewer companies.</div>`)}</div>
<div class="cost"><div class="ct">What changing it costs</div>
<div class="cr"><span>Sections that rest on it</span><b>${aff1.length} of ${nS}</b></div>
<div class="bar5">${S.map((s) => `<i class="${aff1.indexOf(s.n) >= 0 ? 'on' : ''}">${s.n}</i>`).join('')}</div>
<div class="cr" style="margin-top:8px"><span>Re-run time</span><b>about ${D.mins.partial} minutes</b></div>
<div class="cr"><span>The whole run took</span><span>about ${D.mins.full} minutes</span></div>
<div class="cr"><span>Left as they are</span><span>${untouched1.length} of ${nS}: sections ${list(untouched1)}</span></div></div>
<div class="note">${ic('compare', 16)}<div>Each changed section keeps its earlier text, so you can compare before and after.</div></div>
<div class="row" style="gap:12px;margin-top:24px">${bt('btn btn-p', NAV('s07'), `${ic('updating', 16)}Re-run ${aff1.length} sections`)}${bt('btn btn-g', NAV('s05'), 'Cancel')}</div></aside>`;
    const will = `<span class="pill st-updating" style="font-weight:600">${ic('updating', 14)}Will re-run</span>`;
    return { body: `<div class="cols"><div class="main">${reportHeader(`${metaSpan('clock', `Finished ${D.t.done}`)}${metaSpan('list', `${nS} sections`)}`, asBtn('p', TOAST, true))}
${S.map((s) => secHtml(s, aff1.indexOf(s.n) >= 0 ? { cls: 'mark', pill: will } : {})).join('')}</div>${rail}</div>` };
  };

  // s07: re-running two sections
  BUILD.s07 = () => {
    const upd = STATE.updating();
    const un = STATE.unchanged();
    const pct = Math.round(((D.mins.partial - D.mins.partialLeft) / D.mins.partial) * 100);
    return { body: `<div class="cols"><div class="main">${reportHeader(`${metaSpan('clock', `Finished ${D.t.done}`)}${metaSpan('list', `${nS} sections`)}`, asBtn('o', TOAST))}
${dv('banner', NAV('s08'), `${ic('updating', 22)}<div class="grow"><div class="bt">Re-running ${aff1.length} of ${nS} sections for ${A[0].next}</div><div class="bs">Started ${D.t.change}. About ${D.mins.partialLeft} minutes left. You can keep reading.</div></div><div class="bar"><i style="width:${pct}%;--w0:${pct}%"></i></div>`)}
${S.map((s) => (aff1.indexOf(s.n) >= 0 ? secHtml(s, { cls: 'upd', pill: upd }) : secHtml(s, { pill: un }))).join('')}</div>${assumptionsRail('s07')}</div>` };
  };

  // s08: updated. cmp2 says whether the comparison under section 2 is open
  BUILD.s08 = (st) => {
    const s2 = S[1];
    const open = st.cmp2 !== false;
    const cmpBtn = (act, extra) => bt('btn btn-g btn-s', act, `${ic('compare', 14)}See what changed`, `style="margin-left:auto"${extra ? ' ' + extra : ''}`);
    const old2 = s2.paras[0].t, new2 = s2.v2.paras[0].t;
    const cmp2 = open ? `<div class="cmp"><div><div class="ch">${ic('clock', 13)}Before, for ${A[0].chose}</div>${old2.replace('held by two of the four companies in Q3', '<span class="del">held by two of the four companies in Q3</span>')}</div><div><div class="ch">${ic('updated', 13)}Now, for ${A[0].next}</div>${new2.replace('Between Q3 and Q4, Brannock Stores raised own-label prices on some lines.', '<span class="ins">Between Q3 and Q4, Brannock Stores raised own-label prices on some lines.</span>')}</div></div>` : '';
    const un = STATE.unchanged();
    return { body: `<div class="cols"><div class="main">${reportHeader(`${metaSpan('clock', `Finished ${D.t.done}`)}${metaSpan('updated', `${aff1.length} sections updated ${D.t.reDone}`)}`, asBtn('o', TOAST))}
<div class="banner ud">${ic('updated', 22)}<div class="grow"><div class="bt">${aff1.length} sections updated at ${D.t.reDone}</div><div class="bs">Sections ${list(untouched1)} are unchanged. The re-run took ${D.mins.partial} minutes, against about ${D.mins.full} for the whole run.</div></div></div>
${S.map((s) => {
      if (s.n === 2) return secHtml(s, { cls: 'done2', ver: 2, pill: STATE.updated(D.t.reDone) + cmpBtn('data-act="cmp2"', `aria-expanded="${open ? 'true' : 'false'}"`), extra: cmp2 });
      if (s.n === 5) return secHtml(s, { cls: 'done2', ver: 2, pill: STATE.updated(D.t.reDone) + cmpBtn(TOAST) });
      return secHtml(s, { pill: un });
    }).join('')}</div>${assumptionsRail('s08')}</div>` };
  };

  // s09: nothing assumed
  BUILD.s09 = () => {
    const o = D.other;
    const rail = `<aside class="rail"><div class="rail-h"><span class="t-h3">Assumptions</span><span class="mute t-small">None</span></div><div class="rail-sub">&nbsp;</div>
<div class="zero"><div class="zt">${ic('checkc', 20)}Nothing assumed</div><p>Your question named the company, the call and the topic, so the run had no choices to make.</p></div></aside>`;
    return { body: `<div class="cols"><div class="main"><div class="row" style="justify-content:space-between;align-items:flex-start"><div class="runhead">${ic('spark', 20)}Deep Research</div>${bt('btn btn-g', NAV('r01'), 'Ask a new question')}</div>
<h1 class="t-title rtitle">${o.question}</h1><div class="runmeta">${metaSpan('clock', `Started ${o.start}, finished ${o.done}`)}${metaSpan('updated', `Took ${o.mins} minutes`)}${metaSpan('list', '1 section')}</div>
<section class="sec"><div class="gut"></div><div><h3>1. ${o.section.title}</h3><div class="para">${o.section.t} <span class="cites">${o.section.cites.map(cite).join(' ')}</span></div></div></section></div>${rail}</div>` };
  };

  // ---------- state machine (pure) ----------
  // state: { screen, cmp2, history[] }. cmp2 is whether the comparison under section 2 on s08 is open.
  const SCREENS = ['r01', 's01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09'];
  // the clicks that change the screen, from where to where
  const EDGES = { r01: ['s01'], s01: ['s02'], s02: ['s03'], s03: ['s04'], s04: ['s05'], s05: ['s04', 's06'], s06: ['s05', 's07'], s07: ['s08'], s08: [], s09: ['r01'] };
  const initial = () => ({ screen: 's01', cmp2: true, history: [] });
  const preset = (id, over) => {
    if (SCREENS.indexOf(id) < 0) return null;
    return { screen: id, cmp2: over && typeof over.cmp2 === 'boolean' ? over.cmp2 : true, history: id === 's01' ? [] : ['s01'] };
  };
  const canGoBack = (s) => s.history.length > 0;

  function next(s, a) {
    if (!a || typeof a !== 'object') return s;
    switch (a.type) {
      case 'nav':
        if ((EDGES[s.screen] || []).indexOf(a.to) < 0) return s;
        return { screen: a.to, cmp2: true, history: s.history.concat(s.screen) };
      case 'cmp2':
        if (s.screen !== 's08') return s;
        return { screen: s.screen, cmp2: !s.cmp2, history: s.history };
      case 'go': {
        if (SCREENS.indexOf(a.screen) < 0) return s;
        if (a.screen === s.screen && s.cmp2) return s;
        return { screen: a.screen, cmp2: true, history: a.screen === s.screen ? s.history : s.history.concat(s.screen) };
      }
      case 'back': {
        if (!s.history.length) return s;
        return { screen: s.history[s.history.length - 1], cmp2: true, history: s.history.slice(0, -1) };
      }
      case 'restart':
        if (s.screen === 's01' && s.cmp2 && !s.history.length) return s;
        return initial();
      default: return s;
    }
  }
  // the report keeps its scroll position between these
  const keepsScroll = (from, to) => {
    const rep = ['s04', 's05', 's06'];
    return (from !== to && rep.indexOf(from) >= 0 && rep.indexOf(to) >= 0) || (from === 's07' && to === 's08');
  };

  // ---------- rendering ----------
  function renderScreen(s) {
    const o = BUILD[s.screen](s);
    return `${topbar()}<main class="scroll"><div class="content">${o.body}</div></main><div class="sbar" aria-hidden="true"><i></i></div>${o.overlay || ''}`;
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, canGoBack, keepsScroll, SCREENS, EDGES, HEIGHTS, D };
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
  if (staticMode && params.has('cmp2')) over0.cmp2 = params.get('cmp2') !== '0';
  let st = preset(params.get('screen') || 's01', over0) || initial();
  let toastTimer = 0;
  let autoTimer = 0;

  function fit() {
    const w = win.innerWidth, h = win.innerHeight;
    let s, x = 0, y = 0;
    if (framed || staticMode) { s = w / 1440; } else {
      s = Math.min(w / 1440, (h - 56) / 900);
      x = (w - 1440 * s) / 2;
      y = Math.max(0, (h - 56 - 900 * s) / 2);
    }
    const r = rootEl.style;
    r.setProperty('--s', String(s));
    r.setProperty('--x', x + 'px');
    r.setProperty('--y', y + 'px');
    // at exactly 1:1 an identity transform only changes how text is snapped to pixels, so drop it
    scaler.style.transform = s === 1 ? 'none' : '';
  }

  function updateBar() {
    const sc = view.querySelector('.scroll');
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

  function clearAuto() { if (autoTimer) { win.clearTimeout(autoTimer); autoTimer = 0; } }
  // s07 moves on by itself after about 4 seconds, unless motion is off
  function armAuto() {
    clearAuto();
    if (st.screen !== 's07' || noMotion()) return;
    autoTimer = win.setTimeout(() => {
      autoTimer = 0;
      if (st.screen === 's07') dispatch({ type: 'nav', to: 's08' }, 'move');
    }, 4000);
  }

  // changed: the screen changed, so cross-fade from a copy of the old one and play the arrival motion
  function paint(prevScreen, changed, focusMode) {
    const ae = doc.activeElement;
    const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act ? '[data-act="' + ae.dataset.act + '"]' + (ae.dataset.to ? '[data-to="' + ae.dataset.to + '"]' : '') : '';
    const oldSc = view.querySelector('.scroll');
    const oldTop = oldSc ? oldSc.scrollTop : 0;
    const fade = changed && !noMotion() && view.firstChild;
    let ghost = null;
    if (fade) {
      ghost = doc.createElement('div');
      ghost.className = 'scr ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      ghost.setAttribute('data-screen', prevScreen);
      ghost.innerHTML = view.innerHTML;
      const gSc = ghost.querySelector('.scroll');
      if (gSc) gSc.scrollTop = oldTop;
    }
    view.className = 'scr';
    view.setAttribute('data-screen', st.screen);
    rootEl.style.setProperty('--sh', '900px');
    view.innerHTML = renderScreen(st);
    if (changed && !noMotion()) { void view.offsetWidth; view.classList.add('a-screen'); }
    if (ghost) {
      scaler.insertBefore(ghost, ptoast);
      win.setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 220);
    }
    const sc = view.querySelector('.scroll');
    if (staticMode && sc) {
      // a static screen is drawn at its full height, so the stage grows to fit it
      const h = Math.max(900, 56 + sc.scrollHeight);
      rootEl.style.setProperty('--sh', h + 'px');
      rootEl.setAttribute('data-h', String(h));
    }
    fit();
    if (sc) {
      sc.scrollTop = !changed || keepsScroll(prevScreen, st.screen) ? oldTop : 0;
      sc.addEventListener('scroll', updateBar, { passive: true });
    }
    updateBar();
    armAuto();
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

  // mode: 'move' puts focus on the new screen, 'keep' keeps it on the same control, '' leaves it
  function dispatch(action, mode) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    const changed = st.screen !== prev.screen;
    paint(prev.screen, changed, mode === 'move' ? (changed ? 'move' : 'keep') : mode);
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
    else if (a === 'nav') dispatch({ type: 'nav', to: t.dataset.to }, 'move');
    else if (a === 'cmp2') dispatch({ type: 'cmp2' }, 'move');
  });

  // div role="button" and role="radio" answer Enter and Space like a button
  doc.addEventListener('keydown', (e) => {
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.getAttribute && (t.getAttribute('role') === 'button' || t.getAttribute('role') === 'radio') && t.tagName !== 'BUTTON') {
      e.preventDefault();
      t.click();
    }
  });

  win.addEventListener('message', (e) => {
    if (e.origin !== win.location.origin) return;
    if (e.source !== win.parent && e.source !== win) return;
    const d = e.data;
    if (!d || typeof d !== 'object' || d.target !== 'concept-proto') return;
    if (d.type === 'go' && typeof d.screen === 'string') dispatch({ type: 'go', screen: d.screen }, '');
    else if (d.type === 'restart') dispatch({ type: 'restart' }, '');
    else if (d.type === 'back') dispatch({ type: 'back' }, '');
  });

  win.addEventListener('resize', () => { fit(); updateBar(); });
  paint(st.screen, false, '');
  post();
})(typeof window !== 'undefined' ? window : globalThis);
