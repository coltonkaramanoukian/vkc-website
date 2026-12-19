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

export function attachReelFocus({
  doc,
  win,
  ScrollTrigger,
  lenis,
}: {
  doc: Document;
  win: Window & typeof globalThis;
  ScrollTrigger: { getAll: () => any[] };
  lenis: { scrollTo: (arg0: number, arg1: { duration: number }) => void };
}): () => void {
  const section = doc.querySelector("#fill");
  const reel = doc.querySelector("#fill .reel");
  const trigger = ScrollTrigger.getAll().find((t) => t.trigger === section);

  const handler = (event: unknown) => {
    if (!win.matchMedia("(min-width: 900px)").matches) return;
    const e = event as { target: Element };
    const card = e.target.closest("#fill .reel-card");
    if (!card) return;
    if (!section || !reel || !trigger) return;

    const rect = card.getBoundingClientRect();
    const result = reelFocusScrollY({
      start: trigger.start,
      scrollY: win.scrollY,
      distance: reel.scrollWidth - win.innerWidth,
      cardLeft: rect.left,
      cardRight: rect.right,
      viewportWidth: win.innerWidth,
      margin: 24,
    });

    if (result !== null) {
      lenis.scrollTo(result, { duration: 0.6 });
    }
  };

  doc.addEventListener("focusin", handler);
  return () => doc.removeEventListener("focusin", handler);
}
