import React, { Suspense, useEffect, useState } from 'react';
import { PageLoadFailed } from './PageLoadFailed';
import { createPortal } from 'react-dom';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { glass, heading, mono, shadowed, tintedGlass } from '../components/glass';
import { BandBackdrop } from '../effects/Backdrop';
import { LookPanel } from '../look/LookPanel';
import { AccountMenu } from './AccountMenu';
import { useStoredFlag } from '../data/useStoredFlag';
import { ICONS } from '../icons/icons';

const Shell = styled.div<{ $narrow: boolean }>`
  display: grid;
  grid-template-columns: ${({ $narrow }) => ($narrow ? '64px' : '236px')} 1fr;
  transition: grid-template-columns 180ms ease;
  /* One screen tall: the sidebar and the page each scroll on their own, never the window. */
  grid-template-rows: 56px minmax(0, 1fr);
  height: 100vh;
  height: 100dvh;
  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    grid-template-rows: 52px minmax(0, 1fr);
  }
`;
// Phones: the menu is a drawer behind a button, over a dimmed page.
const MenuBtn = styled.button`
  display: none;
  @media (max-width: 760px) {
    all: unset;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin-left: 4px;
    flex: none;
    cursor: pointer;
    color: #fff;
    svg {
      width: 22px;
      height: 22px;
    }
  }
`;
const Dim = styled.div<{ $open: boolean }>`
  display: none;
  @media (max-width: 760px) {
    display: ${({ $open }) => ($open ? 'block' : 'none')};
    position: fixed;
    inset: 52px 0 0 0;
    z-index: 60;
    background: rgba(4, 6, 12, 0.55);
    backdrop-filter: blur(2px);
  }
`;

