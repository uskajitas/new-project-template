import React from 'react';
import styled from 'styled-components';

// One icon per kind of file, each in its own colour, so a tree of files reads at a glance.
type Kind = { c: string; glyph: React.ReactNode };

const badge = (text: string, c: string, ink = '#0b0d12'): Kind => ({
  c,
  glyph: (
    <>
      <rect x="1.5" y="1.5" width="13" height="13" rx="3" fill={c} />
      <text
        x="8"
        y="11.2"
        textAnchor="middle"
        fontSize={text.length > 2 ? 5.6 : 7}
        fontWeight="800"
        fontFamily="ui-monospace, monospace"
        fill={ink}
      >
        {text}
      </text>
    </>
  ),
});
const sign = (text: string, c: string): Kind => ({
  c,
  glyph: (
    <text
      x="8"
      y="12"
      textAnchor="middle"
      fontSize={text.length > 1 ? 9 : 12}
      fontWeight="800"
      fontFamily="ui-monospace, monospace"
      fill={c}
    >
      {text}
    </text>
  ),
});
const stroke = (c: string, d: React.ReactNode): Kind => ({
  c,
  glyph: (
    <g fill="none" stroke={c} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {d}
    </g>
  ),
});

const REACT = stroke(
  '#61dafb',
  <>
    <ellipse cx="8" cy="8" rx="6.6" ry="2.6" />
    <ellipse cx="8" cy="8" rx="6.6" ry="2.6" transform="rotate(60 8 8)" />
    <ellipse cx="8" cy="8" rx="6.6" ry="2.6" transform="rotate(120 8 8)" />
    <circle cx="8" cy="8" r="1.1" fill="#61dafb" />
  </>,
);
const IMAGE = stroke(
  '#4ade80',
  <>
    <rect x="2" y="3" width="12" height="10" rx="2" />
    <circle cx="5.8" cy="6.4" r="1.1" />
    <path d="M2.5 12l3.8-3.6 2.6 2.4 1.8-1.6 2.8 2.8" />
  </>,
);
const SHELL = stroke(
  '#a3e635',
  <>
    <rect x="1.8" y="2.8" width="12.4" height="10.4" rx="2" />
    <path d="M4.5 6.5l2 1.6-2 1.6M8.5 10h3" />
  </>,
);
const LINES = stroke(
  '#9aa3b8',
  <>
    <path d="M4 2h5.5L12.5 5v9H4z" />
    <path d="M6 8h4.5M6 10.5h4.5" />
  </>,
);
const GEAR = stroke(
  '#94a3b8',
  <>
    <circle cx="8" cy="8" r="2.2" />
    <path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6L5 5M11 11l1.4 1.4M3.6 12.4L5 11M11 5l1.4-1.4" />
  </>,
);
const DB = stroke(
  '#2dd4bf',
  <>
    <ellipse cx="8" cy="4" rx="5" ry="2" />
    <path d="M3 4v8c0 1.1 2.2 2 5 2s5-.9 5-2V4M3 8c0 1.1 2.2 2 5 2s5-.9 5-2" />
  </>,
);

const BY_EXT: Record<string, Kind> = {
  tsx: REACT,
  jsx: REACT,
  ts: badge('TS', '#3b82f6', '#fff'),
  js: badge('JS', '#facc15'),
  mjs: badge('JS', '#facc15'),
  cjs: badge('JS', '#facc15'),
  json: sign('{}', '#f59e0b'),
  md: badge('M↓', '#a78bfa'),
  css: sign('#', '#f472b6'),
  html: sign('<>', '#fb923c'),
  svg: IMAGE,
  png: IMAGE,
  jpg: IMAGE,
  jpeg: IMAGE,
  webp: IMAGE,
  ico: IMAGE,
  gif: IMAGE,
  sh: SHELL,
  ps1: SHELL,
  cmd: SHELL,
  bat: SHELL,
  vbs: SHELL,
  py: badge('PY', '#38bdf8'),
  sql: DB,
  yml: sign('≡', '#f87171'),
  yaml: sign('≡', '#f87171'),
  lock: LINES,
  txt: LINES,
};

/** The icon for a file name: by its ending, dotfiles as settings, anything else as a page. */
export function fileKind(name: string): Kind {
  if (name.endsWith('.d.ts')) return badge('TS', '#64748b', '#fff');
  const ext = name.includes('.') ? name.split('.').pop()!.toLowerCase() : '';
  if (BY_EXT[ext]) return BY_EXT[ext];
  if (name.startsWith('.')) return GEAR;
  return LINES;
}

const Svg = styled.svg`
  width: 16px;
  height: 16px;
  flex: none;
`;

const FOLDER = '#e8b75a';

export const FileIcon: React.FC<{ name: string; folder?: boolean; open?: boolean }> = ({
  name,
  folder,
  open,
}) => (
  <Svg viewBox="0 0 16 16" aria-hidden>
    {folder ? (
      open ? (
        <g fill={FOLDER}>
          <path
            d="M1.5 4.5A1.5 1.5 0 0 1 3 3h3l1.5 1.5H13A1.5 1.5 0 0 1 14.5 6v.5H4.2L2.3 12.5h-.8z"
            opacity=".55"
          />
          <path d="M4.2 7h11l-2 6.5H2.3z" />
        </g>
      ) : (
        <path
          fill={FOLDER}
          d="M1.5 4.5A1.5 1.5 0 0 1 3 3h3l1.5 1.5H13A1.5 1.5 0 0 1 14.5 6v6A1.5 1.5 0 0 1 13 13.5H3A1.5 1.5 0 0 1 1.5 12z"
        />
      )
    ) : (
      fileKind(name).glyph
    )}
  </Svg>
);
