// 156. A strip lies with its wrong side up. It is folded in half along its length, wrong sides together, and pressed from end to end and back: a sharp fold on one side, the two raw edges level on the other.
import strip from './fold-and-sew-a-strap.mjs';
export default (kind) => strip(kind, { half: true });