const Top = styled.header`
  @media (max-width: 760px) {
    .brandword {
      display: none !important;
    }
  }
  grid-column: 1 / -1;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 16px 0 0;
  /* No background here: the band picture is the bottom layer, the glass is a
     sheet above it (TopGlass), and the content sits above both. */
  border-bottom: 1px solid var(--g-topbar-border);
  box-shadow:
    var(--g-topbar-sheen),
    0 8px 30px rgba(0, 0, 0, 0.45);
  font-size: 0.86rem;
  color: rgba(230, 235, 255, 0.82);
  ${shadowed}
  b {
    color: #fff;
    font-weight: 700;
  }
  > * {
    position: relative;
    z-index: 2;
  }
`;
const TopGlass = styled.div`
  position: absolute !important;
  inset: 0;
  z-index: 1 !important;
  pointer-events: none;
  background: var(--g-topbar-bg);
  backdrop-filter: var(--g-topbar-filter);
  -webkit-backdrop-filter: var(--g-topbar-filter);
`;
// The brand block is the top bar's left presence: the mark, the wordmark and
// the control plane's name, as wide as the sidebar so the two columns align.
const BrandBlock = styled(Link)<{ $narrow: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  height: 100%;
  padding: 0 14px;
  width: ${({ $narrow }) => ($narrow ? '64px' : '236px')};
  flex: none;
  box-sizing: border-box;
  transition: width 180ms ease;
  border-right: 1px solid rgba(255, 255, 255, 0.12);
  color: #fff;
  overflow: hidden;
  .mk {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 0;
    background: linear-gradient(
      145deg,
      rgba(var(--c-primary-rgb), 0.9),
      rgba(var(--c-info-rgb), 0.55)
    );
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.45),
      0 0 18px rgba(var(--c-primary-rgb), 0.45);
    overflow: hidden;
  }
  .mk svg {
    width: 19px;
    height: 19px;
    display: block;
  }
  .mk img {
    width: 34px;
    height: 34px;
    object-fit: contain;
    display: block;
  }
  .w {
    display: flex;
    flex-direction: column;
    min-width: 0;
    line-height: 1.05;
  }
  .w b {
    ${heading} font-size: 1.15rem;
    letter-spacing: -0.01em;
    color: #fff;
  }
  .w small {
    ${mono} font-size: 0.66rem;
    letter-spacing: 0.08em;
    color: rgba(230, 235, 255, 0.6);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  ${({ $narrow }) => $narrow && '.w { display: none; } justify-content: center; padding: 0;'}
  @media (max-width: 760px) {
    width: auto;
    border-right: 0;
    padding: 0 6px;
    .w {
      display: flex;
    }
    .w small {
      display: none;
    }
  }
`;
const TopInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  @media (max-width: 760px) {
    display: none;
  }
`;
/** A status pill for the top bar (`$c`: ok, danger, info…). */
export const Pill = styled.span<{ $c: string }>`
  padding: 3px 11px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  border: 1px solid rgba(var(--c-${({ $c }) => $c}-rgb), 0.45);
  color: rgb(var(--c-${({ $c }) => $c}-rgb));
  background: rgba(var(--c-${({ $c }) => $c}-rgb), 0.12);
  box-shadow: 0 0 12px rgba(var(--c-${({ $c }) => $c}-rgb), 0.2);
`;

const Side = styled.aside<{ $narrow: boolean; $open?: boolean }>`
  ${glass('sidebar')}
  @media (max-width: 760px) {
    position: fixed;
    top: 52px;
    left: 0;
    bottom: 0;
    width: 272px;
    z-index: 70;
    transform: translateX(${({ $open }) => ($open ? '0' : '-105%')});
    transition: transform 200ms ease;
    padding: 10px 12px calc(10px + env(safe-area-inset-bottom)) !important;
    .grp {
      padding: 10px 6px 6px !important;
      justify-content: flex-start !important;
    }
    .grp span {
      display: inline !important;
    }
    .item {
      padding: 9px 10px !important;
      justify-content: flex-start !important;
    }
    .item .lbl {
      display: inline !important;
    }
  }
  border-width: 0 1px 0 0;
  border-radius: 0;
  padding: ${({ $narrow }) => ($narrow ? '10px 8px 8px' : '10px 12px 8px')};
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow: auto;
  overflow-x: hidden;
  ${({ $narrow }) =>
    $narrow &&
    `
    .grp { padding: 10px 0 6px; justify-content: center; }
    .grp span, .grp .chev { display: none; }
    .grp::before { width: 18px; height: 1px; border-radius: 0; box-shadow: none; opacity: 0.6; }
    .item { padding: 7px 0; justify-content: center; }
    .item .lbl { display: none; }
    .item.active { box-shadow: 0 0 14px rgba(255,255,255,0.08); }
    /* The submenu survives the collapse: the hairline and the full machine
       id go, a short tag stays, so the split is still one click away. */
    .sub { padding-left: 0; margin-left: 0; }
    .sub::before { display: none; }
    .subitem { justify-content: center; padding: 5px 0; }
    .subitem .lbl, .subitem .st { display: none; }
    .subitem .abbr { display: inline; }
  `}
`;
// The collapse control is a footer row of the menu, the width of the menu,
// so it is always in the same place whether the menu is wide or narrow.
const Collapse = styled.button<{ $narrow: boolean }>`
  margin-top: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: center;
  @media (max-width: 760px) {
    display: none;
  }
  padding: 9px 0;
  border-radius: 10px;
  cursor: pointer;
  color: rgba(230, 235, 255, 0.7);
  background: transparent;
  border: 1px solid transparent;
  font-size: 0.86rem;
  font-weight: 600;
  ${shadowed}
  transition: background 120ms ease, color 120ms ease;
  .ic {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    flex: none;
    line-height: 0;
    ${tintedGlass('icon', '255, 255, 255')}
  }
  .ic svg {
    width: 15px;
    height: 15px;
    display: block;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.07);
    color: #fff;
  }
`;
const Group = styled.button.attrs({ className: 'grp', type: 'button' })<{
  $c: string;
  $open: boolean;
}>`
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  ${heading}
  font-size: 0.72rem;
  text-transform: var(--headers-transform);
  letter-spacing: 0.14em;
  color: rgb(var(--c-${({ $c }) => $c}-rgb));
  padding: 14px 12px 6px;
  border-radius: 8px;
  &::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex: none;
    background: rgb(var(--c-${({ $c }) => $c}-rgb));
    box-shadow: 0 0 8px rgb(var(--c-${({ $c }) => $c}-rgb));
  }
  .chev {
    margin-left: auto;
    display: inline-flex;
    line-height: 0;
    opacity: 0.7;
    transition: transform 150ms ease;
    transform: rotate(${({ $open }) => ($open ? '0deg' : '-90deg')});
  }
  .chev svg {
    width: 12px;
    height: 12px;
  }
  &:hover .chev {
    opacity: 1;
  }
  &:focus-visible {
    outline: 2px solid rgb(var(--c-${({ $c }) => $c}-rgb));
    outline-offset: 2px;
  }
`;
const itemCss = css<{ $c: string }>`
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px 8px 14px;
  border-radius: 10px;
  color: #e4e8f2;
  font-weight: 600;
  font-size: 0.93rem;
  ${shadowed}
  border: 1px solid transparent;
  transition:
    background 120ms ease,
    color 120ms ease;
  .ic {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    flex: none;
    line-height: 0;
    ${({ $c }) => tintedGlass('icon', `var(--c-${$c}-rgb)`)}
  }
  svg {
    width: 15px;
    height: 15px;
    opacity: 0.9;
    display: block;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.07);
    color: #fff;
  }
  &.active {
    color: #fff;
    background: linear-gradient(
      90deg,
      rgba(var(--c-${({ $c }) => $c}-rgb), 0.22),
      rgba(255, 255, 255, 0.05)
    );
    border-color: rgba(var(--c-${({ $c }) => $c}-rgb), 0.35);
    box-shadow:
      inset 3px 0 0 rgb(var(--c-${({ $c }) => $c}-rgb)),
      0 0 14px rgba(var(--c-${({ $c }) => $c}-rgb), 0.15);
    .ic {
      box-shadow:
        var(--g-icon-sheen),
        0 0 10px rgba(var(--c-${({ $c }) => $c}-rgb), 0.5);
    }
    svg {
      opacity: 1;
      color: rgb(var(--c-${({ $c }) => $c}-rgb));
    }
  }
`;
const Item = styled(NavLink).attrs({ className: 'item' })<{ $c: string }>`
  ${itemCss}
`;
// A link out to one of the fleet's own projects (the world, the studio): same look, opens in a new tab.
const ExtItem = styled.a.attrs({ className: 'item', target: '_blank', rel: 'noreferrer' })<{
  $c: string;
}>`
  ${itemCss}
`;
// A submenu under a menu item: one row per machine, plus "all" for the whole
// picture. Smaller and inset than a menu item so it reads as a child of the
// item above it, never as a peer. It is shown whenever its section is the
// open one, so the fleet is always one click away from being narrowed to a
// single machine. Jobs will use the same component when it needs the split.
const SubList = styled.div.attrs({ className: 'sub' })`
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 2px 0 4px 0;
  padding-left: 20px;
  position: relative;
  /* One hairline runs the height of the group: the children hang off it. */
  &::before {
    content: '';
    position: absolute;
    left: 13px;
    top: 2px;
    bottom: 2px;
    width: 1px;
    background: linear-gradient(
      180deg,
      rgba(var(--c-fleet-rgb), 0.5),
      rgba(var(--c-fleet-rgb), 0.08)
    );
  }
`;
const SubItem = styled(NavLink).attrs({ className: 'subitem' })<{ $c: string }>`
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px;
  border-radius: 8px;
  font-size: 0.81rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: rgba(228, 232, 242, 0.72);
  ${shadowed}
  border: 1px solid transparent;
  transition:
    background 120ms ease,
    color 120ms ease;
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex: none;
    background: currentColor;
    opacity: 0.55;
  }
  .lbl {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .abbr {
    display: none;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    letter-spacing: 0.02em;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.06);
    color: #fff;
  }
  &.active {
    color: #fff;
    background: rgba(var(--c-${({ $c }) => $c}-rgb), 0.16);
    border-color: rgba(var(--c-${({ $c }) => $c}-rgb), 0.3);
    .dot {
      opacity: 1;
      box-shadow: 0 0 6px currentColor;
    }
  }
`;
// The chevron that folds the machine list away. Icon alone: what it does is
// the direction it points, and the tooltip says the rest.
const Chev = styled.span.attrs({ className: 'chev' })<{ $open: boolean }>`
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex: none;
  border-radius: 6px;
  line-height: 0;
  color: rgba(230, 235, 255, 0.6);
  transition:
    background 120ms ease,
    color 120ms ease;
  svg {
    width: 13px;
    height: 13px;
    display: block;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
  }
`;

const SubState = styled.span<{ $on: boolean }>`
  margin-left: auto;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex: none;
  background: ${({ $on }) => ($on ? 'rgb(var(--c-ok-rgb))' : 'rgb(154, 163, 184)')};
  box-shadow: ${({ $on }) => ($on ? '0 0 6px rgb(var(--c-ok-rgb))' : 'none')};
`;

// A heading inside a section: groups the items under it, never a link.
const SubHead = styled.div<{ $c: string }>`
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 8px 14px 2px;
  color: rgba(var(--c-${({ $c }) => $c}-rgb), 0.7);
`;
const SubGap = styled.div`
  height: 6px;
`;

const Main = styled.main`
  position: relative;
  padding: 28px 36px;
  overflow: auto;
  min-width: 0;
  @media (max-width: 760px) {
    padding: 12px 12px calc(12px + env(safe-area-inset-bottom));
  }
`;

// Small inline glyphs. No icon library; just enough shape to scan the menu.
export const I = {
  dashboard: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="2" y="2" width="12" height="12" rx="1.6" />
      <path d="M2 5.5h12M2 10.5h12M5.5 5.5v5M10.5 5.5v5" />
    </svg>
  ),
  skills: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3h7l3 3v7H3z" />
      <path d="M10 3v3h3M5.5 9h5M5.5 11.5h3" />
    </svg>
  ),
  machines: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="2" y="3" width="12" height="4" rx="1.2" />
      <rect x="2" y="9" width="12" height="4" rx="1.2" />
      <circle cx="5" cy="5" r=".6" fill="currentColor" />
      <circle cx="5" cy="11" r=".6" fill="currentColor" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="8" cy="8" r="2.2" />
      <path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6l1.4 1.4M11 11l1.4 1.4M3.6 12.4L5 11M11 5l1.4-1.4" />
    </svg>
  ),
  agents: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <circle cx="8" cy="5.5" r="2.6" />
      <path d="M3 13.5a5 5 0 0110 0" />
    </svg>
  ),
  projects: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M2 4h5l1 1.5h6V13H2z" />
    </svg>
  ),
  pipelines: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <circle cx="3" cy="8" r="1.8" />
      <circle cx="13" cy="4" r="1.8" />
      <circle cx="13" cy="12" r="1.8" />
      <path d="M4.8 8h2.4M7.2 8 11.2 4.4M7.2 8l4 3.6" />
    </svg>
  ),
  calendar: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <rect x="2" y="3" width="12" height="11" rx="1.6" />
      <path d="M2 6.5h12M5.5 1.8v2.4M10.5 1.8v2.4" />
    </svg>
  ),
  widgets: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="1.5" y="2.5" width="5" height="4" rx="1" />
      <rect x="9.5" y="9.5" width="5" height="4" rx="1" />
      <path d="M6.5 4.5h2.5a1.5 1.5 0 011.5 1.5v3.5" />
    </svg>
  ),
  rules: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 4h10M3 8h6M3 12h8" />
      <path d="M11 11.5l1.5 1.5 2.5-3" />
    </svg>
  ),
};

