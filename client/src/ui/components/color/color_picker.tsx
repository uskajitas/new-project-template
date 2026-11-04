// The colour picker from xdesigner (client/src/editor/ui/color/ColorPickerCustom.tsx): saturation
// and value, hue, alpha, and hex, rgba or hsla. It styles itself through --ws-* variables, which
// easy_color.tsx sets from the look.
import { useRef, useEffect, useCallback, useState } from 'react';
import styled from 'styled-components';
import { Dropdown } from '../dropdown';
import { toRgba } from './color_parse';

// ─── Types ───────────────────────────────────────────────────────────

type ColorMode = 'hex' | 'rgba' | 'hsla';

interface Props {
  /** Initial color (hex, rgb/rgba, or hsl/hsla string) */
  color: string;
  /** Fires on every drag pixel — caller decides whether to use it */
  onChange?: (color: string) => void;
  /** Fires once on mouseup */
  onChangeComplete?: (color: string) => void;
}

// ─── Color math (pure functions, no deps) ────────────────────────────

/** HSV+A → RGBA (0–255) */
const hsvToRgba = (
  h: number,
  s: number,
  v: number,
  a: number,
): [number, number, number, number] => {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))));
  };
  return [f(5), f(3), f(1), a];
};

/** HSV → hex (no alpha) */
const hsvToHex = (h: number, s: number, v: number): string => {
  const [r, g, b] = hsvToRgba(h, s, v, 1);
  return '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');
};

/** HSV+A → hex, 8-digit (#RRGGBBAA) when a<1, 6-digit otherwise. */
const hsvToHexA = (h: number, s: number, v: number, a: number): string => {
  const [r, g, b] = hsvToRgba(h, s, v, 1);
  const toHex = (c: number) => c.toString(16).padStart(2, '0');
  const base = '#' + [r, g, b].map(toHex).join('');
  if (a >= 1) return base;
  const aByte = Math.round(Math.max(0, Math.min(1, a)) * 255);
  return base + toHex(aByte);
};

/** HSV → HSLA */
const hsvToHsla = (
  h: number,
  s: number,
  v: number,
  a: number,
): [number, number, number, number] => {
  const l = v * (1 - s / 2);
  const sl = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return [h, sl, l, a];
};

/** RGBA (0–255) → HSV+A */
const rgbaToHsva = (
  r: number,
  g: number,
  b: number,
  a: number,
): [number, number, number, number] => {
  const r1 = r / 255,
    g1 = g / 255,
    b1 = b / 255;
  const max = Math.max(r1, g1, b1),
    min = Math.min(r1, g1, b1);
  const d = max - min;
  let hue = 0;
  if (d !== 0) {
    if (max === r1) hue = 60 * (((g1 - b1) / d) % 6);
    else if (max === g1) hue = 60 * ((b1 - r1) / d + 2);
    else hue = 60 * ((r1 - g1) / d + 4);
  }
  if (hue < 0) hue += 360;
  const sat = max === 0 ? 0 : d / max;
  return [hue, sat, max, a];
};

/** Hex → HSVA — supports 3, 6, and 8 digit hex (8 = #RRGGBBAA) */
const hexToHsva = (hex: string): [number, number, number, number] => {
  const h6 = hex.replace('#', '');
  let r: number, g: number, b: number;
  let a = 1;
  if (h6.length === 3) {
    r = parseInt(h6[0] + h6[0], 16);
    g = parseInt(h6[1] + h6[1], 16);
    b = parseInt(h6[2] + h6[2], 16);
  } else if (h6.length === 8) {
    r = parseInt(h6.slice(0, 2), 16);
    g = parseInt(h6.slice(2, 4), 16);
    b = parseInt(h6.slice(4, 6), 16);
    a = parseInt(h6.slice(6, 8), 16) / 255;
    const [hh, ss, vv] = rgbaToHsva(r, g, b, 1);
    return [hh, ss, vv, a];
  } else {
    r = parseInt(h6.slice(0, 2), 16);
    g = parseInt(h6.slice(2, 4), 16);
    b = parseInt(h6.slice(4, 6), 16);
  }
  return rgbaToHsva(r, g, b, 1);
};

