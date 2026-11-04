import React from 'react';
import styled from 'styled-components';

const T = (d: string) => (
  <svg
    viewBox="0 0 16 16"
    width="12"
    height="12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);
/** Every kind of thing a detail page can show: its word, colour and glyph. */
export const TYPES: Record<string, { word: string; c: string; d: string }> = {
  project: { word: 'Project', c: '#5ea1ff', d: 'M2 4h5l1 1.5h6V13H2z' },
  area: { word: 'Area', c: '#38bdf8', d: 'M2 4h5l1 1.5h6V13H2zM5 9h6' },
  pipeline: { word: 'Pipeline', c: '#a78bfa', d: 'M2 4h4v8H2zM10 4h4v8h-4zM6 8h4' },
  run: { word: 'Pipeline run', c: '#a78bfa', d: 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM8 5v3l2 2' },
  beat: {
    word: 'Beat',
    c: '#34d399',
    d: 'M8 14S1.8 10.2 1.8 5.9A3.1 3.1 0 018 4.2a3.1 3.1 0 016.2 1.7C14.2 10.2 8 14 8 14z',
  },
  step: { word: 'Step', c: '#c084fc', d: 'M3 13h3v-3h3V7h3V4h2' },
  function: { word: 'Function', c: '#f87171', d: 'M5 3 1.5 8 5 13M11 3l3.5 5-3.5 5' },
  role: { word: 'Role', c: '#c084fc', d: 'M3 2h10v12H3zM5 5h6M5 8h6M5 11h4' },
  agent: {
    word: 'Agent',
    c: '#38bdf8',
    d: 'M8 8a3 3 0 100-6 3 3 0 000 6zM2.5 14a5.5 5.5 0 0111 0',
  },
  machine: { word: 'Machine', c: '#60a5fa', d: 'M2 3h12v4H2zM2 9h12v4H2zM5 5h.01M5 11h.01' },
  table: { word: 'Table', c: '#94a3b8', d: 'M2 3h12v10H2zM2 6.5h12M2 10h12M6 3v10' },
  service: { word: 'Service', c: '#2dd4bf', d: 'M8 2l5.5 3v6L8 14l-5.5-3V5z' },
  resource: {
    word: 'Resource',
    c: '#fbbf24',
    d: 'M3 4c0-1 2.2-2 5-2s5 1 5 2-2.2 2-5 2-5-1-5-2zM3 4v8c0 1 2.2 2 5 2s5-1 5-2V4',
  },
  skill: {
    word: 'Skill',
    c: '#f472b6',
    d: 'M8 1.5l1.9 4 4.3.5-3.2 3 .9 4.3L8 11.2l-3.9 2.1.9-4.3-3.2-3 4.3-.5z',
  },
  prompt: { word: 'Prompt', c: '#2dd4bf', d: 'M2.5 3.5h11v7h-6l-3 3v-3h-2z' },
  tool: {
    word: 'Tool',
    c: '#a78bfa',
    d: 'M10 2.5a3.5 3.5 0 00-3.3 4.6L2.5 11.3 4.7 13.5l4.2-4.2A3.5 3.5 0 0013.5 6l-2 2-2-2 2-2',
  },
  action: { word: 'Action', c: '#fb923c', d: 'M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z' },
  rule: { word: 'Rule', c: '#f87171', d: 'M3 2.5h10M3 6h10M3 9.5h6M3 13h8' },
  check: { word: 'Check', c: '#34d399', d: 'M3 8.5l3 3 7-7' },
  tree: { word: 'Decompose tree', c: '#fbbf24', d: 'M8 2v4M8 6L4 10M8 6l4 4M4 10v3M12 10v3' },
  exercise: { word: 'Exercise', c: '#f472b6', d: 'M2 8h2M12 8h2M4 5v6M12 5v6M4 8h8' },
  test: { word: 'Test', c: '#38bdf8', d: 'M6 2h4M7 2v4L3 13h10L9 6V2' },
  doc: { word: 'Doc', c: '#94a3b8', d: 'M4 1.5h5.5L12 4v10.5H4zM6 7h4M6 10h4' },
};
const Tag = styled.span<{ $c: string }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  padding: 3px 10px 3px 8px;
  border-radius: 999px;
  font-family: var(--font-body, inherit);
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  line-height: 1.4;
  color: ${({ $c }) => $c};
  background: ${({ $c }) => `${$c}1f`};
  box-shadow: inset 0 0 0 1px ${({ $c }) => `${$c}66`};
`;
/** What a detail page shows, before its title on the same line: always the same pill, glyph and word. */
export const TypeTag: React.FC<{ type: keyof typeof TYPES | string; extra?: React.ReactNode }> = ({
  type,
  extra,
}) => {
  const t = TYPES[type] || { word: type, c: '#94a3b8', d: 'M3 3h10v10H3z' };
  return (
    <span
      style={{
        display: 'inline-flex',
        verticalAlign: 'middle',
        marginRight: 12,
        position: 'relative',
        top: -3,
      }}
    >
      <Tag $c={t.c}>
        {T(t.d)}
        {t.word}
        {extra}
      </Tag>
    </span>
  );
};
