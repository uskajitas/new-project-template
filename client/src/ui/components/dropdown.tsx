// Dropdown — custom select, ported from ugen3d's component library (which
// came from genshape3d). No native browser dropdowns anywhere in the app.
// Rethemed to ufleet's glass palette: sky focus, amber accent on the
// active option, translucent lifted panel.
//
// Usage:
//   <Dropdown value={v} options={opts} onChange={setV} label="Status" />
//   options: Array<{ value, label, hint?, icon?, disabled? }>

import React, { useId, useRef, useState } from 'react';
import { Popover } from './popover';
import styled from 'styled-components';
import { glass, shadowed } from './glass';

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface DropdownProps<T extends string> {
  value: T;
  options: DropdownOption<T>[];
  onChange: (v: T) => void;
  /** compact: a small, quiet trigger for bars and panel headers. */
  variant?: 'pill' | 'block' | 'compact';
  label?: string;
  width?: number | string;
  align?: 'left' | 'right';
  disabled?: boolean;
  fullWidth?: boolean;
  /** A colour that tells this control apart from its neighbours. */
  accent?: string;
}

const Wrap = styled.div<{ $fullWidth?: boolean }>`
  position: relative;
  display: ${(p) => (p.$fullWidth ? 'flex' : 'inline-flex')};
  ${(p) => p.$fullWidth && 'width: 100%; min-width: 0;'}
`;

const Trigger = styled.button<{
  $variant: 'pill' | 'block' | 'compact';
  $open: boolean;
  $disabled?: boolean;
  $fullWidth?: boolean;
}>`
  ${glass('dropdown')}
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: ${(p) => (p.$disabled ? 'not-allowed' : 'pointer')};
  padding: ${(p) =>
    p.$variant === 'pill'
      ? '0.42rem 0.95rem'
      : p.$variant === 'compact'
        ? '0.2rem 0.55rem'
        : '0.55rem 0.75rem'};
  border-radius: ${(p) =>
    p.$variant === 'pill'
      ? '999px'
      : p.$variant === 'compact'
        ? '7px'
        : 'var(--g-dropdown-radius)'};
  ${(p) => p.$variant === 'compact' && 'font-size: 0.78rem; gap: 0.4rem; box-shadow: none;'}
  color: #fff;
  ${shadowed}
  opacity: ${(p) => (p.$disabled ? 0.5 : 1)};
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
  ${(p) =>
    p.$open &&
    'border-color: rgba(var(--c-primary-rgb), 0.9); box-shadow: var(--g-dropdown-sheen), 0 0 0 3px rgba(var(--c-primary-rgb), 0.22);'}
  ${(p) => p.$fullWidth && 'width: 100%; min-width: 0;'}
  &:hover {
    ${(p) => !p.$disabled && 'border-color: rgba(var(--c-primary-rgb), 0.8);'}
  }
  &:disabled {
    pointer-events: none;
  }
`;

const TriggerLabel = styled.span`
  color: rgba(var(--c-primary-rgb), 1);
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-size: 0.62rem;
  flex-shrink: 0;
`;

const TriggerIcon = styled.span`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  line-height: 1;
`;

const TriggerValue = styled.span`
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
  text-align: left;
`;

const Caret = styled.span<{ $open: boolean }>`
  color: var(--c-textDim);
  font-size: 0.66rem;
  transition: transform 0.18s;
  transform: ${(p) => (p.$open ? 'rotate(180deg)' : 'rotate(0deg)')};
  margin-left: 0.15rem;
  flex-shrink: 0;
`;

const Item = styled.button<{ $active: boolean; $disabled?: boolean; $hasIcon?: boolean }>`
  display: flex;
  flex-direction: ${(p) => (p.$hasIcon ? 'row' : 'column')};
  align-items: ${(p) => (p.$hasIcon ? 'center' : 'flex-start')};
  gap: ${(p) => (p.$hasIcon ? '0.55rem' : '1px')};
  padding: 0.5rem 0.75rem 0.5rem 0.85rem;
  border-radius: 8px;
  border: 0;
  font: inherit;
  text-align: left;
  cursor: ${(p) => (p.$disabled ? 'not-allowed' : 'pointer')};
  background: ${(p) => (p.$active ? 'rgba(var(--c-primary-rgb), 0.28)' : 'transparent')};
  color: ${(p) => (p.$disabled ? 'var(--c-textDim)' : '#fff')};
  ${shadowed}
  opacity: ${(p) => (p.$disabled ? 0.5 : 1)};
  transition:
    background 0.12s,
    transform 0.1s;
  position: relative;
  width: 100%;
  ${(p) =>
    p.$active &&
    `
    &::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; border-radius: 0 2px 2px 0; background: var(--c-primary); }
  `}
  &:hover {
    ${(p) => !p.$disabled && 'background: rgba(255,255,255,0.10);'}
  }
  &:active {
    ${(p) => !p.$disabled && 'transform: translateY(1px);'}
  }
`;

const ItemIcon = styled.span`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  line-height: 1;
  font-size: 0.9rem;
`;
const ItemText = styled.span`
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1;
`;
const ItemLabel = styled.span`
  font-size: 0.86rem;
  font-weight: 600;
`;
const ItemHint = styled.span`
  font-size: 0.7rem;
  color: var(--c-textDim);
  font-weight: 400;
`;

export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  variant = 'block',
  label,
  width,
  align = 'left',
  disabled = false,
  fullWidth = false,
  accent,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value);

  return (
    <Wrap ref={wrapRef} $fullWidth={fullWidth}>
      <Trigger
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={label || current?.label}
        type="button"
        $variant={variant}
        $open={open}
        $disabled={disabled}
        $fullWidth={fullWidth}
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        style={
          accent ? { borderColor: `${accent}77`, boxShadow: `inset 3px 0 0 ${accent}` } : undefined
        }
      >
        {label && (
          <TriggerLabel style={accent ? { color: accent } : undefined}>{label}</TriggerLabel>
        )}
        {current?.icon && <TriggerIcon>{current.icon}</TriggerIcon>}
        <TriggerValue>{current?.label ?? '—'}</TriggerValue>
        <Caret $open={open}>▾</Caret>
      </Trigger>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchor={wrapRef}
        width={width}
        align={align}
        role="listbox"
        label={label || 'Options'}
        id={id}
      >
        {options.map((opt) => (
          <Item
            role="option"
            aria-selected={opt.value === value}
            disabled={opt.disabled}
            key={opt.value}
            type="button"
            $active={opt.value === value}
            $disabled={opt.disabled}
            $hasIcon={!!opt.icon}
            onClick={() => {
              if (opt.disabled) return;
              onChange(opt.value);
              setOpen(false);
            }}
          >
            {opt.icon && <ItemIcon>{opt.icon}</ItemIcon>}
            <ItemText>
              <ItemLabel>{opt.label}</ItemLabel>
              {opt.hint && <ItemHint>{opt.hint}</ItemHint>}
            </ItemText>
          </Item>
        ))}
      </Popover>
    </Wrap>
  );
}

export default Dropdown;
