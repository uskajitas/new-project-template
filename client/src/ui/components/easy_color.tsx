import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { glass } from './glass';
import { ColorPickerCustom } from './color/color_picker';
import { placeBeside } from './color/panel_placement';
import { ColorPalette, rememberColour } from './color/color_palette';

// A colour field: a swatch that opens the full picker (xdesigner's: saturation and value, hue, alpha,
// hex, rgba or hsla) in the look's own glass, with a palette under it: the host's colours, the
// look's and the ones picked last.

const Swatch = styled.button<{ $color: string }>`
  position: relative;
  width: 32px;
  height: 26px;
  padding: 0;
  border: 1px solid var(--g-widget-border);
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
  /* A checkerboard under the colour, so a transparent one reads as such. */
  background-color: #fff;
  background-image:
    linear-gradient(45deg, #bbb 25%, transparent 25%),
    linear-gradient(-45deg, #bbb 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #bbb 75%),
    linear-gradient(-45deg, transparent 75%, #bbb 75%);
  background-size: 8px 8px;
  background-position:
    0 0,
    0 4px,
    4px -4px,
    -4px 0;
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: ${({ $color }) => $color};
  }
  &:hover,
  &:focus-visible {
    border-color: rgb(var(--c-primary-rgb));
    outline: none;
  }
`;
const Cover = styled.div`
  position: fixed;
  inset: 0;
  z-index: 3000;
`;
/** The picker's panel, in the look's glass; the picker reads its colours from the --ws-* names. */
export const ColorPanel = styled.div`
  ${glass('dropdown')}
  padding: 12px;
  border-radius: 12px;
  --ws-bg-surface: transparent;
  --ws-surface: transparent;
  --ws-border: rgba(255, 255, 255, 0.16);
  --ws-input-border: rgba(255, 255, 255, 0.16);
  --ws-input-bg: rgba(0, 0, 0, 0.3);
  --ws-text-primary: var(--c-text);
  --ws-text-muted: var(--c-textDim);
  --ws-text-faint: var(--c-textDim);
  --ws-accent: rgb(var(--c-primary-rgb));
`;
const Floating = styled(ColorPanel)`
  position: fixed;
  z-index: 3001;
`;

const PANEL_W = 253;
const PANEL_H = 400;

/** The full picker, inline (a page, a panel). */
export const ColorPicker: React.FC<{
  value: string;
  onChange(value: string): void;
  palette?: string[];
}> = ({ value, onChange, palette }) => (
  <ColorPanel>
    <ColorPickerCustom color={value} onChange={onChange} onChangeComplete={rememberColour} />
    <ColorPalette value={value} onPick={onChange} palette={palette} />
  </ColorPanel>
);

export const EasyColor: React.FC<{
  value: string;
  onChange(value: string): void;
  ariaLabel: string;
  /** The host's colours (a board's palette), shown first under the picker. */
  palette?: string[];
}> = ({ value, onChange, ariaLabel, palette }) => {
  const trigger = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const opened = useRef(value);
  const close = () => {
    if (value && value !== opened.current) rememberColour(value);
    setAt(null);
  };
  useEffect(() => {
    if (!at) return;
    const key = (event: KeyboardEvent) => event.key === 'Escape' && close();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [at, value]);
  const open = () => {
    const rect = trigger.current?.getBoundingClientRect();
    opened.current = value;
    if (rect) setAt(placeBeside(rect, PANEL_W, PANEL_H));
  };
  return (
    <>
      <Swatch
        ref={trigger}
        type="button"
        aria-label={ariaLabel}
        data-tip={value}
        $color={value || 'transparent'}
        onClick={() => (at ? close() : open())}
      />
      {at &&
        createPortal(
          <>
            <Cover onMouseDown={close} />
            <Floating
              role="dialog"
              aria-label={ariaLabel}
              style={{ left: at.left, top: at.top }}
              onMouseDown={(event) => event.stopPropagation()}
            >
              <ColorPickerCustom color={value} onChange={onChange} />
              <ColorPalette value={value} onPick={onChange} palette={palette} />
            </Floating>
          </>,
          document.body,
        )}
    </>
  );
};
