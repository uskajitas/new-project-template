// Font family picker: system fonts plus the whole Google Fonts catalog,
// searchable, with each row rendered in its own face (preview subset loaded
// on scroll). Ported from the xdesigner idea; simpler list.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { FontDef, SYSTEM_FONTS, googleCatalog, loadPreview } from './fonts';

const Wrap = styled.div`
  position: relative;
`;
const Trigger = styled.button`
  width: 100%;
  text-align: left;
  padding: 6px 9px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.82rem;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  justify-content: space-between;
  align-items: center;
  small {
    color: var(--c-textDim);
    font-family: var(--font-body);
    font-size: 0.68rem;
  }
`;
const List = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 4px);
  z-index: 20;
  max-height: 300px;
  overflow: auto;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(14, 16, 28, 0.96);
  backdrop-filter: blur(18px);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.6);
`;
const Search = styled.input`
  position: sticky;
  top: 0;
  width: 100%;
  padding: 7px 9px;
  border: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 0.8rem;
  outline: none;
`;
const Item = styled.button<{ $on: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 6px 10px;
  border: 0;
  cursor: pointer;
  text-align: left;
  background: ${({ $on }) => ($on ? 'rgba(var(--c-primary-rgb), 0.3)' : 'transparent')};
  color: #fff;
  font-size: 0.9rem;
  small {
    color: var(--c-textDim);
    font-family: var(--font-body);
    font-size: 0.66rem;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.08);
  }
`;

const PAGE = 120;

export const FontPicker: React.FC<{ value: string; onChange(v: string): void }> = ({
  value,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  // How many rows are drawn: more as the list is scrolled down (each row loads its own face).
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => setLimit(PAGE), [q, open]);
  const [catalog, setCatalog] = useState<FontDef[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open && !catalog.length)
      googleCatalog()
        .then(setCatalog)
        .catch(() => {});
  }, [open, catalog.length]);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDoc, true);
    return () => document.removeEventListener('pointerdown', onDoc, true);
  }, [open]);
  const all = useMemo(() => [...SYSTEM_FONTS, ...catalog], [catalog]);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = s ? all.filter((f) => f.family.toLowerCase().includes(s)) : all;
    return { rows: list.slice(0, limit), total: list.length };
  }, [all, q, limit]);
  useEffect(() => {
    shown.rows.forEach((f) => f.google && loadPreview(f.family));
  }, [shown]);

  return (
    <Wrap ref={wrap}>
      <Trigger
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{ fontFamily: `"${value}"` }}
      >
        <span>{value}</span>
        <small>
          {catalog.length ? `${catalog.length + SYSTEM_FONTS.length} fonts` : 'system + Google'} ▾
        </small>
      </Trigger>
      {open && (
        <List
          onScroll={(e) => {
            const el = e.currentTarget;
            if (el.scrollTop + el.clientHeight > el.scrollHeight - 120 && limit < shown.total)
              setLimit((n) => n + PAGE);
          }}
        >
          <Search
            autoFocus
            placeholder="search fonts"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {shown.rows.map((f) => (
            <Item
              key={f.family}
              type="button"
              $on={f.family === value}
              style={{ fontFamily: `"${f.family}"` }}
              onClick={() => {
                onChange(f.family);
                setOpen(false);
              }}
            >
              <span>{f.family}</span>
              <small>
                {f.kind}
                {f.google ? ' · google' : ''}
              </small>
            </Item>
          ))}
          {!shown.rows.length && (
            <div style={{ padding: 10, fontSize: '0.78rem', opacity: 0.6 }}>
              {catalog.length ? 'nothing matches' : 'loading catalog…'}
            </div>
          )}
        </List>
      )}
    </Wrap>
  );
};
