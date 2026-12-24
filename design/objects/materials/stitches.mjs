// The seams, each sewn into the same flat piece of cotton with the same thread (thread() in swatch.mjs), after photos of real ones.
// Plane as in swatch.mjs: x to the right, y away from us. All at one scale, so the thread is as thick in every picture.
export default (E) => {
  const { X, Y, C, H, Dark, RT, LIE, CLOTH, each, weave, thread, stitch, loose, ridge, fbm, noise, rnd, cl, ss } = E;
  const calm = (x, y) => 1.4 + .55 * fbm(x * .035, y * .045, 61, 2) + ridge(x, y, -.5, 27, 7, 1.1, 3, .4, -.3) + ridge(x, y, -.35, -31, 6, 1, 2.5, 2.1, .3);
  const j = (a) => (rnd() - .5) * a;                                                   // a hand or a machine is never quite exact
  const up = (x, y) => x - .256 * y;                                                    // stands straight up in the picture, although the cloth is seen at a slant
  const row = (y, x0, len, gap, n, a = .25, o) => { for (let i = 0; i < n; i++) { const x = x0 + i * (len + gap); stitch(x + j(a), y + j(a), x + len + j(a), y + j(a), o); } };
  const S = (make, mac = calm, more = {}) => ({ sewn: 1, mac, make, ...more });
  const cloth = (o) => weave({ ...CLOTH, ...o });
  // a layer folded under along x = at(y): it lies on the cloth, round at the fold
  const layer = (d, h, r = 1.5) => d <= 0 ? 0 : h * Math.sqrt(1 - (1 - cl(d / r)) ** 2);

  return {
    straight: S(() => { cloth(); for (const y of [12, 0, -12]) row(y, -44.4, 8.2, 1.9, 9); }),

    zigzag: S(() => { cloth();
      // the front edge is cut with pinking shears
      each((x, y, k) => { const f = (((x + .256 * (y + Y)) / 9.2) % 1 + 1) % 1, e = -Y + 5.2 * Math.abs(2 * f - 1) + .25 * noise(x * 2, y, 5); if (y < e) { C[k] = 0; H[k] = 0; } });
      const q = 4.5, a = 4.6, c = -3; for (let i = 0, x = -43.6; x < 41; i++, x += q) { const y0 = i & 1 ? a : -a, d = j(.3); stitch(up(x, y0), c + y0 + d, up(x + q, -y0), c - y0, { rise: .7, dip: .35 }); }; }),

    tristep: S(() => { cloth();
      const q = 8.6, a = 6.2, c = 2, P = []; for (let i = 0, x = -43; x <= 43.2; i++, x += q) { const y = i & 1 ? a : -a; P.push([up(x, y), c + y]); }
      // each leg is three small straight stitches
      for (let i = 1; i < P.length; i++) for (let s = 0; s < 3; s++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], g = (f) => [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]; stitch(...g(s / 3 + .025), ...g((s + 1) / 3 - .025), { rise: .7, dip: .4, bow: (i & 1 ? -1 : 1) * .2 }); } }),

    overlock: S(() => { cloth({ fr: 0 });
      const yo = -Y - .45, yi = yo + 16.4, q = 6.6, n = Math.ceil(2 * X / q);
      // the threads across, from needle line to edge and back
      for (let i = 0; i < n; i++) { const x = -X + 1 + i * q; for (const [a, b] of [[x, x + q * .72], [x + q, x + q * .82]]) { const P = []; for (let s = 0; s <= 20; s++) { const f = s / 20; P.push([a + (b - a) * f + .35 * Math.sin(f * Math.PI), yi + (yo - yi) * f, LIE + .35 + .25 * Math.sin(f * Math.PI)]); } if (Math.max(a, b) < X + .5) thread(P); } }
      // the two threads that lock round each other along either side
      for (const [y, w, z] of [[yi, .62, .95], [yo, .72, .75]]) for (const s of [0, Math.PI]) { const P = []; for (let x = -X - .3; x <= X + .3; x += .25) { const f = (x + X) / q * 2 * Math.PI + s; P.push([x, y + w * Math.cos(f), z + .5 * Math.sin(f)]); } thread(P, s); } }),

    stretch: S(() => { cloth(); for (let i = 0, x = -44; i < 9; i++, x += 9.8) for (const [d, z] of [[-1.2, LIE], [1.2, LIE], [0, LIE + .35]]) stitch(x + .4 + j(.2), d * .3, x + 9.4 + j(.2), d * .3, { bow: d * .7, z, rise: 1 }); }),

    edge: S(() => { cloth({ fr: 1.2 }); for (let y = -33.6, i = 0; i < 11; i++, y += 6.15) stitch(1.6 + .035 * y + j(.15), y, 1.6 + .035 * y + j(.15), y + 5.1); },
      (x, y) => .9 + .5 * fbm(x * .035, y * .045, 61, 2) + layer(6 + .035 * y + .25 * noise(y * .12, 1, 4) - x, 1.9, 2.3) + ridge(x, y, .5, -16, 8, .7, 2, 1, .2)),

    baste: S(() => { cloth(); const L = 11.4, g = 7.6; row(-6, -31.8, L, g, 4, .7, { rise: 1.8, z: LIE + .15 });
      loose([[-39.4, -6], [-42, -3], [-45, -1], [-48.5, -1.8]], LIE + .1, -1); E.hole(-39.4, -6);
      loose([[44.2 - 7.6 + 1, -6.2], [38, 2], [30, 9], [17, 11], [8, 17], [14, 23], [22, 19], [15, 12], [1, 13], [-10, 20]], LIE + .1, -1); E.hole(37.6, -6.2); }),

    gather: (() => {
      // drawn up along the rows, spreading like a fan below them; the edge above stands in a small ruffle
      const wide = (y) => y > 17 ? 1 + .004 * (y - 17) : 1 + .78 * (1 - Math.exp(-(17 - y) / 34)), half = 26, rows = [21.5, 16.8, 12.1];
      const u = (x, y) => (x + 5 + .256 * y) / wide(y) / half;
      const fold = (v, y) => { const a = v * 21 + 1.7 * Math.sin(v * 5.1 + 1) + .5 * Math.sin(v * 13), s = Math.sin(a), t = Math.sin(a * 2.03 + 1.3 + .9 * Math.sin(y * .22 + v * 7) * ss(8, 16, y)); return [Math.pow(.5 + .5 * s, 1.25), .5 + .5 * t]; };
      return S(() => { const map = (x, y) => [u(x, y) * X, y + (y > 24 ? .9 * Math.sin(u(x, y) * 24) : 0)]; cloth({ p: .72, map, inv: (x, y) => [x / X * half * wide(y) - 5 - .256 * y, y], fr: 1.6 });
        for (const y of rows) { for (let v = -.985; v < .97; v += .118) stitch(up(v * half - 5, y), y + j(.3), up((v + .094) * half - 5, y), y + j(.3), { rise: .7, dip: .25 }); }
        rows.forEach((y, i) => loose([[[15.2, y], [24, y + 1.6], [36, y + 5], [44, y + 3], [48, y + 7]], [[16.4, y], [25, y - .6], [37, y + 1.8], [43, y - 3], [48.5, y - 1.5]], [[17.6, y], [25, y - 2.2], [35, y - 1], [41, y - 7], [39, y - 14], [45, y - 18]]][i], .1)); },
      (x, y) => { const v = cl(u(x, y), -1, 1), [big, small] = fold(v, y), d = Math.max(0, 12 - y); let tie = 0; for (const r of rows) tie = Math.max(tie, Math.exp(-(((y - r) / 1.25) ** 2)));
        const puff = 1.9 * small * (1 - .72 * tie) + .7 * big, fall = (1.4 + 4.6 * (1 - Math.exp(-d / 13))) * big * (1 - .25 * ss(20, 46, d)) + 1.4 * small * Math.exp(-d / 7);
        const f = ss(6, 13.5, y); return .6 + puff * f + fall * (1 - f); }, { broad: 1.05, quad: [[-38, -Y], [46, -Y], [24, 5], [12.5, Y], [-40.5, Y], [-36, 5]] });
    })(),

    buttonhole: S(() => { cloth();
      const A = -.62, ca = Math.cos(A), sa = Math.sin(A), at = (p, q) => [p * ca - q * sa, p * sa + q * ca], half = 17, inn = 2.4, out = 6.9;
      each((x, y, k) => { const p = x * ca + y * sa, q = -x * sa + y * ca, d = Math.hypot(Math.max(0, Math.abs(p) - half), q) + .25 * noise(p * 1.6, q, 6); if (d < inn + .6) { H[k] = -.9; Dark[k] = .17 + .12 * ss(-1.2, 2, q); } });
      // a stadium round the slit; stitches stand side by side all the way round
      const per = (o) => { const a = 4 * half + 2 * Math.PI * o; return [a, (s) => { s = (s % a + a) % a; if (s < 2 * half) return [half - s, o, 0, 1]; s -= 2 * half; const c = Math.PI * o; if (s < c) { const t = Math.PI / 2 + s / o; return [-half + o * Math.cos(t), o * Math.sin(t), Math.cos(t), Math.sin(t)]; } s -= c; if (s < 2 * half) return [-half + s, -o, 0, -1]; s -= 2 * half; const t = -Math.PI / 2 + s / o; return [half + o * Math.cos(t), o * Math.sin(t), Math.cos(t), Math.sin(t)]; }]; };
      const [L, g] = per(3.6), n = Math.round(L / 1.2);
      for (let i = 0; i < n; i++) { const [p, q, a, b] = g(i * L / n), r0 = inn - 3.6 - .1 + j(.25), r1 = out - 3.6 + j(.5); const P = [], [x0, y0] = at(p + a * r0, q + b * r0), [x1, y1] = at(p + a * r1, q + b * r1); for (let s = 0; s <= 20; s++) { const f = s / 20; P.push([x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, -.6 + 1.9 * Math.pow(Math.sin(Math.PI * (.06 + .94 * f)), .55)]); } thread(P); }
      const [L2, g2] = per(8.6), m = Math.round(L2 / 3.9); for (let i = 0; i < m; i++) { const [p, q, a, b] = g2(i * L2 / m), tx = -b, ty = a; stitch(...at(p - tx * 1.6 - a * .55, q - ty * 1.6 - b * .55), ...at(p + tx * 1.6 + a * .55, q + ty * 1.6 + b * .55), { rise: 1 }); } }),

    running: S(() => { cloth(); const L = 7.6, g = 5.4; for (let i = 0; i < 6; i++) { const x = -36.3 + i * (L + g) + j(.6), y = -1 + .09 * x + j(.7); stitch(x, y, x + L + j(.9), y + .09 * L + j(.7), { rise: 1.6, bow: .3, z: LIE + .15 }); } }),

    back: S(() => { cloth(); for (let i = 0, y = 27; i < 9; i++, y -= 6) stitch(j(.35), y, j(.35), y - 5.9, { rise: 2, z: LIE + .2, dip: .7 }); }),

    blind: S(() => { cloth();
      // small stitches along the fold, and every so often one that swings out and catches a thread of the cloth
      const x = 2.1; let y = -33; while (y < 22) { for (let i = 0; i < 3; i++, y += 3.3) stitch(x + j(.2), y, x + j(.2), y + 2.9, { rise: 1 }); stitch(x, y, x - 7.2, y + 2.3, { rise: 1.2 }); stitch(x - 7.2, y + 2.3, x, y + 4.6, { rise: 1.2 }); y += 4.9; } },
      (x, y) => { const e = .3 + .3 * noise(y * .1, 2, 4); return .9 + .4 * fbm(x * .035, y * .045, 61, 2) + layer(Math.min(x - e, 10.5 + e - x), 2.6, 3.4) + ridge(x, y, .3, 4, 7, 1.2, 2, 1, .2) * ss(13, 20, x); }),

    overcast: S(() => { cloth({ fr: .7 });
      // over the far edge and round behind it, one after the other
      const q = 6.4, y0 = Y - 8.6; for (let i = 0, x = -27; x < 45; i++, x += q) { const a = j(.5), P = []; for (let s = 0; s <= 24; s++) { const f = s / 24; P.push([up(x + a - 2.4 * f, 9.6 * f), y0 + a * .5 + 9.6 * f, f < .16 ? -.95 + (LIE + 1.05) * Math.sin(f / .16 * Math.PI / 2) : LIE + .1 - 1.5 * ss(.86, 1, f)]); } thread(P); E.hole(x + a, y0 + a * .5); }
      E.hole(-33.4, y0); loose([[-33.4, y0], [-31, y0 - 9], [-22, y0 - 20], [-8, y0 - 31], [6, y0 - 35], [18, y0 - 32], [28, y0 - 34], [38, y0 - 43]], LIE + .1, -1); }),
  };
};
