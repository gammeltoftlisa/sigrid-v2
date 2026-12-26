// 28. Byta pressarfot: the lever behind the holder is pressed and the foot falls; the new one is laid with its pin under the slot; the holder comes down and clicks on.
import { seg, mix } from '../engine/engine.js'; import machine from '../blocks/machine.js';
export default async () => { const m = await machine({ zoom: .92, up: 8, left: -4, also: 'zip' });
  return { dur: 9.2, out: m.S.out, draw(t) { const press = seg(t, .8, 1.3) - seg(t, 1.9, 2.4), fall = seg(t, 1.3, 1.62, (v) => v * v), away = seg(t, 2.2, 3.5), come = seg(t, 3.4, 4.8), down = seg(t, 5.2, 6.3), click = seg(t, 6.25, 6.4), up = seg(t, 7.0, 7.9), HI = 7, lift = mix(HI, mix(.7, 0, click), down) + HI * up, shoes = [];
    if (away < 1) shoes.push({ k: 'own', x: -60 * away, h: HI * (1 - fall) }); if (come > 0) shoes.push({ k: 'zip', x: 60 * (1 - come), h: up > 0 ? lift : 0 });
    m.draw({ needle: 13, lift, cloth() {}, shoes, lever: press }); } }; };