/** Parse any color string → HSVA + detected mode */
const parseColor = (
  val: string,
): { h: number; s: number; v: number; a: number; mode: ColorMode } => {
  val = val.trim();
  // hsla / hsl, read from its own numbers so a grey keeps its hue
  const hslMatch = val.match(
    /^hsla?\(\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%\s*(?:[,/]\s*([\d.]+))?\s*\)$/i,
  );
  if (hslMatch) {
    const hh = parseFloat(hslMatch[1]);
    const sl = parseFloat(hslMatch[2]) / 100;
    const l = parseFloat(hslMatch[3]) / 100;
    const a = hslMatch[4] !== undefined ? parseFloat(hslMatch[4]) : 1;
    // HSL → HSV
    const vv = l + sl * Math.min(l, 1 - l);
    const sv = vv === 0 ? 0 : 2 * (1 - l / vv);
    return { h: ((hh % 360) + 360) % 360, s: sv, v: vv, a, mode: 'hsla' };
  }
  const rgba = toRgba(val);
  if (rgba) {
    const [hh, ss, vv] = rgbaToHsva(rgba[0], rgba[1], rgba[2], 1);
    return { h: hh, s: ss, v: vv, a: rgba[3], mode: val.startsWith('#') ? 'hex' : 'rgba' };
  }
  return { h: 0, s: 1, v: 1, a: 1, mode: 'hex' };
};

/** Format HSVA to output string by mode */
const formatOutput = (h: number, s: number, v: number, a: number, mode: ColorMode): string => {
  if (mode === 'hex') {
    return hsvToHexA(h, s, v, a);
  }
  if (mode === 'rgba') {
    const [r, g, b] = hsvToRgba(h, s, v, a);
    return a < 1 ? `rgba(${r}, ${g}, ${b}, ${parseFloat(a.toFixed(2))})` : `rgb(${r}, ${g}, ${b})`;
  }
  // hsla
  const [hh, sl, l] = hsvToHsla(h, s, v, a);
  return a < 1
    ? `hsla(${Math.round(hh)}, ${Math.round(sl * 100)}%, ${Math.round(l * 100)}%, ${parseFloat(a.toFixed(2))})`
    : `hsl(${Math.round(hh)}, ${Math.round(sl * 100)}%, ${Math.round(l * 100)}%)`;
};

/** Format for the preview swatch (always needs rgba for alpha) */
const formatPreview = (h: number, s: number, v: number, a: number): string => {
  const [r, g, b] = hsvToRgba(h, s, v, a);
  return a < 1 ? `rgba(${r},${g},${b},${a})` : hsvToHex(h, s, v);
};

// ─── Checkerboard for alpha backgrounds ─────────────────────────────

const CHECKER = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='4' height='4' fill='%23ccc'/%3E%3Crect x='4' y='4' width='4' height='4' fill='%23ccc'/%3E%3Crect x='4' width='4' height='4' fill='%23fff'/%3E%3Crect y='4' width='4' height='4' fill='%23fff'/%3E%3C/svg%3E")`;

// ─── Styled ──────────────────────────────────────────────────────────

const Root = styled.div`
  position: relative;
  z-index: 1;
  width: 225px;
  font-family: Arial, Helvetica, sans-serif;
  * {
    -webkit-user-drag: none !important;
    user-select: none !important;
    box-sizing: border-box;
  }
`;

const SatCanvas = styled.canvas`
  display: block;
  width: 225px;
  height: 150px;
  border-radius: 2px;
  cursor: crosshair;
`;

const SliderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
`;

const SliderWrap = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const HueCanvas = styled.canvas`
  display: block;
  width: 100%;
  height: 10px;
  border-radius: 5px;
  cursor: crosshair;
