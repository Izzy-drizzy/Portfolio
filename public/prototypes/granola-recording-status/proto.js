/* Concept prototype: a status line on every iPhone note. Unsolicited concept, not affiliated with Granola.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data, written once. Every number here is invented. ----------
  const D = {
    note: { title: 'Harbor Dental onsite', start: '10:05', date: 'Today', minutes: 42, attendees: 3 },
    size: { total: 38.4, sent: 21.7 },
    rec: { elapsed: '18:24', elapsedSilent: '26:10', elapsedPaused: '33:00', silenceMin: 2, callFrom: '10:38', callTo: '10:41', missed: '3 min 12 s' },
    other: { title: 'Marlow Freight call', time: '08:30', people: 2, size: 15.8, sent: 6.2 },
    older: { title: 'Planning check-in', when: 'Yesterday', time: '15:00', people: 5, minutes: 31 },
    upcoming: [
      { title: 'Harbor Dental onsite', mon: 'NOV', day: 26, time: '10:05', people: 3, act: 'open-harbor' },
      { title: 'Pricing review', mon: 'NOV', day: 27, time: '14:00', people: 4 },
    ],
    clock: { home: '10:03', rec: '10:23', silent: '10:31', paused: '10:41', ended: '10:51', fail: '10:58', ready: '11:04', list: '10:56', offline: '10:53' },
  };
  const pct = (D.size.sent / D.size.total * 100).toFixed(1) + '%';
  const mb = (n) => n.toFixed(1);
  const nowhere = 'data-act="nowhere"';

  // ---------- icons ----------
  const I = {
    back: '<path d="M14.5 5 7.5 12l7 7"/>',
    share: '<path d="M12 15V4M8 8l4-4 4 4M6 12v7h12v-7"/>',
    folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    clip: '<path d="m19 11-7 7a4.5 4.5 0 0 1-6.4-6.4l7.5-7.5a3 3 0 0 1 4.2 4.2L9.3 15.3a1.5 1.5 0 0 1-2.1-2.1L14 6.5"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    phone: '<path d="M6.5 4h3l1.5 4-2 1.5a10 10 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4.5 6a2 2 0 0 1 2-2z"/>',
    chat: '<path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-7l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z"/>',
    pencil: '<path d="m4 20 1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/>',
    pause: '<path d="M8.5 6v12M15.5 6v12"/>',
    tick: '<path d="m6 12.5 4 4 8-9"/>',
    lock: '<rect x="6" y="11" width="12" height="9" rx="2.5"/><path d="M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11"/>',
    mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
    alert: '<path d="M12 7v6.5M12 17v.1"/>',
    cloudoff: '<path d="M7 18a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 15.4 8.2M18.5 12.5A3.5 3.5 0 0 1 17.5 18H11M4 4l16 16"/>',
    x: '<path d="M7 7l10 10M17 7 7 17"/>',
    retry: '<path d="M19 12a7 7 0 1 1-2.2-5.1M19 4.5v4h-4"/>',
    phoneoff: '<path d="M6.5 4h3l1.5 4-2 1.5a10 10 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4.5 6a2 2 0 0 1 2-2zM4 4l16 16"/>',
  };
  const ic = (n, s = 20, sw = 1.8, st = '') => `<svg class="ic" viewBox="0 0 24 24" style="width:${s}px;height:${s}px;${st}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  // ---------- parts. Everything a person can tap carries data-act ----------
  const status = (time, off) => `<div class="sb${off ? ' off' : ''}" aria-hidden="true"><span class="time">${time}</span><span class="r"><span class="sig"><i></i><i></i><i></i><i></i></span><span class="nosig">No service</span><span class="bat"><i></i></span></span></div>`;
  const rb = (icon, act, label) => `<button type="button" class="rb" data-act="${act}" aria-label="${label}">${ic(icon, 21, 1.8)}</button>`;

  // level meter: 28 bars. These heights are the still picture, the script moves them in s01.
  const LV = [5, 9, 14, 8, 18, 24, 13, 7, 16, 26, 20, 11, 6, 15, 22, 28, 17, 9, 12, 21, 25, 14, 8, 10, 19, 12, 6, 4];
  const meter = (mode, cap) => `<div class="lvl" data-meter="${mode}" aria-hidden="true">${LV.map((h) => mode === 'live' ? `<i class="lvl-bar" style="--h:${h}px"></i>` : `<i class="lvl-bar ${mode}" style="--h:4px"></i>`).join('')}</div>${cap ? `<div class="lvl-cap"><span>${cap[0]}</span><span>${cap[1]}</span></div>` : ''}`;

  const stage = (name, state, meta, sub, extra = '') => {
    const mark = state === 'done' ? ic('tick', 14, 2.6) : state === 'stop' ? ic('alert', 14, 2.6) : state === 'fail' ? ic('x', 13, 2.8) : '';
    return `<div class="stage ${state}" data-stage="${name.toLowerCase().replace(/ /g, '-')}"><i class="rail"></i><span class="tick">${mark}</span><span class="st-name">${name}</span><span class="st-meta">${meta || ''}</span>${extra}${sub ? `<div class="st-sub">${sub}</div>` : ''}</div>`;
  };
  const upbar = (p, paused) => `<div class="upbar${paused ? ' paused' : ''}"><i class="upfill" style="--p:${p}"></i></div>`;
  const elapsed = (t) => `<span data-elapsed>${t}</span>`;

  // the status line. One component, one place on the note, every state.
  const line = (k) => {
    const head = (ico, word, meta) => `<div class="stl-head">${ico}<span class="stl-word">${word}</span>${meta ? `<span class="stl-meta">${meta}</span>` : ''}</div>`;
    const cls = { rec: '', silent: 'warn', paused: 'hold', up: '', wait: 'warn', fail: 'fail', ready: '' }[k];
    const auto = k === 'up' ? ' data-auto="s07"' : '';
    let inner = '';
    if (k === 'rec') inner = head('<span class="stl-ic rec"><i class="rec-dot"></i></span>', 'Recording', elapsed(D.rec.elapsed))
      + meter('live', ['Hearing the room', '']) + '<div class="stl-text small">Audio is saved on this phone as it records.</div>';
    if (k === 'silent') inner = head(`<span class="stl-ic warn">${ic('mic', 15, 2)}</span>`, `Nothing heard for ${D.rec.silenceMin} min`, elapsed(D.rec.elapsedSilent))
      + meter('quiet') + '<div class="stl-text">Check that the microphone is not covered. Recording carries on.</div>';
    if (k === 'paused') inner = head(`<span class="stl-ic hold">${ic('phoneoff', 15, 2)}</span>`, 'Recording paused', D.rec.elapsedPaused)
      + `<div class="stl-text">The phone was on a call from ${D.rec.callFrom} to ${D.rec.callTo}. About ${D.rec.missed} was not recorded.</div>`
      + '<div class="stl-text small">Granola records only calls placed from its own dialer.</div>'
      + '<div class="stl-act"><button type="button" class="pill" data-act="resume">Resume</button></div>';
    if (k === 'up') inner = head('<span class="stl-ic ok"><i class="rec-dot" style="background:var(--ink);width:8px;height:8px"></i></span>', 'Uploading', `<span data-mb>${mb(D.size.sent)} of ${mb(D.size.total)} MB</span>`)
      + `<div class="stages">${stage('Saved on this phone', 'done', `${D.note.minutes} min`)}${stage('Uploading', 'now', '', '', upbar(pct))}${stage('Writing notes', 'todo')}${stage('Ready', 'todo', '', '', '')}</div>`
      + '<div class="stl-text small">You can leave the app. This carries on in the background.</div>';
    if (k === 'wait') inner = head(`<span class="stl-ic warn">${ic('cloudoff', 15, 2)}</span>`, 'Waiting for a connection')
      + `<div class="stages">${stage('Saved on this phone', 'done', `${D.note.minutes} min`)}${stage('Uploading', 'stop', '', 'Stopped at <b>' + mb(D.size.sent) + ' of ' + mb(D.size.total) + ' MB</b>', upbar(pct, true))}${stage('Writing notes', 'todo')}${stage('Ready', 'todo')}</div>`
      + '<div class="stl-text">No connection. Your recording is kept on this phone and will carry on by itself.</div>'
      + '<div class="stl-act"><button type="button" class="pill" data-act="try-now">Try now</button></div>';
    if (k === 'fail') inner = head(`<span class="stl-ic bad">${ic('x', 14, 2.8)}</span>`, 'Notes could not be written')
      + `<div class="stages">${stage('Saved on this phone', 'done', `${D.note.minutes} min`)}${stage('Uploading', 'done', `${mb(D.size.total)} MB`)}${stage('Writing notes', 'fail', 'Stopped', 'Writing stopped part way.')}${stage('Ready', 'todo')}</div>`
      + '<div class="stl-text">Your recording is kept, so the notes can still be written.</div>'
      + `<div class="stl-act"><button type="button" class="pill" data-act="try-again">${ic('retry', 16, 2)}Try again</button><button type="button" class="textlink" ${nowhere}>Report a bug</button></div>`;
    if (k === 'ready') inner = head(`<span class="stl-ic ok">${ic('tick', 15, 2.6)}</span>`, 'Ready', 'On all your devices');
    return `<div class="stline ${cls}" data-line="${k}"${auto}>${inner}</div>`;
  };

  // note frame: title and chips stay put, the line sits directly under them
  const typed = `<div class="nbody"><ul>
  <li>Front desk books by phone, 3 locations</li>
  <li>Wants one inbox for missed calls</li>
  <li>Asked about pricing for 12 seats</li></ul></div>`;
  const chips = (fold, date, time) => `<div class="chips"><button type="button" class="chip" ${nowhere}>${ic('cal', 14, 1.8)}${date} ${time}</button><button type="button" class="chip sq" ${nowhere} aria-label="Folder">${ic('folder', 15, 1.7)}</button><button type="button" class="chip sq" ${nowhere} aria-label="Attachments">${ic('clip', 15, 1.7)}</button>${fold === 'show' ? `<div class="fold-tick show" data-fold role="img" aria-label="Ready">${ic('tick', 15, 2.8)}</div>` : `<div class="fold-tick" data-fold aria-hidden="true">${ic('tick', 15, 2.8)}</div>`}</div>`;
  const noteTop = (time, backAct, off, fold) => `${status(time, off)}<div class="topbar">${rb('back', backAct, 'Back')}<div class="grp">${rb('share', 'nowhere', 'Share')}</div></div><h1 class="ntitle">${D.note.title}</h1>${chips(fold, D.note.date, D.note.start)}`;
  const recDock = (label) => `<div class="recdock"><button type="button" class="pz" ${nowhere} aria-label="Pause recording">${ic('pause', 20, 2.4)}</button><div class="rt">${elapsed(label)}<small>Saved on this phone</small></div><button type="button" class="end" data-act="end">End</button></div>`;
  const homeTop = () => `<div class="topbar">${rb('folder', 'nowhere', 'Folders')}<div class="grp">${rb('search', 'nowhere', 'Search')}<button type="button" class="avatar" ${nowhere} aria-label="Account BN">BN</button></div></div>`;
  const homeDock = () => `<div class="fadeout"></div>
  <div class="dock"><button type="button" class="phn" ${nowhere} aria-label="Phone">${ic('phone', 22, 1.8)}</button><button type="button" class="ask" ${nowhere}>${ic('chat', 20, 1.8)}Ask anything</button><button type="button" class="fab" data-act="compose" aria-label="New note">${ic('pencil', 22, 1.9)}</button></div>`;
  const lockIc = `<span class="lock" aria-hidden="true">${ic('lock', 18, 1.7)}</span>`;
  const row = (act, inner, extra = '') => `<div class="nrow${extra}" role="button" tabindex="0" data-act="${act}">${inner}</div>`;

  const S = {};

  // r01 replica: iPhone home
  S.r01 = () => `
  ${status(D.clock.home)}
  ${homeTop()}
  <h1 class="h1">My notes</h1>
  <div class="sec">Coming up</div>
  <div class="list">${D.upcoming.map((u) => row(u.act || 'nowhere', `<div class="datebox"><b>${u.mon}</b><span>${u.day}</span></div><div class="tx"><div class="tt">${u.title}</div><div class="mt">${u.time} · ${u.people} attendees</div></div>`)).join('')}</div>
  <div class="sec">Today</div>
  <div class="list">${row('nowhere', `<div class="ini" style="background:#cebef8">MF</div><div class="tx"><div class="tt">${D.other.title}</div><div class="mt">${D.other.time} · ${D.other.people} attendees</div></div>${lockIc}`)}
  </div><div class="sec">Yesterday</div><div class="list">${row('open-planning', `<div class="ini" style="background:#e5eacd">PC</div><div class="tx"><div class="tt">${D.older.title}</div><div class="mt">${D.older.time} · ${D.older.people} attendees</div></div>${lockIc}`)}</div>
  ${homeDock()}`;

  // r02 replica: a finished note. No status line, as today.
  S.r02 = () => `
  ${status(D.clock.home)}
  <div class="topbar">${rb('back', 'back', 'Back')}<div class="grp">${rb('share', 'nowhere', 'Share')}</div></div>
  <h1 class="ntitle">${D.older.title}</h1>
  <div class="chips"><button type="button" class="chip" ${nowhere}>${ic('cal', 14, 1.8)}${D.older.when} ${D.older.time}</button><button type="button" class="chip sq" ${nowhere} aria-label="Folder">${ic('folder', 15, 1.7)}</button><button type="button" class="chip sq" ${nowhere} aria-label="Attachments">${ic('clip', 15, 1.7)}</button></div>
  <div class="nbody" style="padding-top:22px">
    <div class="hd"><i>#</i>What shipped this week</div><ul>
      <li>Rota export is live for all 4 sites</li><li class="ai">Two sites already switched over</li><li class="ai">Third site waits for badge readers</li></ul>
    <div class="hd"><i>#</i>Next steps</div><ul>
      <li>Send the Q1 hiring plan to Ines</li><li class="ai">Draft due Friday</li><li>Book the supplier review</li></ul>
  </div>`;

  S.s01 = () => `${noteTop(D.clock.rec, 'nowhere')}${line('rec')}${typed}${recDock(D.rec.elapsed)}`;
  S.s02 = () => `${noteTop(D.clock.silent, 'nowhere')}${line('silent')}${typed}${recDock(D.rec.elapsedSilent)}`;
  S.s03 = () => `${noteTop(D.clock.paused, 'nowhere')}${line('paused')}${typed}`;
  S.s04 = () => `${noteTop(D.clock.ended, 'back')}${line('up')}${typed}`;
  S.s05 = () => `${noteTop(D.clock.offline, 'back', true)}${line('wait')}${typed}`;
  S.s06 = () => `${noteTop(D.clock.fail, 'back')}${line('fail')}${typed}`;
  const enhanced = (pad) => `
  <div class="nbody" style="padding-top:${pad}px">
    <div class="hd"><i>#</i>What they need</div><ul>
      <li>One inbox for missed calls</li><li class="ai">Front desk books by phone at all 3 locations</li><li class="ai">Missed calls are written on paper today</li></ul>
    <div class="hd"><i>#</i>Pricing</div><ul>
      <li>Asked about pricing for 12 seats</li><li class="ai">Wants a quote before the end of the month</li></ul>
    <div class="hd"><i>#</i>Next steps</div><ul>
      <li class="ai">Send quote for 12 seats</li><li class="ai">Set up a trial inbox for the Oak Street site</li></ul>
  </div>`;
  S.s07 = () => `${noteTop(D.clock.ready, 'back')}${line('ready')}${enhanced(20)}`;
  S.s07b = () => `${noteTop(D.clock.ready, 'back', false, 'show')}${enhanced(24)}`;

  // s08 home with statuses
  const harborStat = (h) => {
    const sent = `${mb(D.size.sent)} of ${mb(D.size.total)} MB`;
    if (h === 'waiting') return { stat: '<i class="dot wait"></i>Waiting for a connection', bar: '<div class="upbar slim paused"><i class="upfill" style="--p:' + pct + '"></i></div>' };
    if (h === 'failed') return { stat: '<i class="dot wait"></i>Notes could not be written', bar: '' };
    if (h === 'ready') return { stat: `<span class="okt">${ic('tick', 10, 3.2)}</span>Ready`, bar: '' };
    return { stat: `<i class="dot up"></i>Uploading, ${sent}`, bar: '<div class="upbar slim"><i class="upfill" style="--p:' + pct + '"></i></div>' };
  };
  S.s08 = (h) => { const hs = harborStat(h); return `
  ${status(D.clock.list)}
  ${homeTop()}
  <h1 class="h1">My notes</h1>
  <div class="sec">Today</div>
  <div class="list">
    ${row('open-note', `<div class="ini" style="background:#d1e043">HD</div><div class="tx"><div class="tt">${D.note.title}</div><div class="mt">${D.note.start} · ${D.note.minutes} min</div>
      <div class="rstat">${hs.stat}</div>${hs.bar}</div>`, hs.bar ? ' has-bar' : '')}
    ${row('nowhere', `<div class="ini" style="background:#cebef8">MF</div><div class="tx"><div class="tt">${D.other.title}</div><div class="mt">${D.other.time} · ${D.other.people} attendees</div>
      <div class="rstat"><i class="dot wait"></i>Waiting to upload</div><div class="upbar slim paused"><i class="upfill" style="--p:0%"></i></div></div>`, ' has-bar')}
  </div>
  <div class="sec">${D.older.when}</div>
  <div class="list">${row('nowhere', `<div class="ini" style="background:#e5eacd">PC</div><div class="tx"><div class="tt">${D.older.title}</div><div class="mt">${D.older.time} · ${D.older.minutes} min</div>
      <div class="rstat"><span class="okt">${ic('tick', 10, 3.2)}</span>Ready</div></div>`)}</div>
  ${homeDock()}`; };

  // ---------- state machine (pure) ----------
  const SCREENS = ['r01', 'r02', 's01', 's02', 's03', 's04', 's05', 's06', 's07', 's07b', 's08'];
  const HARBOR = ['uploading', 'waiting', 'failed', 'ready'];
  const initial = () => ({ screen: 'r01', harbor: 'uploading' });
  // the Harbor Dental row on s08 follows the screen you came back from
  const LEFT = { s04: 'uploading', s05: 'waiting', s06: 'failed', s07: 'ready', s07b: 'ready' };
  const OPEN = { uploading: 's04', waiting: 's05', failed: 's06', ready: 's07b' };
  const harborOf = (s) => (HARBOR.indexOf(s.harbor) >= 0 ? s.harbor : 'uploading');

  // action type -> { from screen: to screen }. Anything else is a no-op.
  const T = {
    'open-harbor': { r01: 's01' },
    compose: { r01: 's01', s08: 's01' },
    'open-planning': { r01: 'r02' },
    end: { s01: 's04', s02: 's04' },
    resume: { s03: 's01' },
    'try-now': { s05: 's04' },
    'try-again': { s06: 's07' },
    'upload-done': { s04: 's07' },
    fold: { s07: 's07b' },
    back: { r02: 'r01', s01: 'r01', s02: 'r01', s03: 'r01', s04: 's08', s05: 's08', s06: 's08', s07: 's08', s07b: 's08', s08: 'r01' },
  };

  const canGoBack = (s) => s.screen !== 'r01';

  function next(s, a) {
    if (!a || typeof a.type !== 'string') return s;
    if (a.type === 'go') {
      if (SCREENS.indexOf(a.screen) < 0) return s;
      // same screen with a changed Harbor row: reset the row, otherwise nothing changed
      if (a.screen === s.screen) return s.harbor === undefined || s.harbor === 'uploading' ? s : { screen: s.screen, harbor: 'uploading' };
      return { screen: a.screen, harbor: 'uploading' };
    }
    if (a.type === 'restart') return s.screen === 'r01' ? s : initial();
    if (a.type === 'open-note') return s.screen === 's08' ? { screen: OPEN[harborOf(s)], harbor: harborOf(s) } : s;
    if (a.type === 'back' && Object.prototype.hasOwnProperty.call(LEFT, s.screen)) return { screen: 's08', harbor: LEFT[s.screen] };
    const row = Object.prototype.hasOwnProperty.call(T, a.type) ? T[a.type] : null;
    const to = row && Object.prototype.hasOwnProperty.call(row, s.screen) ? row[s.screen] : null;
    return to ? { screen: to, harbor: harborOf(s) } : s;
  }

  const renderScreen = (id, harbor) => (S[id] || S.r01)(harbor);
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  // elapsed time text
  const fmt = (sec) => {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), r = sec % 60;
    const p = (n) => (n < 10 ? '0' : '') + n;
    return h ? h + ':' + p(m) + ':' + p(r) : p(m) + ':' + p(r);
  };
  const toSec = (t) => { const x = t.split(':').map(Number); return x.length === 3 ? x[0] * 3600 + x[1] * 60 + x[2] : x[0] * 60 + x[1]; };

  const api = { next, initial, HARBOR, canGoBack, snapshot, renderScreen, fmt, SCREENS, data: D, timing: null, pending: () => 0 };
  root.ConceptProto = api;

  // ---------- browser view ----------
  if (typeof document === 'undefined' || typeof window === 'undefined' || root !== window) return;

  const win = window;
  const doc = document;
  const params = new URLSearchParams(win.location.search);
  const framed = win.self !== win.top;
  const html = doc.documentElement;
  html.classList.add(framed ? 'framed' : 'standalone');
  if (params.get('static') === '1') html.classList.add('static');
  const isStatic = () => params.get('static') === '1' || (win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const phone = doc.getElementById('phone');
  const view = doc.getElementById('view');
  const toast = doc.getElementById('toast');

  // timings, in ms
  const TM = {
    fade: 200, fadeCleanup: 260,
    uploadDelay: 300, uploadFill: 4000, tickSettle: 300, writingAfter: 320, writingHold: 2500,
    foldAfter: 1800, reducedUpload: 3000, foldDur: 350,
    meterMin: 140, meterJitter: 100,
    toast: 1600,
  };
  api.timing = TM;

  const want = params.get('screen');
  let st = SCREENS.indexOf(want) >= 0 ? { screen: want, harbor: 'uploading' } : initial();

  const timers = new Set();
  let raf = 0, toastTimer = 0, cleanTimer = 0;
  const later = (fn, ms) => { const id = win.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  function stopMotion() {
    timers.forEach((id) => win.clearTimeout(id));
    timers.clear();
    if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
  }
  api.pending = () => timers.size + (raf ? 1 : 0);

  function fit() {
    const w = win.innerWidth, h = win.innerHeight;
    let s, x = 0, y = 0;
    if (params.get('static') === '1') { s = 1; } else if (framed) { s = w / 360; } else {
      s = Math.min(1, w / 360, h / 860);
      x = (w - 360 * s) / 2;
      y = Math.max(0, (h - 860 * s) / 2);
    }
    html.style.setProperty('--s', String(s));
    html.style.setProperty('--x', x + 'px');
    html.style.setProperty('--y', y + 'px');
  }

  function post() {
    if (!framed) return;
    try { win.parent.postMessage(snapshot(st), win.location.origin); } catch (e) { /* origin not postable (file://) */ }
  }

  // ----- motion -----
  const rand = Math.random;

  // s01 and s02: elapsed time counts up each second from the number on screen
  function runElapsed(layer) {
    const els = Array.prototype.slice.call(layer.querySelectorAll('[data-elapsed]'));
    if (!els.length) return;
    const base = toSec(els[0].textContent);
    const t0 = win.performance.now();
    let shown = base;
    const tick = () => {
      const el = win.performance.now() - t0;
      const n = base + Math.floor(el / 1000);
      if (n !== shown) { shown = n; const t = fmt(n); els.forEach((e) => { e.textContent = t; }); }
      later(tick, 1000 - (el % 1000) + 8);
    };
    later(tick, 1000);
  }

  // s01: speech-like level meter. Phrases of talking and pauses, syllables inside a phrase,
  // a voice-shaped spread across the bars, and a little per-bar noise. Not a wave.
  function runMeter(layer) {
    const lvl = layer.querySelector('.lvl');
    if (!lvl) return;
    lvl.classList.add('live');
    const bars = Array.prototype.slice.call(lvl.querySelectorAll('.lvl-bar'));
    const n = bars.length;
    const shape = bars.map((_, i) => Math.min(1, 0.22 + 0.78 * Math.exp(-Math.pow((i - 7) / 8, 2)) + 0.32 * Math.exp(-Math.pow((i - 17) / 3.5, 2))));
    let cur = LV.slice();
    let talking = true, hold = 1800, env = 0.4, last = win.performance.now();
    const step = () => {
      const now = win.performance.now();
      const dt = now - last; last = now;
      hold -= dt;
      if (hold <= 0) { talking = !talking; hold = talking ? 1200 + rand() * 2400 : 450 + rand() * 1000; }
      const target = talking ? 0.3 + 0.7 * Math.pow(rand(), 0.8) : 0.04 + 0.1 * rand();
      env += (target - env) * 0.7;
      for (let i = 0; i < n; i++) {
        const v = env * shape[i] * (0.5 + 0.5 * rand());
        const h = 4 + v * 24;
        cur[i] = cur[i] * 0.25 + h * 0.75;
        bars[i].style.setProperty('--h', cur[i].toFixed(1) + 'px');
      }
      later(step, TM.meterMin + rand() * TM.meterJitter);
    };
    later(step, 120);
  }

  // s04: bar fills, MB counts with it, the Uploading row gets its tick, Writing notes works, then s07
  function runUpload(layer) {
    const fill = layer.querySelector('.upfill');
    const mbEl = layer.querySelector('[data-mb]');
    const stUp = layer.querySelector('[data-stage="uploading"]');
    const stWr = layer.querySelector('[data-stage="writing-notes"]');
    if (!fill || !mbEl || !stUp || !stWr) return;
    const from = D.size.sent, to = D.size.total;
    const t0 = win.performance.now() + TM.uploadDelay;
    // Time is read here, not taken from the frame callback: inside an iframe that argument can be on another clock.
    const frame = () => {
      raf = 0;
      const t = Math.min(1, Math.max(0, (win.performance.now() - t0) / TM.uploadFill));
      const e = 1 - (1 - t) * (1 - t);
      const v = from + (to - from) * e;
      if (t > 0) { fill.style.setProperty('--p', (v / to * 100).toFixed(2) + '%'); mbEl.textContent = mb(v) + " of " + mb(to) + " MB"; }
      if (t < 1) raf = win.requestAnimationFrame(frame);
      else uploaded();
    };
    raf = win.requestAnimationFrame(frame);

    function uploaded() {
      const tick = stUp.querySelector('.tick');
      const meta = stUp.querySelector('.st-meta');
      const bar = stUp.querySelector('.upbar');
      stUp.classList.add('finishing');
      tick.insertAdjacentHTML('beforeend', '<i class="pop">' + ic('tick', 14, 2.6) + '</i>');
      meta.textContent = mb(to) + ' MB';
      meta.classList.add('fade-in');
      if (bar) bar.classList.add('gone');
      later(() => {
        stUp.classList.remove('now', 'finishing');
        stUp.classList.add('done');
        tick.innerHTML = ic('tick', 14, 2.6);
      }, TM.tickSettle);
      later(() => {
        stWr.classList.remove('todo');
        stWr.classList.add('now', 'working');
      }, TM.writingAfter);
      later(() => dispatch({ type: 'upload-done' }, false), TM.writingAfter + TM.writingHold);
    }
  }

  // s07: after a beat the status card folds away and the small tick appears. That is s07b.
  function runFold(layer) {
    later(() => {
      const card = layer.querySelector('.stline');
      const body = layer.querySelector('.nbody');
      const tick = layer.querySelector('[data-fold]');
      if (!card || !body || !tick) return;
      card.style.height = card.offsetHeight + 'px';
      card.classList.add('folding');
      body.classList.add('folding');
      void card.offsetHeight;
      card.style.height = '0px';
      card.style.paddingTop = '0px';
      card.style.paddingBottom = '0px';
      card.style.marginTop = '0px';
      card.style.opacity = '0';
      body.style.paddingTop = '24px';
      tick.classList.add('show');
      later(() => dispatch({ type: 'fold' }, false, true), TM.foldDur + 30);
    }, TM.foldAfter);
  }

  // reduced motion: no animation, the states still switch by themselves so the story can be followed
  function startSwitchOnly() {
    if (st.screen === 's04') later(() => dispatch({ type: 'upload-done' }, false), TM.reducedUpload);
    else if (st.screen === 's07') later(() => dispatch({ type: 'fold' }, false, true), TM.foldAfter);
  }

  function startMotion(layer) {
    switch (st.screen) {
      case 's01': runElapsed(layer); runMeter(layer); break;
      case 's02': runElapsed(layer); break;
      case 's04': runUpload(layer); break;
      case 's07': runFold(layer); break;
      default: break;
    }
  }

  // ----- painting -----
  // kind: 'fade' (new layer fades in over the old one), 'inplace' (same look, swap markup)
  function paint(kind, user) {
    stopMotion();
    if (cleanTimer) { win.clearTimeout(cleanTimer); cleanTimer = 0; }
    Array.prototype.forEach.call(view.querySelectorAll('.scr.out'), (n) => n.remove());
    const live = !isStatic();
    const old = view.querySelector('.scr');
    const hadFocus = !!(old && old.contains(doc.activeElement));
    let layer;
    if (kind === 'inplace' && old) {
      layer = old;
      layer.setAttribute('data-screen', st.screen);
      layer.innerHTML = renderScreen(st.screen, st.harbor);
    } else {
      layer = doc.createElement('div');
      layer.className = 'scr' + (live ? ' live' : '');
      layer.setAttribute('data-screen', st.screen);
      layer.tabIndex = -1;
      layer.innerHTML = renderScreen(st.screen, st.harbor);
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
    }
    phone.setAttribute('data-screen', st.screen);
    if (live) startMotion(layer);
    else if (params.get('static') !== '1') startSwitchOnly();
    if ((user || hadFocus) && kind !== 'inplace') layer.focus({ preventScroll: true });
  }

  function dispatch(action, user, inplace) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    paint(inplace ? 'inplace' : 'fade', user);
    post();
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
    if (act === 'nowhere') {
      // the pause button, folders, search and the rest have nowhere to go
      if (toast.classList.contains('show')) { toast.classList.remove('show'); void toast.offsetWidth; }
      showToast();
    } else dispatch({ type: act }, true);
  });

  // rows are div role=button, so Enter and Space work like a click
  phone.addEventListener('keydown', (e) => {
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.getAttribute && t.getAttribute('role') === 'button' && t.tagName !== 'BUTTON') {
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
  paint('none', false);
  post();
})(typeof window !== 'undefined' ? window : globalThis);