/** One entry of the side menu. */
export type NavItem = {
  to: string;
  href?: string;
  label: string;
  icon: keyof typeof I;
  end?: boolean;
  face?: string;
  faceName?: string;
  group?: string;
  also?: string[];
};

/** A titled group of the side menu, in its accent colour. */
export interface NavSection {
  id: string;
  label: string;
  c: string;
  icon: keyof typeof I;
  items: NavItem[];
}

/** What an app gives the shell: its name and mark, its menu, what its top bar shows. */
export interface ShellSetup {
  /** Prefix of the keys the shell keeps in the browser (menu state, the Look panel). */
  id: string;
  brand: { name: string; sub?: string; logo?: string; home: string };
  sections: NavSection[];
  /** Shown in the top bar after the brand (status pills). */
  info?: React.ReactNode;
}

const GroupBtn = styled.button<{ $c: string; $on: boolean }>`
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  justify-content: center;
  padding: 7px 0;
  border-radius: 10px;
  border: 1px solid transparent;
  .ic {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    line-height: 0;
    ${({ $c }) => tintedGlass('icon', `var(--c-${$c}-rgb)`)}
  }
  svg {
    width: 16px;
    height: 16px;
    display: block;
  }
  &:hover,
  &.open {
    background: rgba(255, 255, 255, 0.07);
  }
  ${({ $on, $c }) =>
    $on &&
    `background: linear-gradient(90deg, rgba(var(--c-${$c}-rgb), 0.22), rgba(255,255,255,0.05)); border-color: rgba(var(--c-${$c}-rgb), 0.35); box-shadow: inset 3px 0 0 rgb(var(--c-${$c}-rgb)); svg { color: rgb(var(--c-${$c}-rgb)); }`}
`;
const Fly = styled.div`
  ${glass('panel')} position: fixed;
  z-index: 9500;
  min-width: 230px;
  padding: 8px;
  border-radius: 14px;
  display: grid;
  gap: 2px;
  box-shadow:
    var(--g-panel-sheen),
    0 20px 60px rgba(0, 0, 0, 0.6);
  .h {
    ${heading} font-size: 0.7rem;
    letter-spacing: 0.14em;
    text-transform: var(--headers-transform);
    padding: 6px 10px 6px;
  }
`;
const NarrowGroup: React.FC<{ sec: NavSection }> = ({ sec }) => {
  const loc = useLocation();
  const btn = React.useRef<HTMLButtonElement>(null);
  const timer = React.useRef<any>(null);
  const [at, setAt] = useState<DOMRect | null>(null);
  const fly = React.useRef<HTMLDivElement>(null);
  const [lift, setLift] = useState(0);
  React.useLayoutEffect(() => {
    if (!at || !fly.current) {
      setLift(0);
      return;
    }
    const over = at.top - 6 + fly.current.offsetHeight - (window.innerHeight - 8);
    setLift(over > 0 ? over : 0);
  }, [at]);
  const on = sec.items.some(
    (it) => !it.href && (loc.pathname === it.to || loc.pathname.startsWith(`${it.to}/`)),
  );
  const open = () => {
    clearTimeout(timer.current);
    if (btn.current) setAt(btn.current.getBoundingClientRect());
  };
  const close = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAt(null), 180);
  };
  useEffect(() => {
    setAt(null);
  }, [loc.pathname]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <GroupBtn
        ref={btn}
        $c={sec.c}
        $on={on}
        className={at ? 'open' : ''}
        onMouseEnter={open}
        onMouseLeave={close}
        onClick={() => (at ? setAt(null) : open())}
        aria-label={sec.label}
      >
        <span className="ic">{I[sec.icon]}</span>
      </GroupBtn>
      {at &&
        createPortal(
          <Fly
            ref={fly}
            style={{ top: at.top - 6 - lift, left: at.right + 10 }}
            onMouseEnter={() => clearTimeout(timer.current)}
            onMouseLeave={close}
          >
            <div className="h" style={{ color: `rgb(var(--c-${sec.c}-rgb))` }}>
              {sec.label}
            </div>
            {sec.items.map((it, k) => (
              <React.Fragment key={it.to}>
                {it.group && it.group !== sec.items[k - 1]?.group && (
                  <SubHead $c={sec.c}>{it.group}</SubHead>
                )}
                {it.href ? (
                  <ExtItem href={it.href} $c={sec.c} title={it.label}>
                    <span className="ic">{I[it.icon]}</span>
                    <span className="lbl">{it.label}</span>
                  </ExtItem>
                ) : (
                  <Item
                    to={it.to}
                    end={it.end}
                    $c={sec.c}
                    className={
                      it.also?.some((p) => loc.pathname.startsWith(p)) ? 'active' : undefined
                    }
                    title={it.faceName}
                  >
                    <span className="ic">
                      {it.face ? (
                        <img
                          src={it.face}
                          alt=""
                          style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '50%',
                            objectFit: 'cover',
                          }}
                        />
                      ) : (
                        I[it.icon]
                      )}
                    </span>
                    <span className="lbl">{it.label}</span>
                  </Item>
                )}
              </React.Fragment>
            ))}
          </Fly>,
          document.body,
        )}
    </>
  );
};

