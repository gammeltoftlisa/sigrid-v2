// 70. The edge is folded up a little and pressed, then once more and pressed, so that the raw edge is inside. Then pinned across the fold.
import { hem } from '../blocks/hem.js';
export default (kind, o) => hem(kind, { folds: [12, 30], ...o });
