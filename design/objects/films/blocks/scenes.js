// Several scenes in one clip, dissolved into each other: scenes([[draw], [draw, from, to] …]) → { out, draw(t) }. A draw(t) gives its canvas; from–to is when it takes over.
import { seg, W, H } from '../engine/engine.js';
export const scenes = (list) => { const out = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = out.getContext('2d', { willReadFrequently: true });
  return { out, draw(t) { let n = 0; list.forEach(([, a = -1], i) => { if (t > a) n = i; }); const [now, a = -1e9, b = -1e9] = list[n], k = t >= b ? 1 : seg(t, a, b); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    if (k < 1) { g.globalAlpha = 1 - k; g.drawImage(list[n - 1][0](t), 0, 0); } g.globalAlpha = k; g.drawImage(now(t), 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }; };
