// M1: the front of the machine from the spool to the needle, for the thread's way. foot: how far the foot is up, 0–1; lever: the take-up lever's height; second: a second spool.
import { mix, seg } from '../engine/engine.js'; import { ell, poly, box, curve, upTo } from './ink.js'; import { reel, dial } from './parts.js';
const XR = 560, XL = 420, LEV = 250, CY = 530;
// the whole machine a little smaller, so that the spools are seen: use with I.at(...VIEW, part, SMALL)
export const SMALL = .86, VIEW = [70, 118];
export const head = (I, { foot = 1, second = false, two = false, spin = 0 } = {}) => { const up = 34 * foot;
  const bed = box(-160, 884, 1800, 160, 10); I.shape(bed); I.within(bed, () => { for (let i = 0; i < 10; i++) I.dash(-80 + i * 160, 936, 100 + i * 160, 936, 3.4); });
  // the foot behind the needle, on its bar
  I.rod(486, 15, 660, 806 - up, { e: 4 }); I.shape(box(452, 792 - up, 70, 50, 5)); I.dash(508, 798 - up, 508, 838 - up, 6); I.dash(497, 798 - up, 497, 838 - up, 3.6); const s = poly([[372, 862 - up], [384, 846 - up], [402, 843 - up], [404, 838 - up], [556, 838 - up], [560, 872 - up], [378, 872 - up]]); I.shape(s, { w: 7 }); I.dash(408, 858 - up, 548, 858 - up, 4);
  // spools stand behind the machine's upper edge
  const spool = (x) => { reel(I, x, -34, { R: 78, k: .26, h: 118, lip: 16, holes: false, cross: true, most: .82, ang: spin }); I.rod(x, 7, -90, -32, { e: 2 }); }; if (second) spool(1130); spool(930);
  const top = poly([[300, 150], [345, 118], [1520, 118], [1520, 160]]); I.shape(top, { w: 7 });
  const b = new Path2D('M1520 150H330Q240 150 240 240V640Q240 700 300 700H620Q690 700 690 630V520Q690 450 760 450H1520Z'); I.shape(b); I.within(b, () => { for (let i = 0; i < 7; i++) { I.dash(300 + i * 6, 690 - i * 7, 640 - i * 4, 690 - i * 7, 6 - i * .75); I.dash(680 - i * 7, 500 - i * 6, 680 - i * 7, 650 - i * 4, 6 - i * .75); I.dash(752 + i * 6, 440 - i * 7, 1500 - i * 10, 440 - i * 7, 6 - i * .75); } });
  // the thread's groove: down on the right, round, up on the left
  const g = new Path2D(`M${XR} 140V${CY}A70 70 0 0 1 ${XL} ${CY}V206M${XL} ${CY}V720`), x = I.x; I.within(b, () => { x.save(); x.lineCap = 'butt'; I.line(g, 42); x.lineCap = 'round'; I.line([[XL, 206], [XL, 240]], 42); x.lineCap = 'butt'; I.line(g, 33, '#e4e7e9'); x.lineCap = 'round'; I.line([[XL, 206], [XL, 240]], 33, '#e4e7e9'); x.restore();
    for (const [X, a, c] of [[XR - 15, 156, 526], [XL - 15, 212, 700]]) I.line([[X, a], [X, c]], 3); });
  dial(I, 780, 300, 62, -.5);
  // the little discs that hold the thread
  if (two) { I.shape(box(XR - 5, 300, 10, 74, 5), { w: 5, drop: .4 }); }
  // the thread guide on top, and the needle bar
  const G = box(716, 92, 20, 40, 8); I.shape(G, { w: 6 });
  I.rod(XL, 17, 690, 764, { e: 4 }); };
export const lever = (I, lev = LEV) => { const p = box(XL - 24, lev - 20, 52, 34, 15); I.shape(p, { w: 7 }); I.dash(XL - 12, lev + 7, XL + 18, lev + 7, 5); };
export const point = (I, twin = false) => { const n = (x, w) => { const p = poly([[x - w, 792], [x + w, 792], [x + w, 858], [x + .8, 882], [x - .8, 882], [x - w, 858]]); I.shape(p, { w: 5, drop: .5 }); I.fill(poly(ell(x, 850, 1.8, 6))); }; if (twin) { n(XL - 13, 4); n(XL + 13, 4); I.shape(box(XL - 24, 786, 48, 17, 4), { w: 6 }); } else n(XL, 5); I.rod(XL, 26, 748, 782, { e: 5, top: true }); I.shape(box(XL + 27, 756, 20, 20, 4), { w: 6 }); };
// the thread's way, one piece at a time; o: to its side of the discs; from: the spool. eye: which needle
export const way = ({ o = 0, from = 930, eye = 0 } = {}) => { const a = CY, r = 62 - o * .2; return [
  curve([[from - 62, 30 + (from > 1000 ? 26 : 0)], [mix(from - 62, 736, .5), 84], [736, 108 + o * .3]]),
  curve([[736, 108 + o * .3], [640, 122], [XR + o + 8, 168], [XR + o, 240], [XR + o, 420], [XR + o * .4, a - 10]]),
  curve([[XR + o * .4, a - 10], ...ell(490, a, 70 - o * .1, 66, 8, 172, 10), [XL + 5 + eye * .2, a - 14]]),
  curve([[XL + 5 + eye * .2, a - 14], [XL + 7, 420], [XL + 8, LEV + 30], [XL + 9, LEV - 2]]),
  curve([[XL + 9, LEV - 2], [XL + 2, LEV - 26], [XL - 6, LEV - 4], [XL - 7, LEV + 40]]),
  curve([[XL - 7, LEV + 40], [XL - 7, 480], [XL - 7 + eye * .3, 700], [XL - 8 + eye * .8, 780], [XL + eye, 850]])]; };
export const grow = (I, W, k, o) => W.forEach((w, i) => { const u = Math.min(1, k - i); if (u > .01) I.thread(upTo(w, u), o); });
