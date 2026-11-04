import React from 'react';
import styled, { css } from 'styled-components';

const Box = styled.span<{ $on: boolean }>`
  width: 18px;
  height: 18px;
  flex: none;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0.02));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    0 2px 6px rgba(0, 0, 0, 0.35);
  transition:
    background 140ms ease,
    border-color 140ms ease,
    box-shadow 140ms ease;
  svg {
    width: 12px;
    height: 12px;
    opacity: 0;
    transform: scale(0.6);
    transition:
      opacity 140ms ease,
      transform 160ms cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  ${({ $on }) =>
    $on &&
    css`
      border-color: rgba(var(--c-primary-rgb), 0.95);
      background: linear-gradient(
        135deg,
        rgba(var(--c-primary-rgb), 0.85),
        rgba(var(--c-primary-rgb), 0.5)
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.3),
        0 0 12px rgba(var(--c-primary-rgb), 0.55);
      svg {
        opacity: 1;
        transform: scale(1);
      }
    `}
`;
const CheckRow = styled.button`
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  color: rgba(230, 235, 255, 0.88);
  &:hover:not(:disabled) ${Box} {
    border-color: rgba(var(--c-primary-rgb), 0.8);
  }
  &:focus-visible ${Box} {
    outline: 2px solid rgba(var(--c-primary-rgb), 0.7);
    outline-offset: 2px;
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const Check: React.FC<{
  checked: boolean;
  onChange(v: boolean): void;
  disabled?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}> = ({ checked, onChange, disabled, children, className, style }) => (
  <CheckRow
    type="button"
    role="checkbox"
    aria-checked={checked}
    disabled={disabled}
    className={className}
    style={style}
    onClick={() => onChange(!checked)}
  >
    <Box $on={checked}>
      <svg
        viewBox="0 0 12 12"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.5 6.3l2.3 2.3 4.7-5" />
      </svg>
    </Box>
    {children}
  </CheckRow>
);

const thumb = css`
  width: 16px;
  height: 16px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid #fff;
  background: rgb(var(--c-primary-rgb));
  box-shadow:
    0 0 0 4px rgba(var(--c-primary-rgb), 0.18),
    0 0 12px rgba(var(--c-primary-rgb), 0.7);
  transition: box-shadow 140ms ease;
`;
const RangeInput = styled.input<{ $pct: number }>`
  appearance: none;
  -webkit-appearance: none;
  background: transparent;
  width: 100%;
  height: 18px;
  margin: 0;
  cursor: pointer;
  &::-webkit-slider-runnable-track {
    height: 6px;
    border-radius: 999px;
    background: linear-gradient(
      90deg,
      rgba(var(--c-primary-rgb), 0.9) 0 ${({ $pct }) => $pct}%,
      rgba(255, 255, 255, 0.1) ${({ $pct }) => $pct}% 100%
    );
    box-shadow:
      inset 0 1px 2px rgba(0, 0, 0, 0.5),
      0 1px 0 rgba(255, 255, 255, 0.06);
  }
  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    margin-top: -5px;
    ${thumb}
  }
  &::-moz-range-track {
    height: 6px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.1);
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.5);
  }
  &::-moz-range-progress {
    height: 6px;
    border-radius: 999px;
    background: rgba(var(--c-primary-rgb), 0.9);
  }
  &::-moz-range-thumb {
    ${thumb}
  }
  &:hover::-webkit-slider-thumb {
    box-shadow:
      0 0 0 6px rgba(var(--c-primary-rgb), 0.25),
      0 0 16px rgba(var(--c-primary-rgb), 0.9);
  }
  &:focus-visible {
    outline: none;
  }
  &:focus-visible::-webkit-slider-thumb {
    box-shadow:
      0 0 0 6px rgba(var(--c-primary-rgb), 0.35),
      0 0 16px rgba(var(--c-primary-rgb), 0.9);
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const Range: React.FC<{
  value: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  onChange(v: number): void;
  onCommit?(v: number): void;
  style?: React.CSSProperties;
}> = ({ value, min = 0, max = 1, step = 0.01, disabled, onChange, onCommit, style }) => (
  <RangeInput
    type="range"
    min={min}
    max={max}
    step={step}
    value={value}
    disabled={disabled}
    style={style}
    $pct={max > min ? ((value - min) / (max - min)) * 100 : 0}
    onChange={(e) => onChange(parseFloat(e.target.value))}
    onPointerUp={(e) => onCommit?.(parseFloat((e.target as HTMLInputElement).value))}
    onKeyUp={(e) => onCommit?.(parseFloat((e.target as HTMLInputElement).value))}
  />
);

const Seg = styled.div`
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  border-radius: 999px;
  background: var(--g-button-bg);
  backdrop-filter: var(--g-button-filter);
  -webkit-backdrop-filter: var(--g-button-filter);
  border: 1px solid var(--g-button-border);
  box-shadow: var(--g-button-sheen);
  button {
    all: unset;
    cursor: pointer;
    padding: 3px 11px;
    border-radius: 999px;
    font-size: 0.76rem;
    font-weight: 600;
    color: rgba(230, 235, 255, 0.7);
    transition:
      background 140ms ease,
      color 140ms ease,
      box-shadow 140ms ease;
  }
  button:hover {
    color: #fff;
  }
  button:focus-visible {
    outline: 2px solid rgba(var(--c-primary-rgb), 0.7);
    outline-offset: 1px;
  }
  button[aria-pressed='true'] {
    color: #fff;
    background: linear-gradient(
      135deg,
      rgba(var(--c-primary-rgb), 0.75),
      rgba(var(--c-primary-rgb), 0.45)
    );
    box-shadow: 0 0 12px rgba(var(--c-primary-rgb), 0.45);
  }
`;

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  style,
}: {
  value: T;
  options: { value: T; label: React.ReactNode; title?: string }[];
  onChange(v: T): void;
  style?: React.CSSProperties;
}) {
  return (
    <Seg role="group" style={style}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          title={o.title}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </Seg>
  );
}
