// A panel that docks right, floats (drag by its title bar, resize from the
// edges) or pops out into its own window. Ported from xdesigner's
// InspectorPanel + PopoutInspector; position and mode remembered per browser.

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled, { StyleSheetManager } from 'styled-components';
import { glass, heading } from '../components/glass';

type Mode = 'docked' | 'floating' | 'popout';
interface Persisted {
  mode: Mode;
  x: number;
  y: number;
  w: number;
  h: number;
}
const TOP_MIN = 60,
  MIN_W = 260,
  MAX_W = 720,
  MIN_H = 200;

const defaults = (): Persisted => ({
  mode: 'floating',
  x: Math.max(4, window.innerWidth - 400),
  y: 72,
  w: 360,
  h: Math.min(680, window.innerHeight - 100),
});

const Box = styled.div<{ $floating: boolean; $x: number; $y: number; $w: number; $h: number }>`
  ${glass('panel')}
  box-shadow: var(--g-panel-sheen), 0 24px 60px rgba(0,0,0,0.55);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  ${({ $floating, $x, $y, $w, $h }) =>
    $floating
      ? `position: fixed; left: ${$x}px; top: ${$y}px; width: ${$w}px; height: ${$h}px; z-index: 1400;`
      : `position: fixed; top: 64px; right: 12px; bottom: 12px; width: ${$w}px; z-index: 1400;`}
`;
const Header = styled.div<{ $drag: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 8px 8px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  cursor: ${({ $drag }) => ($drag ? 'move' : 'default')};
  user-select: none;
`;
const Title = styled.div`
  flex: 1;
  ${heading} font-size: 0.82rem;
  text-transform: var(--headers-transform);
  letter-spacing: 0.08em;
  color: rgb(var(--c-primary-rgb));
`;
const IconBtn = styled.button<{ $active?: boolean }>`
  width: 26px;
  height: 26px;
  border-radius: 7px;
  cursor: pointer;
  font-size: 0.9rem;
  line-height: 1;
  border: 1px solid
    ${({ $active }) => ($active ? 'rgba(var(--c-primary-rgb), 0.9)' : 'rgba(255,255,255,0.18)')};
  background: ${({ $active }) =>
    $active ? 'rgba(var(--c-primary-rgb), 0.45)' : 'rgba(255,255,255,0.06)'};
  color: #fff;
  &:hover {
    border-color: rgba(var(--c-primary-rgb), 0.8);
  }
`;
const Body = styled.div`
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow-x: hidden;
  overflow-y: auto;
`;
const Grip = styled.div<{ $side: 'left' | 'right' | 'bottom' | 'corner' }>`
  position: absolute;
  z-index: 2;
  ${({ $side }) =>
    $side === 'left'
      ? 'left: 0; top: 0; bottom: 0; width: 6px; cursor: ew-resize;'
      : $side === 'right'
        ? 'right: 0; top: 0; bottom: 0; width: 6px; cursor: ew-resize;'
        : $side === 'bottom'
          ? 'left: 0; right: 0; bottom: 0; height: 6px; cursor: ns-resize;'
          : 'right: 0; bottom: 0; width: 14px; height: 14px; cursor: nwse-resize;'}
  &:hover {
    background: rgba(var(--c-primary-rgb), 0.35);
  }
`;

type Drag =
  | { kind: 'move'; dx: number; dy: number }
  | {
      kind: 'resize';
      side: 'left' | 'right' | 'bottom' | 'corner';
      x0: number;
      y0: number;
      w0: number;
      h0: number;
      px0: number;
    };

export const FloatingPanel: React.FC<{
  storageKey: string;
  title: string;
  onClose(): void;
  children: React.ReactNode;
}> = ({ storageKey, title, onClose, children }) => {
  const [p, setP] = useState<Persisted>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const v = JSON.parse(raw);
        if (v.mode && v.w) return { ...defaults(), ...v };
      }
    } catch {
      /* ignore */
    }
    return defaults();
  });
  const update = (patch: Partial<Persisted>) =>
    setP((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  const reset = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
    setP(defaults());
  };
  const drag = useRef<Drag | null>(null);

  useEffect(() => {
    const move = (e: MouseEvent) => {
      const d = drag.current;
      if (!d) return;
      if (d.kind === 'move') {
        update({
          x: Math.max(4, Math.min(e.clientX - d.dx, window.innerWidth - p.w - 4)),
          y: Math.max(TOP_MIN, Math.min(e.clientY - d.dy, window.innerHeight - 80)),
        });
      } else {
        const dx = e.clientX - d.px0;
        if (d.side === 'left') {
          const w = Math.max(MIN_W, Math.min(MAX_W, d.w0 - dx));
          update(p.mode === 'floating' ? { w, x: d.x0 + (d.w0 - w) } : { w });
        }
        if (d.side === 'right') update({ w: Math.max(MIN_W, Math.min(MAX_W, d.w0 + dx)) });
        if (d.side === 'bottom') update({ h: Math.max(MIN_H, d.h0 + (e.clientY - d.y0)) });
        if (d.side === 'corner')
          update({
            w: Math.max(MIN_W, Math.min(MAX_W, d.w0 + dx)),
            h: Math.max(MIN_H, d.h0 + (e.clientY - d.y0)),
          });
      }
    };
    const up = () => {
      drag.current = null;
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
  }); // eslint-disable-line

  const startResize = (side: 'left' | 'right' | 'bottom' | 'corner') => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    drag.current = {
      kind: 'resize',
      side,
      x0: p.x,
      y0: e.clientY,
      w0: p.w,
      h0: p.h,
      px0: e.clientX,
    };
  };

  if (p.mode === 'popout')
    return (
      <Popout title={title} onClose={() => update({ mode: 'docked' })}>
        {children}
      </Popout>
    );

  const floating = p.mode === 'floating';
  return (
    <Box $floating={floating} $x={p.x} $y={p.y} $w={p.w} $h={p.h}>
      <Header
        $drag={floating}
        onMouseDown={(e) => {
          if (!floating || (e.target as HTMLElement).closest('button')) return;
          e.preventDefault();
          drag.current = { kind: 'move', dx: e.clientX - p.x, dy: e.clientY - p.y };
        }}
      >
        <Title>{title}</Title>
        <IconBtn
          title="Dock right"
          $active={p.mode === 'docked'}
          onClick={() => update({ mode: 'docked' })}
        >
          ▣
        </IconBtn>
        <IconBtn title="Float" $active={floating} onClick={() => update({ mode: 'floating' })}>
          ✥
        </IconBtn>
        <IconBtn title="Pop out to its own window" onClick={() => update({ mode: 'popout' })}>
          ⧉
        </IconBtn>
        <IconBtn title="Reset position" onClick={reset}>
          ↺
        </IconBtn>
        <IconBtn title="Close" onClick={onClose}>
          ✕
        </IconBtn>
      </Header>
      <Body>{children}</Body>
      <Grip $side="left" onMouseDown={startResize('left')} />
      {floating && <Grip $side="right" onMouseDown={startResize('right')} />}
      {floating && <Grip $side="bottom" onMouseDown={startResize('bottom')} />}
      {floating && <Grip $side="corner" onMouseDown={startResize('corner')} />}
    </Box>
  );
};

// Real window.open + portal. styled-components' StyleSheetManager sends the
// generated CSS into the child window; existing stylesheets are cloned once,
// and the theme's CSS variables are copied onto the child's root.
const Popout: React.FC<{ title: string; onClose(): void; children: React.ReactNode }> = ({
  title,
  onClose,
  children,
}) => {
  const [root, setRoot] = useState<{ el: HTMLElement; doc: Document } | null>(null);
  useEffect(() => {
    const w = window.open(
      '',
      'look',
      'width=420,height=720,menubar=no,toolbar=no,location=no,status=no',
    );
    if (!w) {
      onClose();
      return;
    }
    w.document.title = title;
    w.document.body.style.margin = '0';
    w.document.body.style.background = '#0b0d12';
    w.document.body.style.color = '#eef0f6';
    document
      .querySelectorAll('style, link[rel="stylesheet"]')
      .forEach((n) => w.document.head.appendChild(n.cloneNode(true)));
    const copyVars = () => {
      w.document.documentElement.setAttribute(
        'style',
        document.documentElement.getAttribute('style') || '',
      );
    };
    copyVars();
    const obs = new MutationObserver(copyVars);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    const mount = w.document.createElement('div');
    w.document.body.appendChild(mount);
    setRoot({ el: mount, doc: w.document });
    const timer = setInterval(() => {
      if (w.closed) {
        clearInterval(timer);
        onClose();
      }
    }, 400);
    return () => {
      clearInterval(timer);
      obs.disconnect();
      if (!w.closed) w.close();
    };
  }, []); // eslint-disable-line
  if (!root) return null;
  return createPortal(
    <StyleSheetManager target={root.doc.head as unknown as HTMLElement}>
      <div style={{ padding: 4 }}>{children}</div>
    </StyleSheetManager>,
    root.el,
  );
};
