// 61. Opened, wrong side up, the allowances stand. The iron's tip runs along the seam and lays one each way, all the way out to the ends. Last the right side: smooth, only the seam line.
import two from './join-two-pieces-along-an-edge.mjs';
export default (kind) => two(kind, { part: 'press' });
