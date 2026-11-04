// The shell's glyphs: the chevrons that fold and point, and the brand's fallback mark.

import React from 'react';

const S = (d: React.ReactNode, vb = '0 0 24 24') => (
  <svg
    viewBox={vb}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    width="1em"
    height="1em"
  >
    {d}
  </svg>
);

export const ICONS: Record<string, React.ReactNode> = {
  // A hub and its four ends: the brand's mark when the app gives no logo.
  brand: S(
    <>
      <circle cx="12" cy="12" r="3" />
      <circle cx="5" cy="5" r="2" />
      <circle cx="19" cy="5" r="2" />
      <circle cx="5" cy="19" r="2" />
      <circle cx="19" cy="19" r="2" />
      <path d="M6.5 6.5l3.4 3.4M17.5 6.5l-3.4 3.4M6.5 17.5l3.4-3.4M17.5 17.5l-3.4-3.4" />
    </>,
  ),
  'chevron.left': S(<path d="M15 6l-6 6 6 6" />),
  'chevron.right': S(<path d="M9 6l6 6-6 6" />),
  'chevron.up': S(<path d="M6 15l6-6 6 6" />),
  'chevron.down': S(<path d="M6 9l6 6 6-6" />),
  'chevrons.left': S(<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6" />),
  'chevrons.right': S(<path d="M5 6l6 6-6 6M13 6l6 6-6 6" />),
};
