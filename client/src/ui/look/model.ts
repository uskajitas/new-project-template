// The live theme. Everything the Look panel can change lives here, and every
// value becomes a CSS variable on :root (see apply.ts), so components read
// var(--x) and never hardcode a look.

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
  scale: number; // 0 the whole picture, 1 fills the screen, up to 3 zooms in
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

export interface LandingDoc {
  heroVideo: Backdrop; // ambient loop behind the hero (video or image); its brightness/blur/tint apply
  imageHow: Backdrop; // still beside "how it works"
  imageAgents: Backdrop; // still behind "programmatic access"
  imageArchitecture: Backdrop; // still behind "architecture"
  imageReliability: Backdrop; // still behind "reliability model"
  logo: Media; // nav and footer mark; empty = the built-in mark
  heroHeight: number; // px, the live fleet visual
  sectionGap: number; // px, vertical rhythm between sections
  maxWidth: number; // px, content width
  heroVeil: number; // 0..1 darkening over the hero media so copy reads
  bandVeil: number; // 0..1 darkening over band stills on the copy side
  bandFade: number; // px, how far a band still melts into the page at top and bottom
  bandBlend: 'screen' | 'normal'; // screen: black in the still becomes the page backdrop
  bandOpacity: number; // 0..1 how much of the still shows at all
}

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
    fleet: string;
    node: string;
    project: string;
    navWorkspace: string;
    navAgent: string;
    navFleet: string;
    navImprovement: string;
    navCapabilities: string;
    navActivity: string;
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
    feed: Glass;
    input: Glass;
    button: Glass;
    dropdown: Glass;
    panel: Glass;
    tooltip: Glass;
    badge: Glass;
    icon: Glass;
    dashZone: Glass;
    dashCell: Glass;
    dashTalk: Glass;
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
  canvas: { gridAlpha: number; edgeAlpha: number; pulseWidth: number };
  /** The fleet dashboard: empty slots, lines, label fill, gaps and block strength. */
  dashboard: {
    hole: number;
    line: number;
    grid: number;
    label: number;
    zoneGap: number;
    cellGap: number;
    bar: number;
  };
  /** The public landing page has its own media and rhythm; only meaningful in the landing scope. */
  landing: LandingDoc;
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
    primary: '#7c5cff',
    info: '#38bdf8',
    ok: '#34d399',
    warn: '#fbbf24',
    danger: '#fb7185',
    pink: '#f472b6',
    text: '#eef0f6',
    textDim: '#9aa3b8',
    bg: '#0b0d12',
    fleet: '#a08cff',
    node: '#38bdf8',
    project: '#f472b6',
    navWorkspace: '#22d3ee',
    navAgent: '#a78bfa',
    navFleet: '#60a5fa',
    navImprovement: '#fb923c',
    navCapabilities: '#2dd4bf',
    navActivity: '#fbbf24',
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
    feed: glass({
      opacity: 0.1,
      dark: 0.22,
      blur: 26,
      saturation: 1.7,
      border: 0.22,
      sheen: 0.15,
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
    dashZone: glass({
      opacity: 0.05,
      dark: 0.4,
      blur: 22,
      saturation: 1.6,
      border: 0.04,
      sheen: 0.02,
      radius: 6,
    }),
    dashCell: glass({
      opacity: 0.05,
      dark: 0.1,
      blur: 6,
      saturation: 1.4,
      border: 0.025,
      sheen: 0,
      radius: 3,
    }),
    dashTalk: glass({
      opacity: 0.1,
      dark: 0.58,
      blur: 18,
      saturation: 1.6,
      border: 0.28,
      sheen: 0.3,
      radius: 16,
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
  canvas: { gridAlpha: 0.3, edgeAlpha: 0.9, pulseWidth: 3 },
  dashboard: {
    hole: 0.012,
    line: 0.04,
    grid: 0.05,
    label: 0.012,
    zoneGap: 4,
    cellGap: 2,
    bar: 0.55,
  },
  landing: {
    heroVideo: {
      media: { url: '', kind: 'none' },
      brightness: 0.7,
      saturation: 1.1,
      contrast: 1.05,
      blur: 0,
      tint: 0.2,
      vignette: 0.6,
      position: 'center',
      posX: 50,
      posY: 50,
      scale: 1,
    },
    imageHow: {
      media: { url: '', kind: 'none' },
      brightness: 1,
      saturation: 1,
      contrast: 1,
      blur: 0,
      tint: 0,
      vignette: 0.2,
      position: 'center',
      posX: 50,
      posY: 50,
      scale: 1,
    },
    imageAgents: {
      media: { url: '', kind: 'none' },
      brightness: 0.6,
      saturation: 1,
      contrast: 1.05,
      blur: 0,
      tint: 0.3,
      vignette: 0.7,
      position: 'center',
      posX: 50,
      posY: 50,
      scale: 1,
    },
    imageArchitecture: {
      media: { url: '', kind: 'none' },
      brightness: 0.6,
      saturation: 1,
      contrast: 1.05,
      blur: 0,
      tint: 0.3,
      vignette: 0.7,
      position: 'center',
      posX: 50,
      posY: 50,
      scale: 1,
    },
    imageReliability: {
      media: { url: '', kind: 'none' },
      brightness: 0.6,
      saturation: 1,
      contrast: 1.05,
      blur: 0,
      tint: 0.3,
      vignette: 0.7,
      position: 'center',
      posX: 50,
      posY: 50,
      scale: 1,
    },
    logo: { url: '', kind: 'none' },
    heroHeight: 520,
    sectionGap: 96,
    maxWidth: 1200,
    heroVeil: 0.45,
    bandVeil: 0.7,
    bandFade: 140,
    bandBlend: 'screen',
    bandOpacity: 0.85,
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

export const BUTTON_KINDS: { key: ButtonKind; label: string; hint: string }[] = [
  { key: 'primary', label: 'Primary', hint: 'the main action: Add, Save' },
  { key: 'secondary', label: 'Secondary', hint: 'other actions' },
  { key: 'alt', label: 'Alt', hint: 'Cancel, Close, Back' },
  { key: 'danger', label: 'Danger', hint: 'Remove, Delete' },
];

/** Deep-merge a stored (possibly older / partial) theme over the defaults. */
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
      else if (src[k] !== undefined) dst[k] = src[k];
    }
  };
  walk(out, stored);
  return out;
}

export const GLASS_SURFACES: { key: keyof ThemeDoc['glass']; label: string; hint: string }[] = [
  { key: 'widget', label: 'Widgets', hint: 'cards on the node visualizer' },
  { key: 'card', label: 'Cards & tables', hint: 'every screen card and table' },
  { key: 'sidebar', label: 'Left menu', hint: 'sidebar surface, border and sheen' },
  { key: 'topbar', label: 'Top bar', hint: 'over the band picture' },
  { key: 'feed', label: 'Right menu (live feed)', hint: 'feed surface, border and sheen' },
  { key: 'input', label: 'Inputs', hint: 'text fields and textareas' },
  { key: 'button', label: 'Buttons', hint: '' },
  { key: 'dropdown', label: 'Dropdowns', hint: 'trigger and panel' },
  { key: 'panel', label: 'Look panel', hint: 'this floating panel' },
  { key: 'tooltip', label: 'Tooltips', hint: 'hover hints' },
  { key: 'badge', label: 'Badges', hint: 'state pills, service badges, tags' },
  { key: 'icon', label: 'Icon tiles', hint: 'widget glyphs, feed switches, menu icons' },
];

export const FONT_ROLES: { key: 'heading' | 'body' | 'mono'; label: string; hint: string }[] = [
  {
    key: 'heading',
    label: 'Headings',
    hint: 'page titles, widget titles, menu groups, table headers',
  },
  { key: 'body', label: 'Body', hint: 'everything else' },
  { key: 'mono', label: 'Mono', hint: 'ids, values, code, times' },
];
