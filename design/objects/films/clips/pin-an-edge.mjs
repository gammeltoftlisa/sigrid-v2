// 34. Two layers, edges level. Pins go in across the edge: the two ends, the middle, then between them, 5 cm apart. Sewn, each one drawn out just before the foot reaches it.
import two from './join-two-pieces-along-an-edge.mjs';
export default (kind) => two(kind, { part: 'pin' });
