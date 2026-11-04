// Pick a machine's glyph from the built-in icons.
import React, { useId, useRef, useState } from 'react';
import styled from 'styled-components';
import { ICONS, ICON_CHOICES, MachineGlyph } from '../icons/icons';
import { Popover } from '../components/popover';
import { glass } from '../components/glass';

const Trigger = styled.button`
  ${glass('button')} width: 34px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #fff;
  font-size: 1.05rem;
  &:disabled {
    cursor: default;
    opacity: 0.8;
  }
`;
const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
`;
const Cell = styled.button<{ $on: boolean }>`
  height: 40px;
  border-radius: 8px;
  cursor: pointer;
  color: #fff;
  font-size: 1.35rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid ${({ $on }) => ($on ? 'rgb(var(--c-primary-rgb))' : 'rgba(255,255,255,0.14)')};
  background: ${({ $on }) => ($on ? 'rgba(var(--c-primary-rgb), 0.35)' : 'rgba(255,255,255,0.05)')};
  &:hover {
    background: rgba(255, 255, 255, 0.12);
  }
`;

export const IconPicker: React.FC<{
  value: string;
  host?: boolean;
  disabled?: boolean;
  onChange(v: string): void;
}> = ({ value, host, disabled, onChange }) => {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  return (
    <div ref={wrap} style={{ position: 'relative', display: 'inline-block' }}>
      <Trigger
        type="button"
        aria-label="Machine icon"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        disabled={disabled}
        title={disabled ? 'machine icon' : "change this machine's icon"}
        onClick={() => setOpen((o) => !o)}
      >
        <MachineGlyph icon={value} host={host} />
      </Trigger>
      {open && (
        <Popover
          open={open}
          onClose={() => setOpen(false)}
          anchor={wrap}
          width={200}
          id={id}
          label="Machine icon"
        >
          <Grid>
            <Cell
              type="button"
              aria-label="Default"
              aria-pressed={!value}
              $on={!value}
              title="default"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
            >
              <MachineGlyph host={host} />
            </Cell>
            {ICON_CHOICES.map((k) => (
              <Cell
                type="button"
                aria-label={k.replace('kind.', '')}
                aria-pressed={value === k}
                key={k}
                $on={value === k}
                title={k.replace('kind.', '')}
                onClick={() => {
                  onChange(k);
                  setOpen(false);
                }}
              >
                {ICONS[k]}
              </Cell>
            ))}
          </Grid>
        </Popover>
      )}
    </div>
  );
};
