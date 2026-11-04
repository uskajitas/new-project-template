// One glass tooltip for the whole app. Legacy title attributes are moved to
// data-tip as soon as they enter the document, so the browser never owns a tooltip.
// On hover a glass bubble is placed where the pointer is over the element (a wide row's
// middle is nowhere), next to its content when it came by keyboard, flipping when the
// viewport is tight. A hint that only repeats words already fully shown gets no bubble. Delay,
// size and look come from the theme's tooltip settings.

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled, { keyframes } from 'styled-components';
import { claimTooltip, releaseTooltip } from './registry';

const fadeIn = keyframes` from { opacity: 0; transform: translateY(3px) scale(0.98); } to { opacity: 1; transform: none; } `;

const Bubble = styled.div`
  position: fixed;
  z-index: 5000;
  pointer-events: none;
  max-width: var(--tip-maxw, 320px);
  padding: var(--tip-pad, 6px 10px);
  font-size: var(--tip-size, 0.76rem);
  line-height: 1.4;
  color: #fff;
  font-family: var(--font-body);
  background: var(--g-tooltip-bg);
  backdrop-filter: var(--g-tooltip-filter);
  -webkit-backdrop-filter: var(--g-tooltip-filter);
  border: 1px solid var(--g-tooltip-border);
  border-radius: var(--g-tooltip-radius);
  box-shadow:
    var(--g-tooltip-sheen),
    0 10px 30px rgba(0, 0, 0, 0.5);
  text-shadow: var(--text-shadow);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  animation: ${fadeIn} 120ms ease-out;
  &::after {
    content: '';
    position: absolute;
    width: 8px;
    height: 8px;
    background: inherit;
    border: 1px solid var(--g-tooltip-border);
    transform: rotate(45deg);
  }
  &[data-side='top']::after {
    bottom: -5px;
    left: calc(var(--arrow-x, 50%) - 4px);
    border-top: 0;
    border-left: 0;
  }
  &[data-side='bottom']::after {
    top: -5px;
    left: calc(var(--arrow-x, 50%) - 4px);
    border-bottom: 0;
    border-right: 0;
  }
`;

interface Tip {
  text: string;
  x: number;
  y: number;
  side: 'top' | 'bottom';
  arrowX: number;
}

