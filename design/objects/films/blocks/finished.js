// The end of a film that makes several things: the camera draws back from the last one, and the others are laid beside it, so that everything the step gives lies there together.
// turn: where the light leans while something is turned over, [x, y, from, to] with from–to in u, so its underside never goes black.
// table({ from, to, lay, turn }) → { out, draw(u) }: from, to: the view { mm, cx, cy } at the start and at the end; lay(S, u): draws the pieces, u 0–1 how far they have come. The first picture is the last scene's own last.
import { Studio, mix, cl } from '../engine/engine.js'; import { VIEW } from './toiletry-bag.js';
export const table = ({ from, to, lay, turn }) => { const S = new Studio({ ...from, ...VIEW, kz: 1, at: [to.cx, to.cy / VIEW.ky, 0], reach: to.mm * .72, soft: 40 }), put = lay(S);
  return { out: S.out, draw(u) { for (const k of ['mm', 'cx', 'cy']) S.view[k] = mix(from[k], to[k], u); if (turn) { const b = Math.sin(Math.PI * cl((u - turn[2]) / (turn[3] - turn[2]))); S.view.light = [mix(-.5, turn[0], b), mix(.42, turn[1], b), .95]; S.sun(); } S.begin(); S.ctx.clearRect(0, 0, 1280, 960); put(u); S.render(); S.flush(); S.fade(20); return S.out; } }; };
