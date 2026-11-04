import type { Backdrop, Glass, ThemeDoc } from './model';
import { loadGoogleFont } from './fonts';
import { toRgba } from '../components/color/color_parse';

// Turn the theme document into CSS variables on :root. Components read the
// variables; nothing re-renders when the theme changes, the browser just
// repaints. Cheap enough to run on every slider tick.

// Any colour the picker writes (hex, rgb, hsl), as red, green and blue; black when unreadable.
function hexToRgb(colour: string): [number, number, number] {
  const rgba = toRgba(colour);
  return rgba ? [rgba[0], rgba[1], rgba[2]] : [0, 0, 0];
}
export const rgba = (hex: string, a: number) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

function glassVars(prefix: string, g: Glass, set: (k: string, v: string) => void) {
  set(
    `${prefix}-bg`,
    `linear-gradient(135deg, rgba(255,255,255,${(g.opacity * 1.25).toFixed(3)}), rgba(255,255,255,${(g.opacity * 0.45).toFixed(3)}) 55%, rgba(255,255,255,${(g.opacity * 0.2).toFixed(3)})), linear-gradient(160deg, rgba(14,16,28,${g.dark.toFixed(3)}), rgba(14,16,28,${(g.dark * 0.8).toFixed(3)}))`,
  );
  set(`${prefix}-filter`, `blur(${g.blur}px) saturate(${Math.round(g.saturation * 100)}%)`);
  set(`${prefix}-border`, `rgba(255,255,255,${g.border.toFixed(3)})`);
  set(
    `${prefix}-sheen`,
    `inset 0 1px 0 rgba(255,255,255,${g.sheen.toFixed(3)}), inset 1px 0 0 rgba(255,255,255,${(g.sheen * 0.35).toFixed(3)})`,
  );
  set(`${prefix}-radius`, `${g.radius}px`);
  set(`${prefix}-border-a`, g.border.toFixed(3));
}

function backdropVars(prefix: string, b: Backdrop, set: (k: string, v: string) => void) {
  set(`${prefix}-url`, b.media.kind === 'image' && b.media.url ? `url("${b.media.url}")` : 'none');
  set(
    `${prefix}-filter`,
    `brightness(${b.brightness}) saturate(${b.saturation}) contrast(${b.contrast})${b.blur ? ` blur(${b.blur}px)` : ''}`,
  );
  set(`${prefix}-tint`, String(b.tint));
  set(`${prefix}-vignette`, String(b.vignette));
  set(`${prefix}-position`, `${b.posX ?? 50}% ${b.posY ?? 50}%`);
  set(`${prefix}-x`, String(b.posX ?? 50));
  set(`${prefix}-y`, String(b.posY ?? 50));
  set(`${prefix}-scale`, String(b.scale ?? 1));
  set(`${prefix}-zoom`, String(Math.max(1, b.scale ?? 1)));
  set(`${prefix}-fit`, (b.scale ?? 1) < 1 ? 'contain' : 'cover');
  set(`${prefix}-bleed`, `${(b.blur || 0) * 2}px`);
}

