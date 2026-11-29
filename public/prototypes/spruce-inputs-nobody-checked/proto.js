/* Concept prototype: the inputs nobody checked, a heat loss feature for Spruce. Unsolicited concept, not affiliated with Spruce.
   Screen templates are ported from the static build (gen.mjs). The state machine is a pure function,
   next(state, action) -> state, exported on window.ConceptProto (and usable from Node). */
(function (root) {
  'use strict';

  // ---------- sample data (one place, all made up) ----------
  const D = {
    firm: 'Fernbank Heating',
    firm2: 'Fernbank Renewables',
    house: { line1: '14 Alder Road', city: 'Bristol', postcode: 'BS7 8ZZ', type: '1930s semi-detached house' },
    designer: { name: 'Imogen Bray', role: 'Designer' },
    surveyor: { name: 'Dev Kapoor', role: 'Surveyor' },
    asEntered: 7.4, // kW, heat loss as entered
    units: [{ kw: 8, name: '8 kW air-to-water unit' }, { kw: 12, name: '12 kW air-to-water unit' }],
    selectedKw: 8,
    inputs: [ // ordered by size below
      { id: 'wall', name: 'Wall construction', epc: 'cavity, filled', ifWrong: 'solid brick', delta: +2.8, actual: 'Solid brick', how: 'Measure the wall at a window or door reveal and photograph the brickwork.', capture: 'Thickness in mm and one photo', mm: 230, at: '10:41', photo: 'brick' },
      { id: 'loft', name: 'Loft insulation depth', epc: '270 mm', ifWrong: '100 mm', delta: +0.3, actual: '270 mm', how: 'Measure the depth at the joists and photograph it.', capture: 'Depth in mm and one photo', at: '10:52', photo: 'loft' },
      { id: 'floor', name: 'Suspended floor insulation', epc: 'none', epcNote: 'Assumed from the age of the house', ifWrong: 'insulated', delta: -0.2, actual: 'Uninsulated', how: 'Look under the floor and photograph what is there.', capture: 'One photo', at: '11:03', photo: 'floor' },
    ],
    epcYear: 2019,
    surveyDate: '19 Nov 2026',
    checkDate: '25 Nov 2026',
    officeTime: '14:05',
    jobs: [ // for the job board. stage: estimate, survey, design, proposal, paperwork, archived
      { a: '14 Alder Road', pc: 'BS7 8ZZ', city: 'Bristol', stage: 'design', st: 'Design in progress', org: 1, own: 'Imogen', hero: true },
      { a: '3 Wren Lane', pc: 'BS6 5QD', city: 'Bristol', stage: 'design', st: 'Design in progress', org: 1, own: 'Imogen' },
      { a: '71 Orchard Court', pc: 'BA1 3LT', city: 'Bath', stage: 'design', st: 'Design in progress', org: 2, own: 'Dev' },
      { a: '9 Linden Close', pc: 'BS9 2PX', city: 'Bristol', stage: 'estimate', st: 'Estimate required', org: 1, own: 'Nell', label: true },
      { a: '22 Harbour Row', pc: 'BS1 4RT', city: 'Bristol', stage: 'estimate', st: 'Estimate required', org: 1, own: 'Nell' },
      { a: '5 Mill Lane', pc: 'BS31 1AA', city: 'Keynsham', stage: 'estimate', st: 'Estimate required', org: 2, own: 'Nell', label: true },
      { a: '48 Cedar Grove', pc: 'BS8 2HD', city: 'Bristol', stage: 'survey', st: 'Survey booked', org: 1, own: 'Dev' },
      { a: '17 Quarry Hill', pc: 'BS5 9NE', city: 'Bristol', stage: 'survey', st: 'Survey booked', org: 1, own: 'Dev', label: true },
      { a: '30 Lime Street', pc: 'BA2 4PF', city: 'Bath', stage: 'survey', st: 'Survey booked', org: 2, own: 'Dev' },
      { a: '8 Beech Avenue', pc: 'BS16 3JU', city: 'Bristol', stage: 'proposal', st: 'Proposal sent', org: 1, own: 'Imogen' },
      { a: '62 Rowan Way', pc: 'BS14 0LW', city: 'Bristol', stage: 'proposal', st: 'Proposal sent', org: 1, own: 'Imogen' },
      { a: '2 Ferry Walk', pc: 'BS3 1DQ', city: 'Bristol', stage: 'archived', st: 'Archived', org: 1, own: 'Nell' },
    ],
  };

  // ---------- sums, all worked out here ----------
  const round1 = (x) => Math.round(x * 10) / 10;
  const f1 = (x) => x.toFixed(1);
  const kw = (x) => f1(x) + ' kW';
  D.inputs.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const ups = D.inputs.filter((i) => i.delta > 0).reduce((s, i) => s + i.delta, 0);
  const downs = D.inputs.filter((i) => i.delta < 0).reduce((s, i) => s + i.delta, 0);
  const LOW = round1(D.asEntered + downs); // everything that could lower it does
  const HIGH = round1(D.asEntered + ups); // everything that could raise it does
  const wall = D.inputs.find((i) => i.id === 'wall');
  const AFTER = round1(D.asEntered + wall.delta); // the survey finds solid brick, loft and floor match what was assumed
  const nextUnit = D.units.filter((u) => u.kw >= AFTER).sort((a, b) => a.kw - b.kw)[0];
  const sel = D.units.find((u) => u.kw === D.selectedKw);
  const SHORT = round1(AFTER - sel.kw);
  const sgn = (x) => (x > 0 ? '+' : '−') + f1(Math.abs(x)) + ' kW';
  const range = `${f1(LOW)} to ${f1(HIGH)} kW`;
  const maxAbs = Math.max(...D.inputs.map((i) => Math.abs(i.delta)));
  if (LOW !== 7.2 || HIGH !== 10.5 || AFTER !== 10.2 || nextUnit.kw !== 12) throw new Error('figures do not match the brief');
  const addr = `${D.house.line1}, ${D.house.city}`;
  const TOAST_TEXT = 'Not part of this prototype';

  // ---------- icons (drawn for this build, 24 grid) ----------
  const P = {
    toggle: '<rect x="4" y="5" width="16" height="14" rx="2.500"/><path d="M9.500 5v14"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.800v.1"/>',
    list: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><path d="M14 7h6M14 17h6"/>',
    flame: '<path d="M12 3c1 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2-4.500.2 1.500 1 2.500 2 2.800C10 8.500 10.500 5.500 12 3z"/>',
    board: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M8 20h8M12 16v4"/>',
    cyl: '<ellipse cx="12" cy="6.500" rx="5.500" ry="2.500"/><path d="M6.500 6.500v11c0 1.400 2.500 2.500 5.500 2.500s5.500-1.100 5.500-2.500v-11"/>',
    rad: '<rect x="4" y="7" width="16" height="9" rx="1.500"/><path d="M8 7v9M12 7v9M16 7v9M6 19h.1M18 19h.1"/>',
    pipe: '<path d="M6 5v9a3 3 0 0 0 3 3h9"/><path d="M4 5h4M16 14l3 3-3 3"/>',
    chart: '<path d="M4 19h16M6 16v-4M10 16V9M14 16v-6M18 16V6"/>',
    pound: '<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M14.500 8.500c-.5-1-1.500-1.500-2.500-1.500-1.400 0-2.300 1-2.300 2.200 0 2.300 2.300 2.300 2.300 4.500 0 .8-.6 1.300-1.500 1.300M9 14.500h5.500"/>',
    undo: '<path d="M9 7 5 11l4 4"/><path d="M5 11h9a4.500 4.500 0 0 1 0 9h-3"/>',
    redo: '<path d="m15 7 4 4-4 4"/><path d="M19 11h-9a4.500 4.500 0 0 0 0 9h3"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    checks: '<path d="m3.500 12.500 4 4L15 8M11 15l1.500 1.500L20.500 8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="m20 20-4.200-4.200"/>',
    building: '<rect x="6" y="3.500" width="12" height="17" rx="1.500"/><path d="M9.500 8h1M13.500 8h1M9.500 12h1M13.500 12h1M10 20.500v-3.500h4v3.500"/>',
    idcard: '<rect x="3.500" y="6" width="17" height="12" rx="2"/><circle cx="9" cy="11" r="1.800"/><path d="M6.500 15.500c.5-1.500 1.500-2 2.500-2s2 .5 2.500 2M14 10h4M14 13.500h3"/>',
    sliders: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
    bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>',
    home: '<path d="M4 11 12 4l8 7v8.500H4z"/><path d="M9.500 19.500V14h5v5.500"/>',
    money: '<circle cx="12" cy="12" r="8.500"/><path d="M14.500 9.500c-.4-1-1.300-1.500-2.500-1.500-1.400 0-2.300.8-2.300 1.800 0 2.500 5 1.300 5 4 0 1.100-1.100 1.900-2.700 1.900-1.300 0-2.300-.6-2.700-1.700M12 6.500v1.500M12 16v1.500"/>',
    camera: '<path d="M4 8.500A1.500 1.500 0 0 1 5.500 7h2L9 5h6l1.500 2h2A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500z"/><circle cx="12" cy="13" r="3.300"/>',
    ruler: '<rect x="3" y="8" width="18" height="8" rx="1.500"/><path d="M7 8v3M10.500 8v4M14 8v3M17.500 8v4"/>',
    wall: '<rect x="4" y="5" width="16" height="14" rx="1.500"/><path d="M4 9.700h16M4 14.300h16M10 5v4.700M15 9.700v4.600M8 14.300V19"/>',
    speaker: '<path d="M5 10v4h3l4 3.500v-11L8 10zM15.500 9.500a3.500 3.500 0 0 1 0 5M18 7.500a7 7 0 0 1 0 9"/>',
    mobile: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M11 17.500h2"/>',
    tablet: '<rect x="5" y="4.500" width="14" height="15" rx="2"/><circle cx="12" cy="16" r=".6"/>',
    desktop: '<rect x="4" y="5" width="16" height="11" rx="1.500"/><path d="M9 20h6M12 16v4"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    warn: '<path d="M12 4 2.500 20h19z"/><path d="M12 10v4.500M12 17.300v.1"/>',
    more: '<path d="M6 12h.1M12 12h.1M18 12h.1"/>',
    unit: '<rect x="4" y="6" width="16" height="12" rx="2"/><circle cx="12" cy="12" r="3.300"/><path d="M12 8.700v6.600M8.700 12h6.600"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    pencil: '<path d="M5 19l1-4L16.500 4.500a2 2 0 0 1 3 3L9 18z"/>',
  };
  const ic = (n, s = 18, cls = '') =>
    `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[n].replace(/(\d)\.(\d)00/g, '$1.$2')}</svg>`;
  const tick = (s = 18, col = '#15803d') => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11" fill="${col}"/><path d="m7 12.500 3.500 3.500L17 8.500" fill="none" stroke="#fff" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const dia = (col = '#fddf48', s = 11) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M6 .8 11.200 6 6 11.200.8 6z" fill="${col}"/></svg>`;

  // ---------- clickable parts (real buttons, or role="button" for block rows, data-act says what they do) ----------
  const NAVA = (to) => ` data-act="nav" data-to="${to}"`;
  const TOAST = ' data-act="toast"';
  const bt = (cls, attrs, inner, label) => `<button type="button" class="${cls}"${attrs}${label ? ` aria-label="${label}"` : ''}>${inner}</button>`;
  const rb = (cls, attrs, inner, label, role = 'button', extra = '') => `<div class="${cls}" role="${role}" tabindex="0"${attrs}${label ? ` aria-label="${label}"` : ''}${extra}>${inner}</div>`;

  // ---------- drawn stand-ins for site photos ----------
  function rng(seed) { let s = seed; return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296); }
  function photoBrick(w, h, id) {
    const r = rng(7), bh = 16, bw = 38, g = 3; let out = '';
    const cols = ['#a9553c', '#b4614a', '#9c4a34', '#b8725a', '#a05039', '#c08063'];
    for (let y = 0, row = 0; y < h + bh; y += bh + g, row++) {
      let x = -(row % 2) * (bw / 2 + g / 2);
      // Flemish bond look: alternate stretchers and headers
      for (let k = 0; x < w + bw; k++) {
        const header = (k + row) % 2 === 1; const ww = header ? bw * 0.55 : bw;
        out += `<rect x="${x.toFixed(1)}" y="${y}" width="${ww.toFixed(1)}" height="${bh}" rx="1.500" fill="${cols[Math.floor(r() * cols.length)]}" opacity="${(0.82 + r() * 0.18).toFixed(2)}"/>`;
        x += ww + g;
      }
    }
    const tape = Array.from({ length: 14 }, (_, i) => `<path d="M${14 + i * 12} ${h - 30}v${i % 5 === 0 ? 12 : 7}" stroke="#1c1917" stroke-width="1"/>`).join('');
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><linearGradient id="v${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient><clipPath id="c${id}"><rect width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#c${id})"><rect width="${w}" height="${h}" fill="#cfc4b4"/>${out}<rect x="${w - 34}" width="34" height="${h}" fill="#efece6"/><rect x="${w - 36}" width="3" height="${h}" fill="#bdb6a8"/><rect width="${w}" height="${h}" fill="url(#v${id})"/><rect x="8" y="${h - 36}" width="${w * 0.62}" height="22" rx="3" fill="#f6d84c"/>${tape}</g></svg>`;
  }
  function photoLoft(w, h, id) {
    const r = rng(3); let fib = '';
    for (let i = 0; i < 260; i++) { const x = r() * w, y = h * 0.28 + r() * h * 0.72; fib += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(r() * 14 - 7).toFixed(0)} ${(r() * 6 - 3).toFixed(0)}" stroke="#e8d38a" stroke-width="1.400" opacity=".7"/>`; }
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><clipPath id="c${id}"><rect width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#c${id})"><rect width="${w}" height="${h}" fill="#3a332c"/><rect y="${h * 0.3}" width="${w}" height="${h * 0.7}" fill="#d9c27a"/>${fib}<rect x="${w * 0.12}" width="${w * 0.1}" height="${h}" fill="#7a5a3a"/><rect x="${w * 0.7}" width="${w * 0.1}" height="${h}" fill="#7a5a3a"/><rect x="${w * 0.42}" y="${h * 0.12}" width="9" height="${h * 0.8}" fill="#f6d84c"/><path d="${Array.from({ length: 9 }, (_, i) => `M${w * 0.42} ${h * 0.14 + i * h * 0.085}h${i % 2 ? 6 : 12}`).join('')}" stroke="#1c1917"/></g></svg>`;
  }
  function photoFloor(w, h, id) {
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b5a47"/><stop offset="1" stop-color="#1d1915"/></linearGradient><clipPath id="c${id}"><rect width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#c${id})"><rect width="${w}" height="${h}" fill="url(#f${id})"/>${[0.1, 0.3, 0.5, 0.7, 0.9].map((p) => `<rect x="${w * p - 7}" width="14" height="${h * 0.55}" fill="#8a6a45"/>`).join('')}<rect y="${h * 0.72}" width="${w}" height="${h * 0.28}" fill="#2a241e"/><rect y="${h * 0.7}" width="${w}" height="3" fill="#4a3f33"/></g></svg>`;
  }
  const photo = (kind, w, h, id) => (kind === 'brick' ? photoBrick(w, h, id) : kind === 'loft' ? photoLoft(w, h, id) : photoFloor(w, h, id));

  // ---------- floor plan for the canvas ----------
  function plan(mode) { // mode: none | open (red dashed, unchecked) | ok (green, confirmed)
    const wallsOuter = 'M80 70H480V440H80';
    const col = mode === 'ok' ? '#15803d' : '#be123c';
    const over = mode === 'none' ? '' :
      `<path d="M70 60H490V450H70" fill="none" stroke="${col}" stroke-width="4" ${mode === 'ok' ? '' : 'stroke-dasharray="9 7"'} stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
    const chipTxt = mode === 'open' ? 'External walls: not checked on site' : mode === 'ok' ? 'External walls: confirmed on site' : '';
    const chip = mode === 'none' ? '' : `<g transform="translate(300 28)"><rect x="-130" y="-14" width="260" height="28" rx="14" fill="#fff" stroke="${col}" stroke-opacity=".5"/><text x="0" y="4.500" text-anchor="middle" font-size="12.500" font-weight="600" fill="${col}">${chipTxt}</text></g>`;
    return `<svg width="580" height="480" viewBox="0 0 580 480" font-family="Manrope, sans-serif" role="img" aria-label="Floor plan, ground floor">
    <rect x="80" y="70" width="400" height="370" fill="#fff"/>
    <path d="${wallsOuter}" fill="none" stroke="#092a25" stroke-width="5" stroke-linejoin="miter"/>
    <path d="M480 70V440" stroke="#092a25" stroke-width="5"/>
    <path d="M80 70V440" stroke="#a8a29e" stroke-width="9"/>
    <path d="M80 250H300M300 250V440M300 330H480M300 160H480" stroke="#1c1917" stroke-width="2.500" fill="none"/>
    <text x="190" y="165" text-anchor="middle" font-size="15" font-weight="600" fill="#1c1917">Living</text>
    <text x="390" y="125" text-anchor="middle" font-size="15" font-weight="600" fill="#1c1917">Kitchen</text>
    <text x="390" y="250" text-anchor="middle" font-size="15" font-weight="600" fill="#1c1917">Dining</text>
    <text x="390" y="390" text-anchor="middle" font-size="15" font-weight="600" fill="#1c1917">Utility</text>
    <text x="190" y="350" text-anchor="middle" font-size="15" font-weight="600" fill="#1c1917">Hall</text>
    <text x="64" y="262" text-anchor="end" font-size="11" fill="#a8a29e" transform="rotate(-90 64 262)">Shared wall</text>
    ${over}${chip}
  </svg>`;
  }

  // ---------- shared chunks ----------
  const railIcons = ['list', 'flame', 'board', 'cyl', 'rad', 'pipe', 'chart'];
  // guesses: the build drew these icons without saying what each one is for
  const RAIL_LABELS = { list: 'Rooms', flame: 'Heat loss', board: 'Heat pump', cyl: 'Cylinder', rad: 'Emitters', pipe: 'Pipework', chart: 'Results', pound: 'Costs' };
  const rail = (active) => `<div class="rail">${railIcons.map((n) => bt('ri' + (n === active ? ' on' : ''), TOAST + (n === active ? ' aria-current="true"' : ''), ic(n, 20), RAIL_LABELS[n])).join('')}<div class="sep"></div>${bt('ri', TOAST, ic('pound', 20), RAIL_LABELS.pound)}</div>`;
  const topBar = ({ stage, dot, btn, backAttrs }) => `<div class="top">${bt('ib', TOAST, ic('toggle', 20), 'Show or hide the side panel')}${bt('ib', backAttrs || NAVA('r01'), ic('back', 18), 'Back to all jobs')}<div class="ttl">${addr} ${bt('ib', TOAST, ic('info', 16), 'Job details')}</div><span class="pill">Saved</span>
<div class="rt">${bt('stage', TOAST, `${dot} ${stage} ${ic('down', 14)}`)}${btn}${bt('ib', TOAST, ic('more', 20), 'More options')}</div></div>`;
  const canvasWrap = (mode) => `<div class="canvas"><div class="tool"><div class="tbp">${bt('ib', TOAST, ic('undo', 18), 'Undo')}<span style="width:1px;height:20px;background:#e7e5e4"></span><button type="button" class="ib" disabled aria-label="Redo" style="color:#d6d3d1">${ic('redo', 18)}</button></div></div>${bt('floorsel', TOAST, `Ground floor ${ic('down', 14)}`)}${plan(mode)}</div>`;
  const shell = ({ top, panelTitle, back, backLabel, body, mode }) =>
    `${top}<div class="shell">${rail('flame')}<div class="panel"><div class="ph-h">${back ? bt('bk', NAVA(back), ic('back', 18), backLabel) : ''}<span role="heading" aria-level="1">${panelTitle}</span></div><div class="pbody">${body}</div></div>${canvasWrap(mode)}</div>`;
  const sendBtn = (attrs) => bt('btn mint sm', attrs, 'Send proposal').replace('class="btn mint sm"', 'class="btn mint sm" style="height:36px"');

  // heat loss card
  function hlCard(kind, countUp) {
    if (kind === 'open') {
      const lo = LOW, hi = HIGH; const pc = (x) => ((x - lo) / (hi - lo)) * 100;
      return `<div class="card"><div class="card-h"><div class="tile">${ic('flame', 18)}</div><span class="nm">Heat loss</span><span class="pill yel">${dia()} Not final</span></div>
    <div class="card-b"><div class="tiles"><div class="tl soft"><div class="lbl">As entered</div><div class="big">${kw(D.asEntered)}</div></div><div class="tl hl"><div class="lbl">Could be</div><div class="big" style="font-size:25px;padding-top:7px">${range}</div></div></div>
    <div class="rangebar"><div class="track"></div><div class="rng" style="left:0;width:100%"></div>
    <div class="mk" style="left:calc(${pc(D.asEntered)}% - 1.5px)"></div><div class="mk2" style="left:calc(${pc(D.selectedKw)}% - 1px)"></div>
    <div class="t" style="left:${pc(LOW)}%;top:34px;transform:translateX(0)"><b>${f1(LOW)}</b></div>
    <div class="t" style="left:${pc(HIGH)}%;top:34px;transform:translateX(-100%)"><b>${f1(HIGH)}</b></div>
    <div class="t" style="left:${pc(D.asEntered)}%;top:-4px;transform:translateX(-4px)"><b>${f1(D.asEntered)}</b> entered</div>
    <div class="t" style="left:${pc(D.selectedKw)}%;top:34px;transform:translateX(-50%)">${D.selectedKw} kW unit</div></div></div></div>`;
    }
    if (kind === 'done') {
      const cnt = countUp ? ` data-count="${f1(AFTER)}" data-from="${f1(D.asEntered)}"` : '';
      return `<div class="card"><div class="card-h"><div class="tile">${ic('flame', 18)}</div><span class="nm">Heat loss</span><span class="pill grn">${ic('check', 13)} Confirmed on site</span></div>
    <div class="card-b" style="display:flex;gap:16px;align-items:center"><div class="tl hl" style="flex:none;width:170px"><div class="lbl">After site checks</div><div class="big"${cnt}>${kw(AFTER)}</div></div>
    <div class="ev" style="font-size:12.5px;margin:0">${kw(D.asEntered)} as entered, ${sgn(wall.delta)} from the wall. No range, every input is confirmed.</div></div></div>`;
    }
    return `<div class="card"><div class="card-h"><div class="tile">${ic('flame', 18)}</div><span class="nm">Heat loss</span><span class="pill grn">${ic('check', 13)} Confirmed on site</span></div>
    <div class="card-b"><div class="tiles"><div class="tl hl"><div class="lbl">Heat loss</div><div class="big">${kw(D.asEntered)}</div></div></div>
    <div class="ev" style="margin-top:10px">No range. Every input was confirmed on site.</div></div></div>`;
  }
  const effCol = (d) => (d > 0 ? 'red' : 'mute');
  function inputsOpen() {
    const rows = D.inputs.map((i, n) => rb('in', i.id === 'wall' ? NAVA('s02') : TOAST, `
    <div class="rk">${n + 1}</div>
    <div class="mid"><div class="nm">${i.name}</div><div class="src">${i.epcNote ? i.epcNote : 'From the EPC, ' + i.epc}</div><div class="st">${dia('#e8c71a', 10)} Not checked on site</div></div>
    <div class="rt"><div class="eff ${effCol(i.delta)}">${sgn(i.delta)}</div><div class="iff">If ${i.ifWrong}</div><div class="bar"><i class="${i.delta < 0 ? 'dn' : ''}" style="width:${Math.round((Math.abs(i.delta) / maxAbs) * 100)}%"></i></div></div>
    <span class="chev">${ic('next', 16)}</span>`)).join('');
    return `<div class="card"><div class="card-h"><div class="tile">${ic('checks', 18)}</div><span class="nm">Inputs to check <span class="faint" style="font-weight:500;font-size:12px;margin-left:6px">Largest first</span></span><span class="pill red">Action required</span></div><div style="background:#fff">${rows}</div>
</div>`;
  }
  function inputsDone(anim) {
    const rows = D.inputs.map((i, n) => `<div class="in${anim ? ' nw' : ''}" style="align-items:flex-start${anim ? `;--i:${n}` : ''}">
    <div class="photo">${photo(i.photo, 70, 56, 'd' + i.id)}</div>
    <div class="mid"><div class="nm" style="display:flex;gap:7px;align-items:center">${tick(16)} ${i.name}</div>
    <div class="src" style="color:#1c1917;font-weight:600;margin-top:2px">${i.actual}${i.mm ? ', ' + i.mm + ' mm' : ''}${i.id === 'wall' ? ' (was cavity)' : ''}</div>
    <div class="ev">${D.surveyor.name}, ${D.checkDate.replace(' 2026', '')}, ${i.at}</div></div>
    <div class="rt" style="width:96px"><div class="eff ${i.id === 'wall' ? 'red' : 'mute'}" style="font-size:15px;line-height:1.2">${i.id === 'wall' ? sgn(i.delta) : 'No change'}</div></div></div>`).join('');
    return `<div class="card"><div class="card-h"><div class="tile">${ic('checks', 18)}</div><span class="nm">Inputs checked on site</span><span class="pill grn">${ic('check', 13)} 3 of 3</span></div><div style="background:#fff">${rows}</div></div>`;
  }
  function inputsQuiet() {
    return `<div class="card"><div class="card-h"><div class="tile">${ic('checks', 18)}</div><span class="nm">Inputs to check</span><span class="pill grn">${ic('check', 13)} None</span></div>
  <div class="card-b" style="display:flex;gap:10px;align-items:center;font-size:13px;background:#fff;color:#44403c">${tick(18)} <span>Every input was confirmed on site by ${D.surveyor.name}, ${D.checkDate}. Nothing to check.</span></div></div>`;
  }
  function hpCard(kind) {
    const unitRow = (u, sub) => `<div class="unit"><div class="tile">${ic('unit', 20)}</div><div style="flex:1"><div style="font-weight:600;font-size:14px">${u.name}</div><div class="ev" style="margin:0">${sub}</div></div></div>`;
    let body = '';
    if (kind === 'unconf') body = unitRow(sel, 'From your inventory') + `<div class="note-amber">${ic('info', 16)}<span>Sized on an unconfirmed wall type. ${range} depends on it. ${bt('linkb', NAVA('s02'), 'See wall construction')}</span></div>`;
    if (kind === 'short') body = `<div class="note-red" style="margin-bottom:12px">${ic('warn', 16)}<span>${sel.kw} kW no longer covers ${kw(AFTER)}. It is ${kw(SHORT)} short.</span></div>` +
      `<div class="unit" style="border:1px solid #d6d3d1;border-radius:10px;padding:10px;background:#fff"><div class="tile">${ic('unit', 20)}</div><div style="flex:1"><div style="font-weight:600;font-size:14px">${nextUnit.name}</div><div class="ev" style="margin:0">Next size in your inventory that covers ${kw(AFTER)}</div></div>${bt('btn mint sm', NAVA('s04'), 'Use this unit')}</div>` +
      `<div class="row" style="justify-content:flex-end;margin-top:8px;font-size:12.5px">${bt('linkb', TOAST, `Keep ${sel.kw} kW and note why`)}</div>` +
      `<div class="row" style="gap:10px;margin:12px -14px -12px;padding:11px 14px;border-top:1px solid var(--line);background:var(--s50);font-size:12.5px;color:#44403c">${ic('rad', 18)}<span style="flex:1">Emitters in the affected rooms need checking again.</span>${bt('linkb', TOAST, 'Review emitters')}</div>`;
    if (kind === 'ok12') body = unitRow(nextUnit, 'From your inventory') + `<div class="row cov" style="gap:8px;margin-top:10px;font-size:12.5px;color:var(--green);font-weight:600">${tick(16)} Covers ${kw(AFTER)}</div>`;
    if (kind === 'ok8') body = unitRow(sel, 'From your inventory') + `<div class="row" style="gap:8px;margin-top:10px;font-size:12.5px;color:var(--green);font-weight:600">${tick(16)} Covers ${kw(D.asEntered)}</div>`;
    return `<div class="card"><div class="card-h"><div class="tile">${ic('unit', 18)}</div><span class="nm">Heat pump</span>${kind === 'short' ? '<span class="pill red">Action required</span>' : ''}</div><div class="card-b" style="background:#fff">${body}</div></div>`;
  }

  // ---------- the screens: each returns its inner html ----------
  const S = {};
  const hdrTop = (o) => topBar({ stage: o.stage || 'Design in progress', dot: o.dot || dia(), btn: o.btn || sendBtn(NAVA('s05')), backAttrs: o.backAttrs });

  S.s01 = () => shell({ top: hdrTop({}), panelTitle: 'Heat loss', body: hlCard('open') + inputsOpen() + hpCard('unconf'), mode: 'open' });

  S.s02 = () => {
    const w = wall; const total = round1(D.asEntered + w.delta);
    const body = `<div class="row" style="justify-content:space-between;font-size:12.5px;color:var(--mute);padding:0 2px"><span>${kw(D.asEntered)} as entered</span><span>could be ${range}</span></div>
  <div class="card"><div class="card-h"><div class="tile">${ic('wall', 18)}</div><span class="nm">${w.name}</span><span class="pill yel">${dia()} Not checked on site</span></div>
    <div class="card-b" style="background:#fff"><div class="kv"><span class="k">Value</span><span class="v">${w.epc[0].toUpperCase() + w.epc.slice(1)}</span></div>
    <div class="kv"><span class="k">Source</span><span class="v">EPC, lodged ${D.epcYear}</span></div>
    <div class="kv"><span class="k">Checked on site</span><span class="v">No, nobody has</span></div>
    <div class="kv"><span class="k">If it is ${w.ifWrong}</span><span class="v red">${sgn(w.delta)}, total ${kw(total)}</span></div></div></div>
  <div class="card"><div class="card-h"><div class="tile">${ic('ruler', 18)}</div><span class="nm">How to check</span></div>
    <div class="card-b" style="background:#fff;font-size:13px;line-height:1.5"><div>${w.how}</div><div class="ev" style="margin-top:8px">The surveyor captures: ${w.capture.toLowerCase()}.</div></div></div>
  <div style="display:flex;flex-direction:column;gap:10px;margin-top:4px">${bt('btn mint', NAVA('p01'), `${ic('plus', 16)} Add to site checks`).replace('class="btn mint"', 'class="btn mint" style="height:44px;font-size:14px"')}${bt('btn ghost', TOAST, 'Confirm from the office with a reason').replace('class="btn ghost"', 'class="btn ghost" style="height:44px;font-size:14px"')}
  <div class="ev" style="text-align:center">The surveyor sees it on their phone, online or offline.</div></div>`;
    return shell({ top: hdrTop({ backAttrs: TOAST, btn: sendBtn(TOAST) }), panelTitle: 'Heat loss', back: 's01', backLabel: 'Back to heat loss', body, mode: 'open' });
  };

  S.s03 = () => shell({ top: hdrTop({ btn: sendBtn(TOAST) }), panelTitle: 'Heat loss', body: hlCard('done', true) + inputsDone(true) + hpCard('short'), mode: 'ok' });

  S.s04 = () => shell({ top: hdrTop({ stage: 'Ready to move to Proposal', dot: dia('#15803d'), btn: bt('btn mint sm', TOAST, 'Move to Proposal').replace('class="btn mint sm"', 'class="btn mint sm" style="height:36px"') }), panelTitle: 'Heat loss', body: hlCard('done') + inputsDone(false) + hpCard('ok12') +
    `<div class="row" style="gap:10px;font-size:12.5px;color:#44403c;padding:2px 2px 0">${tick(16)}<span style="flex:1">Emitter review done by ${D.designer.name}, ${D.checkDate.replace(' 2026', '')}, ${D.officeTime}.</span></div>`, mode: 'ok' });

  S.s05 = () => {
    const rows = D.inputs.map((i) => `<div class="r"><span class="a">${i.name}</span><span class="b">${i.epcNote ? 'Assumed' : 'EPC, ' + i.epc}, not checked</span><span class="c ${effCol(i.delta)}">${sgn(i.delta)}</span></div>`).join('');
    return `<div inert>${S.s01()}</div><div class="dim"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="dlg-h" tabindex="-1">${bt('x', NAVA('s01'), ic('x', 20), 'Close')}
    <h2 id="dlg-h">Send the proposal with unconfirmed inputs?</h2>
    <p>Three inputs on ${addr} have not been checked on site. The proposal would show ${kw(D.asEntered)}. The heat loss could be ${range}, and the ${sel.kw} kW unit is sized on it.</p>
    <div class="mt">${rows}</div>
    <div class="fl">Note for the job record</div><div class="field">For example, why you are sending before the site checks.</div>
    <div class="row" style="gap:10px;justify-content:flex-end">${bt('btn ghost', TOAST, 'Send anyway with a note in the job record').replace('class="btn ghost"', 'class="btn ghost" style="height:42px"')}${bt('btn mint', NAVA('p01'), 'Send the site checks first').replace('class="btn mint"', 'class="btn mint" style="height:42px"')}</div></div></div>`;
  };

  S.s06 = () => shell({ top: hdrTop({ stage: 'Design in progress', dot: dia(), btn: sendBtn(TOAST) }), panelTitle: 'Heat loss', body: hlCard('clean') + inputsQuiet() + hpCard('ok8'), mode: 'ok' });

  // r01, the job board
  S.r01 = () => {
    const stages = [['estimate', 'Estimate'], ['survey', 'Survey'], ['design', 'Design'], ['proposal', 'Proposal'], ['paperwork', 'Paperwork']];
    const cnt = (k) => D.jobs.filter((j) => j.stage === k).length;
    const labels = D.jobs.filter((j) => j.label).length;
    const card = (j) => rb('jc', j.hero ? NAVA('r02') : TOAST, `<div class="t"><div><div class="a">${j.a}</div><div class="c">${j.pc}, ${j.city}</div></div><span style="color:#57534e" aria-hidden="true">${ic('more', 18)}</span></div>
    <div class="stt">${dia()} ${j.st} ${ic('down', 13)}</div>
    <div class="ln">${ic('building', 17)}<span class="od"></span>${j.org === 1 ? D.firm : D.firm2}</div><div class="ln">${ic('idcard', 17)}<span class="av">${j.own[0]}</span>${j.own}</div>`, `${j.a}, ${j.st}`);
    const cols = stages.map(([k, n]) => `<div class="col"><div class="ch">${n} <i>${cnt(k)}</i>${bt('ib', TOAST, ic('more', 18), `${n} options`)}</div>${D.jobs.filter((j) => j.stage === k).map(card).join('')}</div>`).join('');
    return `<div style="display:flex"><div class="side">${bt('org', TOAST, `<span class="lg"></span>${D.firm} ${ic('down', 14)}`)}
    ${bt('it', TOAST, `${ic('search', 18)} Search <span class="kbd">/</span>`)}${bt('it on', TOAST + ' aria-current="page"', `${ic('home', 18)} All jobs`)}${bt('it', TOAST, `${ic('plus', 18)} New job`)}
    <div class="more">More</div>${bt('it', TOAST, `${ic('money', 18)} Costs &amp; inventory`)}${bt('it', TOAST, `${ic('bell', 18)} Notifications <span class="bd">1</span>`)}</div>
    <div class="bmain"><div class="bhead"><span role="heading" aria-level="1">All jobs</span>${bt('ib', TOAST, ic('sliders', 18), 'View options')}</div>
    <div class="tabs">${bt('tab on', TOAST, `Label <i>${labels}</i>`)}<span class="div"></span>${stages.map(([k, n]) => bt('tab', TOAST, `${n} <i>${cnt(k)}</i>`)).join('')}${bt('tab', TOAST, `Archived <i>${cnt('archived')}</i>`)}</div>
    <div class="filt">${bt('s', TOAST, `${ic('search', 17)} Search jobs...`)}${bt('s f', TOAST, `${ic('sliders', 17)} Add filter`)}</div>
    <div class="cols">${cols}</div></div></div>`;
  };

  // r02, the survey cards
  S.r02 = () => {
    const seg = [['#f3a011', 1.0], ['#0fc661', 0.75], ['#3983f5', 0.55], ['#f97316', 0.42]];
    const hl = rb('pan', NAVA('s01'), `<div class="wc" style="width:340px;padding:24px;transform:scale(1.25)"><div class="row" style="gap:12px"><div class="tl" style="text-align:center;padding:20px 8px"><div style="font-size:14px;margin-bottom:8px">Heat loss</div><div style="font-weight:700;font-size:17px">256W</div></div><div class="tl" style="text-align:center;padding:20px 8px"><div style="font-size:14px;margin-bottom:8px">Room Temp</div><div style="font-weight:700;font-size:17px">21°C</div></div></div>
    <div style="font-weight:600;font-size:17px;margin-top:22px">Heat loss by element</div><div class="seg">${seg.map(([c, f]) => `<i style="background:${c};flex:${f}"></i>`).join('')}</div>
    <div class="leg"><span><b style="background:#f3a011"></b>Walls</span><span><b style="background:#0fc661"></b>Windows</span><span><b style="background:#3983f5"></b>Floor</span></div></div>`, 'Heat loss');
    const sd = rb('pan', TOAST, `<div class="wc" style="width:300px;padding:18px 18px 14px;transform:scale(1.4)"><div class="row" style="gap:12px;margin-bottom:12px"><div class="tl" style="flex:none;width:40px;height:40px;padding:0;display:flex;align-items:center;justify-content:center;color:#57534e">${ic('speaker', 20)}</div><b style="font-size:13.5px;flex:1;text-align:center">Sound Assessment</b><span style="width:26px;height:26px;border-radius:50%;background:#d9f7e3;display:flex;align-items:center;justify-content:center;color:#15803d">${ic('check', 15)}</span></div>
    ${[['Sound power level', '55.0 dB(A)', ''], ['Distance to assessment position', '3.2 m', ''], ['Sound pressure level', '38 dB(A)', 'color:#15803d'], ['MCS limit', '42 dB(A)', '']].map(([k, v, s]) => `<div class="kv" style="font-size:12px;padding:8px 0"><span class="k" style="color:#57534e">${k}</span><span class="v" style="${s}">${v}</span></div>`).join('')}</div>`, 'Sound assessment');
    const fp = rb('pan', TOAST, `<svg width="300" height="300" viewBox="0 0 300 300" style="position:absolute;left:130px;top:70px" font-family="Manrope" aria-hidden="true" focusable="false"><path d="M20 30H190V100H130V200H20" fill="none" stroke="#14403a" stroke-width="3"/><text x="105" y="22" font-size="12" fill="#4f46e5" text-anchor="middle">2.8m</text><text x="160" y="116" font-size="12" fill="#4f46e5" text-anchor="middle">2.8m</text><text x="75" y="216" font-size="12" fill="#4f46e5" text-anchor="middle">2.8m</text></svg>
    <div class="chip" style="left:26px;top:34px"><span class="av">${D.surveyor.name[0]}</span><span>${D.surveyor.name.split(' ')[0]}<small>${D.surveyor.role}</small></span></div>
    <div class="chip" style="right:30px;top:318px"><span class="av">${D.designer.name[0]}</span><span>${D.designer.name.split(' ')[0]}<small>${D.designer.role}</small></span></div>
    <div class="dev" style="left:30px;top:190px">${ic('mobile', 18)} Mobile</div><div class="dev" style="left:48px;top:244px">${ic('tablet', 18)} Tablet</div><div class="dev" style="left:18px;top:298px">${ic('desktop', 18)} Desktop</div>
    <div class="wc" style="position:absolute;left:92px;top:372px;width:120px;padding:10px;text-align:center;font-size:13px;font-weight:500">Ground floor<div class="row" style="gap:6px;margin-top:8px"><div class="tl" style="padding:10px 0;font-size:11px;color:#57534e;text-align:center;flex:1">${ic('plus', 15)}Add</div><div class="tl" style="padding:10px 0;font-size:11px;color:#57534e;text-align:center;flex:1">${ic('pencil', 15)}Draw</div></div></div>`, 'Floor plan');
    return `<div class="r2"><div class="cap">Today. Heat loss, sound assessment and floor plan cards, as Spruce shows them on its survey page.</div><div class="tiles3">${hl}${sd}${fp}</div></div>`;
  };

  // phone
  S.p01 = () => {
    const cks = D.inputs.map((i, n) => rb('ck', i.id === 'wall' ? NAVA('p02') : TOAST, `<div class="n">${n + 1}</div><div style="flex:1"><div class="nm">${i.name}</div><div class="ef ${effCol(i.delta)}">Could change the total by ${sgn(i.delta)}</div><div class="cp">${ic('camera', 15)} ${i.capture}</div></div><span class="faint" style="align-self:center">${ic('next', 18)}</span>`)).join('');
    return `<div class="pt">${bt('bkb', NAVA('s02'), ic('back', 22), 'Back')}<div><div class="tt" role="heading" aria-level="1">Site checks</div><div class="sub">${addr}</div></div></div>
  <div class="pb"><div class="row" style="justify-content:space-between"><span style="font-size:13px;color:#44403c;font-weight:600">0 of 3 done</span><span class="offl">${ic('clock', 13)} Offline, saved on this phone</span></div>
  <div style="font-size:13px;color:var(--mute);margin-top:10px;line-height:1.45">Largest first. If you are short of time, do the first one.</div>${cks}</div>
  <div class="foot">${bt('bigbtn', NAVA('p02'), 'Start with wall construction')}</div>`;
  };

  S.p02 = () => `<div class="pt">${bt('bkb', NAVA('p01'), ic('back', 22), 'Back')}<div><div class="tt" role="heading" aria-level="1">Wall construction</div><div class="sub">${addr}</div></div></div>
  <div class="pb" style="padding-top:4px"><div class="lab">Wall thickness at the reveal</div><div class="num">${wall.mm}<span>mm</span></div>
  <div class="lab">Photo of the brickwork</div><div class="photo" style="position:relative;height:112px;border-radius:14px">${photo('brick', 328, 112, 'p')}${bt('btn ghost sm', TOAST, `${ic('camera', 15)} Retake`).replace('class="btn ghost sm"', 'class="btn ghost sm" style="position:absolute;right:10px;top:10px;height:36px"')}</div>
  <div class="lab">Wall type</div>
  <div role="radiogroup" aria-label="Wall type">
  ${rb('opt', TOAST, `<span class="rd"></span><div><b>Cavity, filled</b><small>From the EPC</small></div>`, '', 'radio', ' aria-checked="false"')}
  <div class="opt on" role="radio" aria-checked="true" tabindex="0"><span class="rd"></span><div><b>Solid brick</b><small>What you measured and photographed</small></div></div>
  ${rb('opt', TOAST, `<span class="rd"></span><div><b>Not sure</b><small>Leave it unconfirmed</small></div>`, '', 'radio', ' aria-checked="false"')}
  </div>
  <div class="eff">${ic('warn', 18)} Solid brick: total goes from ${kw(D.asEntered)} to ${kw(AFTER)}</div></div>
  <div class="foot">${bt('bigbtn', NAVA('s03'), 'Confirm wall construction')}</div>`;

  // ---------- state machine (pure) ----------
  // state: { screen, history[] }. Each screen is a fixed moment of one job, so nothing else needs to be remembered.
  const SCREENS = ['r01', 'r02', 's01', 's02', 'p01', 'p02', 's03', 's04', 's05', 's06'];
  const PHONE = { p01: true, p02: true };
  // which clicks lead where, from each screen (everything else on a screen shows the toast)
  const NAV = {
    r01: ['r02'],
    r02: ['s01'],
    s01: ['s02', 's05', 'r01'],
    s02: ['p01', 's01'],
    p01: ['p02', 's02'],
    p02: ['s03', 'p01'],
    s03: ['s04', 'r01'],
    s04: ['r01'],
    s05: ['p01', 's01'],
    s06: ['r01'],
  };
  const initial = () => ({ screen: 's01', history: [] });
  const preset = (id) => (SCREENS.indexOf(id) < 0 ? null : { screen: id, history: id === 's01' ? [] : ['s01'] });
  const canGoBack = (s) => s.history.length > 0;

  function next(s, a) {
    if (!a || typeof a !== 'object') return s;
    switch (a.type) {
      case 'nav': {
        const ok = NAV[s.screen];
        if (!ok || typeof a.to !== 'string' || ok.indexOf(a.to) < 0) return s;
        return { screen: a.to, history: s.history.concat(s.screen) };
      }
      case 'go': { // a jump from the page: sets the screen and nothing else
        if (typeof a.screen !== 'string' || SCREENS.indexOf(a.screen) < 0 || a.screen === s.screen) return s;
        return { screen: a.screen, history: s.history.concat(s.screen) };
      }
      case 'back': {
        if (!s.history.length) return s;
        return { screen: s.history[s.history.length - 1], history: s.history.slice(0, -1) };
      }
      case 'restart': {
        if (s.screen === 's01' && !s.history.length) return s;
        return initial();
      }
      default: return s;
    }
  }

  // ---------- rendering ----------
  function renderScreen(s) {
    const html = S[s.screen]();
    if (PHONE[s.screen]) return `<div class="phbg"><div class="scr ph" data-screen="${s.screen}">${html}</div></div>`;
    return `<div class="scr web" data-screen="${s.screen}">${html}</div>`;
  }
  const snapshot = (s) => ({ source: 'concept-proto', type: 'state', screen: s.screen, canGoBack: canGoBack(s) });

  const api = { next, initial, preset, renderScreen, snapshot, canGoBack, SCREENS, NAV, D, TOAST_TEXT };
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
  let tween = 0;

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

  function resetScroll() {
    win.scrollTo(0, 0);
    ['#stage', '#scaler', '#view', '.scr', '.pbody', '.cols'].forEach((q) => {
      doc.querySelectorAll(q).forEach((el) => { el.scrollTop = 0; el.scrollLeft = 0; });
    });
    if (doc.scrollingElement) { doc.scrollingElement.scrollTop = 0; doc.scrollingElement.scrollLeft = 0; }
  }

  // on s03 the total settles from the entered figure to the confirmed one, once
  function settleTotal() {
    const el = view.querySelector('[data-count]');
    if (!el) return;
    const from = parseFloat(el.getAttribute('data-from')), to = parseFloat(el.getAttribute('data-count'));
    el.textContent = f1(from) + ' kW';
    const start = win.performance.now() + 220, dur = 700;
    const id = ++tween;
    // Time is read here, not taken from the frame callback: inside an iframe that argument can be on another clock.
    const step = () => {
      if (id !== tween || !el.isConnected) return;
      const t = Math.min(1, Math.max(0, (win.performance.now() - start) / dur));
      const e = 1 - Math.pow(1 - t, 3);
      el.textContent = f1(from + (to - from) * e) + ' kW';
      if (t < 1) win.requestAnimationFrame(step); else el.textContent = f1(to) + ' kW';
    };
    win.requestAnimationFrame(step);
  }

  // changed: the screen changed, so cross-fade from a copy of the old one and play the arrival motion
  function paint(changed, focusMode) {
    const ae = doc.activeElement;
    const keep = focusMode === 'keep' && ae && ae.dataset && ae.dataset.act ? '[data-act="' + ae.dataset.act + '"]' + (ae.dataset.to ? '[data-to="' + ae.dataset.to + '"]' : '') : '';
    const motion = changed && !noMotion();
    let ghost = null;
    if (motion && view.firstChild) {
      ghost = doc.createElement('div');
      ghost.className = 'xfade';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
      ghost.innerHTML = view.innerHTML;
    }
    tween++;
    view.className = '';
    view.innerHTML = renderScreen(st);
    if (motion) { void view.offsetWidth; view.classList.add('a-screen'); if (st.screen === 's03') settleTotal(); }
    if (ghost) {
      scaler.insertBefore(ghost, ptoast);
      win.setTimeout(() => { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 220);
    }
    fit();
    resetScroll();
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
    paint(changed, user ? (changed ? 'move' : 'keep') : '');
    // one message per real screen change (and when only canGoBack changes, for example restart on s01)
    if (changed || canGoBack(st) !== canGoBack(prev)) post();
  }

  function showToast() {
    ptoast.textContent = TOAST_TEXT;
    ptoast.classList.add('show');
    if (toastTimer) win.clearTimeout(toastTimer);
    toastTimer = win.setTimeout(() => { ptoast.classList.remove('show'); toastTimer = 0; }, 1600);
  }

  function activate(t) {
    const a = t.dataset.act;
    if (a === 'toast') showToast();
    else if (a === 'nav') dispatch({ type: 'nav', to: t.dataset.to }, true);
  }

  view.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !view.contains(t) || t.disabled) return;
    activate(t);
  });

  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && st.screen === 's05') {
      e.preventDefault();
      dispatch({ type: 'nav', to: 's01' }, true);
      return;
    }
    // block rows are role="button" or role="radio" divs, so Enter and Space work on them like on a button
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && /^(button|radio)$/.test(e.target.getAttribute('role') || '') && e.target.dataset.act && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      activate(e.target);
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

  win.addEventListener('resize', fit);
  paint(false, '');
  post();
})(typeof window !== 'undefined' ? window : globalThis);
