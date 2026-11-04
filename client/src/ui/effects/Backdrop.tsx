// The page backdrop as one fixed layer under the app. Order, bottom up:
// base colour + tint gradients (instant, always there), then the picture or
// video cross-faded in once it has actually loaded. Nothing ever waits on
// the picture: the page is complete before it arrives, and it fades in.

import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { useThemeDoc } from '../look/ThemeContext';

const Layer = styled.div`
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
  background: var(--c-bg);
`;
const Media = styled.div<{ $ready: boolean }>`
  position: absolute;
  /* Only as much past the screen as the blur needs, so an unblurred picture sits exactly in it. */
  inset: calc(var(--bd-bleed, 0px) * -1);
  filter: var(--bd-filter);
  opacity: ${({ $ready }) => ($ready ? 1 : 0)};
  transition: opacity 900ms ease-out;
`;
const Img = styled.div`
  position: absolute;
  inset: 0;
  background-image: var(--bd-url);
  background-repeat: no-repeat;
  background-position: calc(var(--bd-x, 50) * 1%) calc(var(--bd-y, 50) * 1%);
`;
const Vid = styled.video`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: var(--bd-fit, cover);
  object-position: calc(var(--bd-x, 50) * 1%) calc(var(--bd-y, 50) * 1%);
  transform-origin: calc(var(--bd-x, 50) * 1%) calc(var(--bd-y, 50) * 1%);
  transform: scale(var(--bd-zoom, 1));
`;
const Tint = styled.div`
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      42% 38% at 12% 18%,
      rgba(var(--c-primary-rgb), calc(0.5 * var(--bd-tint))),
      transparent 70%
    ),
    radial-gradient(
      38% 34% at 86% 12%,
      rgba(var(--c-info-rgb), calc(0.36 * var(--bd-tint))),
      transparent 70%
    ),
    radial-gradient(
      40% 40% at 78% 84%,
      rgba(var(--c-pink-rgb), calc(0.3 * var(--bd-tint))),
      transparent 70%
    ),
    radial-gradient(
      34% 30% at 22% 88%,
      rgba(var(--c-ok-rgb), calc(0.24 * var(--bd-tint))),
      transparent 70%
    ),
    radial-gradient(
      120% 90% at 50% 40%,
      transparent 60%,
      rgba(5, 7, 12, calc(0.75 * var(--bd-vignette))) 100%
    ),
    linear-gradient(
      180deg,
      rgba(8, 10, 16, calc(0.22 * var(--bd-vignette))),
      rgba(8, 10, 16, calc(0.06 * var(--bd-vignette))) 40%,
      rgba(8, 10, 16, calc(0.28 * var(--bd-vignette)))
    );
`;

/** True once the image at `url` is decoded and safe to show. */
function useImageReady(url: string, enabled: boolean): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled || !url) {
      setReady(false);
      return;
    }
    let alive = true;
    setReady(false);
    // Ready on load; never on decode(), which Chrome defers in background tabs.
    // A fallback timer means the picture can never stay hidden.
    const img = new Image();
    img.onload = () => {
      if (alive) setReady(true);
    };
    img.onerror = () => {
      if (alive) setReady(true);
    };
    img.src = url;
    if (img.complete) setReady(true);
    const t = setTimeout(() => {
      if (alive) setReady(true);
    }, 2500);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [url, enabled]);
  return ready;
}

/** The picture's size on screen. Zoom 0 is the whole picture, 1 fills the box, above 1 zooms in. */
function usePictureSize(url: string, zoom: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [picture, setPicture] = useState<{ w: number; h: number } | null>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    setPicture(null);
    const img = new Image();
    img.onload = () => setPicture({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = url;
  }, [url]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, [url]);
  if (!picture || !box || !picture.w || !picture.h) return { ref, backgroundSize: 'cover' };
  const whole = Math.min(box.w / picture.w, box.h / picture.h);
  const fill = Math.max(box.w / picture.w, box.h / picture.h);
  const factor = zoom < 1 ? whole + (fill - whole) * zoom : fill * zoom;
  return { ref, backgroundSize: `${picture.w * factor}px ${picture.h * factor}px` };
}

const Picture: React.FC<{ as: any; url: string; zoom: number }> = ({ as: Tag, url, zoom }) => {
  const { ref, backgroundSize } = usePictureSize(url, zoom);
  return <Tag ref={ref} style={{ backgroundSize }} />;
};

