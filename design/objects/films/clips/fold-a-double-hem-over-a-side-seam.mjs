// The same clip where the side seam is already sewn, as when a finished garment is hemmed.
import hem from './fold-a-double-hem.mjs';
export default (kind) => hem(kind, { seam: true });
