export function reelFocusScrollY(a: {
  start: number;
  scrollY: number;
  distance: number;
  cardLeft: number;
  cardRight: number;
  viewportWidth: number;
  margin: number;
}): number | null {
  const clamp = (n: number) => Math.min(a.distance, Math.max(0, n));
  if (a.cardLeft >= a.margin && a.cardRight <= a.viewportWidth - a.margin) return null;
  const pan = clamp(a.scrollY - a.start);
  const next =
    a.cardRight > a.viewportWidth - a.margin
      ? a.cardRight + pan - (a.viewportWidth - a.margin)
      : a.cardLeft + pan - a.margin;
  return a.start + clamp(next);
}
