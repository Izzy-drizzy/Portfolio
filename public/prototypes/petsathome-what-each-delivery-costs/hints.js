/* Guided hints for the Pets at Home prototype. Read by ../guide/guide.js.
   The main path: pick Click & Collect on the product page (s01), see its price (s02), pick Home delivery again, add to basket,
   the bridge line, open the account (s04), open the skip sheet (s05), confirm the skip (s06), Undo, the end.
   s01 and s02 are visited twice, so their rules use seen, most specific first. "Click" becomes "Tap" at phone width.
   The too-late state (s07) is reached by a jump only and has no working control, so it ends. */
(function () {
  var p = new URLSearchParams(window.location.search);
  var scr = p.get('screen') || 's01';
  var deskStart = (scr === 's01' || scr === 's02' || scr === 's03') && window.innerWidth >= 700;
  var END = 'End of this flow. Press "Start again" to replay it.';
  // a rule for a click or a tap: the phone wording comes first and applies when the layout is narrow
  function act(rule, label) {
    return [
      Object.assign({ when: '.nar', text: 'Tap ' + label }, rule),
      Object.assign({ text: 'Click ' + label }, rule),
    ];
  }
  function pick(rule, label) {
    return [Object.assign({ text: 'Pick ' + label }, rule)];
  }
  window.ConceptHints = {
    size: deskStart ? 'desktop' : 'phone',
    start: 's01',
    screens: {
      s01: [].concat(
        [{ seen: 's04', end: true, text: END }],
        act({ seen: 's02', sel: '.page .add[data-act="add"]' }, '"Add to basket" to move on'),
        pick({ sel: '.seg [data-mode="collect"]' }, '"Click & Collect" to compare its price')
      ),
      s02: [].concat(
        [{ seen: 's04', end: true, text: END }],
        pick({ sel: '.seg [data-mode="home"]' }, '"Home delivery" to go back')
      ),
      bridge: act({ sel: '[data-act="continue"]' }, '"Continue" to open Hannah\'s account'),
      s04: [].concat(
        [{ seen: 's06', end: true, text: END }],
        act({ sel: '[data-act="open-sheet"]' }, '"Skip this delivery"')
      ),
      s05: act({ sel: '.sheet [data-act="skip"]' }, '"Skip this delivery" to confirm'),
      s06: act({ sel: '[data-act="undo"]', place: 'above' }, '"Undo" to put it back'),
      // reached by a jump only
      s07: [{ end: true, text: END }],
    },
  };

  // Where the shared guide's own placement (above or below the target) would cover what the viewer has just asked to see,
  // this moves the bubble after the guide has drawn it. The ring stays where the guide put it. Nothing in ../guide is changed.
  //   s01 and s02, desktop: to the left of the control, in the white space beside the panel, arrow pointing right.
  //   s01 and s02, phone: over the "2 For £85" strip under the panel (a dead control), with no arrow, when it is on screen and below the table.
  //   s01, phone, Add to basket: over the quantity stepper (a dead control), with no arrow.
  //   s01 and s02, phone, strip not usable: no bubble, the ring alone is the hint (the guide's layer is aria-hidden, so it has no text for assistive technology to lose).
  //   s05: above the sheet, over the dimmed page, with no arrow.
  window.addEventListener('load', function () {
    var G = window.ConceptGuide;
    if (!G) return;
    var P = G.parts(), bubble = P.bubble, host = P.host, layer = P.layer;
    function box(el) {
      var hr = host.getBoundingClientRect(), k = host.offsetWidth ? hr.width / host.offsetWidth : 1;
      var r = el.getBoundingClientRect();
      var l = (r.left - hr.left) / k, t = (r.top - hr.top) / k;
      return { l: l, t: t, r: l + r.width / k, b: t + r.height / k, w: r.width / k, h: r.height / k };
    }
    function num(n) { var v = parseFloat(getComputedStyle(layer).getPropertyValue(n)); return isNaN(v) ? 0 : v; }
    var busy = false;
    function adjust() {
      if (busy) return;
      var s = G.state();
      var live = document.getElementById('view');
      var want = null; // { x, y, cls }
      var hide = false;
      var addPhone = !!(s.shown && s.mode === 'ring' && s.screen === 's01' && s.target && s.target.matches && s.target.matches('.add') && layer.getAttribute('data-size') !== 'desktop');
      if (bubble.style.maxWidth && !addPhone) { bubble.style.maxWidth = ''; window.dispatchEvent(new Event('resize')); return; }
      if (s.shown && s.mode === 'ring' && s.target && s.target.isConnected) {
        var qty = addPhone ? live.querySelector('.page .qty') : null;
        if (addPhone && qty) bubble.style.maxWidth = (box(qty).w + 4) + 'px';
        var bw = bubble.offsetWidth, bh = bubble.offsetHeight, m = num('--gh-margin'), a = num('--gh-arrow');
        var F = { w: host.offsetWidth, h: host.offsetHeight };
        var sc = live.querySelector('.sc');
        var area = sc ? box(sc) : { l: 0, t: 0, r: F.w, b: F.h };
        var cl = function (v, lo, hi) { return hi < lo ? lo : Math.max(lo, Math.min(hi, v)); };
        if (addPhone && qty) {
          var qb = box(qty);
          want = { x: Math.max(m, qb.l - 2), y: cl((qb.t + qb.b) / 2 - bh / 2, m, F.h - m - bh), cls: 'gh-free' };
        } else if ((s.screen === 's01' || s.screen === 's02') && s.target.closest('.seg')) {
          var seg = box(s.target.closest('.seg'));
          if (layer.getAttribute('data-size') === 'desktop') {
            var gap = 2 * a + 14;
            want = { x: Math.max(m, seg.l - gap - bw), y: cl((seg.t + seg.b) / 2 - bh / 2 - 16, m, F.h - m - bh), cls: 'gh-left' };
          } else {
            var strip = live.querySelector('.strip'), sm = live.querySelector('.spanel .sm');
            if (strip && sm) {
              var st2 = box(strip), tb = box(sm).b;
              var y = Math.min(st2.t + (st2.h - bh) / 2, area.b - m - bh);
              if (y >= tb + 4 && st2.t < area.b) want = { x: cl(F.w / 2 - bw / 2, m, F.w - m - bw), y: y, cls: 'gh-free' };
            }
            // no place that leaves the table, the cards and the small line readable: the ring alone is the hint
            if (!want) hide = true;
          }
        } else if (s.screen === 's05') {
          var sh = live.querySelector('.sheet');
          if (sh) { var sb = box(sh); want = { x: cl(F.w / 2 - bw / 2, m, F.w - m - bw), y: Math.max(m, sb.t - 12 - bh), cls: 'gh-free' }; }
        }
        if (want) { want.t = 'translate(' + want.x.toFixed(1) + 'px,' + want.y.toFixed(1) + 'px)'; }
      }
      var cls = want ? want.cls : '';
      var has = bubble.classList.contains('gh-left') ? 'gh-left' : bubble.classList.contains('gh-free') ? 'gh-free' : '';
      if (hide !== bubble.classList.contains('gh-hide')) bubble.classList.toggle('gh-hide', hide);
      if (!want) { if (has) { busy = true; bubble.classList.remove('gh-left', 'gh-free'); busy = false; } return; }
      if (has === cls && bubble.style.transform === want.t) return;
      busy = true;
      bubble.classList.remove('gh-below', 'gh-above', 'gh-left', 'gh-free');
      bubble.classList.add(cls);
      bubble.style.transform = want.t;
      setTimeout(function () { busy = false; }, 0);
    }
    new MutationObserver(function () { adjust(); }).observe(bubble, { attributes: true, attributeFilter: ['style', 'class'] });
    new MutationObserver(function () { adjust(); }).observe(layer, { attributes: true, attributeFilter: ['class', 'data-mode', 'data-screen', 'data-rule', 'data-size'] });
    window.addEventListener('resize', function () { setTimeout(adjust, 60); });
    setInterval(adjust, 250);
  });
})();
