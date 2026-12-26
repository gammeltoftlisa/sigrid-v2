// 55. Backstitch: the needle goes down where the last stitch ended and comes up one stitch ahead. The row is whole.
import run from './sew-a-running-stitch.mjs';
export default async (kind = 'cotton') => run(kind, true);
