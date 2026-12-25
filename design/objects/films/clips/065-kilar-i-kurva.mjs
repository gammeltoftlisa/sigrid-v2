// 65. An outward curve. Small wedges are cut out of the allowance. It is folded back: the edges meet where the wedges were, and turned out the curve lies smooth.
import { curved } from '../blocks/curved.js';
export default async (kind = 'cotton') => curved(kind, { inward: false, dur: 9.8, FROM: 1.05, each: .4, FOLD: 6.1, TURN: 8.05 });
