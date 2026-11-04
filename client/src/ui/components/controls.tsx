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
