import React from 'react';
import styled, { css } from 'styled-components';
import { glass, mono, shadowed } from './glass';
import { TextInput, TextArea } from './editable_text';

// ── Glass inputs ─────────────────────────────────────────────────────────────
const control = css`
  ${glass('input')}
  color: #fff;
  padding: 8px 11px;
  font-size: 0.88rem;
  font-family: inherit;
  outline: none;
  ${shadowed}
  transition: border-color 0.15s, box-shadow 0.15s;
  &::placeholder {
    color: rgba(230, 235, 255, 0.45);
  }
  &:focus {
    border-color: rgba(var(--c-info-rgb), 0.9);
    box-shadow:
      var(--g-input-sheen),
      0 0 0 3px rgba(var(--c-info-rgb), 0.22);
  }
`;

export const Input = styled(TextInput)`
  ${control}
`;
export const Textarea = styled(TextArea)`
  ${control}
  ${mono}
  font-size: 0.8rem;
  min-height: 80px;
  resize: vertical;
`;

// A div, not a label: a label wrapping a dropdown would re-click it and reopen it.
const FieldWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.78rem;
  color: var(--c-textDim);
  min-width: 140px;
`;
export const Field: React.FC<{
  label: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ label, children, style }) => (
  <FieldWrap style={style}>
    <span>{label}</span>
    {children}
  </FieldWrap>
);
