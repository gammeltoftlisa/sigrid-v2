// 69. The edge is already sewn with zigzag. It is folded up once, to the line, pressed all the way along, and pinned across the fold from the middle out.
import { hem } from '../blocks/hem.js';
export default (kind, o) => hem(kind, { folds: [30], ...o });
