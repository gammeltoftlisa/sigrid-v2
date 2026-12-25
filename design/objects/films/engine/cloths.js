// The look of a cloth, kept apart from how it moves: a clip says which cloth and how it's moved, so the same clip can be shown in another
// material. px = pixels per mm in the clip, so that the weave reads as a fine matt surface and never as a grid. Edges are clean.
export const cotton = (px) => ({ pitch: Math.max(.4, 3.4 / px), micro: .09, broad: .35, fray: 0, wrong: .9 });
// The others, after our swatches. t = thickness in mm, stiff = how wide it bends (cotton 1), wave = how much it ripples on the way.
const lining = () => ({ t: .8, stiff: .82, wave: .16, stuff: 1, micro: .10, broad: .55, fray: 0, wrong: .9 });
const leather = (px) => ({ t: 2.4, stiff: 1.3, wave: .02, stuff: 2, pitch: Math.max(1.9, 7.4 / px), micro: .3, broad: .5, fray: 0, wrong: .9 });
const wadding = () => ({ t: 9, stiff: 1.35, wave: .04, stuff: 3, micro: .5, broad: .5, fray: 0, wrong: 1, round: 7 });
const interfacing = () => ({ t: 1, stiff: 1.12, wave: .01, stuff: 4, micro: .16, broad: .25, fray: 0, wrong: .97 });
export const cloths = { cotton: (px) => ({ t: 1.6, stiff: 1, wave: .05, ...cotton(px) }), lining, leather, wadding, interfacing };
// the printed pattern: smooth white paper. Give it what is printed on it with S.print
export const paper = { t: .35, paper: true, fray: 0, wrong: .97, micro: 0 };
