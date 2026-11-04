import React from 'react';
import styled from 'styled-components';

// The pieces of a detail page (docs/UI_GUIDELINES.md, master → detail): the title line, cards stacked, big figures, fact rows.

export const DetailTitle = styled.h1`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 4px 0 14px;
  font-size: 1.9rem;
`;

export const Stack = styled.div`
  display: grid;
  gap: 14px;
  margin-top: 14px;
`;

// The numbers that matter, big, each in its own colour.
export const Figures = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
  margin-bottom: 14px;
`;
export const Figure = styled.div<{ $c: string }>`
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(var(--c-${({ $c }) => $c}-rgb), 0.12);
  box-shadow: inset 0 0 0 1px rgba(var(--c-${({ $c }) => $c}-rgb), 0.3);
  b {
    display: block;
    font-family: var(--font-heading);
    font-size: 1.7rem;
    line-height: 1.1;
    color: rgb(var(--c-${({ $c }) => $c}-rgb));
  }
  b small {
    font-size: 0.9rem;
    margin-left: 3px;
  }
  span {
    font-size: 0.78rem;
    color: var(--c-textDim);
  }
`;

export const Rows = styled.div`
  display: grid;
  gap: 4px;
`;
const Line = styled.div`
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr);
  gap: 12px;
  align-items: baseline;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  > span {
    font-size: 0.8rem;
    color: var(--c-textDim);
  }
  > div {
    color: #fff;
    overflow-wrap: anywhere;
  }
  .mono {
    font-family: var(--font-mono);
    font-size: 0.82rem;
  }
  .dim {
    color: var(--c-textDim);
    margin-left: 8px;
    font-size: 0.8rem;
  }
`;

export const Row: React.FC<{ label: string; tip?: string; children: React.ReactNode }> = ({
  label,
  tip,
  children,
}) => (
  <Line>
    <span title={tip}>{label}</span>
    <div>{children}</div>
  </Line>
);
