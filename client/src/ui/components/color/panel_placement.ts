// Where a floating panel goes beside its anchor (from xdesigner's panelPlacement.ts).
export type Anchor = { left: number; top: number; right: number; bottom: number };

const GAP = 18;
const MARGIN = 8;

interface Opts {
  win?: Window;
  vertical?: boolean;
}

// Sides in order: left, right, top, bottom. `vertical` (narrow pop-out
// windows) skips the sides and tries top, then bottom.
export function placeBeside(
  a: Anchor,
  w: number,
  h: number,
  opts: Opts = {},
): { left: number; top: number } {
  const win = opts.win ?? window;
  const vw = win.innerWidth,
    vh = win.innerHeight;
  const clampX = (x: number) => Math.max(MARGIN, Math.min(x, vw - w - MARGIN));
  const clampY = (y: number) => Math.max(MARGIN, Math.min(y, vh - h - MARGIN));

  if (!opts.vertical) {
    const leftX = a.left - GAP - w;
    if (leftX >= MARGIN) return { left: leftX, top: clampY(a.top) };

    const rightX = a.right + GAP;
    if (rightX + w <= vw - MARGIN) return { left: rightX, top: clampY(a.top) };
  }

  const topY = a.top - GAP - h;
  if (topY >= MARGIN) return { left: clampX(a.left), top: topY };

  return { left: clampX(a.left), top: clampY(a.bottom + GAP) };
}

export const windowOf = (container?: HTMLElement | null): Window =>
  container?.ownerDocument.defaultView ?? window;
