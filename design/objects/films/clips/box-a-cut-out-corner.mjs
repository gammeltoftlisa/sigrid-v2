// 160. The corner of a bag, inside out, with a square cut out of it. It is pulled open the other way till its two short edges meet, pinned, and sewn straight across 6 mm from the edge. Turned out, the bag has a bottom.
import box from './box-a-corner.mjs';
export default (kind) => box(kind, { notch: true });
