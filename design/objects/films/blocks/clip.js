// V2: the clip of the tile "Tygclip", its flat side against the table and its mouth to the left, over an edge that runs away from us at the right.
// The studio's view must be VIEW, so that the clip and the table lie in the same room. Draw base before the cloth is laid on the picture and jaw after it.
export const VIEW = { sh: -.68, ky: .5, kz: 1 }, WIDE = 13.6, THICK = 3;
const pic = async (n) => { const i = new Image(); i.src = `/tools/${n}.png`; await i.decode(); return i; };
export const clip = async (S) => { const [B, J] = await Promise.all(['clip-base', 'clip-jaw'].map(pic)), Q = .42, LEAN = (VIEW.sh - S.view.sh) / VIEW.ky; // LEAN: 0 in VIEW; in the machine's room the clip leans with its lines
  // front: where the mouth's edge is (x), y: the middle of the clip, open: degrees, h: over the table
  const put = (im, { front, y, open = 0, h = 0 }) => { const x = S.ctx, [a, b] = S.at(front, y - WIDE / 2, h), k = Q * 1280 / S.view.mm; if (a > 1700) return; x.save(); x.imageSmoothingQuality = 'high'; x.transform(k * (1 + .262 * LEAN), .262 * k, k * LEAN, k, a, b); x.translate(-51.75, -97.8); if (open) { x.translate(90.85, 64.2); x.rotate(open * Math.PI / 180); x.translate(-90.85, -64.2); } x.drawImage(im, 0, 0, 160, 120); x.restore(); };
  return { base: (o) => put(B, { ...o, open: 0 }), jaw: (o) => put(J, o) }; };
