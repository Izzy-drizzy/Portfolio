/* Concept prototype: "When the ID photo fails". Unsolicited concept, not affiliated with Engine by Starling.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- icons (stroke, currentColor) ----------
  const I = {
    back: '<path d="M14.5 5 7.5 12l7 7"/>',
    chev: '<path d="m9.5 6 6 6-6 6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    tick: '<path d="m5.5 12.5 4 4 9-9"/>',
    saved: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7 5.3-5.5"/>',
  };
  const ic = (n, s = 20, sw = 1.8, st = '') => `<svg class="ic" viewBox="0 0 24 24" style="width:${s}px;height:${s}px;${st}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  // ---------- document illustrations (outline only, no face, no numbers) ----------
  const idCard = (extra = '', id = '') => `
<svg class="doc" viewBox="0 0 232 148" width="232" height="148" aria-hidden="true">
  <defs>
    <radialGradient id="gl${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.55" stop-color="#fff" stop-opacity=".92"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <g class="docg">
    <rect x="2" y="2" width="228" height="144" rx="12" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>
    <rect x="18" y="34" width="58" height="74" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
    <circle cx="47" cy="62" r="11" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
    <path d="M28 104c3-12 10-17 19-17s16 5 19 17" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
    <rect x="18" y="16" width="70" height="7" rx="3.5" fill="var(--ink)" opacity=".85"/>
    <rect x="92" y="40" width="84" height="6" rx="3" fill="var(--ink)" opacity=".35"/>
    <rect x="92" y="54" width="112" height="6" rx="3" fill="var(--ink)" opacity=".35"/>
    <rect x="92" y="68" width="64" height="6" rx="3" fill="var(--ink)" opacity=".35"/>
    <rect x="92" y="82" width="98" height="6" rx="3" fill="var(--ink)" opacity=".35"/>
    <rect x="18" y="124" width="196" height="6" rx="3" fill="var(--ink)" opacity=".2"/>
  </g>
  ${extra}
</svg>`;
  const passport = () => `
<svg class="doc" viewBox="0 0 232 148" width="232" height="148" aria-hidden="true">
  <rect x="2" y="2" width="228" height="144" rx="10" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>
  <path d="M116 2v144" stroke="var(--ink)" stroke-width="1.2" opacity=".35"/>
  <rect x="128" y="22" width="44" height="58" rx="5" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
  <circle cx="150" cy="44" r="9" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
  <path d="M135 78c2-9 8-13 15-13s13 4 15 13" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
  <rect x="180" y="26" width="38" height="5" rx="2.5" fill="var(--ink)" opacity=".35"/>
  <rect x="180" y="38" width="30" height="5" rx="2.5" fill="var(--ink)" opacity=".35"/>
  <rect x="180" y="50" width="36" height="5" rx="2.5" fill="var(--ink)" opacity=".35"/>
  <rect x="128" y="104" width="90" height="5" rx="2.5" fill="var(--ink)" opacity=".2"/>
  <rect x="128" y="116" width="90" height="5" rx="2.5" fill="var(--ink)" opacity=".2"/>
  <rect x="20" y="30" width="78" height="5" rx="2.5" fill="var(--ink)" opacity=".18"/>
  <rect x="20" y="42" width="60" height="5" rx="2.5" fill="var(--ink)" opacity=".18"/>
</svg>`;
  const badge = (txt, x = 214, y = 14) => `<g transform="translate(${x},${y})"><circle r="15" fill="var(--btn)"/><text y="5.5" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="var(--fb)">${txt}</text></g>`;
  const glare = (id) => `<rect x="3" y="3" width="226" height="142" rx="11" fill="var(--ink)" opacity=".07"/><ellipse cx="148" cy="62" rx="70" ry="46" fill="url(#gl${id})"/><g stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round" opacity=".55"><path d="M148 6v10M148 108v10M70 62h10M216 62h10M95 22l7 6M201 22l-7 6"/></g>${badge('!')}`;
  const unknownMark = badge('?');
  const frozen = `<rect x="2" y="2" width="228" height="144" rx="12" fill="var(--ink)" opacity=".06"/>${badge('!')}`;

  // ---------- parts (the things a person taps are real buttons; data-act says what they do) ----------
  const status = (dark) => `<div class="sb${dark ? ' dark' : ''}"><span class="sig"><i></i><i></i></span>5G<span class="bat"><i></i></span></div>`;
  const back = (label = 'Back') => `<button type="button" class="back" data-act="back">${ic('back', 22, 2)}<span>${label}</span></button>`;
  const title = (t, cls = '') => `<h1 class="title ${cls}">${t}</h1>`;
  const body = (t, link) => `<p class="body">${t}</p>${link ? `<button type="button" class="more" data-act="nowhere">${link} ${ic('chev', 14, 2)}</button>` : ''}`;
  const cb = (on) => `<span class="cb${on ? ' on' : ''}">${on ? ic('tick', 14, 2.6) : ''}</span>`;
  const tip = (t, cls = '') => `<div class="tip ${cls}">${ic('bulb', 24, 1.5)}<p>${t}</p></div>`;
  const btn = (t, cls = '', act = '') => `<button type="button" class="btn ${cls}" data-act="${act}">${t}</button>`;
  const saved = (t) => `<div class="saved">${ic('saved', 18, 1.8)}<span>${t}</span></div>`;

  // ---------- brands ----------
  const brands = {
    salt: { cls: 'salt', name: 'Salt Bank', person: 'Ana', docs: [['ID card', 'The card you tried'], ['Passport', 'Photo page only. Usually the quickest']] },
    moon: { cls: 'moon', name: 'Moonmeadow Bank', person: 'Jo', docs: [['National ID card', 'The card you tried'], ['Passport', 'Photo page only. Usually the quickest'], ['Driving licence', 'Photocard licence, front only']] },
  };
  const docNames = (brand) => brands[brand].docs.map((d) => d[0]);
  const isCard = (name) => name !== 'Passport' && name !== 'Driving licence';

  // ---------- screens ----------
  const S = {};

  // s01 prep: Photograph your ID. doc: the selected document name.
  S.s01 = (b, doc) => `
  ${status()}${back()}
  ${title('Photograph your ID')}
  ${body('We need a clear photo of the front of your ID to confirm it’s you. It takes about a minute.', 'Why we ask for this')}
  <div class="art">${idCard('', 'a')}</div>
  <div class="card pick" role="group">
    <p class="intro">Which document will you use?</p>
    ${b.docs.map(([n]) => `<button type="button" class="row" data-act="pick" data-doc="${n}" aria-pressed="${n === doc}"><span>${n}</span>${cb(n === doc)}</button>`).join('')}
  </div>
  ${tip('Place the card on a dark, flat surface, away from direct light. Make sure all four corners are in the photo.')}
  <div class="actions">${btn('Take photo', '', 'take')}</div>`;

  // s02 camera. Wording follows the chosen document.
  S.s02 = (b, doc) => {
    const pass = doc === 'Passport';
    const label = pass ? 'Photo page of your passport' : doc === 'Driving licence' ? 'Front of your driving licence' : 'Front of your ID card';
    const copy = pass ? 'Fit the whole page inside the frame. We’ll take the photo when it’s sharp.' : 'Fit the whole card inside the frame. We’ll take the photo when it’s sharp.';
    return `
  ${status(true)}
  <div class="cam">
    <div class="camtop"><span>${label}</span><button type="button" class="camclose" data-act="back" aria-label="Close camera">${ic('close', 26, 2)}</button></div>
    <div class="viewfinder">
      <div class="ghost">${pass ? passport() : idCard('', 'c')}</div>
      <i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i>
    </div>
    <div class="hint">Hold steady</div>
    <p class="camcopy">${copy}</p>
    <button type="button" class="shutter" data-act="shutter" aria-label="Take photo"><i></i></button>
    <button type="button" class="camlink" data-act="trouble">Having trouble? See other options</button>
  </div>`;
  };

  // failure template
  const fail = (b, o) => `
  ${status()}${back()}
  <div class="art fail ${o.cls || ''}">${o.art}</div>
  ${title(o.t, 'tight')}
  ${body(o.body)}
  ${tip(o.tip, 'boxed')}
  ${saved('Your details from steps 1 and 2 are saved.')}
  <div class="actions three">${btn(o.p, '', o.pa)}${btn(o.s, 'ghost', o.sa)}<button type="button" class="textlink" data-act="later">Finish later</button></div>`;

  S.s03 = (b, id = 'g') => fail(b, {
    art: idCard(glare(id), id), t: 'There’s glare on the photo',
    body: 'Light reflected off the card and covered some details, so we couldn’t read them.',
    tip: '<b>Try this:</b> tilt the card slightly away from the light, or move away from the window.',
    p: 'Try again', pa: 'retry', s: 'Use a different document', sa: 'sheet' });
  S.s04 = (b) => fail(b, {
    cls: 'blur', art: idCard(badge('!'), 'b'), t: 'The photo is blurred',
    body: 'The text on your card isn’t sharp enough for us to read.',
    tip: '<b>Try this:</b> rest your elbows on the table and hold the phone about 15 cm above the card.',
    p: 'Try again', pa: 'retry', s: 'Use a different document', sa: 'sheet' });
  S.s05 = (b) => fail(b, {
    art: idCard(unknownMark, 'u'), t: 'We couldn’t recognise this card',
    body: 'This happens with some older or worn ID cards. You’ve tried twice, so a passport may be quicker.',
    tip: '<b>Try this:</b> take the card out of any wallet, holder or cover, so the whole card shows.',
    p: 'Use my passport instead', pa: 'passport', s: 'Try the ID card again', sa: 'retry-card' });
  S.s06 = (b) => fail(b, {
    art: idCard(frozen, 'f'), t: 'The camera stopped responding',
    body: 'That’s a problem on our side, not with your card. Nothing you entered has been lost.',
    tip: '<b>Try this:</b> restarting the camera usually fixes it. If it stops again, use another document or finish later.',
    p: 'Restart camera', pa: 'retry', s: 'Use a different document', sa: 'sheet' });

  // s07 choose a different document (sheet over the screen it was opened from)
  // sel: a document name from b.docs, or 'none' for "I don't have one with me". The main button follows it.
  const sheetLabel = (sel) => sel === 'none' ? 'Save and finish later'
    : `Continue with ${sel.toLowerCase().replace(/\bid\b/, 'ID')}`;
  const underScreen = (b, under, doc) => under === 's02' ? S.s02(b, doc) : S[under](b, 'hu');
  S.s07 = (b, under = 's03', sel = 'Passport', doc = 'Passport') => `
  <div class="under" inert>${underScreen(b, under, doc)}</div>
  <div class="scrim" data-act="sheet-close"></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-h" tabindex="-1">
    <i class="grab"></i>
    <h2 id="sheet-h">Choose a document</h2>
    <p class="body s">Any of these works. Pick the one that’s easiest to photograph now.</p>
    <div class="card list" role="group">
      ${b.docs.map(([n, d]) => `<button type="button" class="row" data-act="sheet-pick" data-doc="${n}" aria-pressed="${n === sel}"><span><span class="dn">${n}</span><small>${d}</small></span>${cb(n === sel)}</button>`).join('')}
      <button type="button" class="row" data-act="sheet-pick" data-doc="none" aria-pressed="${sel === 'none'}"><span><span class="dn">I don’t have one with me</span><small>We’ll save your progress so you can finish later</small></span>${cb(sel === 'none')}</button>
    </div>
    <div class="actions in">${btn(sheetLabel(sel), '', sel === 'none' ? 'sheet-save' : 'sheet-continue')}</div>
  </div>`;

  // s08 document checked (Passport, or Driving licence for the Moonmeadow licence path)
  S.s08 = (b, doc = 'Passport') => {
    const name = doc === 'Driving licence' ? 'Driving licence' : 'Passport';
    return `
  ${status()}
  <div class="done">
    <div class="ring">${ic('tick', 30, 2.6)}</div>
    <h1 class="title c">${name} checked</h1>
    <div class="card note">Thanks, ${b.person}. Next, a short selfie video so we can match you to your ${name.toLowerCase()}.</div>
  </div>
  <div class="actions">${btn('Continue', '', 'continue')}</div>`;
  };

  // steps list
  const steps = (cur, note) => {
    const list = ['Your details', 'Address', 'ID document', 'Selfie video', 'Set your PIN'];
    return `<div class="card steps">${list.map((s, k) => {
      const st = k < 2 ? 'ok' : k === 2 ? 'now' : 'todo';
      return `<div class="step ${st}"><span class="dot">${st === 'ok' ? ic('tick', 13, 2.8) : k + 1}</span><span class="sn">${s}${st === 'now' && note ? `<small>${note}</small>` : ''}</span>${st === 'ok' ? '<em>Done</em>' : st === 'now' ? '<em class="n">Next</em>' : ''}</div>`;
    }).join('')}</div>`;
  };

  // s09 finish later
  S.s09 = (b) => `
  ${status()}${back()}
  ${title('Saved. Finish when you’re ready')}
  ${body('You’ve done 2 of 5 steps. We’ll keep everything until 19 Dec 2026.')}
  ${steps(2)}
  ${tip('To come back, open the app and sign in with the phone number ending 4821. We’ll send a reminder to an•••@example.com on 22 Nov.')}
  <div class="actions">${btn('Done', '', 'done')}</div>`;

  // s10 welcome back
  S.s10 = (b) => `
  ${status()}
  <div class="bankname">${b.name}</div>
  ${title(`Welcome back, ${b.person}`)}
  ${body('You’re 2 of 5 steps in. Pick up where you left off.')}
  ${steps(2, 'Last time the photo didn’t work. You can choose another document this time.')}
  ${tip('Your progress is kept until 19 Dec 2026. After that you’ll need to start again.', 'inline')}
  <div class="actions three">${btn('Pick up where I left off', '', 'resume')}<button type="button" class="textlink" data-act="nowhere">Not you? Sign out</button></div>`;

  // end card
  S.end = () => `
  ${status()}
  <div class="endcard"><p>That is the end of the concept. The selfie video comes next and is outside it.</p></div>
  <div class="actions">${btn('Start again', '', 'restart')}</div>`;

  // ---------- state machine (pure) ----------
  // state: { screen, brand, doc, failed, history[], under, sel }
  const SCREENS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's07b', 's08', 's09', 's10', 'end'];
  const initial = (brand = 'salt') => ({ screen: 's01', brand, doc: brands[brand].docs[0][0], failed: 0, history: [], under: null, sel: 'Passport' });

  function preset(id, brand) {
    const s = initial(brand);
    switch (id) {
      case 's01': return s;
      case 's02': return { ...s, screen: 's02' };
      case 's03': case 's04': case 's06': return { ...s, screen: id, failed: 1 };
      case 's05': return { ...s, screen: 's05', failed: 2 };
      case 's07': return { ...s, screen: 's07', under: 's03', sel: 'Passport', failed: 1 };
      case 's07b': return { ...s, screen: 's07', under: 's03', sel: 'none', failed: 1 };
      case 's08': return { ...s, screen: 's08', doc: 'Passport' };
      case 's09': case 's10': return { ...s, screen: id, failed: 1 };
      case 'end': return { ...s, screen: 'end' };
      default: return null;
    }
  }

  const screenId = (s) => (s.screen === 's07' && s.sel === 'none' ? 's07b' : s.screen);
  const hasBack = (s) => ['s02', 's03', 's04', 's05', 's06', 's07', 's08', 's09'].indexOf(s.screen) >= 0;
  const canGoBack = (s) => hasBack(s);

  function push(s, screen) { return s.history.concat(screen); }

  function next(s, a) {
    switch (a.type) {
      case 'pick':
        return s.screen === 's01' && docNames(s.brand).indexOf(a.doc) >= 0 ? { ...s, doc: a.doc } : s;
      case 'take':
      case 'retry':
        return { ...s, history: push(s, s.screen), screen: 's02' };
      case 'retry-card':
        return { ...s, doc: docNames(s.brand)[0], history: push(s, s.screen), screen: 's02' };
      case 'passport':
        return { ...s, doc: 'Passport', history: push(s, s.screen), screen: 's02' };
      case 'shutter': {
        if (s.screen !== 's02') return s;
        if (!isCard(s.doc)) return { ...s, screen: 's08' };
        const failed = s.failed + 1;
        return { ...s, failed, screen: failed === 1 ? 's03' : 's05' };
      }
      case 'trouble':
        return s.screen === 's02' ? { ...s, screen: 's07', under: 's02', sel: 'Passport' } : s;
      case 'sheet':
        return { ...s, screen: 's07', under: s.screen, sel: 'Passport' };
      case 'sheet-pick': {
        if (s.screen !== 's07') return s;
        const ok = a.doc === 'none' || docNames(s.brand).indexOf(a.doc) >= 0;
        return ok ? { ...s, sel: a.doc } : s;
      }
      case 'sheet-close':
        return s.screen === 's07' ? { ...s, screen: s.under, under: null } : s;
      case 'sheet-continue':
        if (s.screen !== 's07' || s.sel === 'none') return s;
        return { ...s, doc: s.sel, screen: 's02', history: s.under === 's02' ? s.history : push(s, s.under), under: null };
      case 'sheet-save':
        return s.screen === 's07' ? { ...s, screen: 's09', history: push(s, s.under), under: null } : s;
      case 'later':
        return { ...s, history: push(s, s.screen), screen: 's09' };
      case 'continue':
        return s.screen === 's08' ? { ...s, screen: 'end', history: [] } : s;
      case 'done':
        return s.screen === 's09' ? { ...s, screen: 's10', history: [] } : s;
      case 'resume':
        return s.screen === 's10' ? { ...s, screen: 's01', history: [] } : s;
      case 'restart':
        return initial(s.brand);
      case 'back': {
        if (s.screen === 's07') return next(s, { type: 'sheet-close' });
        if (!hasBack(s)) return s;
        if (s.history.length) return { ...s, screen: s.history[s.history.length - 1], history: s.history.slice(0, -1) };
        return { ...s, screen: 's01', history: [] };
      }
      case 'brand': {
        if (!brands[a.brand] || a.brand === s.brand) return s;
        const names = docNames(a.brand);
        const doc = names.indexOf(s.doc) >= 0 ? s.doc : names[0];
        const sel = s.sel === 'none' || names.indexOf(s.sel) >= 0 ? s.sel : names[0];
        return { ...s, brand: a.brand, doc, sel };
      }
      case 'go': {
        const p = preset(a.screen, s.brand);
        return p || s;
      }
      default:
        return s;
    }
  }

  // ---------- rendering ----------
  function renderScreen(s) {
    const b = brands[s.brand];
    switch (s.screen) {
      case 's01': return S.s01(b, s.doc);
      case 's02': return S.s02(b, s.doc);
      case 's03': return S.s03(b);
      case 's04': return S.s04(b);
      case 's05': return S.s05(b);
      case 's06': return S.s06(b);
      case 's07': return S.s07(b, s.under, s.sel, s.doc);
      case 's08': return S.s08(b, s.doc);
      case 's09': return S.s09(b);
      case 's10': return S.s10(b);
      case 'end': return S.end(b);
      default: return S.s01(b, s.doc);
    }
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: screenId(s), brand: s.brand, document: s.doc, failed: s.failed, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, sheetLabel, brands, SCREENS };
  root.ConceptProto = api;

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

  const phone = doc.getElementById('phone');
  const view = doc.getElementById('view');
  const toast = doc.getElementById('toast');
  const flash = doc.getElementById('flash');

  const brandParam = params.get('brand');
  let st = preset(params.get('screen') || 's01', brandParam === 'moon' ? 'moon' : 'salt') || initial(brandParam === 'moon' ? 'moon' : 'salt');
  let camTimer = 0, busy = false, blankTimer = 0, toastTimer = 0, flashTimer = 0;

  function fit() {
    const w = win.innerWidth, h = win.innerHeight;
    let s, x = 0, y = 0;
    if (framed) { s = w / 360; } else {
      s = Math.min(1, w / 360, h / 860);
      x = (w - 360 * s) / 2;
      y = Math.max(0, (h - 860 * s) / 2);
    }
    const r = root_el.style;
    r.setProperty('--s', String(s));
    r.setProperty('--x', x + 'px');
    r.setProperty('--y', y + 'px');
  }

  function post() {
    if (!framed) return;
    try { win.parent.postMessage(snapshot(st), win.location.origin); } catch (e) { /* origin not postable (file://) */ }
  }

  function syncGround() {
    if (!framed) return;
    const c = win.getComputedStyle(phone).backgroundColor;
    root_el.style.backgroundColor = c;
    doc.body.style.backgroundColor = c;
  }

  function syncCamera() {
    const want = st.screen === 's02' && !isStatic();
    if (want && !camTimer) camTimer = win.setTimeout(() => { camTimer = 0; shoot(); }, 1600);
    else if (!want && camTimer) { win.clearTimeout(camTimer); camTimer = 0; }
  }

  // anim: '' (none), 'enter' (screen change) or 'sheetin'
  function paint(anim, focusAfter) {
    phone.className = 'phone ' + brands[st.brand].cls;
    view.innerHTML = '<div class="scr" data-screen="' + screenId(st) + '">' + renderScreen(st) + '</div>';
    if (anim) { void view.offsetWidth; view.firstChild.classList.add(anim); }
    syncCamera();
    syncGround();
    if (focusAfter) {
      const sheet = view.querySelector('.sheet');
      (sheet || view).focus({ preventScroll: true });
    }
  }

  function dispatch(action, user) {
    const prev = st;
    st = next(st, action);
    if (st === prev) return;
    const changed = st.screen !== prev.screen;
    let anim = '';
    if (changed) {
      if (st.screen === 's07') anim = 'sheetin';
      else if (prev.screen === 's07' && st.screen === prev.under) anim = '';
      else anim = 'enter';
    }
    // keep keyboard focus on the same row when only a selection or brand changed
    let again = null;
    const ae = doc.activeElement;
    if (!changed && ae && ae.dataset && ae.dataset.doc && view.contains(ae)) again = '[data-act="' + ae.dataset.act + '"][data-doc="' + ae.dataset.doc + '"]';
    paint(anim, changed && user);
    if (again) { const el = view.querySelector(again); if (el) el.focus({ preventScroll: true }); }
    post();
  }

  function cancelPending() {
    if (blankTimer) { win.clearTimeout(blankTimer); blankTimer = 0; }
    busy = false;
    if (flashTimer) { win.clearTimeout(flashTimer); flashTimer = 0; }
    flash.classList.remove('go');
    if (!view.firstChild) paint('');
  }

  function shoot() {
    if (busy || st.screen !== 's02') return;
    if (camTimer) { win.clearTimeout(camTimer); camTimer = 0; }
    if (isStatic()) { dispatch({ type: 'shutter' }, true); return; }
    busy = true;
    flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    flashTimer = win.setTimeout(() => {
      flashTimer = 0; busy = false; flash.classList.remove('go');
      dispatch({ type: 'shutter' }, true);
    }, 120);
  }

  function showToast() {
    toast.textContent = 'Not part of this prototype';
    toast.classList.add('show');
    if (toastTimer) win.clearTimeout(toastTimer);
    toastTimer = win.setTimeout(() => { toast.classList.remove('show'); toastTimer = 0; }, 1600);
  }

  function finishLater() {
    // "Done": a 600 ms blank beat (phone ground only), then Welcome back
    if (blankTimer || st.screen !== 's09') return;
    view.innerHTML = '';
    blankTimer = win.setTimeout(() => { blankTimer = 0; dispatch({ type: 'done' }, true); }, 600);
  }

  phone.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !phone.contains(t) || blankTimer || busy) return;
    const act = t.dataset.act;
    if (act === 'nowhere') showToast();
    else if (act === 'shutter') shoot();
    else if (act === 'done') finishLater();
    else dispatch({ type: act, doc: t.dataset.doc }, true);
  });

  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && st.screen === 's07') { e.preventDefault(); dispatch({ type: 'sheet-close' }, true); }
  });

  win.addEventListener('message', (e) => {
    if (e.origin !== win.location.origin) return;
    if (e.source !== win.parent && e.source !== win) return;
    const d = e.data;
    if (!d || typeof d !== 'object' || d.target !== 'concept-proto') return;
    if (d.type === 'go' && typeof d.screen === 'string' && SCREENS.indexOf(d.screen) >= 0) {
      cancelPending(); dispatch({ type: 'go', screen: d.screen }, false);
    } else if (d.type === 'brand' && (d.brand === 'salt' || d.brand === 'moon')) {
      cancelPending(); dispatch({ type: 'brand', brand: d.brand }, false);
    } else if (d.type === 'restart') {
      cancelPending(); dispatch({ type: 'restart' }, false);
    }
  });

  win.addEventListener('resize', fit);
  fit();
  paint(framed || isStatic() ? '' : 'enter');
  post();
})(typeof window !== 'undefined' ? window : globalThis);
