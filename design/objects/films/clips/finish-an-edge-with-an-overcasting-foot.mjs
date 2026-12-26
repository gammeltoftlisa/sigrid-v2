// 45. One layer, along its raw edge, with the overlock foot: the edge runs along the foot's guide and the stitches close round it, from end to end.
import edge from './zigzag-a-raw-edge.mjs';
export default (kind) => edge(kind, { close: 'finish-an-edge-with-an-overcasting-foot-close' });
