// The account. Not a corporate avatar-and-caret: a glass orb in the top bar
// that opens an identity card sliding in from the right edge. The card shows
// who you are, the profile, the Look controls and sign out.

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { useAppUser } from '../../auth/UserContext';
import { useAuth } from '../../auth/AuthContext';
import { glass, heading, mono, shadowed } from '../components/glass';

const slideIn = keyframes` from { transform: translateX(40px); opacity: 0; } to { transform: none; opacity: 1; } `;
const fade = keyframes` from { opacity: 0; } to { opacity: 1; } `;

// ── The trigger ─────────────────────────────────────────────────────────────
// A glass tile, same family as the top bar pills: a signature glyph in a
// ringed disc, the name, the role as a coloured word, a ribbon of the
// theme's colours along the bottom, a presence dot that breathes.
const pulse = keyframes` 0%, 100% { box-shadow: 0 0 0 0 rgba(var(--c-ok-rgb), 0.6); } 60% { box-shadow: 0 0 0 5px rgba(var(--c-ok-rgb), 0); } `;
const Trigger = styled.button<{ $open: boolean }>`
  ${glass('button')}
  margin-left: auto;
  position: relative;
  overflow: hidden;
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 12px 4px 4px;
  height: 42px;
  box-sizing: border-box;
  border-radius: 999px;
  cursor: pointer;
  color: #fff;
  ${shadowed}
  transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s;
  ${({ $open }) =>
    $open &&
    'border-color: rgba(var(--c-primary-rgb), 0.9); box-shadow: var(--g-button-sheen), 0 0 0 3px rgba(var(--c-primary-rgb), 0.22), 0 0 22px rgba(var(--c-primary-rgb), 0.4);'}
  &:hover {
    transform: translateY(-1px);
    border-color: rgba(var(--c-primary-rgb), 0.8);
    box-shadow:
      var(--g-button-sheen),
      0 0 22px rgba(var(--c-primary-rgb), 0.4);
  }
  &::after {
    content: '';
    position: absolute;
    left: 10%;
    right: 10%;
    bottom: 0;
    height: 2px;
    border-radius: 2px;
    background: linear-gradient(
      90deg,
      rgb(var(--c-primary-rgb)),
      rgb(var(--c-info-rgb)),
      rgb(var(--c-pink-rgb))
    );
    opacity: 0.9;
  }
  @media (max-width: 760px) {
    padding: 4px;
    gap: 0;
    &::after {
      display: none;
    }
    > span:not(:first-child) {
      display: none;
    }
  }
`;
const Disc = styled.span<{ $url?: string }>`
  position: relative;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
  color: #fff;
  font-size: 1.05rem;
  background: ${({ $url }) =>
    $url
      ? `url("${$url}") center / cover`
      : 'linear-gradient(145deg, rgba(var(--c-primary-rgb), 0.85), rgba(var(--c-info-rgb), 0.55))'};
  border: 0;
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.45),
    0 0 14px rgba(var(--c-primary-rgb), 0.45);
  transform: translateZ(0);
  svg {
    width: 17px;
    height: 17px;
    display: block;
    filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.5));
  }
`;
const Presence = styled.span`
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgb(var(--c-ok-rgb));
  border: 2px solid rgba(12, 14, 24, 0.9);
  animation: ${pulse} 2.6s ease-out infinite;
`;
const Who = styled.span`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 1px;
  line-height: 1.1;
  min-width: 0;
  .n {
    ${heading} font-size: 0.84rem;
    color: #fff;
    max-width: 170px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .r {
    font-size: 0.66rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    font-weight: 700;
    color: rgb(var(--c-info-rgb));
  }
  .r.admin {
    color: rgb(var(--c-pink-rgb));
  }
`;
const Chevron = styled.span<{ $open: boolean }>`
  display: inline-flex;
  margin-left: 0;
  line-height: 0;
  color: rgba(230, 235, 255, 0.7);
  transition: transform 0.18s;
  transform: rotate(${({ $open }) => ($open ? 180 : 0)}deg);
  svg {
    width: 14px;
    height: 14px;
  }
`;

