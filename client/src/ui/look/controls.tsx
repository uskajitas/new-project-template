// Small controls for the Look panel: slider with live value, colour swatch,
// toggle, section headers. All glass, all on the theme variables.

import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Check, Range } from '../components/controls';
import { heading } from '../components/glass';
import { EasyColor } from '../components/easy_color';
import { toRgba } from '../components/color/color_parse';

export const Section = styled.div`
  padding: 10px 12px 6px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
`;
export const SectionTitle = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 6px;
  ${heading} font-size: 0.74rem;
  text-transform: var(--headers-transform);
  letter-spacing: 0.08em;
  color: #fff;
  small {
    font-family: var(--font-body);
    font-weight: 400;
    text-transform: none;
    letter-spacing: 0;
    color: var(--c-textDim);
    font-size: 0.72rem;
  }
  button {
    margin-left: auto;
  }
`;
export const Tiny = styled.button`
  padding: 1px 8px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 0.66rem;
  font-weight: 600;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  &:hover {
    border-color: rgba(var(--c-primary-rgb), 0.8);
  }
`;

const SliderRow = styled.label`
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr) 48px;
  align-items: center;
  gap: 8px;
  font-size: 0.76rem;
  color: rgba(230, 235, 255, 0.85);
  padding: 2px 0;
  .v {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    text-align: right;
    color: #fff;
  }
`;
export const Slider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange(v: number): void;
}> = ({ label, value, min, max, step = 0.01, unit = '', onChange }) => (
  <SliderRow>
    <span title={label}>{label}</span>
    <Range min={min} max={max} step={step} value={value} onChange={onChange} />
    <span className="v">
      {Number.isInteger(step) ? value : +value.toFixed(2)}
      {unit}
    </span>
  </SliderRow>
);

const ColourRow = styled.div`
  display: grid;
  grid-template-columns: 92px 32px minmax(0, 1fr);
  align-items: center;
  gap: 8px;
  font-size: 0.76rem;
  color: rgba(230, 235, 255, 0.85);
  padding: 3px 0;
  input[type='text'] {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    padding: 3px 7px;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(0, 0, 0, 0.3);
    color: #fff;
    width: 100%;
  }
`;
/** The colour as text: it holds what is typed and passes it on once it reads as a colour. */
const ColourText: React.FC<{ value: string; onChange(v: string): void }> = ({
  value,
  onChange,
}) => {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <input
      type="text"
      value={text}
      spellCheck={false}
      onChange={(e) => {
        setText(e.target.value);
        if (toRgba(e.target.value)) onChange(e.target.value.trim());
      }}
      onBlur={() => setText(value)}
    />
  );
};

export const Colour: React.FC<{ label: string; value: string; onChange(v: string): void }> = ({
  label,
  value,
  onChange,
}) => (
  <ColourRow>
    <span>{label}</span>
    <EasyColor ariaLabel={label} value={value} onChange={onChange} />
    <ColourText value={value} onChange={onChange} />
  </ColourRow>
);

export const Toggle: React.FC<{ label: string; value: boolean; onChange(v: boolean): void }> = ({
  label,
  value,
  onChange,
}) => (
  <Check checked={value} onChange={onChange} style={{ fontSize: '0.76rem', padding: '3px 0' }}>
    {label}
  </Check>
);

const TextRow = styled.label`
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  align-items: center;
  gap: 8px;
  font-size: 0.76rem;
  color: rgba(230, 235, 255, 0.85);
  padding: 3px 0;
  input {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    padding: 4px 7px;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(0, 0, 0, 0.3);
    color: #fff;
    width: 100%;
  }
`;
export const Text: React.FC<{
  label: string;
  value: string;
  placeholder?: string;
  onChange(v: string): void;
}> = ({ label, value, placeholder, onChange }) => (
  <TextRow>
    <span>{label}</span>
    <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
  </TextRow>
);

export const Tabs = styled.div`
  display: flex;
  gap: 2px;
  padding: 6px 8px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  position: sticky;
  top: 0;
  z-index: 1;
  background: rgba(12, 14, 24, 0.5);
  backdrop-filter: blur(10px);
`;
export const Tab = styled.button<{ $on: boolean }>`
  padding: 6px 10px;
  border: 0;
  border-bottom: 2px solid ${({ $on }) => ($on ? 'rgb(var(--c-primary-rgb))' : 'transparent')};
  background: transparent;
  cursor: pointer;
  color: ${({ $on }) => ($on ? '#fff' : 'rgba(230,235,255,0.6)')};
  font-weight: 700;
  font-size: 0.76rem;
  &:hover {
    color: #fff;
  }
`;
