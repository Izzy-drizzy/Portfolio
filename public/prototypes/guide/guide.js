/* Guided hints for the concept prototypes.
   Load after proto.js and the prototype's hints.js, which sets window.ConceptHints:
     { size: 'phone' | 'desktop', start?: '<screen id>', screens: { <id>: [rule, ...] } }
   A rule is { sel, text, when?, unless?, seen?, place? } or { end: true, text }.
     sel     CSS selector inside the live screen. The first match that is rendered and not disabled is the target.
     when    selector that must match inside the live screen
     unless  selector that must not match inside the live screen
     seen    screen id, or list of ids, the visitor must already have been on since the start (kept in memory only)
     place   'above' or 'below': the side of the target the bubble takes when it fits there
   The screen is #view .scr:not(.out), or #view itself when the prototype paints straight into it. Its id is its
   data-screen, or its id attribute when it is a child of #view.
   The first rule that applies wins. Nothing here changes the prototype: the layer is pointer-events none and aria-hidden.
   Does nothing with ?static=1 or without window.ConceptHints. No storage, no network. */
(function () {
  'use strict';
  var win = window;
  var doc = document;
  var params = new URLSearchParams(win.location.search);
  if (params.get('static') === '1') return;
  var H = win.ConceptHints;
  if (!H || typeof H !== 'object' || !H.screens || typeof H.screens !== 'object') return;
  var view = doc.getElementById('view');
  if (!view) return;
  var host = doc.getElementById('phone') || view.parentElement;
  if (!host) return;

  var SIZE = H.size === 'desktop' ? 'desktop' : 'phone';
  var START = typeof H.start === 'string' ? H.start : Object.keys(H.screens)[0];
  var DELAY = 500;

  // ---------- the layer ----------
  var NS = 'http://www.w3.org/2000/svg';
  var layer = doc.createElement('div');
  layer.className = 'gh-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.setAttribute('data-size', SIZE);
  layer.setAttribute('data-mode', 'none');
  var ring = doc.createElement('div');
  ring.className = 'gh-ring';
  var bubble = doc.createElement('div');
  bubble.className = 'gh-bubble gh-below';
  var btext = doc.createElement('span');
  btext.className = 'gh-text';
  var arrow = doc.createElement('i');
  arrow.className = 'gh-arrow';
  bubble.appendChild(arrow);
  bubble.appendChild(btext);
  var pill = doc.createElement('div');
  pill.className = 'gh-pill';
  var svg = doc.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  var path = doc.createElementNS(NS, 'path');
  path.setAttribute('d', 'M12 5v14M6 13l6 6 6-6');
  svg.appendChild(path);
  var ptext = doc.createElement('span');
  pill.appendChild(svg);
  pill.appendChild(ptext);
  layer.appendChild(ring);
  layer.appendChild(bubble);
  layer.appendChild(pill);

  // sit just under the prototype's toast, whatever z-index it uses
  var toastEl = host.querySelector('#toast, #ptoast, .toast, .ptoast');
  if (toastEl) {
    var tz = parseInt(win.getComputedStyle(toastEl).zIndex, 10);
    if (!isNaN(tz)) layer.style.zIndex = String(Math.max(1, tz - 1));
  }
  host.appendChild(layer);

  // ---------- state ----------
  var enabled = true;
  var seen = new Set();
  var cur = { screen: null, idx: -1, el: null, mode: 'none', text: '', sel: '' };
  var shown = false;
  var showTimer = 0;
  var raf = 0;
  var areaCache = new WeakMap();

  function q(root, sel) {
    try { return root.querySelector(sel); } catch (e) { return null; }
  }
  function qa(root, sel) {
    try { return root.querySelectorAll(sel); } catch (e) { return []; }
  }
  function liveScreen() {
    var list = view.querySelectorAll('.scr');
    for (var i = list.length - 1; i >= 0; i--) if (!list[i].classList.contains('out')) return list[i];
    // some prototypes paint straight into #view, which then is the screen and carries data-screen itself
    return view.classList.contains('scr') && !view.classList.contains('out') ? view : null;
  }
  function screenId(el) {
    if (!el) return '';
    return el.getAttribute('data-screen') || (el === view ? '' : el.id) || '';
  }
  function usable(el) {
    if (!el || !el.getClientRects().length) return false;
    var cs = win.getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return false;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    if (el.closest('[inert]') || el.closest('[aria-hidden="true"]')) return false;
    return true;
  }
  function seenAll(s) {
    var list = Array.isArray(s) ? s : [s];
    for (var i = 0; i < list.length; i++) if (!seen.has(list[i])) return false;
    return true;
  }
  function pick(live, id) {
    var rules = H.screens[id];
    if (!Array.isArray(rules)) return null;
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (!r || typeof r.text !== 'string') continue;
      if (r.when && !q(live, r.when)) continue;
      if (r.unless && q(live, r.unless)) continue;
      if (r.seen && !seenAll(r.seen)) continue;
      if (r.end) return { idx: i, rule: r, el: null };
      if (typeof r.sel !== 'string') continue;
      var all = qa(live, r.sel);
      for (var j = 0; j < all.length; j++) if (usable(all[j])) return { idx: i, rule: r, el: all[j] };
    }
    return null;
  }

  // ---------- geometry, in design pixels of the host ----------
  function num(name) {
    var v = parseFloat(win.getComputedStyle(layer).getPropertyValue(name));
    return isNaN(v) ? 0 : v;
  }
  function frameBox() {
    var hr = host.getBoundingClientRect();
    var k = host.offsetWidth ? hr.width / host.offsetWidth : 1;
    return { hr: hr, k: k || 1, w: host.offsetWidth, h: host.offsetHeight };
  }
  function local(F, r) {
    var l = (r.left - F.hr.left) / F.k, t = (r.top - F.hr.top) / F.k;
    var w = r.width / F.k, h = r.height / F.k;
    return { l: l, t: t, r: l + w, b: t + h, w: w, h: h };
  }
  function meet(a, b) {
    return { l: Math.max(a.l, b.l), t: Math.max(a.t, b.t), r: Math.min(a.r, b.r), b: Math.min(a.b, b.b) };
  }
  function clips(cs) {
    return cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
  }
  // the visible part of the frame for this element: the frame cut by every clipping ancestor
  function clipFor(F, el) {
    var box = { l: 0, t: 0, r: F.w, b: F.h };
    for (var n = el.parentElement; n && n !== host; n = n.parentElement) {
      if (clips(win.getComputedStyle(n))) box = meet(box, local(F, n.getBoundingClientRect()));
    }
    return box;
  }
  function isScroller(n) {
    var cs = win.getComputedStyle(n);
    return cs.overflowY === 'auto' || cs.overflowY === 'scroll';
  }
  // the scrolling part of the live screen, where pills sit. Falls back to the frame
  function areaFor(F, live) {
    var n = areaCache.get(live);
    // when #view is the screen it is the same element on every screen, so what was found there before does not hold
    if (live === view || (n && !n.isConnected)) n = undefined;
    if (n === undefined) {
      n = null;
      if (isScroller(live)) n = live;
      if (!n) {
        var all = live.querySelectorAll('*');
        for (var i = 0; i < all.length && i < 400; i++) if (isScroller(all[i])) { n = all[i]; break; }
      }
      if (!n) for (var p = live.parentElement; p && p !== host; p = p.parentElement) if (isScroller(p)) { n = p; break; }
      areaCache.set(live, n);
    }
    var box = { l: 0, t: 0, r: F.w, b: F.h };
    return n ? meet(box, local(F, n.getBoundingClientRect())) : box;
  }
  function radiusOf(el, w, h) {
    var v = win.getComputedStyle(el).borderTopLeftRadius || '0';
    var f = parseFloat(v) || 0;
    if (v.indexOf('%') > 0) f = Math.min(w, h) * f / 100;
    return Math.min(f, Math.min(w, h) / 2);
  }
  function clamp(v, a, b) { return b < a ? a : Math.max(a, Math.min(b, v)); }
  // would a bubble at x, y cover a control other than the target?
  var CONTROLS = 'button, a[href], [role="button"], [data-act], [data-open], [data-to]';
  function covers(F, live, el, x, y, w, h) {
    var list = live.querySelectorAll(CONTROLS);
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n === el || n.contains(el) || el.contains(n) || !n.getClientRects().length || n.closest('[inert]')) continue;
      var r = local(F, n.getBoundingClientRect());
      if (r.w > F.w * 0.8 && r.h > F.h * 0.3) continue; // a whole card or row that happens to be a control
      if (Math.min(r.r, x + w) - Math.max(r.l, x) > 1 && Math.min(r.b, y + h) - Math.max(r.t, y) > 1) return true;
    }
    return false;
  }

  function setMode(m) {
    cur.mode = m;
    layer.setAttribute('data-mode', m);
  }
  function placePill(F, live, text, dir) {
    var area = areaFor(F, live);
    var edge = num('--gh-edge');
    ptext.textContent = text;
    pill.style.maxWidth = '';
    var maxw = Math.max(80, area.r - area.l - 2 * num('--gh-margin'));
    if (pill.offsetWidth > maxw) pill.style.maxWidth = maxw + 'px';
    var pw = pill.offsetWidth, ph = pill.offsetHeight;
    var x = area.l + (area.r - area.l - pw) / 2;
    var y = dir === 'up' ? area.t + edge : area.b - edge - ph;
    pill.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
  }

  function render() {
    var live = liveScreen();
    if (!live || cur.idx < 0) { setMode('none'); return; }
    var F = frameBox();
    var rule = H.screens[cur.screen][cur.idx];
    if (rule.end) { setMode('end'); placePill(F, live, rule.text, 'down'); return; }
    var el = cur.el;
    if (!el || !el.isConnected) { setMode('none'); return; }
    var t = local(F, el.getBoundingClientRect());
    var clip = clipFor(F, el);
    var inside = t.t >= clip.t - 1 && t.b <= clip.b + 1 && t.l >= clip.l - 1 && t.r <= clip.r + 1;
    var hitOk = false;
    if (inside) {
      var cr = el.getBoundingClientRect();
      var hit = doc.elementFromPoint(cr.left + cr.width / 2, cr.top + cr.height / 2);
      hitOk = !!hit && (hit === el || el.contains(hit));
    }
    if (!inside || !hitOk) {
      var cy = (t.t + t.b) / 2;
      var up = cy < (clip.t + clip.b) / 2;
      setMode(up ? 'scroll-up' : 'scroll-down');
      placePill(F, live, up ? 'Scroll up' : 'Scroll down', up ? 'up' : 'down');
      return;
    }
    setMode('ring');
    // ring: the target plus a small gap, kept inside the frame
    var gap = num('--gh-ring-gap'), rw = num('--gh-ring');
    var R = meet({ l: t.l - gap, t: t.t - gap, r: t.r + gap, b: t.b + gap }, { l: 1, t: 1, r: F.w - 1, b: F.h - 1 });
    ring.style.width = (R.r - R.l).toFixed(1) + 'px';
    ring.style.height = (R.b - R.t).toFixed(1) + 'px';
    ring.style.transform = 'translate(' + R.l.toFixed(1) + 'px,' + R.t.toFixed(1) + 'px)';
    ring.style.borderRadius = Math.max(rw * 2, radiusOf(el, t.w, t.h) + gap).toFixed(1) + 'px';
    // bubble: below when there is room, otherwise above. The arrow stays on the target's centre
    btext.textContent = rule.text;
    var m = num('--gh-margin'), a = num('--gh-arrow');
    var bw = bubble.offsetWidth, bh = bubble.offsetHeight;
    var off = gap + rw + a + 2;
    var below = t.b + off, above = t.t - off - bh;
    var cx = (t.l + t.r) / 2;
    var x = clamp(cx - bw / 2, m, F.w - m - bw);
    var fitsBelow = below + bh <= F.h - m, fitsAbove = above >= m;
    var y;
    var under = true;
    // below when there is room, unless that would cover another control and above would not
    // a rule can ask for a side with place: 'above' | 'below', for when the other side hides what the step is about
    if (rule.place === 'above' && fitsAbove) { y = above; under = false; }
    else if (rule.place === 'below' && fitsBelow) y = below;
    else if (fitsBelow && !(fitsAbove && covers(F, live, el, x, below, bw, bh) && !covers(F, live, el, x, above, bw, bh))) y = below;
    else if (fitsAbove) { y = above; under = false; } else if (F.h - t.b >= t.t) y = clamp(below, m, F.h - m - bh);
    else { y = clamp(above, m, F.h - m - bh); under = false; }
    var rad = num('--gh-radius');
    var ax = clamp(cx - x, rad + a, bw - rad - a);
    bubble.classList.toggle('gh-below', under);
    bubble.classList.toggle('gh-above', !under);
    bubble.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    arrow.style.left = ax.toFixed(1) + 'px';
  }

  function hideNow() {
    shown = false;
    layer.classList.remove('gh-on');
    if (showTimer) { win.clearTimeout(showTimer); showTimer = 0; }
  }
  function scheduleShow() {
    if (showTimer) win.clearTimeout(showTimer);
    showTimer = win.setTimeout(function () {
      showTimer = 0;
      if (!enabled || view.querySelector('.scr.out') || cur.idx < 0) return;
      shown = true;
      render();
      layer.classList.add('gh-on');
    }, DELAY);
  }

  function evaluate() {
    raf = 0;
    if (!enabled) { hideNow(); return; }
    var live = liveScreen();
    var id = screenId(live);
    var moving = !!view.querySelector('.scr.out');
    if (id !== cur.screen) {
      hideNow();
      cur.screen = id;
      cur.idx = -1;
      cur.el = null;
      if (id) seen.add(id);
    }
    var p = live && id ? pick(live, id) : null;
    var idx = p ? p.idx : -1;
    var el = p ? p.el : null;
    if (idx !== cur.idx || el !== cur.el) {
      hideNow();
      cur.idx = idx;
      cur.el = el;
      cur.text = p ? p.rule.text : '';
      cur.sel = p && !p.rule.end ? p.rule.sel : '';
      layer.setAttribute('data-screen', id || '');
      layer.setAttribute('data-rule', String(idx));
      if (idx < 0) setMode('none');
    }
    if (moving) { hideNow(); scheduleShow(); return; }
    if (shown) render();
    else if (idx >= 0 && !showTimer) scheduleShow();
  }
  function update() {
    if (!raf) raf = win.requestAnimationFrame(evaluate);
  }

  new MutationObserver(update).observe(view, {
    childList: true, subtree: true, attributes: true,
    attributeFilter: ['class', 'data-screen', 'disabled', 'aria-disabled', 'inert', 'hidden', 'style', 'open', 'aria-expanded'],
  });
  win.addEventListener('scroll', update, true);
  win.addEventListener('resize', update);
  view.addEventListener('transitionend', update, true);
  view.addEventListener('animationend', update, true);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(update);

  // same checks as proto.js: same origin, from the parent page or this window
  win.addEventListener('message', function (e) {
    if (e.origin !== win.location.origin) return;
    if (e.source !== win.parent && e.source !== win) return;
    var d = e.data;
    if (!d || typeof d !== 'object' || d.target !== 'concept-proto') return;
    if (d.type === 'hints') {
      enabled = d.on !== false;
      if (!enabled) hideNow();
      update();
    } else if (d.type === 'restart' || (d.type === 'go' && d.screen === START)) {
      seen = new Set();
      update();
    }
  });

  // read only, for the checker (walk-hints.mjs) and for debugging
  win.ConceptGuide = {
    state: function () {
      return { screen: cur.screen, rule: cur.idx, mode: shown ? cur.mode : 'none', text: cur.text, sel: cur.sel, shown: shown, enabled: enabled, target: cur.el };
    },
    parts: function () { return { layer: layer, ring: ring, bubble: bubble, pill: pill, host: host }; },
  };

  update();
})();