/** The app's frame: top bar, side menu, the Look panel and the page. Every app gives it its own
 *  setup and keeps the same look. */
const Layout: React.FC<{ setup: ShellSetup }> = ({ setup }) => {
  const { sections, brand, info, id } = setup;
  const [narrow, toggleNarrow] = useStoredFlag(`${id}.side.narrow`);
  const [look, setLook] = useState(() => {
    try {
      return localStorage.getItem(`${id}.look.open`) === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(`${id}.look.open`, look ? '1' : '0');
    } catch {
      /* ignore */
    }
  }, [look]);
  const [closed, setClosed] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(`${id}.side.sections`) || '[]');
    } catch {
      return [];
    }
  });
  const toggleSection = (id: string) => {
    if (narrow) return;
    setClosed((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(`${id}.side.sections`, JSON.stringify(next));
      } catch {
        /* private window */
      }
      return next;
    });
  };
  const [menu, setMenu] = useState(false);
  const loc = useLocation();
  useEffect(() => {
    setMenu(false);
  }, [loc.pathname, loc.search]);

  return (
    <Shell $narrow={narrow}>
      <LookPanel open={look} onClose={() => setLook(false)} />
      <Top>
        <BandBackdrop />
        <TopGlass />
        <MenuBtn onClick={() => setMenu((m) => !m)} aria-label="menu">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {menu ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </MenuBtn>
        <BrandBlock to={brand.home} $narrow={narrow} title={brand.name}>
          <span className="mk">
            {brand.logo ? <img src={brand.logo} alt={brand.name} /> : ICONS['kind.control-plane']}
          </span>
          <span className="w brandword">
            <b>{brand.name}</b>
            {brand.sub && <small>{brand.sub}</small>}
          </span>
        </BrandBlock>
        <TopInfo>{info}</TopInfo>
        <span style={{ marginLeft: 'auto' }} />
        <AccountMenu onOpenLook={() => setLook(true)} />
      </Top>
      <Dim $open={menu} onClick={() => setMenu(false)} />
      <Side $narrow={narrow} $open={menu}>
        {narrow && window.innerWidth > 760
          ? sections.map((sec) => <NarrowGroup key={sec.id} sec={sec} />)
          : sections.map((sec) => {
              const open = narrow || !closed.includes(sec.id);
              return (
                <React.Fragment key={sec.id}>
                  <Group
                    $c={sec.c}
                    $open={open}
                    aria-expanded={open}
                    onClick={() => toggleSection(sec.id)}
                  >
                    <span>{sec.label}</span>
                    <span className="chev">{ICONS['chevron.down']}</span>
                  </Group>
                  {open &&
                    sec.items.map((it, k) => (
                      <React.Fragment key={it.to}>
                        {it.group !== sec.items[k - 1]?.group &&
                          (it.group ? <SubHead $c={sec.c}>{it.group}</SubHead> : <SubGap />)}
                        {it.href ? (
                          <ExtItem href={it.href} $c={sec.c} title={it.label}>
                            <span className="ic">{I[it.icon]}</span>
                            <span className="lbl">{it.label}</span>
                          </ExtItem>
                        ) : (
                          <Item
                            to={it.to}
                            end={it.end}
                            $c={sec.c}
                            className={
                              it.also?.some((p) => loc.pathname.startsWith(p))
                                ? 'active'
                                : undefined
                            }
                            title={it.faceName || (narrow ? it.label : undefined)}
                          >
                            <span className="ic">
                              {it.face ? (
                                <img
                                  src={it.face}
                                  alt=""
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    borderRadius: '50%',
                                    objectFit: 'cover',
                                  }}
                                />
                              ) : (
                                I[it.icon]
                              )}
                            </span>
                            <span className="lbl">{it.label}</span>
                          </Item>
                        )}
                      </React.Fragment>
                    ))}
                </React.Fragment>
              );
            })}
        <Collapse
          $narrow={narrow}
          onClick={toggleNarrow}
          title={narrow ? 'expand the menu' : 'collapse the menu'}
        >
          <span className="ic">{ICONS[narrow ? 'chevrons.right' : 'chevrons.left']}</span>
        </Collapse>
      </Side>
      <Main>
        <PageLoadFailed at={loc.pathname}>
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </PageLoadFailed>
      </Main>
    </Shell>
  );
};

export default Layout;
