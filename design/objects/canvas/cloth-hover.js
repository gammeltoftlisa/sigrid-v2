// Cloth that answers the pointer: where it rests over a piece of fabric, the cloth lifts a little and tiny ripples
// breathe out from it. It adds height to the material's own lighting (the black-alpha height inside its light
// filter), in the plane of the table, so the shading itself moves, as real cloth would. Very subtle; off with
// reduced motion or when the canvas is paused (window.__clothStill).
function clothHover() {
  if (window.__clothHover) return;
  window.__clothHover = true;
  const NS = 'http://www.w3.org/2000/svg';
  // a: lift, r: ripples, s: size. Stiffer things lift less and ripple less.
  const KIND = {
    ct: { a: 1, r: 1, s: 1 }, li: { a: 1.05, r: .95, s: 1.05 }, wa: { a: 1.15, r: .45, s: 1.3, paint: true },
    kb: { a: .8, r: .7, s: .75 }, ra: { a: .7, r: .55, s: .75 }, le: { a: .55, r: .15, s: 1.25 },
    ms: { a: 1, r: 1, s: 1 }, mh: { a: 1, r: 1, s: 1 }, mc: { a: 1, r: 1, s: 1 }, mp: { a: .9, r: .9, s: 1 }, ml: { a: 1, r: 1, s: 1 },
  };
  const PLANE = 'matrix(1.25 0 0.475 -0.6875 80 62)';
  const still = () => window.__clothStill || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const live = new Map();

  function kindOf(svg) {
    const el = svg.querySelector('filter[id$="S1"]');
    if (!el) return null;
    const k = el.id.slice(0, -2);
    return KIND[k] ? k : null;
  }
  function mk(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const a in attrs) e.setAttribute(a, attrs[a]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function build(svg, k) {
    const lit = [...svg.querySelectorAll('g[filter]')].filter((g) => {
      const m = /url\(#([a-zA-Z]+\d?)\)/.exec(g.getAttribute('filter') || '');
      return m && (m[1] === k + 'L' || m[1] === k + 'L2' || m[1] === k + 'T');
    });
    if (!lit.length) return null;
    // lock each light filter's region to what it covers now, so the added height never changes the cloth's look
    const byF = new Map();
    lit.forEach((g) => { const id = /url\(#([^)]+)\)/.exec(g.getAttribute('filter'))[1]; (byF.get(id) || byF.set(id, []).get(id)).push(g); });
    byF.forEach((gs, id) => {
      const f = svg.querySelector('#' + id);
      if (!f || f.getAttribute('filterUnits') === 'userSpaceOnUse') return;
      const num = (a, d) => { const v = f.getAttribute(a); if (v == null) return d; return v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v); };
      const fx = num('x', -.1), fy = num('y', -.1), fw = num('width', 1.2), fh = num('height', 1.2);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      gs.forEach((g) => { const b = g.getBBox(); x0 = Math.min(x0, b.x + fx * b.width); y0 = Math.min(y0, b.y + fy * b.height); x1 = Math.max(x1, b.x + (fx + fw) * b.width); y1 = Math.max(y1, b.y + (fy + fh) * b.height); });
      if (gs.length > 1) return; // shared filter: each element's own box, leave as is
      f.setAttribute('filterUnits', 'userSpaceOnUse');
      f.setAttribute('x', x0); f.setAttribute('y', y0); f.setAttribute('width', x1 - x0); f.setAttribute('height', y1 - y0);
    });
    let defs = svg.querySelector('defs') || mk('defs', {}, svg);
    if (!svg.querySelector('#' + k + 'ClothLift')) {
      if (KIND[k].paint) {
        // no height lighting here (the material lights its own fibres): paint the lift as a soft lit hill instead
        const g1 = mk('radialGradient', { id: k + 'ClothLift' }, defs);
        [[0, '#fdfdfd', 1], [.6, '#fdfdfd', .85], [1, '#fdfdfd', 0]].forEach(([o, c, a]) => mk('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g1));
        const g3 = mk('radialGradient', { id: k + 'ClothShade' }, defs);
        [[0, '#9aa1a8', .9], [.5, '#9aa1a8', .45], [1, '#9aa1a8', 0]].forEach(([o, c, a]) => mk('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g3));
        const g2 = mk('radialGradient', { id: k + 'ClothRing', fx: .4, fy: .62 }, defs);
        [[0, '#9aa1a8', 0], [.5, '#9aa1a8', 0], [.75, '#9aa1a8', 1], [1, '#9aa1a8', 0]].forEach(([o, c, a]) => mk('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g2));
      } else {
        const g1 = mk('radialGradient', { id: k + 'ClothLift' }, defs);
        [[0, 1], [.35, .75], [.7, .25], [1, 0]].forEach(([o, a]) => mk('stop', { offset: o, 'stop-color': '#000', 'stop-opacity': a }, g1));
        const g2 = mk('radialGradient', { id: k + 'ClothRing' }, defs);
        [[0, 0], [.45, 0], [.72, 1], [1, 0]].forEach(([o, a]) => mk('stop', { offset: o, 'stop-color': '#000', 'stop-opacity': a }, g2));
      }
    }
    const layers = lit.map((g) => {
      const p = mk('g', { transform: PLANE, 'data-cloth-hover': '' }, g);
      const shade = KIND[k].paint ? mk('circle', { r: 0, fill: `url(#${k}ClothShade)`, 'fill-opacity': 0 }, p) : null;
      const swell = mk('circle', { r: 0, fill: `url(#${k}ClothLift)`, 'fill-opacity': 0 }, p);
      const rings = [0, 1].map(() => mk('ellipse', { rx: 0, ry: 0, fill: `url(#${k}ClothRing)`, 'fill-opacity': 0 }, p));
      return { p, swell, shade, rings };
    });
    return { svg, k, cfg: KIND[k], layers, tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0, e: 0, on: false, t: 0, sp: 0, last: 0, fresh: true };
  }
  function toPlane(st, cx, cy) {
    const m = st.layers[0].p.getScreenCTM();
    if (!m) return null;
    const q = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return [q.x, q.y];
  }
  function frame(now) {
    let any = false;
    for (const st of live.values()) {
      const dt = Math.min(.05, st.last ? (now - st.last) / 1000 : .016);
      st.last = now; st.t += dt;
      if (still()) st.on = false;
      // the lift follows the pointer like cloth with a little weight: a soft, critically damped spring
      const w = 7.5, ax = w * w * (st.tx - st.x) - 2 * w * st.vx, ay = w * w * (st.ty - st.y) - 2 * w * st.vy;
      st.vx += ax * dt; st.vy += ay * dt; st.x += st.vx * dt; st.y += st.vy * dt;
      const speed = Math.hypot(st.vx, st.vy);
      st.sp += (Math.min(1, speed / 25) - st.sp) * Math.min(1, dt * 4);
      // in gently, out a little slower
      const goal = st.on ? 1 : 0, tau = st.on ? .45 : .8;
      st.e += (goal - st.e) * (1 - Math.exp(-dt / tau));
      const c = st.cfg, e = st.e * st.e * (3 - 2 * st.e);
      const breathe = 1 + .14 * Math.sin(st.t * 2 * Math.PI * .5);
      for (const L of st.layers) {
        const R = 13 * c.s * (1 + .12 * st.sp);
        if (L.shade) {
          // painted: the lit side towards the light (up-left on screen), its shade away from it
          // the hill's white top covers its shade, leaving a soft crescent of shade on the side away from the light
          L.swell.setAttribute('cx', (st.x - .1 * R).toFixed(2)); L.swell.setAttribute('cy', (st.y + .14 * R).toFixed(2));
          L.swell.setAttribute('r', (.78 * R).toFixed(2));
          L.swell.setAttribute('fill-opacity', e.toFixed(4));
          L.shade.setAttribute('cx', (st.x + .12 * R).toFixed(2)); L.shade.setAttribute('cy', (st.y - .16 * R).toFixed(2));
          L.shade.setAttribute('r', (.8 * R).toFixed(2));
          L.shade.setAttribute('fill-opacity', (.2 * c.a * e * breathe).toFixed(4));
        } else {
          L.swell.setAttribute('cx', st.x.toFixed(2)); L.swell.setAttribute('cy', st.y.toFixed(2));
          L.swell.setAttribute('r', R.toFixed(2));
          L.swell.setAttribute('fill-opacity', (.17 * c.a * e * breathe).toFixed(4));
        }
        L.rings.forEach((ring, i) => {
          const ph = (st.t * .34 + i / 2) % 1;
          ring.setAttribute('cx', st.x.toFixed(2)); ring.setAttribute('cy', st.y.toFixed(2));
          const rr = (7 + 22 * ph) * c.s; ring.setAttribute('rx', (1.25 * rr).toFixed(2)); ring.setAttribute('ry', (.8 * rr).toFixed(2));
          ring.setAttribute('fill-opacity', ((c.paint ? .05 : .062) * c.r * e * Math.sin(Math.PI * ph) * (1 - .55 * ph) * (.75 + .6 * st.sp)).toFixed(4));
        });
      }
      if (st.on || st.e > .003) any = true;
      else { st.layers.forEach((L) => { L.swell.setAttribute('fill-opacity', 0); if (L.shade) L.shade.setAttribute('fill-opacity', 0); L.rings.forEach((r) => r.setAttribute('fill-opacity', 0)); }); live.delete(st.svg); }
    }
    if (any) requestAnimationFrame(frame); else running = false;
  }
  let running = false;
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  const states = new WeakMap();
  let current = null;
  document.addEventListener('pointermove', (ev) => {
    const svg = ev.target.closest && ev.target.closest('svg');
    const st0 = svg && svg !== (current && current.svg) ? null : current;
    if (current && (!svg || svg !== current.svg)) { current.on = false; current = null; kick(); }
    if (!svg || still()) return;
    let st = states.get(svg);
    if (st && !st.layers[0].p.isConnected) st = null;
    if (!st) { const k = kindOf(svg); if (!k) return; st = build(svg, k); if (!st) return; states.set(svg, st); }
    const q = toPlane(st, ev.clientX, ev.clientY);
    if (!q) return;
    st.tx = q[0]; st.ty = q[1];
    if (!live.has(svg)) { if (st.e < .01) { st.x = q[0]; st.y = q[1]; st.vx = st.vy = 0; } st.last = 0; live.set(svg, st); }
    st.on = true; current = st; void st0;
    kick();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (current) { current.on = false; current = null; kick(); } });
  window.addEventListener('blur', () => { if (current) { current.on = false; current = null; kick(); } });
}
