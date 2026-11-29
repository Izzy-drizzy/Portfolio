/* Concept prototype: check before you copy. Unsolicited concept for Beam Notes, not affiliated with Beam.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node).
   state: { screen, choices: { falls, medication, shopping }, cite, history[] }. Everything on screen is drawn from it. */
(function (root) {
  'use strict';

  // ---------- sample data (one place, all made up) ----------
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const sec = (t) => { const [m, s] = t.split(':').map(Number); return m * 60 + s; };
  const H = ['Reason for the visit', 'How she is managing at home', 'Support in place', 'Next steps'];
  const D = {
    council: 'Wenlow Council',
    worker: { name: 'Hannah Cole', ini: 'HC' },
    template: 'Adult review visit',
    person: 'Mrs Pearce',
    visit: { day: 'Tuesday 24 November 2026', date: '24 November 2026', start: '10:05', end: '10:39', secs: 34 * 60 },
    checkedAt: '10:58', copiedAt: '11:02',
    headings: H,
    // kind: null | differs | notfound | hard. t = the moment in the recording it came from (null when none)
    st: [
      { id: 1, h: 0, t: '00:42', text: 'This was a planned review of how Mrs Pearce is managing at home.' },
      { id: 2, h: 0, t: '01:15', text: 'Mrs Pearce lives alone in a ground floor flat.' },
      { id: 3, h: 1, t: '14:32', kind: 'differs', text: 'Mrs Pearce reports two falls this month.', fixed: 'Mrs Pearce reports one fall, last month.' },
      { id: 4, h: 1, t: '08:20', text: 'She is eating regular meals and says her appetite is good.' },
      { id: 5, h: 1, t: '11:05', text: 'She washes and dresses herself and uses a bath board.' },
      { id: 6, h: 1, t: '17:48', text: 'She sleeps well and usually goes to bed around ten.' },
      { id: 7, h: 2, t: '05:30', text: 'Her daughter, Karen, visits on Sundays.' },
      { id: 8, h: 2, t: null, kind: 'notfound', text: 'There are no concerns about her medication.' },
      { id: 9, h: 2, t: '21:10', kind: 'hard', text: 'A neighbour, Mr Okoye, does her shopping every Thursday.', from: '21:10', to: '22:40' },
      { id: 10, h: 2, t: '26:10', text: 'She wears her pendant alarm and knows how to use it.' },
      { id: 11, h: 3, t: '31:20', text: 'Hannah to send Mrs Pearce a copy of her updated support plan.' },
      { id: 12, h: 3, t: '32:45', text: 'Next review to be booked for May 2027.' },
    ],
    tr: [
      ['05:24', 'H', 'Who comes to see you these days?'],
      ['05:30', 'P', 'My daughter, Karen, comes on a Sunday. She brings the paper.'],
      ['05:41', 'H', 'Does she stay long?'],
      ['05:44', 'P', 'Most of the afternoon.'],
      ['14:12', 'H', 'Have you had any falls?'],
      ['14:18', 'P', 'Not what I would call a proper fall.'],
      ['14:25', 'H', 'Has anything happened at all, even a slip?'],
      ['14:32', 'P', 'I had one fall, last month. In the hall, by the coat stand. Only a bit bruised.'],
      ['14:44', 'H', 'Thank you. Did you tell anyone at the time?'],
      ['14:49', 'P', 'Karen knew. I did not want a fuss.'],
      ['20:58', 'H', 'And the shopping, how does that work?'],
      ['21:10', 'P', 'Mr O… [unclear] …brings it round on a Thursday, I think. [unclear]'],
      ['22:41', 'H', 'Sorry, the kettle was very loud there.'],
      ['22:48', 'P', 'Never mind, dear. Where were we?'],
    ],
    // topics the recording does cover, with the moment each starts (used on the "not found" screen)
    topics: [['Reason for the visit', '00:42'], ['Where she lives', '01:15'], ['Family', '05:30'], ['Meals', '08:20'], ['Washing and dressing', '11:05'], ['Falls', '14:32'], ['Sleep', '17:48'], ['Shopping', '21:10'], ['Pendant alarm', '26:10'], ['Support plan and next review', '31:20']],
    searched: ['medication', 'tablets', 'pills', 'prescription', 'chemist'],
    keepReasons: ['I saw the medication chart', 'It is in her support plan', 'A family member told me'],
    other: {
      person: 'Mr Harris', day: 'Monday 23 November 2026', start: '14:00', end: '14:28', secs: 28 * 60,
      st: [
        [0, '01:05', 'This was a planned review of how Mr Harris is managing at home.'],
        [1, '06:40', 'Mr Harris cooks a hot meal most days.'],
        [1, '10:15', 'He uses a walking stick indoors and out.'],
        [1, '15:30', 'He told me he sleeps through most nights.'],
        [2, '04:10', 'His son, Daniel, phones every evening.'],
        [2, '12:50', 'A cleaner comes on Fridays and Mr Harris pays for this himself.'],
        [2, '19:20', 'He has a key safe by the front door.'],
        [3, '24:05', 'Hannah to send Mr Harris information about local lunch clubs.'],
        [3, '26:30', 'Next review to be booked for May 2027.'],
      ],
    },
    bad: {
      person: 'Mr Bell', day: 'Monday 23 November 2026', start: '15:40', secs: 372,
      heard: [[0, 80, 'Greeting and the reason for the visit'], [310, 372, 'Closing words and the date of the next visit']],
    },
  };

  // ---------- keys, kinds and what is computed from them ----------
  const KEYS = ['falls', 'medication', 'shopping'];
  const KINDS = ['differs', 'notfound', 'hard'];
  const KL = { differs: 'Differs from the recording', notfound: 'Not found in the recording', hard: 'Hard to hear' };
  const KIND_KEY = { differs: 'falls', notfound: 'medication', hard: 'shopping' };
  const KEY_SCR = { falls: 's02', medication: 's03', shopping: 's04' };
  const SCR_KEY = { s02: 'falls', s03: 'medication', s04: 'shopping' };
  const KEY_VALUES = { falls: ['changed', 'removed'], medication: ['removed', 'kept'], shopping: ['kept', 'removed'] };
  const stById = (id) => D.st.find((s) => s.id === id);
  const flagged = D.st.filter((s) => s.kind);
  const nFlag = flagged.length;
  const falls = stById(3), med = stById(8), shop = stById(9);
  const KST = { falls, medication: med, shopping: shop };
  const stKey = (s) => (s.kind ? KIND_KEY[s.kind] : null);
  if (D.st.length !== 12 || nFlag !== 3 || D.visit.secs !== 2040) throw new Error('data check');
  const recLen = mmss(D.visit.secs);
  const mins = (s) => `${Math.round(s / 60)} minutes`;
  const nb = (t) => t.replace(/ /g, ' ');
  const dur = (s) => { const m = Math.floor(s / 60), r = s % 60; return [m ? m + (m === 1 ? ' minute' : ' minutes') : '', r ? r + (r === 1 ? ' second' : ' seconds') : ''].filter(Boolean).join(' '); };
  const badHeard = D.bad.heard.reduce((a, [x, y]) => a + (y - x), 0);
  const badMissing = D.bad.secs - badHeard;
  const badLen = `${Math.floor(D.bad.secs / 60)} minutes ${D.bad.secs % 60} seconds`;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  const emptyChoices = () => ({ falls: null, medication: null, shopping: null });
  const openKeys = (ch) => KEYS.filter((k) => !ch[k]);
  const nLeft = (ch) => openKeys(ch).length;
  const keptWord = (ch) => (ch.medication === 'kept' ? 'kept' : 'kept after listening');
  // counts worked out from what was chosen. A part with a count of 0 is left out of the sentence.
  function counts(ch) {
    const n = (v) => KEYS.filter((k) => ch[k] === v).length;
    const changed = n('changed'), removed = n('removed'), kept = n('kept');
    const parts = [changed && `${changed} changed`, removed && `${removed} removed`, kept && `${kept} ${keptWord(ch)}`].filter(Boolean).join(', ');
    return { changed, removed, kept, parts, after: D.st.length - removed };
  }
  const oneLine = (ch) => `Checked by ${D.worker.name} on ${D.visit.date} at ${D.checkedAt} against the ${D.visit.secs / 60} minute recording. ${nFlag} statements checked: ${counts(ch).parts}.`;

  // ---------- icons ----------
  const P = {
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    differs: '<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/>',
    notfound: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5M7.5 13.5l6-6"/>',
    hard: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    back: '<path d="M19 12H5M10 7l-5 5 5 5"/>',
    arrow: '<path d="M5 12h14M14 7l5 5-5 5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M5 7h14M9 7V4.5h6V7M7 7l1 13h8l1-13"/>',
    ear: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    note: '<path d="M6 3.5h9l4 4V20.5H6z"/><path d="M14.5 3.5v4.5H19M9 12h7M9 16h7"/>',
    mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
    pen: '<path d="M5 19l1-4L17 4l3 3L9 18z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
  };
  const ic = (n, s = 16) =>
    `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  // ---------- drawn waveform ----------
  const rnd = (seed) => { let x = seed; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
  // bars across [0,total] seconds. noisy: [from,to] jagged. gaps: arrays of [from,to] with no speech. marker: second.
  function wave({ w, h, total, seed = 7, noisy = null, marker = null, marks = [], gaps = [], playedTo = null, bar = 3, gap = 2 }) {
    const n = Math.floor(w / (bar + gap));
    const r = rnd(seed);
    let out = '';
    for (let i = 0; i < n; i++) {
      const s = (i / n) * total;
      const inN = noisy && s >= noisy[0] && s <= noisy[1];
      const inG = gaps.some(([a, b]) => s >= a && s <= b);
      let a = 0.18 + r() * 0.62;
      if (Math.sin(i / 5) > 0.2) a *= 0.7;
      if (inN) a = 0.55 + r() * 0.45;
      if (inG) a = inN ? a : 0.12 + r() * 0.1;
      const bh = Math.max(3, a * h);
      const x = i * (bar + gap);
      const col = inN ? 'var(--hard-fg)' : (playedTo !== null && s <= playedTo ? 'var(--ink)' : 'var(--wave)');
      out += `<rect x="${x}" y="${(h - bh) / 2}" width="${bar}" height="${bh}" rx="1.5" fill="${col}"/>`;
    }
    let extra = '';
    if (noisy) {
      const x1 = (noisy[0] / total) * w, x2 = (noisy[1] / total) * w;
      extra += `<rect class="mk" x="${x1}" y="0" width="${x2 - x1}" height="${h}" rx="6" fill="var(--hard-bg)" opacity=".55"/>`;
    }
    const mk = (sc, c) => { const x = (sc / total) * w; return `<line x1="${x}" y1="-4" x2="${x}" y2="${h + 4}" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="-4" r="4" fill="${c}"/>`; };
    if (marker !== null) extra += mk(marker, 'var(--pink-d)');
    marks.forEach(([sc, c]) => { extra += mk(sc, c); });
    return `<svg class="wave" width="${w}" height="${h + 8}" viewBox="0 -8 ${w} ${h + 16}" aria-hidden="true">${extra}${out}</svg>`;
  }

  // ---------- parts: the things a person clicks are real buttons, data-act says what they do ----------
  const AN = (to) => `data-act="nav" data-to="${to}"`;
  const AT = 'data-act="toast"';
  const AC = (key, val) => `data-act="choose" data-key="${key}" data-val="${val}"`;
  const ACITE = (id) => `data-act="cite" data-id="${id}"`;
  const ASTART = 'data-act="start"';
  const ANOTE = 'data-act="note"';
  const btn = (cls, attrs, inner, extra = '') => `<button type="button" class="${cls}" ${attrs}${extra}>${inner}</button>`;
  const playBtn = (s = 44) => `<button type="button" class="play" ${AT} aria-label="Play" style="width:${s}px;height:${s}px">${ic('play', Math.round(s * 0.42))}</button>`;
  const wv = (svg, style = '') => `<button type="button" class="wv" ${AT} aria-label="Recording waveform"${style ? ` style="${style}"` : ''}>${svg}</button>`;
  const flag = (k) => `<span class="flag ${k}">${ic(k, 16)}${KL[k]}</span>`;
  const doneFlag = (text, icon = 'check') => `<span class="flag done">${ic(icon, 16)}${text}</span>`;
  const pickIcon = (c) => (c === 'changed' ? 'edit' : c === 'removed' ? 'trash' : 'check');

  // what the rail says about Mrs Pearce's note, from the choices
  function pearceStatus(s) {
    const l = nLeft(s.choices);
    if (s.screen === 's07') return ['done', 'Copied'];
    if (l === 0) return ['done', 'Checked'];
    return ['warn', `${plural(l, 'statement', 'statements')} to check`];
  }

  function rail(active, status) {
    const items = [
      ['pearce', ANOTE, `Review visit with ${D.person}`, `Today, ${D.visit.start} to ${D.visit.end}`, status],
      ['harris', AN('s08'), `Review visit with ${D.other.person}`, `Monday 23 Nov, ${D.other.start}, 28 minutes`, ['done', 'Nothing flagged']],
      ['bell', AN('s09'), `Visit with ${D.bad.person}`, `Monday 23 Nov, ${D.bad.start}`, ['mutec', 'No note drafted']],
    ];
    const ico = { warn: 'info', done: 'check', mutec: 'info' };
    return `<aside class="rail"><div class="brand"><i></i>Beam Notes</div>
${btn('newrec', AT, `${ic('mic', 18)}New recording`)}
<div class="rl">Your notes</div>
${items.map(([id, a, t, m, [c, st]]) => `<button type="button" class="ri${id === active ? ' on' : ''}" ${a}${id === active ? ' aria-current="page"' : ''}><b>${t}</b><small>${m}</small><span class="rs ${c}">${ic(ico[c], 14)}${st}</span></button>`).join('')}
<div style="margin-top:auto;font-size:13px;color:var(--sub);padding:0 8px">${D.council}<br>Adult social care</div></aside>`;
  }
  const header = (title) => `<div class="hdr"><div class="crumb">Notes ${ic('arrow', 12)} <b>${title}</b></div>${btn('me', AT, `<span>${D.worker.name}</span><span class="av">${D.worker.ini}</span>`)}</div>`;
  const shell = (s, active, title, body) => `<div class="app">${rail(active, pearceStatus(s))}<div class="main">${header(title)}<div class="sc"><div class="pgi">${body}</div></div></div></div><div class="sbar" aria-hidden="true"><i></i></div>`;

  // ---------- the note as a reading page, drawn from the choices ----------
  function noteHtml(ch, sel = null) {
    let out = '';
    D.headings.forEach((hd, hi) => {
      const rows = D.st.filter((s) => s.h === hi && !(s.kind && ch[stKey(s)] === 'removed'));
      out += `<h2>${hd}<small>${rows.length}</small></h2>`;
      rows.forEach((s) => {
        const key = stKey(s), c = key ? ch[key] : null;
        let cls = '', text = s.text, tail = '', style = '', a = ACITE(s.id);
        if (s.kind && !c) {
          cls = `k-${s.kind}`; a = AN(KEY_SCR[key]);
          tail = `<div class="fl">${flag(s.kind)}<span>Check this one</span></div>`;
        } else if (s.kind) {
          cls = 'dn'; style = ` style="--i:${KEYS.indexOf(key)}"`;
          if (c === 'changed') { text = s.fixed; tail = `<div class="fl">${doneFlag('Changed by you', 'edit')}</div><div class="was">Draft said: ${s.text}</div>`; }
          else if (key === 'shopping') tail = `<div class="fl">${doneFlag('Kept after you listened', 'ear')}</div>`;
          else tail = `<div class="fl">${doneFlag('Kept by you', 'note')}</div>`;
        }
        if (sel === s.id) cls += ' sel';
        out += `<div class="st ${cls}"${style}><div class="tm">${s.t ? s.t : 'none'}</div><div class="tx"><button type="button" class="hit" ${a}${sel === s.id ? ' aria-current="true"' : ''}>${text}</button>${tail}</div></div>`;
      });
    });
    return `<div class="note">${out}</div>`;
  }

  const titleBlock = (right = '') => `<div class="pad" style="display:flex;justify-content:space-between;align-items:flex-end;gap:24px"><div><div class="lab" style="margin-bottom:10px">Note, draft</div><h1>Review visit with ${D.person}</h1>
<div class="meta"><span>${D.visit.day}</span><span>${D.visit.start} to ${D.visit.end}</span><span>Recording ${recLen}</span><span>Template: ${D.template}</span></div></div><div>${right}</div></div>`;
  const copyLeft = (left) => btn('btn', ASTART, `${ic('copy', 18)}Copy note, ${left} left to check`);
  const okBar = (ch) => {
    const c = counts(ch);
    return `<div class="pad" style="padding-top:0"><div class="bar ok"><span style="width:44px;height:44px;border-radius:50%;background:var(--done-fg);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0">${ic('check', 24)}</span><div style="flex:1"><b>All ${nFlag} statements checked</b><span class="sm">${D.worker.name}, ${D.visit.date} at ${D.checkedAt}. ${c.parts}.</span></div>${btn('btn p lg', AN('s07'), `${ic('copy', 18)}Copy note to the case record`)}</div></div>`;
  };

  // recording card (side)
  function recCard(inner = '') {
    const marks = [[sec(falls.t), 'var(--differs-fg)']];
    return `<div class="card" style="padding:0;overflow:hidden"><div style="padding:18px 20px 14px"><div class="lab">Recording</div>
<div style="display:flex;align-items:center;gap:12px;margin-top:12px">${playBtn(40)}<div><div style="font-size:18px;font-weight:600">${recLen}</div><div style="font-size:13px;color:var(--sub)">Recorded in the app</div></div></div>
${wv(wave({ w: 280, h: 44, total: D.visit.secs, seed: 11, noisy: [sec(shop.from), sec(shop.to)], marks, bar: 2, gap: 2 }), 'margin-top:14px')}
<div style="display:flex;justify-content:space-between;font-family:'JBMono',monospace;font-size:13px;color:var(--mute);margin-top:2px"><span>00:00</span><span>${recLen}</span></div></div>
${inner}</div>`;
  }
  const doneWord = (key, c) => (c === 'changed' ? 'Changed' : c === 'removed' ? 'Removed' : key === 'shopping' ? 'Kept after listening' : 'Kept');
  const sideRows = (ch) => KINDS.map((k) => {
    const s = flagged.find((x) => x.kind === k), key = KIND_KEY[k], c = ch[key];
    const where = k === 'differs' ? `at ${s.t}` : k === 'notfound' ? 'no moment in the recording' : `${s.from} to ${s.to}`;
    if (c) {
      return `<div class="fr"><span class="ico k-${k}" style="background:var(--done-bg);color:var(--done-fg);border-color:var(--done-b)">${ic('check', 16)}</span><div><b>${KL[k]}</b><small style="color:var(--done-fg);font-weight:600">${doneWord(key, c)}</small></div></div>`;
    }
    return `<div class="fr"><span class="ico k-${k}">${ic(k, 16)}</span><div><button type="button" class="hit" ${AN(KEY_SCR[key])}><b>${KL[k]}</b><small>${where}</small></button></div></div>`;
  }).join('');

  const S = {};

  // s01: the draft note, with what is left to check
  S.s01 = (s) => {
    const ch = s.choices, left = nLeft(ch);
    const open = KINDS.filter((k) => !ch[KIND_KEY[k]]);
    const bar = `<div class="pad" style="padding-top:0"><div class="bar"><div style="flex:1"><b>${plural(left, 'statement', 'statements')} to check before you copy</b><span class="sm">These are the ones most worth a look. The rest of the note is one click from its place in the recording.</span>
<div class="chips">${open.map((k) => `<span class="minichip k-${k}">${ic(k, 14)}1 ${KL[k].toLowerCase()}</span>`).join('')}</div></div>${btn('btn pk lg', ASTART, `Start checking ${ic('arrow', 18)}`)}</div></div>`;
    const body = `${titleBlock(copyLeft(left))}${bar}
<div class="cols" style="margin-top:8px">${noteHtml(ch)}<div class="side" style="margin-top:8px">${recCard(`<div style="border-top:1px solid var(--line)">${sideRows(ch)}</div>`)}
<p style="font-size:13px;color:var(--sub);margin-top:14px;line-height:1.5">Times beside each statement show where in the recording it came from.</p></div></div>`;
    return shell(s, 'pearce', `Review visit with ${D.person}`, body);
  };

  // check screen frame
  function checkFrame(s, { n, kind, st, found, options, right }) {
    const ch = s.choices;
    const step = (k, i) => {
      const done = i !== n - 1 && ch[KIND_KEY[k]];
      return `<span class="step ${i === n - 1 ? 'on' : done ? 'dn' : ''}">${done ? ic('check', 15) : ic(k, 15)}${i + 1}. ${KL[k]}</span>`;
    };
    const sub = D.headings[st.h];
    return `<div class="pad" style="padding-bottom:0"><div style="display:flex;justify-content:space-between;align-items:center">${btn('link', ANOTE, `${ic('back', 16)}Back to the note`)}<div class="stepper">${KINDS.map(step).join('')}</div></div></div>
<div class="cols" style="margin-top:28px;gap:40px"><div style="width:500px;flex-shrink:0"><div class="lab">Statement ${n} of ${nFlag} to check</div>
<div style="margin-top:12px">${flag(kind)}</div>
<div class="stbox k-${kind}" style="background:var(--card)"><p>${st.text}</p><div class="u mono">In the note, under ${sub}</div></div>
<p class="found">${found}</p>
<div class="lab" style="margin:26px 0 12px">What would you like to do</div>${options}</div>
<div style="flex:1;min-width:0">${right}</div></div>`;
  }
  const opt = (icon, t, sm, a, main = false, inner = '') => `<div class="opt${main ? ' prime' : ''}"><span class="oi">${ic(icon, 18)}</span><div style="flex:1"><button type="button" class="hit" ${a}><b>${t}</b><small>${sm}</small></button>${inner}</div><span class="arr">${ic('arrow', 18)}</span></div>`;
  const tlRows = (rows, hlT, faintT = [], mark = '') => rows.map(([t, w, x]) => {
    const hl = t === hlT, faint = faintT.indexOf(t) >= 0;
    let tx = x;
    if (hl && mark) tx = x.replace(mark, `<mark>${mark}</mark>`);
    tx = tx.replace(/\[unclear\]/g, '<span class="un">unclear</span>');
    return `<div class="tl ${hl ? 'hl' : ''} ${faint ? 'faint' : ''}"><span class="t">${t}</span><span class="w">${w === 'H' ? D.worker.name.split(' ')[0] : D.person}</span><span class="x">${tx}</span></div>`;
  }).join('');
  const transcript = (from, to, hlT, faintT = [], mark = '') => tlRows(D.tr.filter(([t]) => sec(t) >= sec(from) && sec(t) <= sec(to)), hlT, faintT, mark);

  // s02: differs
  S.s02 = (s) => {
    const right = `<div class="card ev"><div class="evh"><div class="lab">From the recording</div><h3 style="margin-top:6px">Around ${falls.t}</h3></div>
<div class="player">${playBtn(44)}${wv(wave({ w: 300, h: 30, total: 90, seed: 3, marker: 20, playedTo: 20, bar: 3, gap: 2 }), 'flex:1')}<span class="t">${falls.t} / ${recLen}</span></div>
${transcript('14:12', '14:49', falls.t, [], 'I had one fall, last month')}</div>`;
    const options = opt('edit', 'Change the note to match', 'Uses what was said at 14:32.', AC('falls', 'changed'), true, `<div class="pv"><span class="lab">The note would read</span>${falls.fixed}</div>`)
      + opt('pen', 'Keep as written and say why', 'For when you know something the recording does not show.', AT)
      + opt('trash', 'Remove', 'Takes the statement out of the note.', AC('falls', 'removed'));
    const body = checkFrame(s, { n: 1, kind: 'differs', st: falls, found: `The note says <b>two falls this month</b>. At <b>${falls.t}</b> in the recording, Mrs Pearce says she had <b>one fall, last month</b>.`, options, right });
    return shell(s, 'pearce', `Review visit with ${D.person}`, body);
  };

  // s03: not found
  S.s03 = (s) => {
    const topics = D.topics.map(([t, m]) => `<div class="tl" style="grid-template-columns:62px 1fr;padding:9px 22px"><span class="t">${m}</span><span class="x" style="font-size:16px">${t}</span></div>`).join('');
    const right = `<div class="card ev"><div class="evh"><div class="lab">Searched in the whole recording</div><h3 style="margin-top:6px">Medication is not mentioned in the ${mins(D.visit.secs)}</h3>
<div class="chipr">${D.searched.map((w) => `<span class="chip">${w}</span>`).join('')}</div><div style="font-size:14px;color:var(--sub);margin-top:10px">No matches for these words.</div></div>
<div style="padding:14px 22px 6px" class="lab">What the recording does cover</div>${topics}</div>`;
    // the drawn field and the first chip are not controls, the other two chips show the toast
    const chips = D.keepReasons.map((r, i) => (i === 0 ? `<span class="chip on">${r}</span>` : btn('chip', AT, r))).join('');
    const options = opt('trash', 'Remove', 'Takes the statement out of the note.', AC('medication', 'removed'), true)
      + opt('note', 'Keep and say where it comes from', 'The check record will show your source.', AC('medication', 'kept'), false,
        `<div class="field"><span class="lab">Where it comes from</span>${D.keepReasons[0]}</div><div class="chipr">${chips}</div>`);
    const body = checkFrame(s, { n: 2, kind: 'notfound', st: med, found: `The recording has <b>nothing about medication</b>. The statement may still be right if you saw something at the visit, for example a medication chart.`, options, right });
    return shell(s, 'pearce', `Review visit with ${D.person}`, body);
  };

  // s04: hard to hear
  S.s04 = (s) => {
    const total = 150; // 20:40 to 23:10 shown
    const base = sec('20:40');
    const right = `<div class="card ev"><div class="evh"><div class="lab">From the recording</div><h3 style="margin-top:6px">${shop.from} to ${shop.to}, background noise</h3></div>
<div style="padding:22px 22px 8px;background:var(--rail)"><div style="display:flex;justify-content:space-between;font-family:'JBMono',monospace;font-size:13px;color:var(--mute);margin-bottom:8px"><span>20:40</span><span style="color:var(--hard-fg);font-weight:500">Hard to hear</span><span>23:10</span></div>
${wv(wave({ w: 496, h: 84, total, seed: 21, noisy: [sec(shop.from) - base, sec(shop.to) - base], bar: 3, gap: 2 }))}
<div style="display:flex;justify-content:space-between;font-size:13px;margin:6px 0 0;color:var(--hard-fg);font-weight:600"><span style="margin-left:${Math.round(((sec(shop.from) - base) / total) * 496)}px">${shop.from}</span><span style="margin-right:${Math.round(((total - (sec(shop.to) - base)) / total) * 496)}px">${shop.to}</span></div></div>
<div class="player" style="border-top:1px solid var(--line)">${playBtn(44)}<div style="flex:1;font-size:15px;font-weight:600">Play ${shop.from} to ${shop.to}<div style="font-size:13px;color:var(--sub);font-weight:400">${dur(sec(shop.to) - sec(shop.from))}</div></div></div>
<div style="padding:14px 22px 4px" class="lab">Best attempt from the recording, lighter where it is unsure</div>
${transcript('20:58', '22:48', null, ['21:10'])}</div>`;
    const options = opt('ear', 'I listened and it is right', 'Keeps the statement. The check record says you listened.', AC('shopping', 'kept'), true)
      + opt('edit', 'Change it', 'Edit the statement yourself.', AT)
      + opt('trash', 'Remove', 'Takes the statement out of the note.', AC('shopping', 'removed'));
    const body = checkFrame(s, { n: 3, kind: 'hard', st: shop, found: `This statement comes from <b>${shop.from} to ${shop.to}</b>, where there is loud background noise. The words are Beam Notes' best attempt, so listen before you rely on them.`, options, right });
    return shell(s, 'pearce', `Review visit with ${D.person}`, body);
  };

  // s05: checked, every line comes from the choices
  const strip = (t) => t.replace('Mrs Pearce reports ', '').replace(/\.$/, '');
  function recEntry(key, c) {
    const st = KST[key];
    if (c === 'changed') return ['Changed', `From "${strip(st.text)}" to "${strip(st.fixed)}"`];
    if (c === 'removed') return ['Removed', `"${st.text.replace(/\.$/, '')}"`];
    if (key === 'shopping') return ['Kept after listening', `You listened to ${st.from} to ${st.to} and kept the statement as written`];
    return ['Kept', `Source: ${D.keepReasons[0]}`];
  }
  const checkRecord = (ch) => KEYS.map((key, i) => {
    const [a, d] = recEntry(key, ch[key]);
    return `<div class="fr rc" style="align-items:flex-start;padding:14px 16px;--i:${i}"><span class="ico" style="background:var(--done-bg);color:var(--done-fg);border-color:var(--done-b)">${ic('check', 16)}</span><div><b>${a}</b><small style="display:block;line-height:1.45;margin-top:2px">${d}</small><small style="display:block;margin-top:6px;color:var(--mute)">${KL[KINDS[i]]}</small></div></div>`;
  }).join('');
  S.s05 = (s) => {
    const ch = s.choices, c = counts(ch);
    const body = `${titleBlock(`<span class="flag done" style="height:34px;font-size:14px">${ic('check', 16)}Checked</span>`)}${okBar(ch)}
<div class="cols" style="margin-top:8px">${noteHtml(ch)}<div class="side" style="margin-top:8px"><div class="card" style="overflow:hidden"><div style="padding:18px 20px 12px"><div class="lab">Check record</div><div style="font-size:16px;font-weight:600;margin-top:8px;line-height:1.4">${nFlag} statements checked by ${D.worker.name}</div><div style="font-size:13px;color:var(--sub);margin-top:4px">${D.visit.date} at ${D.checkedAt}</div></div><div style="border-top:1px solid var(--line)">${checkRecord(ch)}</div></div>
<p style="font-size:13px;color:var(--sub);margin-top:14px;line-height:1.5">The note now has ${c.after} statements. The record stays with the note.</p></div></div>`;
    return shell(s, 'pearce', `Review visit with ${D.person}`, body);
  };

  // s06: any statement and the moment it came from
  const MARKS = { 3: 'I had one fall, last month', 7: 'My daughter, Karen, comes on a Sunday' };
  S.s06 = (s) => {
    const ch = s.choices, left = nLeft(ch);
    const id = s.cite || 7, st = stById(id) || stById(7);
    const key = stKey(st), c = key ? ch[key] : null;
    const text = c === 'changed' ? st.fixed : st.text;
    const near = st.t ? D.tr.filter(([t]) => sec(t) >= sec(st.t) - 15 && sec(t) <= sec(st.t) + 20) : [];
    const rows = near.length
      ? tlRows(near, st.t, [], MARKS[st.id] || '')
      : `<div class="tl hl" style="grid-template-columns:62px 1fr"><span class="t">${st.t || 'none'}</span><span class="x">${text}</span></div>`;
    const side = `<div class="card ev" style="width:360px"><div class="evh"><div class="lab">Where this came from</div><h3 style="margin-top:6px">${st.t ? `Found at ${st.t}` : KL.notfound}</h3></div>
<div class="player">${playBtn(40)}${wv(wave({ w: 170, h: 26, total: 60, seed: 5, marker: 20, playedTo: 20, bar: 3, gap: 2 }), 'flex:1')}${st.t ? `<span class="t">${st.t}</span>` : ''}</div>
${rows}</div>
${near.length ? '<p style="font-size:14px;color:var(--sub);margin-top:14px;line-height:1.5;width:360px">Beam Notes found these words in the recording. Read them to check the statement.</p>' : ''}
<div style="margin-top:14px">${btn('link', ANOTE, `${ic('back', 16)}Back to the note`)}</div>`;
    const bar = left
      ? `<div class="pad" style="padding-top:0"><div class="bar"><div style="flex:1"><b>${plural(left, 'statement', 'statements')} to check before you copy</b></div>${btn('btn pk', ASTART, `Start checking ${ic('arrow', 18)}`)}</div></div>`
      : okBar(ch);
    const right = left ? copyLeft(left) : `<span class="flag done" style="height:34px;font-size:14px">${ic('check', 16)}Checked</span>`;
    const body = `${titleBlock(right)}${bar}
<div class="cols" style="margin-top:8px;gap:40px">${noteHtml(ch, st.id)}<div class="side stk" style="width:360px;margin-top:8px">${side}</div></div>`;
    return shell(s, 'pearce', `Review visit with ${D.person}`, body);
  };

  // s07: copied
  S.s07 = (s) => {
    const body = `<div style="flex:1;display:flex;align-items:center;justify-content:center"><div class="big" style="width:640px">
<span style="width:72px;height:72px;border-radius:50%;background:var(--done-fg);color:#fff;display:inline-flex;align-items:center;justify-content:center">${ic('check', 38)}</span>
<h1 style="margin-top:22px">Note copied for the case record</h1>
<p style="font-size:18px;color:var(--sub);margin-top:12px;line-height:1.6">Copied at ${D.copiedAt} on ${D.visit.date}. Paste it into the case record for ${D.person}.</p>
<div style="margin-top:34px;text-align:left"><div class="lab" style="margin-bottom:10px">Check record, as one line</div><div class="rec-line">${oneLine(s.choices)}</div>
<div style="margin-top:14px;display:flex;gap:12px">${btn('btn p', AT, `${ic('copy', 18)}Copy check record`)}${btn('btn', ANOTE, 'Back to the note')}</div></div>
<div style="margin-top:40px;padding-top:24px;border-top:1px solid var(--line);text-align:left;display:flex;justify-content:space-between;align-items:center"><div><div class="lab">Next note</div><div style="font-size:16px;font-weight:600;margin-top:4px">Review visit with ${D.other.person}</div></div>${btn('link', AN('s08'), `Open it ${ic('arrow', 16)}`)}</div></div></div>`;
    return shell(s, 'pearce', `Review visit with ${D.person}`, body);
  };

  // s08: nothing flagged (only Mrs Pearce's note has transcript lines, so these show the toast)
  S.s08 = (s) => {
    const o = D.other;
    let out = '';
    D.headings.forEach((hd, hi) => {
      const rows = o.st.filter(([h]) => h === hi);
      out += `<h2>${hd}<small>${rows.length}</small></h2>` + rows.map(([, t, x]) => `<div class="st"><div class="tm">${t}</div><div class="tx">${btn('hit', AT, x)}</div></div>`).join('');
    });
    const bar = `<div class="pad" style="padding-top:0"><div class="bar ok"><span style="width:44px;height:44px;border-radius:50%;background:var(--done-fg);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0">${ic('check', 24)}</span><div style="flex:1"><b>Nothing flagged</b><span class="sm">All ${o.st.length} statements were found in the recording and the audio was clear. It still needs reading through.</span></div>${btn('btn p lg', AT, `${ic('copy', 18)}Copy note to the case record`)}</div></div>`;
    const body = `<div class="pad" style="display:flex;justify-content:space-between;align-items:flex-end;gap:24px"><div><div class="lab" style="margin-bottom:10px">Note, draft</div><h1>Review visit with ${o.person}</h1>
<div class="meta"><span>${o.day}</span><span>Started ${o.start}, ended ${o.end}</span><span>Recording ${mmss(o.secs)}</span><span>Template: ${D.template}</span></div></div></div>${bar}
<div class="cols" style="margin-top:8px"><div class="note">${out}</div><div class="side" style="margin-top:8px"><div class="card" style="padding:18px 20px"><div class="lab">Recording</div>
<div style="display:flex;align-items:center;gap:12px;margin-top:12px">${playBtn(40)}<div><div style="font-size:18px;font-weight:600">${mmss(o.secs)}</div><div style="font-size:13px;color:var(--sub)">Recorded in the app</div></div></div>
${wv(wave({ w: 280, h: 44, total: o.secs, seed: 31, bar: 2, gap: 2 }), 'margin-top:14px')}
<div style="display:flex;justify-content:space-between;font-family:'JBMono',monospace;font-size:13px;color:var(--mute);margin-top:2px"><span>00:00</span><span>${mmss(o.secs)}</span></div>
<div style="border-top:1px solid var(--line);margin-top:14px;padding-top:12px"><div class="dl"><span>Statements</span><b>${o.st.length}</b></div><div class="dl"><span>Found in the recording</span><b>${o.st.length}</b></div><div class="dl"><span>Hard to hear</span><b>0</b></div></div></div>
<p style="font-size:13px;color:var(--sub);margin-top:14px;line-height:1.5">Times beside each statement show where in the recording it came from.</p></div></div>`;
    return shell(s, 'harris', `Review visit with ${o.person}`, body);
  };

  // s09: not enough to write a note
  S.s09 = (s) => {
    const b = D.bad, W = 600;
    const gaps = [[b.heard[0][1], b.heard[1][0]]];
    const items = b.heard.map(([x, y, t]) => `<div class="fr" style="padding:12px 0;border-top:0"><span class="ico" style="background:var(--done-bg);color:var(--done-fg);border-color:var(--done-b)">${ic('check', 16)}</span><div><b>${t}</b><small>${mmss(x)} to ${mmss(y)}</small></div></div>`).join('');
    const body = `<div class="pad" style="padding-top:40px"><div class="lab" style="margin-bottom:10px">Recording, no note drafted</div><h1>Not enough to write a note</h1>
<div class="meta"><span>${b.day}</span><span>${b.start}</span><span>Recording ${mmss(b.secs)}</span></div>
<p style="font-size:19px;line-height:1.6;margin-top:22px;max-width:700px">The recording is too hard to follow for Beam Notes to draft a note from it. About ${nb(dur(badHeard))} of the ${nb(badLen)} could be heard.</p></div>
<div class="cols" style="margin-top:30px;gap:40px"><div style="width:${W + 44}px;flex-shrink:0"><div class="card" style="padding:22px 22px 18px">
<div class="lab">What could be heard</div>${wv(wave({ w: W, h: 56, total: b.secs, seed: 41, gaps, noisy: gaps[0], bar: 3, gap: 2 }), 'margin-top:16px')}
<div style="display:flex;justify-content:space-between;font-family:'JBMono',monospace;font-size:13px;color:var(--mute);margin-top:4px"><span>00:00</span><span style="color:var(--hard-fg);font-weight:500">${mmss(gaps[0][0])} to ${mmss(gaps[0][1])} not heard</span><span>${mmss(b.secs)}</span></div>
<div style="margin-top:12px">${items}
<div class="fr" style="padding:12px 0"><span class="ico k-hard">${ic('hard', 16)}</span><div><b>Could not be heard</b><small>${mmss(gaps[0][0])} to ${mmss(gaps[0][1])}, ${dur(badMissing)}. Loud background noise and very faint speech.</small></div></div></div></div></div>
<div style="width:420px"><div class="lab" style="margin-bottom:14px">Ways on</div>
${opt('mic', 'Try another recording', 'Upload or record again, if you have one.', AT, true)}
${opt('pen', 'Write the note by hand', `Start from a blank note with ${b.person}'s name and the visit time filled in.`, AT)}
${opt('ear', 'Listen to the recording', 'Play it back to see what you can pick out.', AT)}</div></div>`;
    return shell(s, 'bell', `Visit with ${b.person}`, body);
  };

  // ---------- state machine (pure) ----------
  const SCREENS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09'];
  // design height of each screen in px (the stage is 900 tall, taller screens scroll inside it)
  const HEIGHTS = { s01: 1500, s02: 900, s03: 900, s04: 900, s05: 1420, s06: 1500, s07: 900, s08: 1200, s09: 900 };
  const DEFAULTS = { falls: 'changed', medication: 'removed', shopping: 'kept' };
  // what a screen needs to be honest when a jump lands on it. Choices not listed are left as they are.
  const NEEDS = {
    s01: emptyChoices(), s02: emptyChoices(),
    s03: { falls: 'changed' },
    s04: { falls: 'changed', medication: 'removed' },
    s05: { ...DEFAULTS }, s07: { ...DEFAULTS },
  };
  const initial = () => ({ screen: 's01', choices: emptyChoices(), cite: null, history: [] });
  const canGoBack = (s) => s.history.length > 0;
  const noteScreen = (s) => (nLeft(s.choices) > 0 ? 's01' : 's05');
  // the first flagged statement still open, after a screen first, then from the top
  const firstOpenScreen = (ch, after) => {
    const open = KEYS.filter((k) => !ch[k]);
    if (!open.length) return null;
    const later = after ? open.filter((k) => KEY_SCR[k] > after) : [];
    return KEY_SCR[(later.length ? later : open)[0]];
  };
  const sameChoices = (a, b) => KEYS.every((k) => a[k] === b[k]);
  const cleanOver = (over) => {
    const out = {};
    KEYS.forEach((k) => {
      if (over && Object.prototype.hasOwnProperty.call(over, k)) {
        const v = over[k];
        if (v === null || v === '') out[k] = null;
        else if (KEY_VALUES[k].indexOf(v) >= 0) out[k] = v;
      }
    });
    return out;
  };
  // a state with a screen that cannot be drawn honestly is moved to the note for its choices
  function settle(s) {
    const left = nLeft(s.choices);
    if ((s.screen === 's01' && left === 0) || ((s.screen === 's05' || s.screen === 's07') && left > 0)) return { ...s, screen: noteScreen(s) };
    return s;
  }
  const preset = (id, over) => {
    if (SCREENS.indexOf(id) < 0) return null;
    const base = id === 's01' ? initial() : next(initial(), { type: 'go', screen: id });
    const o = over || {};
    let n = { ...base, choices: { ...base.choices, ...cleanOver(o) } };
    if (typeof o.cite === 'number' && stById(o.cite)) n.cite = o.cite;
    n = settle(n);
    n.history = n.screen === 's01' ? [] : ['s01'];
    return n;
  };

  // which clicks are allowed from where, the conditions are the ones the screens draw
  function canNav(s, to) {
    const sc = s.screen;
    if (sc === to || SCREENS.indexOf(to) < 0 || SCREENS.indexOf(sc) < 0) return false;
    if (to === 's08' || to === 's09') return true; // the rail
    if (to === 's01' || to === 's05') return to === noteScreen(s);
    if (to === 's07') return sc === 's05';
    if (SCR_KEY[to]) return (sc === 's01' || sc === 's06') && !s.choices[SCR_KEY[to]];
    return false;
  }
  const go2 = (s, screen, extra) => ({ ...s, ...(extra || {}), screen, history: s.history.concat(s.screen) });

  function next(s, a) {
    if (!a || typeof a !== 'object') return s;
    switch (a.type) {
      case 'nav':
        if (!canNav(s, a.to)) return s;
        return go2(s, a.to);
      case 'note': {
        const to = noteScreen(s);
        return s.screen === to ? s : go2(s, to);
      }
      case 'start': {
        if (s.screen !== 's01' && s.screen !== 's06') return s;
        const to = firstOpenScreen(s.choices);
        return to ? go2(s, to) : s;
      }
      case 'choose': {
        const key = SCR_KEY[s.screen];
        if (!key || a.key !== key || KEY_VALUES[key].indexOf(a.value) < 0) return s;
        const choices = { ...s.choices, [key]: a.value };
        const to = firstOpenScreen(choices, s.screen) || 's05';
        return go2(s, to, { choices });
      }
      case 'cite': {
        const st = stById(a.id);
        if (!st || (s.screen !== 's01' && s.screen !== 's05' && s.screen !== 's06')) return s;
        const key = stKey(st), c = key ? s.choices[key] : null;
        if (key && (!c || c === 'removed')) return s; // an open flag goes to its own screen, a removed one is not in the note
        if (s.screen === 's06') return s.cite === a.id ? s : { ...s, cite: a.id };
        return go2(s, 's06', { cite: a.id });
      }
      case 'go': {
        if (SCREENS.indexOf(a.screen) < 0) return s;
        const n = { ...s, choices: { ...s.choices, ...(NEEDS[a.screen] || {}) }, screen: a.screen };
        if (a.screen === 's06') n.cite = 7;
        if (n.screen === s.screen && n.cite === s.cite && sameChoices(n.choices, s.choices)) return s;
        n.history = n.screen === s.screen ? s.history : s.history.concat(s.screen);
        return n;
      }
      case 'back': {
        if (!s.history.length) return s;
        const m = settle({ ...s, screen: s.history[s.history.length - 1] });
        return { ...m, history: s.history.slice(0, -1) };
      }
      case 'restart': return initial();
      default: return s;
    }
  }

  // ---------- rendering ----------
  function renderScreen(s) {
    const f = S[s.screen];
    return f ? f(s) : '';
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, canGoBack, SCREENS, HEIGHTS, NEEDS, D, KEYS, counts, oneLine, nLeft, noteScreen, openKeys };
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

  // ?falls=&medication=&shopping= (and ?cite=) set the state for a static check
  const over0 = {};
  KEYS.forEach((k) => { if (params.has(k)) over0[k] = params.get(k); });
  if (params.has('cite')) over0.cite = Number(params.get('cite'));
  let st = preset(params.get('screen') || 's01', over0) || initial();
  let toastTimer = 0;
  let extraH = 0;

  const designH = () => (staticMode ? HEIGHTS[st.screen] + extraH : 900);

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

  // static checks of a variant can be taller than the drawn height, so the stage grows to fit and nothing is cut
  function growStatic() {
    if (!staticMode) return;
    const sc = view.querySelector('.sc');
    if (!sc) return;
    const over = sc.scrollHeight - sc.clientHeight;
    extraH = over > 1 ? extraH + over : extraH;
    rootEl.style.setProperty('--sh', designH() + 'px');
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

  const noteKeeps = (a, b) => (a === 's01' && b === 's06') || (a === 's06' && b === 's01');

  // changed: the screen changed, so cross-fade from a copy of the old one and play the arrival motion
  function paint(prevScreen, focusMode) {
    const changed = prevScreen !== st.screen;
    const ae = doc.activeElement;
    const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act
      ? '[data-act="' + ae.dataset.act + '"]' + ['to', 'key', 'val', 'id'].map((n) => (ae.dataset[n] !== undefined ? '[data-' + n + '="' + ae.dataset[n] + '"]' : '')).join('')
      : '';
    const oldSc = view.querySelector('.sc');
    const oldTop = oldSc ? oldSc.scrollTop : 0;
    const fade = changed && !noMotion() && view.firstChild;
    let ghost = null;
    if (fade) {
      ghost = doc.createElement('div');
      ghost.className = 'scr ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      ghost.innerHTML = view.innerHTML;
      const gSc = ghost.querySelector('.sc');
      if (oldSc && gSc) gSc.scrollTop = oldTop;
    }
    extraH = 0;
    view.className = 'scr sc-' + st.screen;
    view.setAttribute('data-screen', st.screen);
    rootEl.style.setProperty('--sh', designH() + 'px');
    view.innerHTML = renderScreen(st);
    if (changed && !noMotion()) { void view.offsetWidth; view.classList.add('a-screen'); }
    if (ghost) {
      scaler.insertBefore(ghost, ptoast);
      win.setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 220);
    }
    fit();
    growStatic();
    const sc = view.querySelector('.sc');
    if (sc) {
      // a new screen starts at the top, except between the note and a statement's moment, and a repaint of the same screen stays put
      sc.scrollTop = !changed || noteKeeps(prevScreen, st.screen) ? oldTop : 0;
      sc.addEventListener('scroll', updateBar, { passive: true });
    }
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
    paint(prev.screen, user ? (changed ? 'move' : 'keep') : '');
    // one message per real screen change (and when only canGoBack changes)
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
    if (a === 'toast') { showToast(); return; }
    dispatch({ type: a, to: t.dataset.to, key: t.dataset.key, value: t.dataset.val, id: t.dataset.id ? Number(t.dataset.id) : undefined }, true);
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
  paint(st.screen, '');
  post();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => { growStatic(); fit(); updateBar(); });
})(typeof window !== 'undefined' ? window : globalThis);
