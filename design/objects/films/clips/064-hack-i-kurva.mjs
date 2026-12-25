// 64. An inward curve, as in a neckline. Straight snips towards the seam, stopping just before it. The allowance is folded back: the snips open, and turned out the curve lies smooth.
import { curved } from '../blocks/curved.js';
export default async (kind = 'cotton') => curved(kind, { inward: true, dur: 9.2, FROM: 1.05, each: .62, FOLD: 5.15, TURN: 7.2 });
