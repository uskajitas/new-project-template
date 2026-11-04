// Only one tooltip is open at a time: opening one closes the one before.
let closeOpen: (() => void) | null = null;

export function claimTooltip(close: () => void): void {
  if (closeOpen && closeOpen !== close) closeOpen();
  closeOpen = close;
}

export function releaseTooltip(close: () => void): void {
  if (closeOpen === close) closeOpen = null;
}
