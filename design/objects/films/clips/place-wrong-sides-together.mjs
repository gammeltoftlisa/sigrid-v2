// 33. The same turning as clip 32, but both pieces start wrong side up: the wrong sides meet and the right side shows.
import pair from './place-right-sides-together.mjs';
export default async (kind = 'cotton') => pair(kind, true);