// ── The card ─────────────────────────────────────────────────────────────────
const Scrim = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1390;
  background: rgba(4, 6, 12, 0.35);
  backdrop-filter: blur(3px);
  animation: ${fade} 160ms ease-out;
`;
const Card = styled.aside`
  ${glass('panel')}
  position: fixed;
  top: 12px;
  right: 12px;
  bottom: 12px;
  width: min(400px, calc(100vw - 24px));
  z-index: 1400;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow:
    var(--g-panel-sheen),
    0 30px 80px rgba(0, 0, 0, 0.65);
  animation: ${slideIn} 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
`;
const Hero = styled.div`
  position: relative;
  padding: 22px 22px 18px;
  overflow: hidden;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  background: linear-gradient(
    160deg,
    rgba(var(--c-primary-rgb), 0.28),
    rgba(var(--c-info-rgb), 0.1) 60%,
    transparent
  );
  &::before {
    content: '';
    position: absolute;
    width: 240px;
    height: 240px;
    border-radius: 50%;
    right: -80px;
    top: -110px;
    background: radial-gradient(circle, rgba(var(--c-pink-rgb), 0.3), transparent 65%);
    filter: blur(10px);
  }
  &::after {
    content: '';
    position: absolute;
    left: 22px;
    right: 22px;
    bottom: 0;
    height: 2px;
    border-radius: 2px;
    background: linear-gradient(
      90deg,
      rgb(var(--c-primary-rgb)),
      rgb(var(--c-info-rgb)),
      rgb(var(--c-pink-rgb))
    );
  }
`;
const HeroRow = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`;
const HeroDisc = styled.div<{ $url?: string }>`
  width: 56px;
  height: 56px;
  border-radius: 16px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: ${({ $url }) =>
    $url
      ? `url("${$url}") center / cover`
      : 'linear-gradient(145deg, rgba(var(--c-primary-rgb), 0.85), rgba(var(--c-info-rgb), 0.55))'};
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.4),
    0 0 24px rgba(var(--c-primary-rgb), 0.45);
  svg {
    width: 28px;
    height: 28px;
    filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.5));
  }
`;
const Kicker = styled.div`
  font-size: 0.64rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-weight: 700;
  color: rgba(230, 235, 255, 0.6);
  margin-bottom: 2px;
`;
const Name = styled.div`
  ${heading} font-size: 1.3rem;
  color: #fff;
  ${shadowed} line-height: 1.1;
`;
const Email = styled.div`
  ${mono} font-size: 0.8rem;
  color: rgba(230, 235, 255, 0.85);
  margin-top: 3px;
  ${shadowed} user-select: all;
  overflow-wrap: anywhere;
`;
const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
`;
const Tag = styled.span<{ $c: string }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgb(var(--c-${({ $c }) => $c}-rgb));
  background: rgba(var(--c-${({ $c }) => $c}-rgb), 0.14);
  border: 1px solid rgba(var(--c-${({ $c }) => $c}-rgb), 0.45);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
  &::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: rgb(var(--c-${({ $c }) => $c}-rgb));
    box-shadow: 0 0 6px rgb(var(--c-${({ $c }) => $c}-rgb));
  }
`;
const Close = styled.button`
  position: absolute;
  top: 12px;
  right: 12px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  cursor: pointer;
  color: #fff;
  font-size: 1rem;
  ${glass('button')} border-radius: 50%;
  &:hover {
    border-color: rgba(255, 255, 255, 0.6);
  }
`;
const Body = styled.div`
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 6px 14px 14px;
`;
const Action = styled.button<{ $danger?: boolean }>`
  ${glass('button')}
  display: grid;
  grid-template-columns: 34px 1fr auto;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  margin: 5px 0;
  cursor: pointer;
  text-align: left;
  color: ${({ $danger }) => ($danger ? 'var(--c-danger)' : '#fff')};
  ${shadowed}
  .ic {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(var(--c-${({ $danger }) => ($danger ? 'danger' : 'primary')}-rgb), 0.18);
    border: 1px solid rgba(var(--c-${({ $danger }) => ($danger ? 'danger' : 'primary')}-rgb), 0.4);
  }
  .ic svg {
    width: 17px;
    height: 17px;
  }
  .t {
    font-weight: 700;
    font-size: 0.88rem;
    line-height: 1.15;
  }
  .s {
    display: block;
    font-weight: 400;
    font-size: 0.7rem;
    color: var(--c-textDim);
    margin-top: 2px;
    line-height: 1.3;
  }
  .go {
    color: rgba(230, 235, 255, 0.5);
    font-size: 1rem;
  }
  &:hover {
    border-color: rgba(var(--c-${({ $danger }) => ($danger ? 'danger' : 'primary')}-rgb), 0.8);
    box-shadow:
      var(--g-button-sheen),
      0 0 16px rgba(var(--c-${({ $danger }) => ($danger ? 'danger' : 'primary')}-rgb), 0.3);
  }
`;

