// 91. A strip cut on the bias. Folded in half, pressed and opened; both edges in to the middle, pressed, and folded again. Its slanting end shows four layers, with the raw edges inside.
import strip from './fold-and-sew-a-strap.mjs';
export default (kind) => strip(kind, { bias: true });
