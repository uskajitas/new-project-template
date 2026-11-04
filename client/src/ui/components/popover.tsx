import React, { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { glass } from './glass';

const Surface = styled.div`
  ${glass('dropdown')} position: fixed;
  z-index: 9500;
  box-sizing: border-box;
  padding: 8px;
  overflow: auto;
  overscroll-behavior: contain;
  box-shadow:
    var(--g-dropdown-sheen),
    0 14px 40px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  gap: 2px;
  :focus-visible,
  button:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--c-primary);
    outline-offset: -2px;
  }
`;

interface Props {
  open: boolean;
  onClose(): void;
  anchor?: React.RefObject<HTMLElement>;
  point?: { x: number; y: number };
  width?: number | string;
  align?: 'left' | 'right';
  role?: 'dialog' | 'menu' | 'listbox';
  label: string;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

/** Shared popup lifetime, portal, placement, dismissal and keyboard handling. */
export function Popover({
  open,
  onClose,
  anchor,
  point,
  width,
  align = 'left',
  role = 'dialog',
  label,
  id,
  className,
  children,
}: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useLayoutEffect(() => {
    if (!open || !panel.current) return;
    const el = panel.current;
    const doc = el.ownerDocument;
    const win = doc.defaultView!;
    const previous = doc.activeElement as HTMLElement | null;
    const focusable = () =>
      Array.from(
        el.querySelectorAll<HTMLElement>(
          'button:not(:disabled),input:not(:disabled),a[href],[tabindex="0"]',
        ),
      );
    const reposition = () => {
      const r = anchor?.current?.getBoundingClientRect();
      if (!point && (!r || !anchor?.current?.isConnected)) {
        close.current();
        return;
      }
      const vw = doc.documentElement.clientWidth,
        vh = win.innerHeight,
        margin = 8,
        gap = 6;
      el.style.width =
        typeof width === 'string' ? width : `${width ?? Math.max(r?.width || 0, 180)}px`;
      el.style.maxWidth = `${Math.max(0, vw - margin * 2)}px`;
      el.style.maxHeight = `${Math.max(0, vh - margin * 2)}px`;
      const bounds = el.getBoundingClientRect();
      const below = point ? vh - point.y - margin : vh - r!.bottom - gap - margin;
      const above = point ? point.y - margin : r!.top - gap - margin;
      const upward = !point && below < bounds.height && above > below;
      const maxHeight = point ? vh - margin * 2 : Math.max(0, upward ? above : below);
      el.style.maxHeight = `${Math.min(360, maxHeight)}px`;
      const height = Math.min(bounds.height, 360, maxHeight);
      const x = point ? point.x : align === 'right' ? r!.right - bounds.width : r!.left;
      const y = point ? point.y : upward ? r!.top - gap - height : r!.bottom + gap;
      el.style.left = `${Math.max(margin, Math.min(x, vw - bounds.width - margin))}px`;
      el.style.top = `${Math.max(margin, Math.min(y, vh - height - margin))}px`;
    };
    // Opening another shared popup closes this one without a global provider.
    const other = () => close.current();
    doc.dispatchEvent(new Event('__PROJECT_NAME__:popover-open'));
    doc.addEventListener('__PROJECT_NAME__:popover-open', other);
    reposition();
    (
      el.querySelector<HTMLElement>('[aria-selected="true"],[aria-pressed="true"]') ||
      focusable()[0] ||
      el
    ).focus({ preventScroll: true });
    const outside = (e: Event) => {
      if (!el.contains(e.target as Node) && !anchor?.current?.contains(e.target as Node))
        close.current();
    };
    const scroll = (e: Event) => {
      if (el.contains(e.target as Node)) return;
      if (point) close.current();
      else reposition();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && role !== 'dialog') {
        const target =
          anchor?.current?.querySelector<HTMLElement>('button') || anchor?.current || previous;
        target?.focus({ preventScroll: true });
        close.current();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close.current();
        return;
      }
      if (
        !el.contains(e.target as Node) ||
        (e.target as HTMLElement).matches('input,textarea,[contenteditable="true"]')
      )
        return;
      const items = focusable(),
        i = items.indexOf(doc.activeElement as HTMLElement);
      const next =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? items.length - 1
            : ['ArrowDown', 'ArrowRight'].includes(e.key)
              ? (i + 1) % items.length
              : ['ArrowUp', 'ArrowLeft'].includes(e.key)
                ? (i - 1 + items.length) % items.length
                : -1;
      if (next >= 0 && items[next]) {
        e.preventDefault();
        items[next].focus();
      }
    };
    doc.addEventListener('pointerdown', outside, true);
    doc.addEventListener('focusin', outside);
    doc.addEventListener('keydown', key, true);
    win.addEventListener('scroll', scroll, true);
    win.addEventListener('resize', reposition);
    const observer = new ResizeObserver(reposition);
    observer.observe(el);
    if (anchor?.current) observer.observe(anchor.current);
    return () => {
      observer.disconnect();
      doc.removeEventListener('__PROJECT_NAME__:popover-open', other);
      doc.removeEventListener('pointerdown', outside, true);
      doc.removeEventListener('focusin', outside);
      doc.removeEventListener('keydown', key, true);
      win.removeEventListener('scroll', scroll, true);
      win.removeEventListener('resize', reposition);
      if (el.contains(doc.activeElement) || doc.activeElement === doc.body) {
        const target =
          anchor?.current?.querySelector<HTMLElement>('button') || anchor?.current || previous;
        if (target?.isConnected) target.focus({ preventScroll: true });
      }
    };
  }, [open, anchor, point?.x, point?.y, width, align, role]);
  if (!open) return null;
  return createPortal(
    <Surface
      ref={panel}
      id={id}
      className={className}
      role={role}
      aria-label={label}
      tabIndex={-1}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {children}
    </Surface>,
    document.body,
  );
}