export const TooltipLayer: React.FC = () => {
  const [tip, setTip] = useState<Tip | null>(null);
  const timer = useRef<number | null>(null);
  const current = useRef<HTMLElement | null>(null);
  const bubble = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const moveTitle = (el: Element) => {
      const title = el.getAttribute('title');
      if (title === null) return;
      el.setAttribute('data-tip', title);
      el.removeAttribute('title');
    };
    const moveTitles = (root: Element) => {
      moveTitle(root);
      root.querySelectorAll('[title]').forEach(moveTitle);
    };
    moveTitles(document.documentElement);
    const titles = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === 'attributes') moveTitle(change.target as Element);
        else
          change.addedNodes.forEach((node) => {
            if (node instanceof Element) moveTitles(node);
          });
      }
    });
    titles.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['title'],
    });
    // How long the pointer must rest. An element may ask for its own by setting --tip-delay on it.
    const delay = (el: HTMLElement) =>
      parseInt(getComputedStyle(el).getPropertyValue('--tip-delay') || '350', 10) || 350;
    /** Where the element's content actually is: a cell or a block can be far wider than its words. */
    const contentRect = (el: HTMLElement): DOMRect => {
      const box = el.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(el);
      const c = range.getBoundingClientRect();
      if (!c.width || !c.height) return box;
      const left = Math.max(box.left, c.left);
      const right = Math.min(box.right, c.right);
      const top = Math.max(box.top, c.top);
      const bottom = Math.min(box.bottom, c.bottom);
      return right > left && bottom > top
        ? new DOMRect(left, top, right - left, bottom - top)
        : box;
    };
    /** A hint that only repeats the words already fully on screen says nothing. */
    const repeats = (el: HTMLElement, text: string) =>
      text.trim() === (el.textContent || '').trim() &&
      el.scrollWidth <= el.clientWidth &&
      el.scrollHeight <= el.clientHeight + 1;
    const pointer = { x: -1, y: -1 };
    const onMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const place = (el: HTMLElement, text: string) => {
      const r = contentRect(el);
      const box = el.getBoundingClientRect();
      const w = Math.min(320, Math.max(40, text.length * 6.2 + 22));
      const aboveRoom = r.top;
      const side: 'top' | 'bottom' = aboveRoom > 60 ? 'top' : 'bottom';
      const over =
        pointer.x >= box.left &&
        pointer.x <= box.right &&
        pointer.y >= box.top &&
        pointer.y <= box.bottom;
      const at = over ? pointer.x : r.left + r.width / 2;
      let x = at - w / 2;
      x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
      const arrowX = Math.max(10, Math.min(w - 10, at - x));
      const y = side === 'top' ? r.top - 8 : r.bottom + 8;
      claimTooltip(hide);
      setTip({ text, x, y, side, arrowX });
    };
    const show = (el: HTMLElement, overflowText?: string) => {
      const text = overflowText || el.getAttribute('data-tip') || '';
      if (!text.trim() || (!overflowText && repeats(el, text))) return;
      current.current = el;
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => place(el, text), delay(el));
    };
    const hide = () => {
      releaseTooltip(hide);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = null;
      current.current = null;
      setTip(null);
    };
    const onOver = (e: Event) => {
      const target = e.target as HTMLElement | null;
      // Text with its own interactive tooltip gets no second one.
      if (target?.closest?.('[data-hovercard]')) {
        if (current.current) hide();
        return;
      }
      let el = target?.closest?.('[title], [data-tip]') as HTMLElement | null;
      if (el) moveTitle(el);
      let overflowText: string | undefined;
      if (!el) {
        const cell = target?.closest?.('td,th') as HTMLElement | null;
        if (
          cell &&
          !cell.querySelector('[data-hovercard]') &&
          [cell, ...Array.from(cell.querySelectorAll<HTMLElement>('div,span,a,b'))].some(
            (x) => x.scrollWidth > x.clientWidth,
          )
        ) {
          el = cell;
          overflowText = cell.textContent?.trim();
        }
      }
      if (!el) {
        if (current.current) hide();
        return;
      }
      if (el === current.current) return;
      hide();
      show(el, overflowText);
    };
    const onDown = () => hide();
    document.addEventListener('mouseover', onOver, true);
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('focusin', onOver, true);
    document.addEventListener('focusout', hide, true);
    document.documentElement.addEventListener('mouseleave', hide);
    document.addEventListener('mousedown', onDown, true);
    document.addEventListener('scroll', hide, true);
    window.addEventListener('blur', hide);
    return () => {
      titles.disconnect();
      hide();
      document.removeEventListener('focusin', onOver, true);
      document.removeEventListener('focusout', hide, true);
      document.documentElement.removeEventListener('mouseleave', hide);
      document.removeEventListener('mouseover', onOver, true);
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mousedown', onDown, true);
      document.removeEventListener('scroll', hide, true);
      window.removeEventListener('blur', hide);
    };
  }, []);

  // After first paint, correct the vertical position using the real height.
  useEffect(() => {
    if (!tip || !bubble.current) return;
    const h = bubble.current.offsetHeight;
    if (tip.side === 'top') bubble.current.style.top = `${tip.y - h}px`;
  }, [tip]);

  if (!tip) return null;
  return createPortal(
    <Bubble
      role="tooltip"
      ref={bubble}
      data-side={tip.side}
      style={{
        left: tip.x,
        top: tip.side === 'top' ? tip.y - 30 : tip.y,
        ['--arrow-x' as any]: `${tip.arrowX}px`,
      }}
    >
      {tip.text}
    </Bubble>,
    document.body,
  );
};
