// The toiletry bag, built once from Tilda's measurements (../TOILETRY-BAG.md) and used in every one of its films. Millimetres.
// w, h: one outer piece; lw, lh: lining and wadding; notch: [deep, tall]; bands: from the top; zip: its teeth; bind: the binding strip's length
export const BAG = {
  S: { w: 241, h: 165, lw: 255, lh: 330, notch: [38, 64], bands: [51, 90, 51], zip: 216, bind: 510 },
  M: { w: 318, h: 216, lw: 330, lh: 432, notch: [51, 90], bands: [64, 114, 64], zip: 292, bind: 635 },
  L: { w: 470, h: 318, lw: 482, lh: 635, notch: [76, 140], bands: [90, 165, 90], zip: 444, bind: 890 },
};
export const SEAM = 6;
// Seen straight on in every film, so a rectangle is a rectangle and each piece can be known by its shape
export const VIEW = { sh: 0, ky: .8 };
// The outer fabric's print: a small sprig, pale, that stands on its stem. It tells the right side from the wrong one, and which way is up:
// that is why one piece is turned round before they are joined. Laid over a piece of w × h from its lower left corner
export const sprigs = (S, w, h, k = 3) => S.print([0, 0, w, h], k, (g) => { const DX = 34, DY = 30;
  for (let r = -1; r * DY < h + DY; r++) for (let c = -1; c * DX < w + DX; c++) { g.save(); g.translate(c * DX + (r & 1 ? DX / 2 : 0) + 10, r * DY + 6); g.rotate((r + c) & 1 ? .1 : -.1);
    g.strokeStyle = '#B9BDC2'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.9, 6, 0, 12); g.stroke();
    g.fillStyle = '#C8CCD0'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(.4, 3.4); g.quadraticCurveTo(s * 5.6, 4, s * 6.4, 9.4); g.quadraticCurveTo(s * 1.4, 8.6, .4, 3.4); g.fill(); }
    g.fillStyle = '#D3D6D9'; for (const a of [-.95, 0, .95]) { g.save(); g.translate(0, 11.4); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-3.6, 3, -2.6, 7.6, 0, 8.4); g.bezierCurveTo(2.6, 7.6, 3.6, 3, 0, 0); g.fill(); g.restore(); }
    g.restore(); } });
// Pins for an edge of this length: about 5 cm apart, 12 mm from the ends. → their places, and the order they go in: the ends, the middle, then the gaps
export const pinsFor = (len) => { const n = 2 * Math.round((len - 24) / 104) + 1, x = [...Array(n)].map((_, i) => -len / 2 + 12 + i * (len - 24) / (n - 1)), m = (n - 1) / 2; return { x, order: [0, n - 1, m, ...x.map((_, i) => i).filter((i) => i && i < n - 1 && i !== m)] }; };
