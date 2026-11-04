import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

export const Tabs = styled.div`
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 12px;
  width: fit-content;
  max-width: 100%;
  overflow-x: auto;
  margin-bottom: 16px;
  background: rgba(255, 255, 255, 0.05);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
  button,
  a {
    all: unset;
    cursor: pointer;
    padding: 6px 16px;
    border-radius: 9px;
    font-size: 0.84rem;
    font-weight: 700;
    color: rgba(235, 240, 255, 0.75);
    white-space: nowrap;
  }
  button.on,
  a.on {
    color: #fff;
    background: linear-gradient(
      135deg,
      rgba(var(--c-primary-rgb), 0.75),
      rgba(var(--c-primary-rgb), 0.4)
    );
  }
`;

/** Tabs that are separate pages: Agents | Skills | Prompts. The current one is the page you are on. */
export const PageTabs: React.FC<{ tabs: { to: string; label: string }[]; current: string }> = ({
  tabs,
  current,
}) => (
  <Tabs>
    {tabs.map((t) => (
      <Link key={t.to} to={t.to} className={current === t.to ? 'on' : ''}>
        {t.label}
      </Link>
    ))}
  </Tabs>
);

const Seg = styled.div`
  display: inline-flex;
  max-width: 100%;
  overflow-x: auto;
  margin-bottom: 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);
  button {
    all: unset;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 7px 14px;
    font-size: 0.84rem;
    font-weight: 600;
    white-space: nowrap;
    color: rgba(230, 235, 255, 0.7);
    border-right: 1px solid rgba(255, 255, 255, 0.08);
  }
  button:last-child {
    border-right: 0;
  }
  button:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.05);
  }
  button.on {
    color: #fff;
    background: color-mix(in srgb, var(--seg) 22%, transparent);
  }
  button small {
    font-size: 0.72rem;
    opacity: 0.7;
  }
`;
/** Groups of one table as sub tabs: one joined bar, the open group filled in its colour, its count beside the name. */
export const SubTabs: React.FC<{
  groups: { id: string; label: string; n?: number; colour?: string }[];
  current: string;
  onChange(id: string): void;
}> = ({ groups, current, onChange }) => (
  <Seg role="tablist">
    {groups.map((g) => (
      <button
        key={g.id}
        role="tab"
        aria-selected={g.id === current}
        className={g.id === current ? 'on' : ''}
        style={{ ['--seg' as any]: g.colour || 'rgb(var(--c-primary-rgb))' }}
        onClick={() => onChange(g.id)}
      >
        {g.label}
        {g.n != null && <small>{g.n}</small>}
      </button>
    ))}
  </Seg>
);
