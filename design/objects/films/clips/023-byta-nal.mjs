// 23. Byta nål: the screw is loosened, the worn needle comes down; the new one shows its flat side, turns it to the back and goes up until it stops; the screw is tightened.
import { seg, mix, hand } from '../engine/engine.js'; import { Ink } from '../blocks/ink.js'; import { needle, bar } from '../blocks/parts.js';
export default async () => { const I = new Ink(), X = 590, YB = 330, IN = YB - 128 + 14; return { dur: 9.6, out: I.out, draw(t) { I.begin();
  const loose = seg(t, .7, 1.7), tight = seg(t, 7.1, 8.1), down = seg(t, 1.6, 2.8, (v) => v * v * (3 - 2 * v)), come = seg(t, 2.9, 4.1), turn = seg(t, 4.3, 5.4), up = seg(t, 5.5, 6.9);
  const old = [X - 60 * down * down, IN + 900 * down], ny = mix(mix(1050, YB + 40, come), IN, up), nx = mix(X + 90 * (1 - come), X, come), pic = () => { if (down < 1) needle(I, old[0], old[1], { bend: 26 }); if (come > 0) needle(I, nx, ny, { turn: .5 * (1 - turn) }); };
  pic(); bar(I, X, YB, { screw: -1.5 * loose + 1.5 * tight, out: 16 * (loose - tight), inside: pic }); I.fade(0, 46, 0, 46); } }; };
