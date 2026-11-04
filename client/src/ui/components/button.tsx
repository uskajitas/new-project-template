import styled, { css } from 'styled-components';
import { glass, shadowed } from './glass';

// ── Glass buttons ────────────────────────────────────────────────────────────
// Four kinds, each tuned in Look → Buttons: primary (the main action), secondary (the default),
// alt (Cancel, Close, Back) and danger (Remove).
export type ButtonKind = 'primary' | 'secondary' | 'alt' | 'danger';
export const Button = styled.button<{ $variant?: ButtonKind; $small?: boolean }>`
  ${({ $variant = 'secondary' }) => css`
    ${glass('button')}
    background: var(--btn-${$variant}-bg), var(--btn-${$variant}-glass, var(--g-button-bg));
    border-color: var(--btn-${$variant}-border);
    backdrop-filter: var(--btn-${$variant}-blur);
    -webkit-backdrop-filter: var(--btn-${$variant}-blur);
    box-shadow: var(--btn-${$variant}-sheen), var(--btn-${$variant}-glow);
    color: var(--btn-${$variant}-text);
    &:hover:not(:disabled) {
      filter: brightness(1.15);
      border-color: rgba(var(--btn-${$variant}-rgb), 0.95);
      box-shadow:
        var(--btn-${$variant}-sheen),
        0 0 18px rgba(var(--btn-${$variant}-rgb), 0.45);
    }
  `}
  border-radius: var(--btn-radius);
  white-space: nowrap;
  flex: none;
  cursor: pointer;
  font-weight: var(--btn-weight);
  text-transform: var(--btn-transform);
  font-size: ${({ $small }) =>
    $small ? 'calc(var(--btn-font-size) * 0.88)' : 'var(--btn-font-size)'};
  padding: ${({ $small }) => ($small ? 'var(--btn-pad-small)' : 'var(--btn-pad)')};
  ${shadowed}
  transition:
    border-color 0.15s,
    box-shadow 0.15s,
    filter 0.15s,
    transform 0.08s;
  &:active:not(:disabled) {
    transform: translateY(1px);
  }
  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;