const I = {
  me: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    >
      <circle cx="12" cy="9" r="3.2" />
      <path d="M6.5 18.5c1.2-2.6 3.1-3.9 5.5-3.9s4.3 1.3 5.5 3.9" />
      <circle cx="12" cy="12" r="10" strokeDasharray="3 4" opacity=".55" />
    </svg>
  ),
  chev: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  ),
  look: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 12.5l7.5-7.5 1.5 1.5L4.5 14H3z" />
      <path d="M9.5 6l1.5 1.5M12 2l2 2" />
    </svg>
  ),
  out: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 2H3v12h3M10 11l3-3-3-3M13 8H6" />
    </svg>
  ),
};

export const AccountMenu: React.FC<{ onOpenLook(): void }> = ({ onOpenLook }) => {
  const { user, isAdmin } = useAppUser();
  const { signOut } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  const name = user?.nickname || user?.name || (user?.email || '').split('@')[0] || 'you';
  const picture = user?.picture || '';
  const go = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <>
      <Trigger
        $open={open}
        onClick={() => setOpen((o) => !o)}
        title={`${user?.email || ''} · account`}
      >
        <Disc $url={picture || undefined}>
          {!picture && I.me}
          <Presence />
        </Disc>
        <Who>
          <span className="n">{name}</span>
          <span className={`r${isAdmin ? ' admin' : ''}`}>{user?.role}</span>
        </Who>
        <Chevron $open={open}>{I.chev}</Chevron>
      </Trigger>
      {open &&
        createPortal(
          <>
            <Scrim onClick={() => setOpen(false)} />
            <Card role="dialog" aria-label="Account">
              <Hero>
                <Close onClick={() => setOpen(false)} title="close">
                  ✕
                </Close>
                <HeroRow>
                  <HeroDisc $url={picture || undefined}>{!picture && I.me}</HeroDisc>
                  <div style={{ minWidth: 0 }}>
                    <Kicker>signed in</Kicker>
                    <Name>{name}</Name>
                    <Email>{user?.email}</Email>
                  </div>
                </HeroRow>
                <Tags>
                  <Tag $c={isAdmin ? 'pink' : 'info'}>{user?.role}</Tag>
                </Tags>
              </Hero>
              <Body>
                <Action onClick={() => go(() => nav('/profile'))}>
                  <span className="ic">{I.me}</span>
                  <span>
                    <span className="t">Profile</span>
                  </span>
                  <span className="go">›</span>
                </Action>
                {isAdmin && (
                  <Action onClick={() => go(onOpenLook)}>
                    <span className="ic">{I.look}</span>
                    <span>
                      <span className="t">Look</span>
                    </span>
                    <span className="go">›</span>
                  </Action>
                )}
                <Action
                  $danger
                  onClick={() =>
                    go(async () => {
                      await signOut();
                      nav('/');
                    })
                  }
                >
                  <span className="ic">{I.out}</span>
                  <span>
                    <span className="t">Sign out</span>
                  </span>
                  <span className="go">›</span>
                </Action>
              </Body>
            </Card>
          </>,
          document.body,
        )}
    </>
  );
};
