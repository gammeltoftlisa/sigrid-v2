// 132. The hem is folded, pressed and pinned. It is sewn close to its inner fold, each pin out just before the needle. Then the right side: one even row along the edge.
import { hem } from '../blocks/hem.js';
export default (kind) => hem(kind, { folds: [12, 30], sew: true });
