import 'server-only'

import type { GarmentGuide } from './types'

/**
 * The sewing guides: every instruction and measurement of what Sigrid sells. Server only, so they
 * never reach the browser's JavaScript; pages read them through /api/garments/[id]/guide, which
 * checks the purchase. After changing a guide, run `npm run guide-outline`.
 */
export const garmentGuides: GarmentGuide[] = [
  {
    // Based on Tilda's free Windy Days toiletry bag pattern; the steps are written for Sigrid
    garmentId: 'toiletry-bag',
    keepSections: true,
    // Nothing to print: every piece is a rectangle, measured and drawn straight on the fabric
    pieces: [],
    parts: [
      { id: 'bag', name: 'Bag' },
      { id: 'outer', name: 'Outer' },
      { id: 'lining', name: 'Lining' },
      { id: 'wadding', name: 'Wadding' },
      { id: 'tabs', name: 'Tabs' },
      { id: 'binding', name: 'Binding' },
    ],
    values: {
      S: { size: 'Small', outer: '24.1 × 16.5 cm', outerHeight: '16.5 cm', outerWidth: '24.1 cm', lining: '25.5 × 33 cm', liningWidth: '25.5 cm', liningHeight: '33 cm', joined: '24.1 × 31.8 cm', joinedWidth: '24.1 cm', joinedHeight: '31.8 cm', binding: '51 cm', short: '9 cm', corner: '7.6 cm', zip: '21.6 cm', notch: '3.8 cm', notchTall: '6.4 cm', band: '5.1 cm' },
      M: { size: 'Medium', outer: '31.8 × 21.6 cm', outerHeight: '21.6 cm', outerWidth: '31.8 cm', lining: '33 × 43.2 cm', liningWidth: '33 cm', liningHeight: '43.2 cm', joined: '31.8 × 42 cm', joinedWidth: '31.8 cm', joinedHeight: '42 cm', binding: '63.5 cm', short: '11.4 cm', corner: '10.1 cm', zip: '29.2 cm', notch: '5.1 cm', notchTall: '9 cm', band: '6.4 cm' },
      L: { size: 'Large', outer: '47 × 31.8 cm', outerHeight: '31.8 cm', outerWidth: '47 cm', lining: '48.2 × 63.5 cm', liningWidth: '48.2 cm', liningHeight: '63.5 cm', joined: '47 × 62.2 cm', joinedWidth: '47 cm', joinedHeight: '62.2 cm', binding: '95 cm', short: '16.5 cm', corner: '15.2 cm', zip: '44.4 cm', notch: '7.6 cm', notchTall: '14 cm', band: '9 cm' },
    },
    // The ids start at 2: there was a paper piece to cut out first. 23–25 came later, when cutting was split up, and 26 when the corners were
    steps: [
      // Nothing is printed, so each kind of piece is measured and cut in a step of its own, in the order they're used
      { id: 2, group: 'Cut', action: 'cut', tool: 'scissors', title: 'Cut the outer pieces', instruction: 'Fold the outer fabric in half, right sides together (the printed sides facing).\nDraw one rectangle, **{outer}**.\nCut through both layers, so you get two pieces.', measurement: '{outer}', tip: 'If the print has a direction, draw the rectangle the right way up.', films: ['toiletry-bag/cut-the-outer-pieces'], rows: [0, 2.9, 7.4], measures: [
        { text: '{outerHeight}', from: [125, 258], to: [125, 685], at: [4.3, 7.4], label: 'cloth' },
        { text: '{outerWidth}', from: [151, 720], to: [934, 720], at: [5.4, 7.4] },
      ], leaves: ['outer'] },
      { id: 3, group: 'Cut', action: 'cut', tool: 'scissors', title: 'Cut the lining', instruction: 'Lay the lining fabric wrong side up (the side without the print).\nDraw one rectangle, **{lining}**.\nCut along the lines.', measurement: '{lining}', tip: 'It’s a little bigger than the outer piece on purpose. You trim it later.', films: ['toiletry-bag/cut-the-lining'], rows: [0, 1, 4.6], measures: [
        { text: '{liningWidth}', from: [125, 224], to: [125, 741], at: [2.1, 4.6], label: 'cloth' },
        { text: '{liningHeight}', from: [151, 772], to: [988, 772], at: [2.9, 4.6] },
      ], leaves: ['lining'] },
      { id: 23, group: 'Cut', action: 'cut', tool: 'scissors', title: 'Cut the wadding', instruction: 'Lay the wadding flat.\nDraw one rectangle, **{lining}**, the same size as the lining.\nCut along the lines.', measurement: '{lining}', films: ['toiletry-bag/cut-the-wadding'], rows: [0, 1, 4.6], measures: [
        { text: '{liningWidth}', from: [125, 208], to: [125, 726], at: [2.1, 4.6], label: 'cloth' },
        { text: '{liningHeight}', from: [151, 768], to: [988, 768], at: [2.9, 4.6] },
      ], leaves: ['wadding'] },
      { id: 24, group: 'Cut', action: 'cut', tool: 'scissors', title: 'Cut the tabs', instruction: 'Fold the tab fabric in half, right sides together.\nDraw one rectangle, **6.4 × 7.6 cm**.\nCut through both layers, so you get two pieces.', measurement: '6.4 × 7.6 cm', films: ['toiletry-bag/cut-the-tabs'], rows: [0, 2.7, 6.4], measures: [
        { text: '7.6 cm', from: [221, 234], to: [221, 676], at: [3.8, 6.4], label: 'cloth' },
        { text: '6.4 cm', from: [247, 735], to: [712, 735], at: [4.8, 6.4] },
      ], leaves: ['tabs'] },
      { id: 25, group: 'Cut', action: 'cut', tool: 'scissors', title: 'Cut the binding', instruction: 'Lay the binding fabric wrong side up.\nDraw one long strip, **5.7 × {binding}**.\nCut along the lines.', measurement: '5.7 × {binding}', tip: 'Leave it in one piece. You divide it when you sew it on.', films: ['toiletry-bag/cut-the-binding'], rows: [0, 0.8, 4], measures: [
        { text: '5.7 cm', from: [42, 440], to: [42, 515], at: [1.8, 4], label: 'below' },
        { text: '{binding}', from: [68, 595], to: [1110, 595], at: [2.6, 4] },
      ], leaves: ['binding'] },
      { id: 4, group: 'Quilt the body', action: 'sew', tool: 'needle', title: 'Join the outer pieces', instruction: 'Turn one outer piece upside down.\nLay it on the other, right sides together.\nSew along one **{outerWidth}** edge, **6 mm** from the edge.\nGo back and forth at both ends, so the thread holds.', measurement: '6 mm seam', tip: 'No direction in the print? Then you don’t need to turn the piece.', films: ['toiletry-bag/join-the-outer-pieces'], rows: [0, 3.5, 11.8, 19.8], measures: [
        { text: '6 mm', from: [1065, 694], to: [1065, 709], at: [13.2, 18], label: 'right' },
      ], uses: ['outer'], leaves: ['outer'] },
      { id: 5, group: 'Quilt the body', action: 'press', tool: 'iron', title: 'Press the seam open', instruction: 'Open the pieces out, wrong side up (the side without the print).\nPress the seam open, then the whole piece.\nCheck the size: **{joined}**.', measurement: '{joined}', tip: 'A few millimetres off is fine.', films: ['toiletry-bag/press-the-seam-open'], rows: [0, 4.5, 13.8], measures: [
        { text: '{joinedHeight}', from: [311, 168], to: [311, 798], at: [14.8, 16.8] },
        { text: '{joinedWidth}', from: [346, 832], to: [936, 832], at: [14.8, 16.8] },
      ], uses: ['outer'], leaves: ['outer'] },
      { id: 6, group: 'Quilt the body', action: 'cut', tool: 'scissors', title: 'Cut the side notches', instruction: 'Lay the piece flat, with the seam across the middle.\nMark a notch **{band}** from the top and bottom edge, on both long sides.\nDraw them **{notchTall}** tall and **{notch}** deep.\nCut the notches out.', measurement: '{notch} deep', tip: 'The seam should sit halfway between the two notches.', films: ['toiletry-bag/cut-the-side-notches'], rows: [0, 0.7, 2.2, 9.1], measures: [
        // Each comes with the chalk line it's for, never more than two at once, and all are gone when the scissors come
        { text: '{band}', from: [305, 700], to: [305, 796], at: [1.4, 4.2] },
        { text: '{notchTall}', from: [305, 567], to: [305, 700], at: [2.4, 5.5] },
        { text: '{band}', from: [305, 171], to: [305, 264], at: [4.3, 7.6] },
        { text: '{notch}', from: [841, 828], to: [936, 828], at: [5.7, 9.1] },
      ], uses: ['outer'], leaves: ['outer'] },
      { id: 7, group: 'Quilt the body', action: 'pin', tool: 'pins', title: 'Layer the quilt sandwich', instruction: 'Lay the lining right side down.\nLay the wadding on top.\nLay the outer piece in the middle, right side up.\nPin through all three layers, every **10 cm**.', tip: 'Smooth each layer from the middle before you add the next.', films: ['toiletry-bag/layer-the-sandwich'], rows: [0, 0.8, 3.7, 7], measures: [
        { text: '10 cm', from: [275, 326], to: [275, 494], at: [11.9, 16.5] },
      ], uses: ['outer', 'lining', 'wadding'], leaves: ['bag'] },
      { id: 8, group: 'Quilt the body', action: 'sew', tool: 'needle', title: 'Quilt the layers', instruction: 'Sew a straight line down the middle, across the seam.\nSew more lines, about **3 cm** apart, out to each side.\nTake the pins out as you reach them.', measurement: 'Lines about 3 cm apart', tip: 'Use a slightly longer stitch, so the layers don’t shift.', films: ['toiletry-bag/quilt-the-layers'], rows: [0, 11, 14], measures: [
        { text: '3 cm', from: [640, 862], to: [700, 862], at: [11.6, 14.2] },
      ], uses: ['bag'], leaves: ['bag'] },
      { id: 9, group: 'Quilt the body', action: 'cut', tool: 'scissors', title: 'Trim the edges', instruction: 'Cut the wadding and lining level with the outer piece, notches too.', tip: 'Cut with the outer side up, so you can see its edge.', films: ['toiletry-bag/trim-the-edges'], uses: ['bag'], leaves: ['bag'] },
      { id: 10, group: 'Put in the zip', action: 'sew', tool: 'zip-foot', title: 'Sew on the first side of the zip', instruction: 'Change to the **zip foot**.\nLay the **{zip}** zip along the top edge, **right side down**.\nPin it, then sew close to the teeth, back and forth at both ends.\nHalfway, stop with the needle down and slide the pull past the foot.', measurement: 'Zip {zip}', films: ['toiletry-bag/sew-the-first-side-of-the-zip'], rows: [0, 0.6, 2.6, 13.5], uses: ['bag'], leaves: ['bag'] },
      { id: 11, group: 'Put in the zip', action: 'sew', tool: 'zip-foot', title: 'Sew on the second side', instruction: 'Open the zip a little, then fold the piece in half, right sides together.\nTurn it over, so the **zip lies on top**.\nPin the free side of the zip to the edge under it.\nSew close to the teeth, the same way as the first side.', tip: 'It should look like a tube now, with the lining on the outside.', films: ['toiletry-bag/sew-the-other-side-of-the-zip'], rows: [0, 4.3, 6.6, 10.4], uses: ['bag'], leaves: ['bag'] },
      { id: 12, group: 'Put in the zip', action: 'prepare', title: 'Turn it right side out', instruction: 'Turn the bag through the open zip, so the outer fabric faces out.', films: ['toiletry-bag/turn-the-tube'], uses: ['bag'], leaves: ['bag'] },
      { id: 13, group: 'Make the tabs', action: 'fold', tool: 'iron', title: 'Fold the tabs', instruction: 'Fold both long sides of each tab to the middle, **3.2 cm** wide, and press.\nFold each one in half along its length, **1.6 cm** wide, and press.', measurement: 'About 1.6 cm wide', films: ['toiletry-bag/fold-the-tabs'], rows: [0, 8.5], measures: [{ text: '3.2 cm', from: [95, 410], to: [95, 575], at: [3, 4.6], label: 'below' }, { text: '1.6 cm', from: [95, 391], to: [95, 490], at: [11.1, 12.6], label: 'below' }], uses: ['tabs'], leaves: ['tabs'] },
      { id: 14, group: 'Make the tabs', action: 'sew', tool: 'needle', title: 'Sew the tabs', instruction: 'Change back to the standard foot.\nSew along the open long side of each tab, **3 mm** from the edge, through all the layers.\nFold each tab in half into a loop.', measurement: '3 mm from the edge', tip: 'The stitches show on both sides. That’s right.', films: ['toiletry-bag/sew-the-tabs'], rows: [0, 0.5, 9.8], measures: [{ text: '3 mm', from: [85, 398], to: [85, 408], at: [1.2, 3.6], label: 'below' }], uses: ['tabs'], leaves: ['tabs'] },
      { id: 15, group: 'Make the tabs', action: 'attach', tool: 'needle', title: 'Attach the tabs', instruction: 'Lay a tab over each end of the zip, the loop pointing in.\nLine up its raw ends with the edge.\nFold the bottom layer out of the way.\nSew across the raw ends, **6 mm** in, through the **top layer only**.', measurement: '6 mm seam', tip: 'If you sew through both layers, you close the end of the bag.', films: ['toiletry-bag/attach-the-tabs'], rows: [0, 1.8, 3.5, 4.9], measures: [{ text: '6 mm', from: [1016, 566], to: [1032, 566], at: [6.6, 9] }], uses: ['bag', 'tabs'], leaves: ['bag'] },
      { id: 16, group: 'Make the tabs', action: 'prepare', title: 'Turn it wrong side out', instruction: 'Turn the bag again, so the lining faces out.', tip: 'The tabs are inside now. That’s right.', films: ['toiletry-bag/turn-it-wrong-side-out'], uses: ['bag'], leaves: ['bag'] },
      { id: 17, group: 'Bind and shape', action: 'press', tool: 'iron', title: 'Press the binding', instruction: 'Fold the strip in half along its length, wrong sides together.\nPress it from end to end.\nCheck the width: about **2.9 cm**.', measurement: 'About 2.9 cm wide', films: ['toiletry-bag/press-the-binding'], rows: [0, 3.6, 10.4], measures: [
        { text: '2.9 cm', from: [55, 496], to: [55, 536], at: [11, 12.3], label: 'below' },
      ], uses: ['binding'], leaves: ['binding'] },
      { id: 18, group: 'Bind and shape', action: 'sew', tool: 'needle', title: 'Bind the short sides', instruction: 'Open the zip **halfway**.\nLay the strip along each short side and cut it level, **{short}**.\nPin both pieces, raw edges together.\nSew **6 mm** from the edge, through both sides of the bag.', measurement: '{short}', tip: 'Save the rest of the strip. It becomes four pieces for the corners.', films: ['toiletry-bag/bind-the-short-sides'], rows: [0, 1.8, 13.5, 16], measures: [{ text: '{short}', from: [1060, 272], to: [1060, 546], at: [3.2, 5], label: 'right' }, { text: '{short}', from: [240, 272], to: [240, 546], at: [9.8, 11] }, { text: '6 mm', from: [1056, 660], to: [1074, 660], at: [17.2, 20] }], uses: ['bag', 'binding'], leaves: ['bag', 'binding'], names: { binding: 'Corner strip' } },
      { id: 19, group: 'Bind and shape', action: 'sew', tool: 'hand-needle', title: 'Stitch the binding by hand', instruction: 'Fold the binding over the raw edge, so it covers the seam.\nSew it down by hand, with a small stitch every **5 mm**.\nDo the same on the other short side.', tip: 'Catch only the binding and the lining, so nothing shows on the outside.', films: ['toiletry-bag/stitch-the-binding-by-hand'], rows: [0, 6.8, 20], uses: ['bag'], leaves: ['bag'] },
      { id: 20, group: 'Bind and shape', action: 'sew', tool: 'needle', title: 'Box the corners', instruction: 'Open each corner, so its two short edges meet.\nPin all four corners.\nSew straight across each one, **6 mm** from the edge.', measurement: '6 mm seam', tip: 'One edge is a little longer because of the zip. Line up the ends and sew.', films: ['toiletry-bag/box-the-corners'], rows: [0, 4, 10], uses: ['bag'], leaves: ['bag'] },
      { id: 21, group: 'Bind and shape', action: 'sew', tool: 'needle', title: 'Bind the corners', instruction: 'Cut the corner strip into four pieces, **{corner}** each.\nTurn in **6 mm** at both ends of each piece.\nPin one along each corner seam, raw edges together.\nSew them on along the corner seam.', measurement: '{corner}', tip: 'The layers are thick here. Use a size 90 or 100 needle.', films: ['toiletry-bag/bind-the-corners'], rows: [0, 9, 10.2, 19], measures: [{ text: '{corner}', from: [8, 770], to: [269, 770], at: [2.4, 4.4] }], uses: ['bag', 'binding'], leaves: ['bag'] },
      { id: 26, group: 'Bind and shape', action: 'sew', tool: 'hand-needle', title: 'Stitch the corners by hand', instruction: 'Fold the binding over the raw edge, so it covers the seam.\nSew it down by hand, as on the short sides.\nDo the same on the other three corners.', films: ['toiletry-bag/stitch-the-corners-by-hand'], rows: [0, 4.5, 17], uses: ['bag'], leaves: ['bag'] },
      { id: 22, group: 'Finish', action: 'press', tool: 'iron', title: 'Turn and press', instruction: 'Turn the bag right side out through the zip.\nClose the zip.\nPull the tabs out, and press them down.\nPress the bag into shape.', tip: 'Use a cloth between the iron and the zip, so the teeth don’t melt.', films: ['toiletry-bag/turn-and-press'], rows: [0, 14, 15.6, 17.4], uses: ['bag'], leaves: ['bag'] },
    ],
  },
]

export const findGuide = (garmentId: string) => garmentGuides.find((g) => g.garmentId === garmentId) ?? null
