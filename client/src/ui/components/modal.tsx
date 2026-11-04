// A glass modal. Children inside, close on scrim click or Escape.
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import styled, { keyframes } from 'styled-components';
import { glass, heading, shadowed } from './glass';

const fade = keyframes` from { opacity: 0; } to { opacity: 1; } `;
const pop = keyframes` from { transform: translateY(8px) scale(0.98); opacity: 0; } to { transform: none; opacity: 1; } `;
const Scrim = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9000;
  background: rgba(4, 6, 12, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ${fade} 140ms ease-out;
  padding: 20px;
`;
const Box = styled.div<{ $w?: number; $h?: number }>`
  ${glass('panel')} width: min(${({ $w }) => $w || 720}px, 100%);
  ${({ $h }) =>
    $h &&
    `height: min(${$h}px, calc(100dvh - 40px));
     display: flex;
     flex-direction: column;`}
  max-height: 90vh;
  max-height: 90dvh;
  overflow: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 22px;
  @media (max-width: 560px) {
    padding: 16px;
  }
  color: #fff;
  ${shadowed}
  box-shadow: var(--g-panel-sheen), 0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(var(--c-primary-rgb), 0.3);
  animation: ${pop} 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
  font-family: var(--font-body);
`;
const Title = styled.div`
  ${heading} font-size: 1.05rem;
  margin-bottom: 12px;
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;
const X = styled.button`
  ${glass('button')} width: 28px;
  height: 28px;
  border-radius: 50%;
  cursor: pointer;
  color: #fff;
  font-size: 0.9rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  &:hover {
    border-color: rgba(var(--c-primary-rgb), 0.9);
  }
`;

export const Modal: React.FC<{
  open: boolean;
  onClose(): void;
  title?: string;
  width?: number;
  height?: number;
  children: React.ReactNode;
}> = ({ open, onClose, title, width, height, children }) => {
  // Portal to the body: a fixed scrim inside the page tree gets trapped under
  // the top bar and the cards by their stacking contexts. While open, the
  // page's scrollers are frozen so only the modal scrolls.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const scrollers = Array.from(document.querySelectorAll<HTMLElement>('main, body'));
    const prev = scrollers.map((el) => el.style.overflow);
    scrollers.forEach((el) => {
      el.style.overflow = 'hidden';
    });
    return () => {
      document.removeEventListener('keydown', onKey);
      scrollers.forEach((el, i) => {
        el.style.overflow = prev[i];
      });
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <Scrim
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <Box $w={width} $h={height} role="dialog" aria-modal>
        {title && (
          <Title>
            <span>{title}</span>
            <X onClick={onClose} title="close">
              ✕
            </X>
          </Title>
        )}
        {children}
      </Box>
    </Scrim>,
    document.body,
  );
};
