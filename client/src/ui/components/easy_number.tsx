import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { glass } from './glass';

const Wrap = styled.div<{ $width: number; $compact: boolean }>`
  ${glass('input')}
  display: inline-flex;
  align-items: center;
  width: ${({ $width, $compact }) => $width + ($compact ? 12 : 16)}px;
  height: ${({ $compact }) => ($compact ? 20 : 26)}px;
  flex: none;
  overflow: hidden;
  user-select: none;
  &:focus-within {
    border-color: rgba(var(--c-info-rgb), 0.9);
    box-shadow:
      var(--g-input-sheen),
      0 0 0 3px rgba(var(--c-info-rgb), 0.22);
  }
`;

const NumberField = styled.input<{ $compact: boolean }>`
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #fff;
  text-align: center;
  font-family: inherit;
  font-size: ${({ $compact }) => ($compact ? '0.62rem' : '0.78rem')};
  font-variant-numeric: tabular-nums;
  appearance: textfield;
  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
`;

const Steps = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  flex: none;
  border-left: 1px solid var(--g-widget-border);
`;

const StepButton = styled.button<{ $compact: boolean }>`
  flex: 1;
  width: ${({ $compact }) => ($compact ? 12 : 15)}px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--c-textDim);
  cursor: pointer;
  font-size: 7px;
  line-height: 1;
  &:hover {
    background: var(--g-button-bg);
    color: #fff;
  }
  &:focus-visible {
    outline: 2px solid rgba(var(--c-primary-rgb), 0.7);
    outline-offset: -2px;
  }
  &:not(:first-child) {
    border-top: 1px solid var(--g-widget-border);
  }
`;

const widths = { '2': 30, '3': 40, '4': 50 };
const compactWidths = { '2': 20, '3': 24, '4': 28 };

interface Props {
  value: number | '';
  onChange(next: number): void;
  onFocus?(): void;
  onBlur?(): void;
  min?: number;
  max?: number;
  step?: number;
  digits?: '2' | '3' | '4';
  placeholder?: string;
  compact?: boolean;
  ariaLabel: string;
}

/** Portal-styled version of xdesigner's EasyNumber control. */
export const EasyNumber: React.FC<Props> = ({
  value,
  onChange,
  onFocus,
  onBlur,
  min,
  max,
  step = 1,
  digits = '4',
  placeholder,
  compact = false,
  ariaLabel,
}) => {
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const settle = useRef<number | null>(null);
  const latest = useRef({ value, onChange, onBlur, min, max, step });
  latest.current = { value, onChange, onBlur, min, max, step };
  const pending = useRef<number | null>(null);
  const seen = useRef(value);
  if (seen.current !== value) {
    seen.current = value;
    pending.current = null;
  }

  const clamp = (n: number) => {
    const { min: low, max: high } = latest.current;
    return Math.min(high ?? Infinity, Math.max(low ?? -Infinity, n));
  };

  const commitIfUnfocused = () => {
    if (document.activeElement === input.current) return;
    if (settle.current !== null) window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      latest.current.onBlur?.();
      settle.current = null;
    }, 250);
  };

  const nudge = (delta: number) => {
    const base =
      pending.current ?? (typeof latest.current.value === 'number' ? latest.current.value : 0);
    const next = clamp(base + delta);
    pending.current = next;
    latest.current.onChange(next);
    commitIfUnfocused();
  };

  useEffect(() => {
    const element = wrap.current;
    if (!element) return;
    let accumulated = 0;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const multiplier = event.shiftKey ? 10 : 1;
      if (event.deltaMode !== 0 || Math.abs(event.deltaY) >= 40) {
        accumulated = 0;
        nudge((event.deltaY < 0 ? 1 : -1) * latest.current.step * multiplier);
        return;
      }
      accumulated += event.deltaY;
      while (accumulated <= -100) {
        accumulated += 100;
        nudge(latest.current.step * multiplier);
      }
      while (accumulated >= 100) {
        accumulated -= 100;
        nudge(-latest.current.step * multiplier);
      }
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      element.removeEventListener('wheel', onWheel);
      if (settle.current !== null) window.clearTimeout(settle.current);
    };
    // Wheel handling reads the latest controlled props through a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Wrap ref={wrap} $width={(compact ? compactWidths : widths)[digits]} $compact={compact}>
      <NumberField
        ref={input}
        $compact={compact}
        type="number"
        aria-label={ariaLabel}
        value={value}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (event.target.value !== '' && Number.isFinite(next)) onChange(clamp(next));
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowUp') {
            event.preventDefault();
            nudge(step * (event.shiftKey ? 10 : 1));
          }
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            nudge(-step * (event.shiftKey ? 10 : 1));
          }
        }}
      />
      <Steps onMouseDown={(event) => event.preventDefault()}>
        <StepButton
          type="button"
          $compact={compact}
          aria-label={`Increase ${ariaLabel}`}
          onClick={() => nudge(step)}
        >
          ▲
        </StepButton>
        <StepButton
          type="button"
          $compact={compact}
          aria-label={`Decrease ${ariaLabel}`}
          onClick={() => nudge(-step)}
        >
          ▼
        </StepButton>
      </Steps>
    </Wrap>
  );
};
