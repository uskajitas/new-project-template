import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { glass } from '../components/glass';
import { claimTooltip, releaseTooltip } from './registry';

// An interactive tooltip: it opens on hover and stays while the pointer is on it,
// so what it shows can be selected, clicked and copied.

const Card = styled.div`
  ${glass('tooltip')}
  position: fixed;
  z-index: 9600;
  max-width: min(480px, calc(100vw - 24px));
  max-height: min(360px, 50vh);
  overflow-y: auto;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  padding: 10px 12px;
  color: #fff;
  font-size: 0.82rem;
  line-height: 1.45;
  box-shadow:
    var(--g-tooltip-sheen),
    0 14px 40px rgba(0, 0, 0, 0.55);
  user-select: text;
`;

export const HoverCard: React.FC<{
  content: React.ReactNode;
  enabled?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ content, enabled = true, children, style }) => {
  const anchor = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  const [at, setAt] = useState<DOMRect | null>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const close = useRef(() => setAt(null)).current;
  const show = () => {
    window.clearTimeout(timer.current);
    if (!enabled || !anchor.current) return;
    claimTooltip(close);
    setAt(anchor.current.getBoundingClientRect());
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      releaseTooltip(close);
      setAt(null);
    }, 180);
  };
  useLayoutEffect(() => {
    if (!at || !card.current) return;
    const w = card.current.offsetWidth;
    const h = card.current.offsetHeight;
    const below = at.bottom + 6 + h < window.innerHeight;
    setPos({
      top: below ? at.bottom + 6 : Math.max(8, at.top - 6 - h),
      left: Math.max(8, Math.min(at.left, window.innerWidth - w - 8)),
    });
  }, [at]);
  return (
    <span ref={anchor} data-hovercard onMouseEnter={show} onMouseLeave={hide} style={style}>
      {children}
      {at &&
        createPortal(
          <Card
            data-hovercard
            ref={card}
            style={pos}
            onMouseEnter={show}
            onMouseLeave={hide}
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </Card>,
          document.body,
        )}
    </span>
  );
};

const CopyBtn = styled.button`
  all: unset;
  cursor: pointer;
  margin-left: 8px;
  padding: 1px 8px;
  border-radius: 6px;
  font-size: 0.72rem;
  color: var(--c-textDim);
  background: rgba(255, 255, 255, 0.08);
  &:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.16);
  }
`;
const IconBtn = styled.button`
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  color: var(--c-textDim);
  background: rgba(255, 255, 255, 0.08);
  &:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.16);
  }
  svg {
    width: 14px;
    height: 14px;
  }
`;
/** Copies the whole value; an icon only, the tooltip says what it does. */
export const CopyIcon: React.FC<{ text: string }> = ({ text }) => {
  const [done, setDone] = useState(false);
  return (
    <IconBtn
      title={done ? 'copied' : 'copy the whole value'}
      onClick={() =>
        navigator.clipboard.writeText(text).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1200);
        })
      }
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        {done ? (
          <path d="M3 8.5l3 3 7-7" />
        ) : (
          <>
            <rect x="5" y="5" width="8.5" height="8.5" rx="1.5" />
            <path d="M3 10.5V3.5A1 1 0 014 2.5h6.5" />
          </>
        )}
      </svg>
    </IconBtn>
  );
};

export const Copy: React.FC<{ text: string; label?: string }> = ({ text, label = 'Copy' }) => {
  const [done, setDone] = useState(false);
  return (
    <CopyBtn
      onClick={() =>
        navigator.clipboard.writeText(text).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1200);
        })
      }
    >
      {done ? 'Copied' : label}
    </CopyBtn>
  );
};

const useOverflow = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  const [over, setOver] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOver(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, over] as const;
};

const Line = styled.span`
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;
// A long value shows only its start in the tooltip; the copy icon gives the whole raw value.
const PREVIEW = 400;
const Preview = styled.div`
  white-space: pre-wrap;
`;
const Foot = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
  font-size: 0.74rem;
  color: var(--c-textDim);
`;

