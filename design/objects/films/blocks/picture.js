// V: a tool from tools/<name>.png (the tile's 160 × 120 units) drawn on the picture, over everything that is there already.
// stand: facing us, its point u at a place in the room. flat: lying on the table, foreshortened as the table is. scale = mm a unit, turn in degrees against the clock
export const picture = async (S, name) => { const im = new Image(); im.src = `/tools/${name}.png`; await im.decode();
  const draw = (m, [ux, uy]) => { const x = S.ctx; x.save(); x.imageSmoothingQuality = 'high'; x.transform(...m); x.translate(-ux, -uy); x.drawImage(im, 0, 0, 160, 120); x.restore(); };
  return { stand([X, Y, h], u, sc, turn = 0, mirror = 1) { const [a, b] = S.at(X, Y, h), k = sc * 1280 / S.view.mm, q = -turn * Math.PI / 180, C = Math.cos(q) * k, N = Math.sin(q) * k; draw([C * mirror, N * mirror, -N, C, a, b], u); },
    flat([X, Y, h], u, sc, turn = 0) { const q = -turn * Math.PI / 180, C = Math.cos(q) * sc, N = Math.sin(q) * sc, o = S.at(X, Y, h), to = (a, b) => { const p = S.at(X + a * 100, Y - b * 100, h); return [(p[0] - o[0]) / 100, (p[1] - o[1]) / 100]; }; draw([...to(C, N), ...to(-N, C), ...o], u); } }; };
