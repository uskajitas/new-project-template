// A glass confirmation dialog, the only kind of confirm in the app. Call
// `confirmDialog({...})` from anywhere; it resolves true or false.

import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import styled, { keyframes, StyleSheetManager } from 'styled-components';
import { glass, heading, shadowed } from './glass';
import { Button } from './button';

const fade = keyframes` from { opacity: 0; } to { opacity: 1; } `;
const pop = keyframes` from { transform: translateY(8px) scale(0.98); opacity: 0; } to { transform: none; opacity: 1; } `;

const Scrim = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9800;
  background: rgba(4, 6, 12, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ${fade} 140ms ease-out;
  padding: 20px;
`;
const Box = styled.div<{ $danger?: boolean }>`
  ${glass('panel')} width: min(440px, 100%);
  padding: 22px 22px 18px;
  color: #fff;
  ${shadowed}
  box-shadow: var(--g-panel-sheen), 0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(var(--c-${({
    $danger,
  }) => ($danger ? 'danger' : 'primary')}-rgb), 0.35);
  animation: ${pop} 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
  font-family: var(--font-body);
`;
const Title = styled.div`
  ${heading} font-size: 1.05rem;
  margin-bottom: 8px;
`;
const Text = styled.div`
  font-size: 0.86rem;
  color: rgba(230, 235, 255, 0.85);
  line-height: 1.5;
  white-space: pre-wrap;
`;
const Row = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 18px;
`;

export interface ConfirmOptions {
  title: string;
  text?: string;
  ok?: string;
  cancel?: string;
  danger?: boolean;
}

const Dialog: React.FC<ConfirmOptions & { resolve(v: boolean): void }> = ({
  title,
  text,
  ok = 'OK',
  cancel = 'Cancel',
  danger,
  resolve,
}) => {
  const [open, setOpen] = useState(true);
  const done = (v: boolean) => {
    setOpen(false);
    resolve(v);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') done(false);
      if (e.key === 'Enter') done(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }); // eslint-disable-line
  if (!open) return null;
  return (
    <Scrim
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) done(false);
      }}
    >
      <Box $danger={danger} role="dialog" aria-modal>
        <Title>{title}</Title>
        {text && <Text>{text}</Text>}
        <Row>
          <Button $variant="alt" onClick={() => done(false)}>
            {cancel}
          </Button>
          <Button $variant={danger ? 'danger' : 'primary'} autoFocus onClick={() => done(true)}>
            {ok}
          </Button>
        </Row>
      </Box>
    </Scrim>
  );
};

export function confirmDialog(opts: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    const finish = (v: boolean) => {
      resolve(v);
      setTimeout(() => {
        root.unmount();
        host.remove();
      }, 0);
    };
    root.render(
      <StyleSheetManager>
        <Dialog {...opts} resolve={finish} />
      </StyleSheetManager>,
    );
  });
}
