// Cloth that answers the pointer. Where it rests over a piece of fabric, the fabric itself moves: it lifts softly
// in place: its free edges ripple up and down in waves along them and a long swell crosses it, never a lift round the pointer. One height
// field, worked out every frame, does both jobs: it is added to the material's own lighting (black-alpha height
// inside its light filter, in the plane of the table), and it displaces the drawn cloth upwards where it lifts, so
// the outline itself moves while the shadow on the table stays. Stiff things (leather) move less and slower.
// Off with reduced motion or when the canvas is paused (window.__clothStill).
function clothHover() {
  if (window.__clothHover) return;
  window.__clothHover = true;
  const NS = 'http://www.w3.org/2000/svg';
  // b: the piece's edges in the plane (null for bands). L lift, W swell, E edge flutter, lam wavelength,
  // sp speed; paint: the material lights its own fibres, so only the displacement moves it.
  const cotton = { b: [-46, 40, -24, 26], L: 1.6, W: .5, E: 2.8, lam: 12, sp: 1 };
  // the five flat swatches (materials/swatch.mjs) lie square to us and are deeper: q is how much their sides slant
  const swatch = { ...cotton, b: [-46, 46, -51, 51], q: .22 };
  const KIND = {
    ct: swatch, ms: cotton, mh: cotton, mc: cotton, ml: cotton, mp: { ...cotton, E: 2 },
    sz: cotton, st: cotton, so: { ...cotton, E: 2 }, se: cotton, sk: { ...cotton, E: 1.8 }, sb: cotton, sr: { ...cotton, E: 2.2 }, sq: cotton, hb: cotton, hs: { ...cotton, E: 1.8 }, hk: cotton,
    li: { ...swatch, L: 1.5, W: .7, E: 3.2, lam: 13, sp: 1.05 },
    wa: { ...swatch, L: 1.6, W: .35, E: 1.8, lam: 15, sp: .8 },
    le: { ...swatch, L: 1.8, W: .8, E: 3, lam: 22, sp: .7 },
    in: { ...swatch, L: 1.4, W: .5, E: 2.4, lam: 20, sp: .85 },
    ra: { b: null, L: .7, W: .35, E: 0, lam: 14, sp: .6 },   // the hank lies still and only breathes; the roll of bias binding is wound tight and does not move
  };
  // calm: every cloth moves in longer, slower waves than its numbers above, a little lower at the edges
  for (const k in KIND) KIND[k] = { ...KIND[k], lam: KIND[k].lam * 1.5, sp: KIND[k].sp * .62, E: KIND[k].E * .85 };
  const still = () => window.__clothStill || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const planeOf = (c) => `matrix(1.25 0 ${c.q || .475} -0.6875 80 62)`;
  const MX = 72, MY = 56, MS = 12;   // displacement grid over the 160 × 120 drawing, and its scale
  const GX = 44, GY = 30;           // height grid in the plane
  const live = new Map(), states = new WeakMap();
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); if (parent) parent.appendChild(e); return e; };

  function kindOf(svg) {
    const el = svg.querySelector('filter[id$="S1"]');
    const k = el && el.id.slice(0, -2);
    return k && KIND[k] ? k : null;
  }
  function build(svg, k) {
    const c = KIND[k];
    const body = svg.querySelector(':scope > g');
    if (!body) return null;
    const defs = svg.querySelector('defs') || mk('defs', {}, svg);
    const id = (s) => k + 'Cloth' + s;
    // the cloth moves; its shadow on the table stays
    // The displacement works outside any zoom of the drawing (a filter's feImage ignores the zoom), so the cloth
    // and the threads sewn into it move together, by the same amount, wherever they are.
    const tf = body.getAttribute('transform') || '';
    const mz = /scale\(([\d.]+)\) translate\(([-\d.]+) ([-\d.]+)\)/.exec(tf);
    const Z = mz ? +mz[1] : 1, OX = mz ? -mz[2] : 80, OY = mz ? -mz[3] : 62;
    const move = mk('g', { 'data-cloth-move': '' }), inner = mk('g', tf ? { transform: tf } : {}, move);
    [...body.childNodes].forEach((n) => {
      const f = n.getAttribute && n.getAttribute('filter');
      if (f && (f.includes(k + 'S1') || f.includes(k + 'S2'))) return;
      inner.appendChild(n);
    });
    svg.insertBefore(move, body.nextSibling);
    // displacement map: neutral grey, a grid of cells coloured by the movement
    // (a small picture, since a filter can't read a map drawn as elements in Chrome)
    const cv = document.createElement('canvas'); cv.width = MX; cv.height = MY;
    const cx2 = cv.getContext('2d'), img = cx2.createImageData(MX, MY);
    const cells = [];
    for (let j = 0; j < MY; j++) for (let i = 0; i < MX; i++) cells.push({ o: (j * MX + i) * 4, sx: -10 + (i + .5) * 180 / MX, sy: -10 + (j + .5) * 140 / MY });
    for (let q = 0; q < img.data.length; q += 4) { img.data[q] = 128; img.data[q + 1] = 128; img.data[q + 2] = 128; img.data[q + 3] = 255; }
    const f = mk('filter', { id: id('Move'), filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', x: -10, y: -10, width: 180, height: 140, 'color-interpolation-filters': 'sRGB' }, defs);
    const fe = mk('feImage', { x: -10, y: -10, width: 180, height: 140, preserveAspectRatio: 'none', result: 'm' }, f);
    mk('feGaussianBlur', { in: 'm', stdDeviation: 3, result: 'mb' }, f);
    mk('feDisplacementMap', { in: 'SourceGraphic', in2: 'mb', scale: MS * Math.sqrt(Z) * .8, xChannelSelector: 'R', yChannelSelector: 'G' }, f);
    // height in the material's own lighting
    const lit = c.paint ? [] : [...svg.querySelectorAll('g[filter]')].filter((g) => {
      const m = /url\(#([a-zA-Z]+\d?)\)/.exec(g.getAttribute('filter') || '');
      return m && (m[1] === k + 'L' || m[1] === k + 'L2');
    });
    lit.forEach((g) => {   // fix each light filter's region so the added height never changes it
      const m = /url\(#([^)]+)\)/.exec(g.getAttribute('filter')); const fl = m && svg.querySelector('#' + m[1]);
      if (!fl || fl.dataset.clothLocked) return;
      try { const bb = g.getBBox(); fl.setAttribute('filterUnits', 'userSpaceOnUse'); fl.setAttribute('x', bb.x - 4); fl.setAttribute('y', bb.y - 4); fl.setAttribute('width', bb.width + 8); fl.setAttribute('height', bb.height + 8); fl.dataset.clothLocked = '1'; } catch (e) { /* not rendered */ }
    });
    const bl = mk('filter', { id: id('Soft'), x: '-.2', y: '-.2', width: '1.4', height: '1.4' }, defs);
    mk('feGaussianBlur', { stdDeviation: 1 }, bl);
    const [x0, x1, y0, y1] = c.b ? [c.b[0] - 8, c.b[1] + 8, c.b[2] - 8, c.b[3] + 8] : [-62, 62, -34, 34];
    const planes = lit.map((g) => mk('g', { transform: planeOf(c), filter: `url(#${id('Soft')})`, 'data-cloth-hover': '' }, g));
    const hcells = [];
    if (planes.length) for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const x = x0 + (x1 - x0) * i / GX, y = y0 + (y1 - y0) * j / GY, w = (x1 - x0) / GX, h = (y1 - y0) / GY;
      hcells.push({ rs: planes.map((p) => mk('rect', { x: x - .05, y: y - .05, width: w + .1, height: h + .1, fill: '#000', 'fill-opacity': 0 }, p)), px: x + w / 2, py: y + h / 2 });
    }
    const probe = mk('g', { transform: planeOf(c) }, inner);   // the pointer, in the plane
    return { svg, k, c, move, Z, OX, OY, cells, cv, cx2, img, fe, hcells, probe, fid: id('Move'), tx: 0, ty: 0, x: 0, y: 0, vx: 0, vy: 0, e: 0, on: false, t: 0, sp: 0, last: 0, moving: false };
  }
  // how far the cloth lifts above its rest, at a point of the plane
  function height(st, x, y) {
    // No dome round the pointer: the cloth flutters, most where the pointer is and hardly at all far from it.
    // Near it, the free edges ripple up and down in waves that run along them (a corner, freest, most), with a
    // fine quick tremble riding on them, and the cloth between trembles in fine crossing ripples that run one
    // way, as if air moved under it. A quick move flutters it more.
    const c = st.c, t = st.t, w = 2 * Math.PI, sp = c.sp, boost = 1 + .35 * st.sp;
    const dx = x - st.x, dy = y - st.y, d2 = dx * dx + dy * dy;
    const near = .08 + .92 * Math.exp(-d2 / 1100), edgeNear = .06 + .94 * Math.exp(-d2 / 1600);
    const wave = (s, ph) => (.5 + .5 * Math.sin(s * w / c.lam - t * w * 1.05 * sp + ph)) * (.65 + .35 * Math.sin(s * w / (c.lam * 2.3) + t * w * .5 * sp + ph * 1.7))
      + .08 * Math.sin(s * w / (c.lam * .36) - t * w * 2.3 * sp + ph * 2.3);
    let h = c.W * boost * near * ((.5 + .5 * Math.sin((x * .9 + y * .45) * w / (c.lam * .85) - t * w * .8 * sp)) * (.6 + .4 * Math.sin((y - x * .3) * w / (c.lam * 1.5) + t * w * .45 * sp))
      + .1 * Math.sin((x * .5 - y) * w / (c.lam * .4) - t * w * 1.6 * sp));
    if (c.b && c.E) {
      const [X0, X1, Y0, Y1] = c.b;
      const ex = Math.min(x - X0, X1 - x), ey = Math.min(y - Y0, Y1 - y);
      if (Math.min(ex, ey) > -3) {
        const ax = Math.exp(-Math.pow(Math.max(0, ex) / 10, 2)), ay = Math.exp(-Math.pow(Math.max(0, ey) / 9, 2));
        const side = x - X0 < X1 - x ? 0 : 2.1, end = y - Y0 < Y1 - y ? .9 : 3.4;
        h += c.E * boost * edgeNear * (ay * wave(x, end) + ax * wave(y, side) * .85 + .5 * ax * ay * (.5 + .5 * Math.sin(t * w * .7 * sp + side + end)));
      }
    } else {
      h += c.L * .8 * boost * edgeNear * wave(x, 0);
    }
    return h;
  }
  function paint(st) {
    const e = st.e * st.e * (3 - 2 * st.e);
    for (const cell of st.cells) {
      const lx = (cell.sx - 80) / st.Z + st.OX, ly = (cell.sy - 62) / st.Z + st.OY;   // the drawing's own coordinates
      const py = (62 - ly) / .6875, px = (lx - 80 - (st.c.q || .475) * py) / 1.25;
      const h = e * height(st, px, py);
      const g = Math.max(0, Math.min(255, Math.round(255 * (.5 + 1.35 * h / MS))));
      st.img.data[cell.o + 1] = g;
    }
    st.cx2.putImageData(st.img, 0, 0); st.fe.setAttribute('href', st.cv.toDataURL());
    for (const hc of st.hcells) {
      const a = (e * .1 * height(st, hc.px, hc.py)).toFixed(4);
      for (const r of hc.rs) r.setAttribute('fill-opacity', a);
    }
  }
  function rest(st) {
    st.move.removeAttribute('filter'); st.moving = false;
    for (const hc of st.hcells) for (const r of hc.rs) r.setAttribute('fill-opacity', 0);
  }
  let running = false;
  function frame(now) {
    let any = false;
    for (const st of live.values()) {
      const dt = Math.min(.05, st.last ? (now - st.last) / 1000 : .016);
      st.last = now; st.t += dt;
      if (still()) st.on = false;
      // the lift follows the pointer like cloth with a little weight: a soft, critically damped spring
      const w = 6.5, ax = w * w * (st.tx - st.x) - 2 * w * st.vx, ay = w * w * (st.ty - st.y) - 2 * w * st.vy;
      st.vx += ax * dt; st.vy += ay * dt; st.x += st.vx * dt; st.y += st.vy * dt;
      st.sp += (Math.min(1, Math.hypot(st.vx, st.vy) / 30) - st.sp) * Math.min(1, dt * 1.5);
      const goal = st.on ? 1 : 0, tau = st.on ? .5 : .9;
      st.e += (goal - st.e) * (1 - Math.exp(-dt / tau));
      if (st.on || st.e > .004) {
        if (!st.moving) { st.move.setAttribute('filter', `url(#${st.fid})`); st.moving = true; }
        paint(st); any = true;
      } else { rest(st); live.delete(st.svg); }
    }
    if (any) requestAnimationFrame(frame); else running = false;
  }
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  let current = null;
  const leave = () => { if (current) { current.on = false; current = null; kick(); } };
  document.addEventListener('pointermove', (ev) => {
    const svg = ev.target.closest && ev.target.closest('svg');
    if (current && svg !== current.svg) leave();
    if (!svg || still()) return;
    let st = states.get(svg);
    if (st && !st.move.isConnected) st = null;
    if (!st) { const k = kindOf(svg); if (!k) return; st = build(svg, k); if (!st) return; states.set(svg, st); }
    const m = st.probe.getScreenCTM();
    if (!m) return;
    const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    st.tx = q.x; st.ty = q.y;
    if (!live.has(svg)) { if (st.e < .01) { st.x = q.x; st.y = q.y; st.vx = st.vy = 0; } st.last = 0; live.set(svg, st); }
    st.on = true; current = st;
    kick();
  }, { passive: true });
  document.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);
}
