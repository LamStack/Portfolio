/**
 * The square grid shared by the particle name, the travelling dot and the
 * bio's background, so all three read as the same dot-matrix.
 * Returns device-pixel values for the given type size and pixel ratio.
 */
export function particleGrid(fontSize: number, dpr: number) {
  const gapCss = Math.min(3.6, Math.max(1.6, fontSize / 42));
  const gap = Math.max(3, Math.round(gapCss * dpr));
  const size = Math.max(2, Math.round(gap * 0.7));
  return { gap, size, threshold: fontSize < 90 ? 70 : 110 };
}

export const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);
