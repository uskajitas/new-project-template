import React from 'react';

// One icon per tool, by its icon key.
const S = (d: React.ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {d}
  </svg>
);
export const TOOL_ART: Record<string, React.ReactNode> = {
  workbench: S(
    <>
      <rect x="3" y="8" width="18" height="12" rx="2" />
      <path d="M8 8V6a2 2 0 012-2h4a2 2 0 012 2v2M3 13h18M10 13v2h4v-2" />
    </>,
  ),
  web: S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" />
    </>,
  ),
  runtimes: S(
    <path d="M8 4c-2 0-2 1.5-2 3v2c0 1.5-1 3-2 3 1 0 2 1.5 2 3v2c0 1.5 0 3 2 3M16 4c2 0 2 1.5 2 3v2c0 1.5 1 3 2 3-1 0-2 1.5-2 3v2c0 1.5 0 3-2 3" />,
  ),
  git: S(
    <>
      <circle cx="6" cy="6" r="2" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="9" r="2" />
      <path d="M6 8v8M18 11c0 4-6 3-10 5" />
    </>,
  ),
  deploy: S(
    <>
      <path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2" />
      <path d="M9 12l3 3M14.5 4.5C17 3 21 3 21 3s0 4-1.5 6.5L13 16l-4-4z" />
      <circle cx="15.5" cy="8.5" r="1.3" />
    </>,
  ),
  newproject: S(
    <>
      <path d="M3 6h6l2 2h10v11H3z" />
      <path d="M12 11v5M9.5 13.5h5" />
    </>,
  ),
  ugen3d: S(
    <>
      <path d="M12 2l9 5v10l-9 5-9-5V7z" />
      <path d="M12 12l9-5M12 12v10M12 12L3 7" />
    </>,
  ),
  ugenvid: S(
    <>
      <path d="M3 10h18v10H3z" />
      <path d="M3 10l1.4-5.5h17L20 10M8.6 4.5L7 10M14.2 4.5L12.6 10" />
      <path d="M10.5 13v4.2l3.6-2.1z" />
    </>,
  ),
  ugen2d: S(
    <>
      <circle cx="9" cy="7" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6 1.3 0 2.5.4 3.4 1.1" />
      <path d="M14 20l1-3 5-5 2 2-5 5z" />
    </>,
  ),
  imagegen: S(
    <>
      <rect x="3" y="5" width="14" height="14" rx="2" />
      <circle cx="8" cy="10" r="1.6" />
      <path d="M17 15l-4-4-7 8" />
      <path d="M19.5 2.5l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z" />
    </>,
  ),
  localllm: S(
    <>
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" />
    </>,
  ),
  gpu: S(
    <>
      <rect x="2" y="7" width="18" height="10" rx="1.5" />
      <circle cx="8" cy="12" r="2.5" />
      <circle cx="14.5" cy="12" r="2.5" />
      <path d="M20 10h2M20 14h2M5 17v3" />
    </>,
  ),
  ffmpeg: S(
    <>
      <rect x="4" y="3" width="16" height="18" rx="1.5" />
      <path d="M8 3v18M16 3v18M4 7.5h4M4 12h4M4 16.5h4M16 7.5h4M16 12h4M16 16.5h4" />
    </>,
  ),
  blender: S(
    <>
      <circle cx="13" cy="13" r="6" />
      <circle cx="13" cy="13" r="2.2" />
      <path d="M2.5 9.5l7-1.2M4.5 5.5l6 2.6" />
    </>,
  ),
  images: S(
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="M21 17l-5-5-9 8" />
    </>,
  ),
  streamhub: S(
    <>
      <path d="M6 3v18M12 3v18M18 3v18" />
      <rect x="4" y="13" width="4" height="3" rx="1" />
      <rect x="10" y="7" width="4" height="3" rx="1" />
      <rect x="16" y="15" width="4" height="3" rx="1" />
    </>,
  ),
  soundgen: S(<path d="M3 12h1.5M7 8.5v7M11 4v16M15 7v10M19 10v4" />),
  browser: S(
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 8.5h18" />
      <circle cx="12" cy="12.8" r="2" />
      <path d="M8.5 18c.6-1.6 2-2.5 3.5-2.5s2.9.9 3.5 2.5" />
    </>,
  ),
  database: S(
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </>,
  ),
  mail: S(
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>,
  ),
  tests: S(
    <>
      <path d="M9 3v6L4 18a2 2 0 002 3h12a2 2 0 002-3l-5-9V3M8 3h8M7 14h10" />
    </>,
  ),
  generic: S(
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </>,
  ),
};
export const ICON_KEYS = Object.keys(TOOL_ART);
export const toolArt = (key: string) => TOOL_ART[key] || TOOL_ART.generic;
