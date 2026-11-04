import styled from 'styled-components';
import { glass, heading, mono, shadowed, tintedGlass } from './glass';

// Shared pieces for every screen. All colour, glass and type come from the
// CSS variables set by look/apply.ts.

export const PageTitle = styled.h1`
  margin: 0 0 6px;
  font-size: 1.7rem;
  ${heading}
  background: linear-gradient(90deg, #fff, rgba(var(--c-primary-rgb), 0.85) 70%, var(--c-info));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
`;

export const PageSub = styled.p`
  color: var(--c-textDim);
  margin: 0 0 20px;
  ${shadowed}
`;

export const Card = styled.section`
  ${glass('card')}
  padding: 18px 20px;
  margin-bottom: 18px;
  box-shadow:
    var(--g-card-sheen),
    0 10px 40px rgba(0, 0, 0, 0.35);
`;

export const CardTitle = styled.h2`
  margin: 0 0 12px;
  font-size: 1.05rem;
  ${heading}
`;

export const Row = styled.div<{ $gap?: number; $wrap?: boolean; $align?: string }>`
  display: flex;
  align-items: ${({ $align }) => $align || 'center'};
  gap: ${({ $gap }) => $gap ?? 8}px;
  flex-wrap: ${({ $wrap }) => ($wrap ? 'wrap' : 'nowrap')};
`;

export const Mono = styled.span`
  ${mono}
  font-size: 0.82em;
`;

export type Tone = 'ok' | 'warn' | 'bad' | 'dim' | 'info';
const toneVar = (tone?: Tone) =>
  tone === 'ok'
    ? 'var(--c-ok-rgb)'
    : tone === 'bad'
      ? 'var(--c-danger-rgb)'
      : tone === 'warn'
        ? 'var(--c-warn-rgb)'
        : tone === 'info'
          ? 'var(--c-primary-rgb)'
          : '154, 163, 184';

export const Badge = styled.span<{ $tone?: Tone }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  padding: 0 9px;
  height: 22px;
  line-height: 22px;
  white-space: nowrap;
  color: rgb(${({ $tone }) => toneVar($tone)});
  text-shadow: none;
  ${({ $tone }) => tintedGlass('badge', toneVar($tone))}
  line-height: 22px;
`;

export const Dot = styled.span<{ $tone?: Tone }>`
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(${({ $tone }) => toneVar($tone)});
  box-shadow: 0 0 6px rgba(${({ $tone }) => toneVar($tone)}, 0.6);
`;

export const Chip = styled.span`
  display: inline-block;
  font-size: 0.72rem;
  padding: 1px 8px;
  margin: 1px 4px 1px 0;
  color: rgba(230, 235, 255, 0.85);
  ${mono}
  ${tintedGlass('badge', '154, 163, 184')}
`;

export const Empty = styled.div`
  color: var(--c-textDim);
  padding: 24px;
  text-align: center;
  font-size: 0.9rem;
`;

export const ErrorLine = styled.div`
  color: var(--c-danger);
  font-size: 0.85rem;
  margin: 8px 0;
`;

export const errMsg = (e: unknown): string => (e instanceof Error ? e.message : String(e));

export const Pill = styled.span<{ $c: string }>`
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 999px;
  color: #fff;
  background: ${({ $c }) => $c}33;
  box-shadow: inset 0 0 0 1px ${({ $c }) => $c};
  white-space: nowrap;
`;
