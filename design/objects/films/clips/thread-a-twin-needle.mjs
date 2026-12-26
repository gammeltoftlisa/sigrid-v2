// 31. Trä en tvillingnål: two threads from two spools, one on each side of the tension disc, each into its own needle.
import { seg, mix } from '../engine/engine.js'; import { Ink, GREY, curve, into, upTo } from '../blocks/ink.js'; import { head, SMALL, VIEW, lever, point, way, grow } from '../blocks/head.js'; import { twin, bar } from '../blocks/parts.js'; import { scenes } from '../blocks/scenes.js'; import { hook } from './thread-the-machine.mjs';
export default async () => { const I = new Ink(), J = new Ink(), A = way({ o: -10, from: 930, eye: -13 }), B = way({ o: 10, from: 1130, eye: 13 }), G2 = { col: GREY };
  const wide = (t) => { I.begin(); const a = 6 * seg(t, .7, 3), b = 6 * seg(t, 1.9, 4.2); I.at(...VIEW, () => { head(I, { second: true, two: true, spin: -.4 * (a + b) }); grow(I, B.slice(0, 4), b, G2); grow(I, A.slice(0, 4), a); lever(I); point(I, true); grow(I, B.slice(4), b - 4, G2); grow(I, A.slice(4), a - 4); }, SMALL); I.fade(46, 0, 46, 40); return I.out; };
  const X = 600, YB = 330, IN = YB - 114, EY = IN + 540;
  const near = (t) => { J.begin(); const P = [[-1, 5.0, undefined], [1, 6.6, G2]], n = () => twin(J, X, IN);
    P.forEach(([s, t0, o]) => { const th = seg(t, t0 + .75, t0 + 1.6), e = [X + 42 * s, EY]; if (th > 0) J.thread(upTo(curve([e, [e[0] + 44 * s, EY + 24], [e[0] + 130 * s, EY + 74], [e[0] + 290 * s, EY + 100]]), th), o); });
    n(); bar(J, X, YB, { inside: n });
    P.forEach(([s, t0, o]) => { const to = seg(t, t0, t0 + .8), taut = seg(t, t0 + 1.5, t0 + 2), G = [X + (s < 0 ? -66 : 66), YB + 4], E = [X + 42 * s, EY], end = [mix(E[0] + 170 * s, E[0], to), mix(EY + 60, EY, to)]; J.thread([[X + s * 70, -10], [X + s * 68, 150], G], o); J.thread(into(curve([G, [G[0] + 40 * s, 460], [E[0] + (130 - 60 * to) * s, 610], [E[0] + (200 - 140 * to) * s, 740], end]), curve([G, [G[0] + (E[0] - G[0]) * .4, 480], [G[0] + (E[0] - G[0]) * .7, 620], E]), taut), o); hook(J, X + 66 * s, YB + 2, -s); });
    J.fade(0, 46, 0, 30); return J.out; };
  const all = scenes([[wide], [near, 4.45, 4.95]]); return { dur: 9.8, out: all.out, draw: (t) => all.draw(t) }; };
