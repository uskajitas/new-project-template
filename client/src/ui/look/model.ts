// The live theme. Every value becomes a CSS variable on :root (see apply.ts),
// so components read var(--x) and never hardcode a look.

export interface Media {
  url: string;
  kind: 'image' | 'video' | 'none';
}

export interface Backdrop {
  media: Media;
  brightness: number; // 0..1.5
  saturation: number; // 0..2
  contrast: number; // 0.5..1.5
  blur: number; // px
  tint: number; // 0..1 strength of the colour gradients over it
  vignette: number; // 0..1
  position: string; // legacy free text; ignored when posX/posY are set
  posX: number; // 0..100 percent, where the picture is anchored horizontally
  posY: number; // 0..100 percent
  scale: number; // 1..3, zoom into the picture
}

export interface Glass {
  opacity: number; // 0..0.6  white fill strength
  dark: number; // 0..0.8  dark fill strength (readability)
  blur: number; // px
  saturation: number; // 1..2.5
  border: number; // 0..1 border alpha
  sheen: number; // 0..1 top highlight
  radius: number; // px
}

/** One kind of button: its colour, how much of it fills the button, its border and glow, and its text colour. */
export interface ButtonLook {
  colour: string;
  text: string;
  fill: number; // 0..1
  border: number; // 0..1
  glow: number; // 0..1
  glass: boolean; // the button glass under the colour
}
export type ButtonKind = 'primary' | 'secondary' | 'alt' | 'danger';

export interface ThemeDoc {
  version: 1;
  colours: {
    primary: string;
    info: string;
    ok: string;
    warn: string;
    danger: string;
    pink: string;
    text: string;
    textDim: string;
    bg: string;
    navPipelines: string;
    navSandbox: string;
    navConnect: string;
    navDocs: string;
    navAdmin: string;
  };
  backdrop: Backdrop;
  band: Backdrop;
  glass: {
    widget: Glass;
    card: Glass;
    sidebar: Glass;
    topbar: Glass;
    input: Glass;
    button: Glass;
    dropdown: Glass;
    panel: Glass;
    tooltip: Glass;
    badge: Glass;
    icon: Glass;
  };
  type: { fontSize: number; radius: number; textShadow: number };
  /** Multi-font UI: each role picks a family (system or Google). */
  fonts: {
    heading: string;
    body: string;
    mono: string;
    headingWeight: number;
    headingTracking: number;
    uppercaseHeaders: boolean;
  };
  tooltip: { delayMs: number; fontSize: number; maxWidth: number; padX: number; padY: number };
  buttons: Record<ButtonKind, ButtonLook> & {
    radius: number;
    padX: number;
    padY: number;
    fontSize: number;
    weight: number;
    uppercase: boolean;
  };
}

const glass = (o: Partial<Glass> = {}): Glass => ({
  opacity: 0.12,
  dark: 0.28,
  blur: 24,
  saturation: 1.7,
  border: 0.28,
  sheen: 0.45,
  radius: 14,
  ...o,
});

