// 27. Dra upp undertråden: the upper thread is held, the needle goes down and up once, the under thread comes up as a loop, is drawn out, and both are laid back under the foot.
import { seg, mix } from '../engine/engine.js'; import machine from '../blocks/machine.js'; import { Ink, curve, into, GREY } from '../blocks/ink.js';
export default async () => { const ZM = .9, m = await machine({ zoom: ZM, up: 6 }), J = Object.assign(Object.create(Ink.prototype), { out: m.S.out, x: m.S.ctx }), Z = -48, hx = 706, hy = 688 + Z, W = 5;
  // the ends lie to the front left, then swing under the foot to the back
  const heldA = curve([[hx, hy], [690, hy + 70], [600, hy + 150], [400, hy + 176], [130, hy + 160], [-120, hy + 150]]), lowA = curve([[hx + 4, hy], [704, hy + 86], [630, hy + 186], [470, hy + 222], [300, hy + 214], [170, hy + 196]]), side = curve([[hx, hy], [640, hy + 26], [470, hy + 20], [300, hy - 20], [130, hy - 60], [-60, hy - 110]]);
  const heldB = curve([[hx, hy], [650, hy - 60], [540, hy - 200], [420, hy - 350], [300, hy - 510], [180, hy - 690]]), lowB = curve([[hx + 4, hy], [676, hy - 60], [580, hy - 200], [466, hy - 350], [352, hy - 510], [236, hy - 690]]), lay2 = (a, b, k) => k < .5 ? into(a, side, seg(k, 0, .5, (v) => v * v)) : into(side, b, seg(k, .5, 1, (v) => v * (2 - v)));
  return { dur: 9.4, out: m.S.out, draw(t) { const down = seg(t, .7, 1.9), rise = seg(t, 2.0, 3.3), n = 9 * (1 - down + rise), lift = seg(t, 2.6, 3.4), more = seg(t, 3.5, 4.7), free = seg(t, 4.9, 6.0), lay = seg(t, 6.3, 8.0, (v) => v * v * (3 - 2 * v)), ey = 744 + Z - n * 25.6;
    const o = (on) => { const x = m.S.ctx; x.save(); x.setTransform(ZM, 0, 0, ZM, 640 * (1 - ZM), 480 * (1 - ZM)); x.lineCap = x.lineJoin = 'round'; on(); x.restore(); };
    m.draw({ needle: n, lift: 6, cloth() {}, fade: .01, over: lay > 0 ? () => o(() => { J.thread(lay2(lowA, lowB, lay), { col: GREY, w: 7, shade: .6 }); J.thread(lay2(heldA, heldB, lay), { shade: .6 }); }) : undefined });
    o(() => { const q = [mix(hx, 520, more), mix(mix(hy, hy - 46, lift), hy + 110, more)];
      if (rise <= 0) { const a = curve([[hx, ey], [660, 700 + Z], [560, 800 + Z], [380, 850 + Z], [130, 850 + Z], [-120, 838 + Z]]), b = curve([[hx, Math.min(hy, ey)], [690, hy + 70], [600, hy + 150], [400, hy + 176], [130, hy + 160], [-120, hy + 150]]); return J.thread(into(a, b, seg(down, .2, .85))); }
      const from = [hx, Math.min(ey, hy)]; if (lay > 0) return J.thread(curve([from, [hx + 3, mix(from[1], hy, .5)], [hx, hy]]));
      // the loop: two legs from the hole, round where it hangs on the upper thread
      const u = [q[0] - hx, q[1] - hy], l = Math.hypot(...u) || 1, nn = [-u[1] / l, u[0] / l], w = mix(9, 30, more), at = (s, k) => [hx + u[0] * s + nn[0] * w * k, hy + u[1] * s + nn[1] * w * k + 26 * more * Math.sin(Math.PI * s)], loop = curve([[hx + 4, hy], at(.35, -.7), at(.75, -1), at(.97, -.7), at(1.04, 0), at(.97, .7), at(.75, 1), at(.35, .7), [hx - 4, hy]]);
      const clip = (on) => { J.x.save(); J.x.beginPath(); J.x.rect(-200, -200, 1700, more > 0 ? 1500 : hy + 203); J.x.clip(); on(); J.x.restore(); };
      const p = free > 0 ? [mix(q[0], hx, free), mix(q[1], hy, free)] : lift > 0 ? q : [hx, hy];
      const A = curve([from, [mix(from[0], p[0], .5) + 6, mix(from[1], p[1], .5) + 10 * more], p]), B = into(curve([p, [p[0] - 24, p[1] + 34], [p[0] - 90, mix(p[1], hy + 176, .6)], [mix(p[0], 130, .55), hy + 172], [130, hy + 160], [-120, hy + 150]]), heldA, Math.max(free, 1 - lift));
      clip(() => { if (free <= 0) J.thread(loop, { col: GREY, w: 7, shade: .5 * more }); else J.thread(into(loop, lowA, free), { col: GREY, w: 7, shade: .5 }); });
      J.thread(A); J.thread(B, { shade: .4 }); });
    m.S.fade(46); } }; };