`;

const AlphaCanvas = styled.canvas`
  display: block;
  width: 100%;
  height: 10px;
  border-radius: 5px;
  cursor: crosshair;
`;

const PreviewCircle = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${CHECKER};
  position: relative;
  overflow: hidden;
`;

const PreviewColor = styled.div`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.15);
`;

const FmtRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
`;

const FmtMenu = styled.div`
  flex-shrink: 0;
  width: 84px;
`;

const FmtFields = styled.div`
  display: flex;
  gap: 4px;
  flex: 1;
`;

const FmtInput = styled.input`
  flex: 1;
  min-width: 0;
  width: 100%;
  height: 26px;
  padding: 0 6px;
  font-size: 11px;
  font-family: ui-monospace, monospace;
  border: 1px solid var(--ws-border, var(--ws-input-border, hsl(210, 15%, 88%)));
  border-radius: 4px;
  outline: none;
  background: var(--ws-input-bg, #fff);
  color: var(--ws-text-primary, #333);
  user-select: text !important;
  text-align: left;
  &:focus {
    border-color: var(--ws-accent, #52a1fe);
  }
  &[data-sm='1'] {
    text-align: center;
  }
  /* Hex mode — guarantee room for #FFFFFFFF (8-digit alpha). */
  &[data-hex='1'] {
    min-width: 96px;
  }
`;

const FmtChannel = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  flex: 1;
`;

const FmtUnit = styled.span`
  font-size: 9px;
  color: var(--ws-text-faint, hsl(210, 10%, 70%));
  text-transform: uppercase;
  font-weight: 600;
`;

// ─── Component ───────────────────────────────────────────────────────

export const ColorPickerCustom = ({ color, onChange, onChangeComplete }: Props) => {
  // All mutable — zero React re-renders during drag
  const state = useRef({ h: 0, s: 1, v: 1, a: 1 });
  const modeRef = useRef<ColorMode>('hex');

  // DOM refs
  const satRef = useRef<HTMLCanvasElement>(null);
  const hueRef = useRef<HTMLCanvasElement>(null);
  const alphaRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const hexInputRef = useRef<HTMLInputElement>(null);
  const hslHRef = useRef<HTMLInputElement>(null);
  const hslSRef = useRef<HTMLInputElement>(null);
  const hslLRef = useRef<HTMLInputElement>(null);
  const rgbRRef = useRef<HTMLInputElement>(null);
  const rgbGRef = useRef<HTMLInputElement>(null);
  const rgbBRef = useRef<HTMLInputElement>(null);

  // Format (which input row is visible). 'hex' | 'hsl' | 'rgb'.
  // Internal color math mode tracks alpha via modeRef; this is just the UI format.
  const [fmt, setFmt] = useState<'hex' | 'hsl' | 'rgb'>(() => {
    const m = parseColor(color).mode;
    return m === 'hex' ? 'hex' : m === 'hsla' ? 'hsl' : 'rgb';
  });

  // ── Formatting helpers ──

  const getOutput = () => {
    const { h, s, v, a } = state.current;
    return formatOutput(h, s, v, a, modeRef.current);
  };

  const lastEmitted = useRef(color);
  const emitChange = () => {
    lastEmitted.current = getOutput();
    onChange?.(lastEmitted.current);
  };
  const emitComplete = () => onChangeComplete?.(getOutput());

  // ── Drawing ──

  const drawSat = () => {
    const c = satRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const W = c.width,
      H = c.height;
    const { h, s, v } = state.current;

    ctx.fillStyle = `hsl(${h}, 100%, 50%)`;
    ctx.fillRect(0, 0, W, H);

    const gW = ctx.createLinearGradient(0, 0, W, 0);
    gW.addColorStop(0, 'rgba(255,255,255,1)');
    gW.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gW;
    ctx.fillRect(0, 0, W, H);

    const gB = ctx.createLinearGradient(0, 0, 0, H);
    gB.addColorStop(0, 'rgba(0,0,0,0)');
    gB.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = gB;
    ctx.fillRect(0, 0, W, H);

    // Cursor
    const cx = s * W;
    const cy = (1 - v) * H;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  const drawSliderCursor = (
    ctx: CanvasRenderingContext2D,
    x: number,
    W: number,
    H: number,
    fillColor: string,
  ) => {
    const R = H / 2 + 2;
    const cx = Math.max(R, Math.min(W - R, x));
    const cy = H / 2;
    // Fill with current color
    ctx.beginPath();
    ctx.arc(cx, cy, R - 2, 0, Math.PI * 2);
    ctx.fillStyle = fillColor;
    ctx.fill();
    // Dark inner ring
    ctx.beginPath();
    ctx.arc(cx, cy, R - 1, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // White outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, R + 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  };

  const drawHue = () => {
    const c = hueRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const W = c.width,
      H = c.height;

    const g = ctx.createLinearGradient(0, 0, W, 0);
    for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${i * 60},100%,50%)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const cx = (state.current.h / 360) * W;
    drawSliderCursor(ctx, cx, W, H, `hsl(${state.current.h},100%,50%)`);
  };

  const drawAlpha = () => {
    const c = alphaRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const W = c.width,
      H = c.height;
    const { h, s, v, a } = state.current;

    // Checkerboard
    const size = 4;
    for (let x = 0; x < W; x += size) {
      for (let y = 0; y < H; y += size) {
        ctx.fillStyle = (x / size + y / size) % 2 === 0 ? '#ccc' : '#fff';
        ctx.fillRect(x, y, size, size);
      }
    }

    // Color gradient
    const solidHex = hsvToHex(h, s, v);
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, solidHex + '00');
    g.addColorStop(1, solidHex);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Cursor
    const cx = a * W;
    const [cr, cg, cb] = hsvToRgba(h, s, v, a);
    drawSliderCursor(ctx, cx, W, H, `rgba(${cr},${cg},${cb},${a})`);
  };

  const updateUI = (typing?: 'hsl') => {
    drawSat();
    drawHue();
    drawAlpha();
    const { h, s, v, a } = state.current;
    if (previewRef.current) previewRef.current.style.background = formatPreview(h, s, v, a);

    // Write per-format channel inputs (skip the one currently focused)
    const hex = hsvToHexA(h, s, v, a);
    const [r, g, b] = hsvToRgba(h, s, v, a);
    const [hh, sl, ll] = hsvToHsla(h, s, v, a);
    const active = document.activeElement;

    if (hexInputRef.current && active !== hexInputRef.current) {
      hexInputRef.current.value = hex.toUpperCase();
    }
    if (rgbRRef.current && active !== rgbRRef.current) rgbRRef.current.value = String(r);
    if (rgbGRef.current && active !== rgbGRef.current) rgbGRef.current.value = String(g);
    if (rgbBRef.current && active !== rgbBRef.current) rgbBRef.current.value = String(b);
    if (typing === 'hsl') return;
    if (hslHRef.current && active !== hslHRef.current)
      hslHRef.current.value = String(Math.round(hh));
    if (hslSRef.current && active !== hslSRef.current)
      hslSRef.current.value = String(Math.round(sl * 100));
    if (hslLRef.current && active !== hslLRef.current)
      hslLRef.current.value = String(Math.round(ll * 100));
  };

  // ── Init ──

  useEffect(() => {
    const parsed = parseColor(color);
    state.current = { h: parsed.h, s: parsed.s, v: parsed.v, a: parsed.a };
    modeRef.current = parsed.mode;

    if (satRef.current) {
      satRef.current.width = 225;
      satRef.current.height = 150;
    }
    if (hueRef.current) {
      hueRef.current.width = 185;
      hueRef.current.height = 10;
    }
    if (alphaRef.current) {
      alphaRef.current.width = 185;
      alphaRef.current.height = 10;
    }

    updateUI();
  }, []);

  // A value from outside moves the picker.
  useEffect(() => {
    if (color === lastEmitted.current) return;
    lastEmitted.current = color;
    const parsed = parseColor(color);
    state.current = { h: parsed.h, s: parsed.s, v: parsed.v, a: parsed.a };
    modeRef.current = parsed.mode;
    setFmt(parsed.mode === 'hex' ? 'hex' : parsed.mode === 'hsla' ? 'hsl' : 'rgb');
    updateUI();
  }, [color]);

  // The fields of a newly shown format are filled once they exist.
  useEffect(() => {
    updateUI();
  }, [fmt]);

  // ── Drag helpers ──

  const makeDrag =
    (onMove: (clientX: number, clientY: number) => void) => (e: React.MouseEvent) => {
      e.preventDefault();
      onMove(e.clientX, e.clientY);
      const move = (ev: MouseEvent) => {
        ev.preventDefault();
        onMove(ev.clientX, ev.clientY);
      };
      const up = () => {
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
        emitComplete();
      };
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    };

  // ── Sat/Value ──

  const satDown = useCallback(
    makeDrag((cx, cy) => {
      const c = satRef.current;
      if (!c) return;
      const r = c.getBoundingClientRect();
      state.current.s = Math.max(0, Math.min(1, (cx - r.left) / r.width));
      state.current.v = Math.max(0, Math.min(1, 1 - (cy - r.top) / r.height));
      updateUI();
      emitChange();
    }),
    [],
  );

  // ── Hue ──

  const hueDown = useCallback(
    makeDrag((cx) => {
      const c = hueRef.current;
      if (!c) return;
      const r = c.getBoundingClientRect();
      state.current.h = Math.max(0, Math.min(360, ((cx - r.left) / r.width) * 360));
      updateUI();
      emitChange();
    }),
    [],
  );

  // ── Alpha ──

  const alphaDown = useCallback(
    makeDrag((cx) => {
      const c = alphaRef.current;
      if (!c) return;
      const r = c.getBoundingClientRect();
      state.current.a = Math.max(0, Math.min(1, (cx - r.left) / r.width));
      // If user is touching alpha and mode is hex, switch to rgba
      if (modeRef.current === 'hex' && state.current.a < 1) {
        modeRef.current = 'rgba';
      }
      updateUI();
      emitChange();
    }),
    [],
  );

  // ── Format select ──

  const onFmtChange = useCallback((next: 'hex' | 'hsl' | 'rgb') => {
    setFmt(next);
    // Track internal mode for output formatting. Hex now supports alpha (8-digit),
    // so we don't clamp alpha to 1 when switching to hex.
    modeRef.current = next === 'hex' ? 'hex' : next === 'hsl' ? 'hsla' : 'rgba';
    updateUI();
    emitChange();
    emitComplete();
  }, []);

  // ── Channel inputs ──

  const onHexInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.trim();
    // Accept 3, 6, or 8 digit hex (with/without leading #). 8-digit = #RRGGBBAA.
    const bare = v.replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(bare) || /^[0-9a-f]{6}$/i.test(bare) || /^[0-9a-f]{8}$/i.test(bare)) {
      const [h, s, vv, a] = hexToHsva('#' + bare);
      state.current = { h, s, v: vv, a };
      modeRef.current = 'hex';
      updateUI();
      emitChange();
      emitComplete();
    } else if (v.startsWith('rgb') || v.startsWith('hsl')) {
      const parsed = parseColor(v);
      state.current = { h: parsed.h, s: parsed.s, v: parsed.v, a: parsed.a };
      modeRef.current = parsed.mode;
      updateUI();
      emitChange();
      emitComplete();
    }
  }, []);

  const onHslInput = useCallback(() => {
    const h = parseFloat(hslHRef.current?.value ?? '');
    const sPct = parseFloat(hslSRef.current?.value ?? '');
    const lPct = parseFloat(hslLRef.current?.value ?? '');
    if (isNaN(h) || isNaN(sPct) || isNaN(lPct)) return;
    const sl = Math.max(0, Math.min(1, sPct / 100));
    const l = Math.max(0, Math.min(1, lPct / 100));
    // HSL → HSV
    const vv = l + sl * Math.min(l, 1 - l);
    const sv = vv === 0 ? 0 : 2 * (1 - l / vv);
    state.current.h = ((h % 360) + 360) % 360;
    state.current.s = sv;
    state.current.v = vv;
    modeRef.current = 'hsla';
    updateUI('hsl');
    emitChange();
    emitComplete();
  }, []);

  const onRgbInput = useCallback(() => {
    const r = parseInt(rgbRRef.current?.value ?? '', 10);
    const g = parseInt(rgbGRef.current?.value ?? '', 10);
    const b = parseInt(rgbBRef.current?.value ?? '', 10);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return;
    const [h, s, vv] = rgbaToHsva(
      Math.max(0, Math.min(255, r)),
      Math.max(0, Math.min(255, g)),
      Math.max(0, Math.min(255, b)),
      state.current.a,
    );
    state.current.h = h;
    state.current.s = s;
    state.current.v = vv;
    modeRef.current = 'rgba';
    updateUI();
    emitChange();
    emitComplete();
  }, []);

  return (
    <Root>
      <SatCanvas ref={satRef} onMouseDown={satDown} />
      <SliderRow>
        <SliderWrap>
          <HueCanvas ref={hueRef} onMouseDown={hueDown} />
          <AlphaCanvas ref={alphaRef} onMouseDown={alphaDown} />
        </SliderWrap>
        <PreviewCircle>
          <PreviewColor ref={previewRef} />
        </PreviewCircle>
      </SliderRow>
      <FmtRow>
        <FmtMenu>
          <Dropdown
            variant="compact"
            fullWidth
            value={fmt}
            onChange={onFmtChange}
            options={[
              { value: 'hex', label: 'HEX' },
              { value: 'hsl', label: 'HSL' },
              { value: 'rgb', label: 'RGB' },
            ]}
          />
        </FmtMenu>
        {fmt === 'hex' && (
          <FmtFields>
            <FmtInput data-hex="1" ref={hexInputRef} onChange={onHexInput} spellCheck={false} />
          </FmtFields>
        )}
        {fmt === 'hsl' && (
          <FmtFields>
            <FmtChannel>
              <FmtInput data-sm="1" ref={hslHRef} onChange={onHslInput} />
              <FmtUnit>H</FmtUnit>
            </FmtChannel>
            <FmtChannel>
              <FmtInput data-sm="1" ref={hslSRef} onChange={onHslInput} />
              <FmtUnit>S</FmtUnit>
            </FmtChannel>
            <FmtChannel>
              <FmtInput data-sm="1" ref={hslLRef} onChange={onHslInput} />
              <FmtUnit>L</FmtUnit>
            </FmtChannel>
          </FmtFields>
        )}
        {fmt === 'rgb' && (
          <FmtFields>
            <FmtChannel>
              <FmtInput data-sm="1" ref={rgbRRef} onChange={onRgbInput} />
              <FmtUnit>R</FmtUnit>
            </FmtChannel>
            <FmtChannel>
              <FmtInput data-sm="1" ref={rgbGRef} onChange={onRgbInput} />
              <FmtUnit>G</FmtUnit>
            </FmtChannel>
            <FmtChannel>
              <FmtInput data-sm="1" ref={rgbBRef} onChange={onRgbInput} />
              <FmtUnit>B</FmtUnit>
            </FmtChannel>
          </FmtFields>
        )}
      </FmtRow>
    </Root>
  );
};