export function applyTheme(t: ThemeDoc, target?: HTMLElement | null): void {
  const root = target || document.documentElement;
  const set = (k: string, v: string) => root.style.setProperty(`--${k}`, v);
  const c = t.colours;
  for (const [k, v] of Object.entries(c)) set(`c-${k}`, v);
  for (const [k, v] of Object.entries(c)) {
    const rgba = typeof v === 'string' ? toRgba(v) : null;
    if (!rgba) continue;
    const [r, g, b] = rgba;
    set(`c-${k}-rgb`, `${r}, ${g}, ${b}`);
  }
  backdropVars('bd', t.backdrop, set);
  backdropVars('band', t.band, set);
  const L = t.landing;
  backdropVars('ld-hero', L.heroVideo, set);
  backdropVars('ld-how', L.imageHow, set);
  backdropVars('ld-agents', L.imageAgents, set);
  backdropVars('ld-arch', L.imageArchitecture, set);
  backdropVars('ld-rel', L.imageReliability, set);
  set('ld-logo', L.logo.kind === 'image' && L.logo.url ? `url("${L.logo.url}")` : 'none');
  set('ld-hero-h', `${L.heroHeight}px`);
  set('ld-gap', `${L.sectionGap}px`);
  set('ld-maxw', `${L.maxWidth}px`);
  set('ld-veil', String(L.heroVeil));
  set('ld-band-veil', String(L.bandVeil ?? 0.7));
  set('ld-band-fade', `${L.bandFade ?? 140}px`);
  set('ld-band-blend', L.bandBlend || 'screen');
  set('ld-band-opacity', String(L.bandOpacity ?? 0.85));
  for (const [k, g] of Object.entries(t.glass)) glassVars(`g-${k}`, g, set);
  set('font-size', `${t.type.fontSize}px`);
  set('radius', `${t.type.radius}px`);
  set('text-shadow', `0 1px 2px rgba(0,0,0,${t.type.textShadow.toFixed(2)})`);
  const fam = (f: string, fallback: string) => `"${f}", ${fallback}`;
  set('font-heading', fam(t.fonts.heading, 'system-ui, sans-serif'));
  set('font-body', fam(t.fonts.body, 'system-ui, sans-serif'));
  set('font-mono', fam(t.fonts.mono, 'ui-monospace, Menlo, Consolas, monospace'));
  set('heading-weight', String(t.fonts.headingWeight));
  set('heading-tracking', `${t.fonts.headingTracking}em`);
  set('headers-transform', t.fonts.uppercaseHeaders ? 'uppercase' : 'none');
  for (const f of [t.fonts.heading, t.fonts.body, t.fonts.mono]) loadGoogleFont(f);
  set('tip-delay', String(t.tooltip.delayMs));
  set('tip-size', `${t.tooltip.fontSize}rem`);
  set('tip-maxw', `${t.tooltip.maxWidth}px`);
  set('tip-pad', `${t.tooltip.padY}px ${t.tooltip.padX}px`);
  set('grid-alpha', String(t.canvas.gridAlpha));
  set('edge-alpha', String(t.canvas.edgeAlpha));
  set('pulse-width', String(t.canvas.pulseWidth));
  const b = t.buttons;
  for (const k of ['primary', 'secondary', 'alt', 'danger'] as const) {
    const v = b[k];
    set(`btn-${k}-rgb`, hexToRgb(v.colour).join(', '));
    set(
      `btn-${k}-bg`,
      `linear-gradient(135deg, ${rgba(v.colour, v.fill)}, ${rgba(v.colour, v.fill * 0.6)})`,
    );
    set(`btn-${k}-border`, rgba(v.colour, v.border));
    set(`btn-${k}-glow`, `0 0 18px ${rgba(v.colour, v.glow)}`);
    set(`btn-${k}-text`, v.text);
    set(`btn-${k}-glass`, v.glass ? 'var(--g-button-bg)' : 'none');
    set(`btn-${k}-sheen`, v.glass ? 'var(--g-button-sheen)' : '0 0 0 transparent');
    set(`btn-${k}-blur`, v.glass ? 'var(--g-button-filter)' : 'none');
  }
  set('btn-radius', `${b.radius}px`);
  set('btn-pad', `${b.padY}px ${b.padX}px`);
  set('btn-pad-small', `${Math.round(b.padY * 0.5)}px ${Math.round(b.padX * 0.73)}px`);
  set('btn-font-size', `${b.fontSize}rem`);
  set('btn-weight', String(b.weight));
  set('btn-transform', b.uppercase ? 'uppercase' : 'none');
  const d = t.dashboard;
  set('dash-hole', `rgba(255,255,255,${d.hole})`);
  set('dash-line', `rgba(255,255,255,${d.line})`);
  set('dash-grid', `rgba(255,255,255,${d.grid})`);
  set('dash-label', `rgba(255,255,255,${d.label})`);
  set('dash-zone-gap', `${d.zoneGap}px`);
  set('dash-cell-gap', `${d.cellGap}px`);
  set('dash-bar', `${Math.round(d.bar * 100)}%`);
}
