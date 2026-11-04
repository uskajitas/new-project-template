import { css } from 'styled-components';

// One glass recipe, parameterised by surface. Every surface reads its own
// CSS variables (set by look/apply.ts) so the Look panel tunes each one.
export type Surface =
  | 'widget'
  | 'card'
  | 'sidebar'
  | 'topbar'
  | 'feed'
  | 'input'
  | 'button'
  | 'dropdown'
  | 'panel'
  | 'tooltip'
  | 'badge'
  | 'icon'
  | 'dashZone'
  | 'dashCell'
  | 'dashTalk';

export const glass = (s: Surface) => css`
  background: var(--g-${s}-bg);
  backdrop-filter: var(--g-${s}-filter);
  -webkit-backdrop-filter: var(--g-${s}-filter);
  border: 1px solid var(--g-${s}-border);
  box-shadow: var(--g-${s}-sheen);
  border-radius: var(--g-${s}-radius);
`;

/** Same glass, plus the outer drop for things that float over content. */
export const glassRaised = (s: Surface) => css`
  ${glass(s)}
  box-shadow: var(--g-${s}-sheen), 0 18px 48px rgba(0, 0, 0, 0.45);
`;

export const heading = css`
  font-family: var(--font-heading);
  font-weight: var(--heading-weight);
  letter-spacing: var(--heading-tracking);
`;
export const mono = css`
  font-family: var(--font-mono);
`;
export const shadowed = css`
  text-shadow: var(--text-shadow);
`;

/** Glass tinted by a colour: badges and icon tiles. `rgbVar` is a CSS var holding an rgb triplet. */
// A 1px border on a blurred, rounded element rasterises as a lumpy oval;
// an inset ring in the box-shadow is anti-aliased with the shape. The tile
// is promoted to its own layer so the blur does not re-sample the ring.
export const tintedGlass = (s: 'badge' | 'icon', rgbVar: string) => css`
  background: var(--g-${s}-bg), rgba(${rgbVar}, 0.18);
  backdrop-filter: var(--g-${s}-filter);
  -webkit-backdrop-filter: var(--g-${s}-filter);
  border: 0;
  box-shadow:
    inset 0 0 0 1px rgba(${rgbVar}, calc(var(--g-${s}-border-a, 0.5))),
    var(--g-${s}-sheen),
    0 0 8px rgba(${rgbVar}, 0.25);
  border-radius: var(--g-${s}-radius);
  transform: translateZ(0);
  backface-visibility: hidden;
  line-height: 0;
  svg {
    display: block;
  }
`;
