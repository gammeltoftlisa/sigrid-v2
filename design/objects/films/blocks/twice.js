// What it should look like: the fault, dissolved into the right way, twice. 0 is the fault, 1 is right; it ends on right.
import { seg } from '../engine/engine.js';
export const DUR = 8.2, twice = (t) => seg(t, 1.1, 2.3) - seg(t, 3.7, 4.5) + seg(t, 5.4, 6.6);
