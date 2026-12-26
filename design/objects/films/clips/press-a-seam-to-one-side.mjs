// 62. Opened, wrong side up, the allowances stand. The iron's tip runs along the seam and lays both the same way, all the way out to the ends. Last the right side.
import two from './join-two-pieces-along-an-edge.mjs';
export default (kind) => two(kind, { part: 'side' });