/** One line of text, cut with an ellipsis; when it is cut, the whole text is in an interactive tooltip. */
export const Trunc: React.FC<{ text: string }> = ({ text }) => {
  const [ref, over] = useOverflow<HTMLSpanElement>();
  return (
    <HoverCard
      enabled={over}
      style={{ display: 'block', minWidth: 0 }}
      content={
        <>
          <Preview>{text.length > PREVIEW ? `${text.slice(0, PREVIEW).trimEnd()}…` : text}</Preview>
          <Foot>
            {text.length > PREVIEW && <span>{text.length.toLocaleString()} characters</span>}
            <CopyIcon text={text} />
          </Foot>
        </>
      }
    >
      <Line ref={ref}>{text}</Line>
    </HoverCard>
  );
};

const Chips = styled.span`
  position: relative;
  display: flex;
  gap: 5px;
  overflow: hidden;
  white-space: nowrap;
  min-width: 0;
`;
export const Chip = styled.span<{ $click?: boolean }>`
  flex: none;
  padding: 2px 8px;
  border-radius: 7px;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: #e4e8f2;
  background: rgba(255, 255, 255, 0.08);
  ${({ $click }) => $click && 'cursor: pointer; &:hover { background: rgba(255,255,255,0.18); }'}
`;
export const LinkChip = styled(Link)`
  flex: none;
  padding: 2px 8px;
  border-radius: 7px;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: #e4e8f2;
  background: rgba(255, 255, 255, 0.08);
  &:hover {
    color: #fff;
    background: rgba(var(--c-primary-rgb), 0.35);
  }
`;
const ChipList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  .h {
    width: 100%;
    font-size: 0.72rem;
    color: var(--c-textDim);
  }
`;
const chipEnd = (box: HTMLElement | null, n: number) => {
  const k = box?.children[n - 1] as HTMLElement | undefined;
  return k ? k.offsetLeft + k.offsetWidth + 5 : 0;
};
const More = styled.span`
  position: absolute;
  top: 0;
  padding: 2px 6px;
  border-radius: 7px;
  font-size: 0.74rem;
  color: var(--c-textDim);
`;

const ClickCopy: React.FC<{ text: string }> = ({ text }) => {
  const [done, setDone] = useState(false);
  return (
    <Chip
      $click
      title="copy"
      onClick={() =>
        navigator.clipboard.writeText(text).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1000);
        })
      }
    >
      {done ? 'copied' : text}
    </Chip>
  );
};

/** A row of chips on one line; the ones that do not fit are counted, and all of them are in an interactive tooltip.
 * With `to`, every chip links to its item; without it, a chip in the tooltip copies itself on click. */
export const TruncChips: React.FC<{ items: string[]; to?: (item: string) => string }> = ({
  items,
  to,
}) => {
  const box = useRef<HTMLSpanElement>(null);
  const [fit, setFit] = useState(items.length);
  const key = items.join('\n');
  // Every chip is always drawn (the cut ones invisible), so the row can be measured at any time:
  // count the chips that end inside the box, keeping room for "+N" when some do not.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const left = el.getBoundingClientRect().left;
      const ends = (Array.from(el.children) as HTMLElement[])
        .filter((k) => !k.dataset.more)
        .map((k) => k.getBoundingClientRect().right - left);
      const w = el.clientWidth;
      setFit(
        ends.every((e) => e <= w)
          ? ends.length
          : Math.max(1, ends.filter((e) => e <= w - 40).length),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [key]);
  const hidden = items.length - fit;
  return (
    <HoverCard
      enabled={hidden > 0}
      style={{ display: 'block', minWidth: 0 }}
      content={
        <ChipList>
          {items.map((x) =>
            to ? (
              <LinkChip key={x} to={to(x)}>
                {x}
              </LinkChip>
            ) : (
              <ClickCopy key={x} text={x} />
            ),
          )}
        </ChipList>
      }
    >
      <Chips ref={box}>
        {items.map((x, i) =>
          to ? (
            <LinkChip
              key={x}
              to={to(x)}
              onClick={(e) => e.stopPropagation()}
              style={i >= fit ? { visibility: 'hidden' } : undefined}
            >
              {x}
            </LinkChip>
          ) : (
            <Chip key={x} style={i >= fit ? { visibility: 'hidden' } : undefined}>
              {x}
            </Chip>
          ),
        )}
        {hidden > 0 && (
          <More data-more="1" style={{ left: chipEnd(box.current, fit) }}>
            +{hidden}
          </More>
        )}
      </Chips>
    </HoverCard>
  );
};
