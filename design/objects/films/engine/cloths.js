// The look of a cloth, kept apart from how it moves: a clip says which cloth and how it's moved, so the same clip can be shown in another
// material. px = pixels per mm in the clip, so that the weave reads as a fine matt surface and never as a grid. Edges are clean.
export const cotton = (px) => ({ pitch: Math.max(.4, 3.4 / px), micro: .09, broad: .35, fray: 0, wrong: .9 });