export const DEFAULT_THEME: ThemeDoc = {
  version: 1,
  colours: {
    primary: '#6fa3e8',
    info: '#38bdf8',
    ok: '#34d399',
    warn: '#fbbf24',
    danger: '#fb7185',
    pink: '#f472b6',
    text: '#eef0f6',
    textDim: '#9aa3b8',
    bg: '#0b0d12',
    navPipelines: '#60a5fa',
    navSandbox: '#fb923c',
    navConnect: '#2dd4bf',
    navDocs: '#34d399',
    navAdmin: '#94a3b8',
  },
  backdrop: {
    media: {
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2400&q=80',
      kind: 'image',
    },
    brightness: 0.55,
    saturation: 1.35,
    contrast: 1.05,
    blur: 2,
    tint: 0.6,
    vignette: 0.7,
    position: 'center',
    posX: 50,
    posY: 50,
    scale: 1,
  },
  band: {
    media: {
      url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=2400&q=80',
      kind: 'image',
    },
    brightness: 0.5,
    saturation: 1.3,
    contrast: 1.15,
    blur: 0,
    tint: 0.4,
    vignette: 0.9,
    position: 'center 35%',
    posX: 50,
    posY: 35,
    scale: 1,
  },
  glass: {
    widget: glass({
      opacity: 0.16,
      dark: 0.26,
      blur: 26,
      saturation: 1.8,
      border: 0.32,
      sheen: 0.55,
      radius: 16,
    }),
    card: glass({
      opacity: 0.13,
      dark: 0.3,
      blur: 26,
      saturation: 1.7,
      border: 0.26,
      sheen: 0.3,
      radius: 14,
    }),
    sidebar: glass({
      opacity: 0.12,
      dark: 0.3,
      blur: 26,
      saturation: 1.7,
      border: 0.24,
      sheen: 0.3,
      radius: 0,
    }),
    topbar: glass({
      opacity: 0.1,
      dark: 0.5,
      blur: 18,
      saturation: 1.5,
      border: 0.2,
      sheen: 0.25,
      radius: 0,
    }),
    input: glass({
      opacity: 0.08,
      dark: 0.35,
      blur: 14,
      saturation: 1.4,
      border: 0.24,
      sheen: 0.25,
      radius: 10,
    }),
    button: glass({
      opacity: 0.16,
      dark: 0.1,
      blur: 14,
      saturation: 1.6,
      border: 0.28,
      sheen: 0.45,
      radius: 10,
    }),
    dropdown: glass({
      opacity: 0.1,
      dark: 0.55,
      blur: 22,
      saturation: 1.6,
      border: 0.24,
      sheen: 0.2,
      radius: 12,
    }),
    panel: glass({
      opacity: 0.1,
      dark: 0.55,
      blur: 26,
      saturation: 1.6,
      border: 0.26,
      sheen: 0.25,
      radius: 14,
    }),
    tooltip: glass({
      opacity: 0.14,
      dark: 0.62,
      blur: 18,
      saturation: 1.6,
      border: 0.3,
      sheen: 0.35,
      radius: 8,
    }),
    badge: glass({
      opacity: 0.16,
      dark: 0.1,
      blur: 8,
      saturation: 1.5,
      border: 0.5,
      sheen: 0.35,
      radius: 999,
    }),
    icon: glass({
      opacity: 0.18,
      dark: 0.12,
      blur: 8,
      saturation: 1.6,
      border: 0.3,
      sheen: 0.35,
      radius: 9,
    }),
  },
  type: { fontSize: 14, radius: 12, textShadow: 0.6 },
  fonts: {
    heading: 'Inter',
    body: 'Inter',
    mono: 'JetBrains Mono',
    headingWeight: 800,
    headingTracking: 0.01,
    uppercaseHeaders: true,
  },
  tooltip: { delayMs: 350, fontSize: 0.76, maxWidth: 320, padX: 10, padY: 6 },
  buttons: {
    primary: {
      colour: '#7c5cff',
      text: '#ffffff',
      fill: 0.65,
      border: 0.9,
      glow: 0.35,
      glass: true,
    },
    secondary: {
      colour: '#ffffff',
      text: '#ffffff',
      fill: 0.08,
      border: 0.3,
      glow: 0,
      glass: true,
    },
    alt: { colour: '#9aa3b8', text: '#c8cfdc', fill: 0, border: 0, glow: 0, glass: false },
    danger: { colour: '#fb7185', text: '#fb7185', fill: 0.12, border: 0.5, glow: 0, glass: true },
    radius: 10,
    padX: 15,
    padY: 8,
    fontSize: 0.88,
    weight: 600,
    uppercase: false,
  },
};

/** Deep-merge a stored (possibly older / partial) theme over the defaults. Keys the defaults do
 *  not know (an older document's) are ignored. */
export function mergeTheme(stored: any): ThemeDoc {
  if (!stored || typeof stored !== 'object') return DEFAULT_THEME;
  const out: any = JSON.parse(JSON.stringify(DEFAULT_THEME));
  const walk = (dst: any, src: any) => {
    for (const k of Object.keys(src || {})) {
      if (
        src[k] &&
        typeof src[k] === 'object' &&
        !Array.isArray(src[k]) &&
        dst[k] &&
        typeof dst[k] === 'object'
      )
        walk(dst[k], src[k]);
      else if (k in dst && src[k] !== undefined) dst[k] = src[k];
    }
  };
  walk(out, stored);
  return out;
}