// Chrome only autoplays when the element is muted before it loads, and the
// React prop does not always land as an attribute. Set it on the element,
// call play(), and retry on the first pointer/key event if the browser
// still refused. Reports readiness once frames are available.
function useAutoplay(ref: React.RefObject<HTMLVideoElement>, url: string, onReady: () => void) {
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.playsInline = true;
    let armed = false;
    const tryPlay = () =>
      v
        .play()
        .then(() => {
          onReady();
          if (armed) {
            window.removeEventListener('pointerdown', tryPlay);
            window.removeEventListener('keydown', tryPlay);
          }
        })
        .catch(() => {
          onReady();
          if (!armed) {
            armed = true;
            window.addEventListener('pointerdown', tryPlay);
            window.addEventListener('keydown', tryPlay);
          }
        });
    if (v.readyState >= 2) tryPlay();
    else v.addEventListener('loadeddata', tryPlay, { once: true });
    return () => {
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };
  }, [ref, url]); // eslint-disable-line
}

const AutoVideo: React.FC<{ url: string; as: any; onReady(): void }> = ({
  url,
  as: Tag,
  onReady,
}) => {
  const ref = useRef<HTMLVideoElement>(null);
  useAutoplay(ref, url, onReady);
  return <Tag ref={ref} key={url} src={url} autoPlay muted loop playsInline preload="auto" />;
};

export const Backdrop: React.FC = () => {
  const { theme } = useThemeDoc();
  const m = theme.backdrop.media;
  const imgReady = useImageReady(m.url, m.kind === 'image');
  const [vidReady, setVidReady] = useState(false);
  useEffect(() => {
    setVidReady(false);
  }, [m.url]);
  const ready = m.kind === 'image' ? imgReady : m.kind === 'video' ? vidReady : false;
  return (
    <Layer aria-hidden>
      <Media $ready={ready}>
        {m.kind === 'image' && m.url && (
          <Picture as={Img} url={m.url} zoom={theme.backdrop.scale ?? 1} />
        )}
        {m.kind === 'video' && m.url && (
          <AutoVideo url={m.url} as={Vid} onReady={() => setVidReady(true)} />
        )}
      </Media>
      <Tint />
    </Layer>
  );
};

// The top bar band: same idea, scoped to the bar.
const BandLayer = styled.div`
  position: absolute !important;
  inset: 0;
  z-index: 0 !important;
  pointer-events: none;
  overflow: hidden;
`;
const BandMedia = styled.div<{ $ready: boolean }>`
  position: absolute;
  inset: calc(var(--band-bleed, 0px) * -1);
  filter: var(--band-filter);
  opacity: ${({ $ready }) => ($ready ? 1 : 0)};
  transition: opacity 700ms ease-out;
`;
const BandImg = styled.div`
  position: absolute;
  inset: 0;
  background-image: var(--band-url);
  background-repeat: no-repeat;
  background-position: calc(var(--band-x, 50) * 1%) calc(var(--band-y, 50) * 1%);
`;
const BandVid = styled.video`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: var(--band-fit, cover);
  object-position: calc(var(--band-x, 50) * 1%) calc(var(--band-y, 50) * 1%);
  transform-origin: calc(var(--band-x, 50) * 1%) calc(var(--band-y, 50) * 1%);
  transform: scale(var(--band-zoom, 1));
`;
const BandTint = styled.div`
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      90deg,
      rgba(10, 12, 20, calc(0.95 * var(--band-vignette))) 0%,
      rgba(10, 12, 20, calc(0.6 * var(--band-vignette))) 45%,
      rgba(10, 12, 20, calc(0.25 * var(--band-vignette))) 100%
    ),
    linear-gradient(
      90deg,
      rgba(var(--c-primary-rgb), calc(0.35 * var(--band-tint))),
      transparent 60%
    );
`;
export const BandBackdrop: React.FC = () => {
  const { theme } = useThemeDoc();
  const m = theme.band.media;
  const imgReady = useImageReady(m.url, m.kind === 'image');
  const [vidReady, setVidReady] = useState(false);
  useEffect(() => {
    setVidReady(false);
  }, [m.url]);
  const ready = m.kind === 'image' ? imgReady : m.kind === 'video' ? vidReady : false;
  return (
    <BandLayer aria-hidden>
      <BandMedia $ready={ready}>
        {m.kind === 'image' && m.url && (
          <Picture as={BandImg} url={m.url} zoom={theme.band.scale ?? 1} />
        )}
        {m.kind === 'video' && m.url && (
          <AutoVideo url={m.url} as={BandVid} onReady={() => setVidReady(true)} />
        )}
      </BandMedia>
      <BandTint />
    </BandLayer>
  );
};
