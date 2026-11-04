import React, { useMemo } from 'react';
import styled from 'styled-components';

// The palette under the picker: the colours a host gives (a board's palette), the look's own
// colours, and the colours this viewer picked last. One click puts a colour in the field.

/** The look's named colours, as the CSS variables the look sets. */
const LOOK_COLOURS: [string, string][] = [
  ['primary', '--c-primary'],
  ['info', '--c-info'],
  ['ok', '--c-ok'],
  ['warn', '--c-warn'],
  ['danger', '--c-danger'],
  ['pink', '--c-pink'],
  ['text', '--c-text'],
  ['dim text', '--c-textDim'],
  ['base', '--c-bg'],
];

const RECENT_KEY = 'wm.colour.recent';
const RECENT_MAX = 12;

export function recentColours(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

/** Remembers a picked colour for this viewer, newest first. */
export function rememberColour(colour: string): void {
  if (!colour) return;
  try {
    const list = [colour, ...recentColours().filter((item) => item !== colour)];
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, RECENT_MAX)));
  } catch {
    /* a private window keeps no recent colours */
  }
}

const Rows = styled.div`
  display: grid;
  gap: 8px;
  margin-top: 12px;
  width: 225px;
`;
const Row = styled.div`
  display: grid;
  gap: 4px;
`;
const RowLabel = styled.span`
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ws-text-faint, var(--c-textDim));
`;
const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
`;
const Chip = styled.button<{ $colour: string; $on: boolean }>`
  position: relative;
  width: 20px;
  height: 20px;
  padding: 0;
  border-radius: 5px;
  cursor: pointer;
  overflow: hidden;
  border: 1px solid ${({ $on }) => ($on ? '#fff' : 'rgba(255, 255, 255, 0.22)')};
  box-shadow: ${({ $on }) => ($on ? '0 0 0 2px rgb(var(--c-primary-rgb))' : 'none')};
  background-color: #fff;
  background-image:
    linear-gradient(45deg, #bbb 25%, transparent 25%),
    linear-gradient(-45deg, #bbb 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #bbb 75%),
    linear-gradient(-45deg, transparent 75%, #bbb 75%);
  background-size: 6px 6px;
  background-position:
    0 0,
    0 3px,
    3px -3px,
    -3px 0;
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: ${({ $colour }) => $colour};
  }
  &:hover,
  &:focus-visible {
    border-color: #fff;
    outline: none;
  }
`;

export const ColorPalette: React.FC<{
  value: string;
  onPick(colour: string): void;
  /** The host's colours (a board's palette), shown first. */
  palette?: string[];
}> = ({ value, onPick, palette }) => {
  const rows = useMemo(() => {
    const style = getComputedStyle(document.documentElement);
    const look = LOOK_COLOURS.map(([name, variable]) => ({
      name,
      colour: style.getPropertyValue(variable).trim(),
    })).filter((item) => item.colour);
    const list: { label: string; items: { name: string; colour: string }[] }[] = [];
    if (palette?.length)
      list.push({ label: 'Palette', items: palette.map((colour) => ({ name: colour, colour })) });
    if (look.length) list.push({ label: 'Look', items: look });
    const recent = recentColours();
    if (recent.length)
      list.push({ label: 'Recent', items: recent.map((colour) => ({ name: colour, colour })) });
    return list;
  }, [palette]);
  if (!rows.length) return null;
  const current = value.trim().toLowerCase();
  return (
    <Rows>
      {rows.map((row) => (
        <Row key={row.label}>
          <RowLabel>{row.label}</RowLabel>
          <Chips>
            {row.items.map((item) => (
              <Chip
                key={`${row.label}:${item.name}`}
                type="button"
                aria-label={item.name}
                data-tip={item.name === item.colour ? item.colour : `${item.name} · ${item.colour}`}
                $colour={item.colour}
                $on={item.colour.toLowerCase() === current}
                onClick={() => onPick(item.colour)}
              />
            ))}
          </Chips>
        </Row>
      ))}
    </Rows>
  );
};
