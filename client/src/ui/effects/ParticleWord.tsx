// A word drawn as particles inside a galaxy. Each particle has a home on the
// glyph (or in the dust ellipse around it); the pointer pushes nearby ones
// away with inertia and a slow spring brings them back. The whole field
// breathes a little at rest. Colour follows distance from the core, like a
// galaxy: dark centre, a bright band around it, colour thinning outwards.
// Pure canvas 2D, sized to its box, paused when off screen, static under
// prefers-reduced-motion. Colours and font come from the theme.

import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';

const Box = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  &::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 92%;
    height: 78%;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    pointer-events: none;
    background: radial-gradient(
      ellipse at center,
      rgba(6, 8, 14, 0.9) 0%,
      rgba(var(--c-primary-rgb), 0.16) 26%,
      rgba(var(--c-info-rgb), 0.12) 42%,
      rgba(var(--c-pink-rgb), 0.06) 62%,
      transparent 78%
    );
    filter: blur(18px);
  }
  canvas {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
  }
`;

interface P {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  s: number;
  col: string;
  a: number;
  ph: number;
  amp: number;
}

const cssVar = (name: string, el: Element) => getComputedStyle(el).getPropertyValue(name).trim();

export const ParticleWord: React.FC<{
  text: string;
  density?: number;
  radius?: number;
  className?: string;
}> = ({ text, density = 4, radius = 220, className }) => {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current,
      canvas = cv.current;
    if (!el || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let parts: P[] = [];
    let w = 0,
      h = 0,
      dpr = 1;
    let mouse = { x: -9999, y: -9999, vx: 0, vy: 0 };
    let raf = 0;
    let visible = true;
    let alive = true;

    // Galaxy palette: a continuous ramp over the radius (no randomness), with
    // a spiral modulation so the arms read. Core dark violet, then the bright
    // white-cyan band, then indigo, thinning into pink and out to dark.
    const rgb = (v: string, fb: [number, number, number]): [number, number, number] => {
      const m = v.split(',').map((x) => parseFloat(x));
      return m.length === 3 && m.every((n) => !isNaN(n)) ? [m[0], m[1], m[2]] : fb;
    };
    const PR = rgb(cssVar('--c-primary-rgb', el), [124, 92, 255]),
      IN = rgb(cssVar('--c-info-rgb', el), [56, 189, 248]),
      PK = rgb(cssVar('--c-pink-rgb', el), [244, 114, 182]);
    const WH: [number, number, number] = [235, 238, 248];
    const DK: [number, number, number] = [PR[0] * 0.3, PR[1] * 0.25, PR[2] * 0.45];
    const stops: { r: number; c: [number, number, number]; a: number }[] = [
      { r: 0.0, c: DK, a: 0.22 },
      { r: 0.14, c: [PR[0] * 0.7, PR[1] * 0.6, PR[2] * 0.9], a: 0.45 },
      { r: 0.28, c: WH, a: 1 },
      { r: 0.4, c: IN, a: 0.95 },
      { r: 0.58, c: PR, a: 0.72 },
      { r: 0.78, c: PK, a: 0.45 },
      { r: 1.0, c: DK, a: 0.18 },
    ];
    const paint = (r: number, theta: number): { col: string; a: number } => {
      const rr = Math.min(1, Math.max(0, r));
      let i = 0;
      while (i < stops.length - 2 && rr > stops[i + 1].r) i++;
      const s0 = stops[i],
        s1 = stops[i + 1],
        t = (rr - s0.r) / (s1.r - s0.r);
      const arm = 0.82 + 0.18 * Math.sin(2 * theta - 5.5 * rr); // two spiral arms
      const c = s0.c.map((v, k) => Math.round((v + (s1.c[k] - v) * t) * arm));
      return {
        col: `${c[0]}, ${c[1]}, ${c[2]}`,
        a: (s0.a + (s1.a - s0.a) * t) * (0.9 + 0.1 * arm),
      };
    };

    const build = () => {
      const r = el.getBoundingClientRect();
      w = Math.max(1, Math.floor(r.width));
      h = Math.max(1, Math.floor(r.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const o = off.getContext('2d')!;
      const font = cssVar('--font-heading', el) || 'system-ui, sans-serif';
      let size = Math.floor(Math.min(w * 0.34, h * 0.86));
      o.font = `700 ${size}px ${font}`;
      const tw = o.measureText(text).width;
      if (tw > w * 0.86) {
        size = Math.floor((size * (w * 0.86)) / tw);
        o.font = `700 ${size}px ${font}`;
      }
      o.fillStyle = '#fff';
      o.textAlign = 'center';
      o.textBaseline = 'middle';
      o.fillText(text, w / 2, h / 2);
      const data = o.getImageData(0, 0, w, h).data;
      const step = Math.max(2, Math.round(density * (w > 1200 ? 1 : w > 700 ? 0.85 : 0.7)));
      const cx = w / 2,
        cy = h / 2,
        rx = w * 0.46,
        ry = h * 0.42;
      const rad = (x: number, y: number) => Math.hypot((x - cx) / rx, (y - cy) / ry);
      const ang = (x: number, y: number) => Math.atan2((y - cy) / ry, (x - cx) / rx);
      const next: P[] = [];
      const mk = (hx: number, hy: number, s: number, ampScale: number): P => {
        const { col, a } = paint(rad(hx, hy), ang(hx, hy));
        return {
          hx,
          hy,
          x: hx + (Math.random() - 0.5) * w * 0.35,
          y: hy + (Math.random() - 0.5) * h * 0.5,
          vx: 0,
          vy: 0,
          s,
          col,
          a,
          ph: Math.random() * Math.PI * 2,
          amp: (1.2 + Math.random() * 2.6) * ampScale,
        };
      };
      // the glyphs
      for (let y = 0; y < h; y += step)
        for (let x = 0; x < w; x += step) {
          if (data[(y * w + x) * 4 + 3] > 128)
            next.push(
              mk(
                x + (Math.random() - 0.5) * step * 0.6,
                y + (Math.random() - 0.5) * step * 0.6,
                0.9 + Math.random() * 1.2,
                1,
              ),
            );
        }
      // the dust: an ellipse of sparse particles around the word, denser near the bright band
      const dust = Math.round((w * h) / 1400);
      for (let i = 0; i < dust; i++) {
        const t = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random());
        const hx = cx + Math.cos(t) * rx * rr,
          hy = cy + Math.sin(t) * ry * rr;
        if (data[(Math.floor(hy) * w + Math.floor(hx)) * 4 + 3] > 128) continue;
        next.push(mk(hx, hy, 0.6 + Math.random() * 1.1, 2.2));
      }
      parts = next;
      if (reduce) {
        for (const p of parts) {
          p.x = p.hx;
          p.y = p.hy;
        }
        draw(0);
      }
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        const d = Math.hypot(p.x - p.hx, p.y - p.hy);
        const breathe = 0.8 + 0.2 * Math.sin(t * 0.0011 + p.ph);
        const a = Math.max(0.12, p.a * breathe * Math.max(0.4, 1 - d / 220));
        ctx.fillStyle = `rgba(${p.col}, ${a.toFixed(3)})`;
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
    };

    // Slow spring, high damping: pushed particles drift back over a second or two.
    const K = 0.0045,
      DAMP = 0.955;
    const tick = (t: number) => {
      if (!alive) return;
      if (visible) {
        const R = radius,
          R2 = R * R;
        for (const p of parts) {
          // breathing: the home itself wanders a little
          const bx = p.hx + Math.sin(t * 0.0008 + p.ph) * p.amp,
            by = p.hy + Math.cos(t * 0.00065 + p.ph * 1.3) * p.amp;
          let ax = (bx - p.x) * K,
            ay = (by - p.y) * K;
          const dx = p.x - mouse.x,
            dy = p.y - mouse.y,
            d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > 0.01) {
            const d = Math.sqrt(d2),
              u = 1 - d / R,
              k = u * u * (3 - 2 * u); // smooth falloff: no hole, no edge
            const f = k * 2.2;
            ax += (dx / d) * f + mouse.vx * 0.05 * k;
            ay += (dy / d) * f + mouse.vy * 0.05 * k;
          }
          p.vx = (p.vx + ax) * DAMP;
          p.vy = (p.vy + ay) * DAMP;
          p.x += p.vx;
          p.y += p.vy;
        }
        mouse.vx *= 0.7;
        mouse.vy *= 0.7;
        draw(t);
      }
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left,
        y = e.clientY - r.top;
      if (mouse.x > -9000) {
        mouse.vx = x - mouse.x;
        mouse.vy = y - mouse.y;
      }
      mouse.x = x;
      mouse.y = y;
    };
    const onLeave = () => {
      mouse = { x: -9999, y: -9999, vx: 0, vy: 0 };
    };
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) onLeave();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerout', onOut);
    const io = new IntersectionObserver(
      ([en]) => {
        visible = en.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    const ro = new ResizeObserver(() => build());
    ro.observe(el);
    build();
    if (!reduce) raf = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onOut);
    };
  }, [text, density, radius]);

  return (
    <Box ref={box} className={className}>
      <canvas ref={cv} />
    </Box>
  );
};
