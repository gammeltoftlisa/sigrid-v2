// V6: the seam ripper of its tile. put([x, y, h], a): the sharp notch between its two points is there, and a is where it points in the picture (degrees, against the clock).
export const ripper = async (S, { size = .6 } = {}) => { const im = new Image(); im.src = '/tools/ripper.png'; await im.decode();
  return (at, a) => { const x = S.ctx, [X, Y] = S.at(...at), k = size * 1280 / S.view.mm; x.save(); x.translate(X, Y); x.rotate((22 - a) * Math.PI / 180); x.scale(k, k); x.translate(-138.5, -45.5); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 160, 120); x.restore(); }; };
