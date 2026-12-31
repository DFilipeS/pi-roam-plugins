import { ImageViewer, type ImageViewerItem } from '@earendil-works/elanor-react';
import { type PointerEvent, useEffect, useRef, useState } from 'react';
import type { Media } from './groups.ts';
import { DownloadImage } from './download.tsx';
import css from './gallery.module.css';

export type Slide = Media & { picture?: ImageViewerItem; video?: string; failed?: boolean };

// The drawer checks touch-action at window touchstart, after pointerdown.
// Keep the browser's pan-y/pinch-zoom behavior for the gesture itself.
function excludeDrawer(element: HTMLElement) {
  element.style.touchAction = 'none';
  requestAnimationFrame(() => element.style.removeProperty('touch-action'));
}

function Clip({ src, label, active }: { src: string; label: string; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!active) ref.current?.pause();
  }, [active]);
  if (failed) return <span className={css.missing}>Video unavailable or unsupported: {label}</span>;
  return <div className={css.clip} onPointerDownCapture={e => {
    if (e.pointerType === 'touch') excludeDrawer(e.currentTarget);
  }}>
    <video ref={ref} aria-label={label} playsInline preload="metadata" controls={started}
      src={`${src}#t=0.001`} onError={() => setFailed(true)}
      onPlay={e => { if (!active) e.currentTarget.pause(); else setStarted(true); }}/>
    {!started && <button type="button" className={css.play} aria-label={`Play ${label}`}
      onClick={() => {
        const player = ref.current;
        if (!player) return;
        void player.play().catch(() => setStarted(true));
        player.focus({preventScroll: true});
      }}>
      <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r="25" fill="black" fillOpacity=".55"/>
        <path d="M21 15L38 26 21 37Z" fill="white"/>
      </svg>
    </button>}
  </div>;
}

function useSwipe(index: number, count: number, move: (delta: number) => void) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const dragged = useRef(false);

  function reset(track: HTMLElement) {
    start.current = null;
    track.removeAttribute('data-dragging');
    track.style.removeProperty('--drag');
  }

  return {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (!e.isPrimary) return reset(e.currentTarget);
      dragged.current = false;
      if (e.pointerType !== 'touch') return;
      excludeDrawer(e.currentTarget);
      // Native player controls live in browser shadow DOM. Keep their touch
      // zones free for seeking, volume, and fullscreen, including on iOS.
      if (e.target instanceof HTMLVideoElement && e.target.controls) {
        const rect = e.target.getBoundingClientRect();
        if (e.clientY > rect.bottom - 64 || e.clientY < rect.top + 44) return;
      }
      start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      const origin = start.current;
      if (origin?.id !== e.pointerId) return;
      const dx = e.clientX - origin.x;
      const dy = e.clientY - origin.y;
      if (!dragged.current) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        if (Math.abs(dx) <= Math.abs(dy)) return reset(e.currentTarget);
        dragged.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.setAttribute('data-dragging', '');
      }
      const edge = dx > 0 ? index === 0 : index === count - 1;
      e.currentTarget.style.setProperty('--drag', `${edge ? dx * 0.18 : dx}px`);
    },
    onPointerUp(e: PointerEvent<HTMLDivElement>) {
      const origin = start.current;
      if (origin?.id !== e.pointerId) return;
      const dx = e.clientX - origin.x;
      reset(e.currentTarget);
      if (dragged.current && Math.abs(dx) >= Math.min(60, e.currentTarget.clientWidth * 0.16)) {
        move(dx < 0 ? 1 : -1);
      }
    },
    onPointerCancel(e: PointerEvent<HTMLDivElement>) { reset(e.currentTarget); },
    onClickCapture(e: React.MouseEvent<HTMLDivElement>) {
      // A synthesized click after dragging must not open the full-screen viewer.
      if (dragged.current && e.detail !== 0) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
  };
}

export function Gallery({ slides }: { slides: Slide[] }) {
  const [handle] = useState(() => ImageViewer.createHandle<ImageViewerItem>());
  const [index, setIndex] = useState(0);
  const carousel = slides.length > 2;
  const pictures = slides.flatMap(s => s.picture ? [s.picture] : []);
  const move = (delta: number) => setIndex(i => Math.max(0, Math.min(slides.length - 1, i + delta)));
  const swipe = useSwipe(index, slides.length, move);
  return <div className={css.gallery} role="group" aria-label={carousel ? 'Media carousel' : 'Media'}
    onKeyDown={event => {
      if (event.target instanceof HTMLVideoElement || !carousel || !event.currentTarget.contains(event.target as Node)) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      event.stopPropagation();
      const delta = event.key === 'ArrowLeft' ? -1 : 1;
      // When the focused picture goes inert, keep keyboard focus in the gallery.
      if (slides[index + delta] && (event.target as Element).closest(`.${css.item}`)) {
        event.currentTarget.querySelector<HTMLButtonElement>(`button[data-step="${delta}"]`)?.focus({ preventScroll: true });
      }
      move(delta);
    }}>
    <div {...(carousel ? swipe : {})} className={carousel ? css.track : `${css.row} ${slides.length === 2 ? css.pair : ''}`}>
      {slides.map(({path, caption, picture, video, failed}, i) => <div key={`${path}:${i}`} className={css.item}
        inert={carousel && i !== index}
        style={carousel ? { transform: `translateX(calc(${i - index} * (100% + 12px) + var(--drag, 0px)))` } : undefined}>
        {caption && <span className={css.caption}>{caption}</span>}
        {video ? <Clip key={video} src={video} label={caption || path} active={!carousel || index === i}/>
          : picture ? <ImageViewer.Trigger handle={handle} pictures={pictures} index={pictures.indexOf(picture)}
          className={css.open} aria-label={`Enlarge ${caption || path}`}>
          <img src={picture.src} alt={caption || path} width={picture.width} height={picture.height}/>
        </ImageViewer.Trigger> : <span className={css.missing}>{failed ? `Media unavailable: ${path}` : 'Loading…'}</span>}
      </div>)}
    </div>
    {carousel && <div className={css.nav}>
      {[-1, 1].map(delta => <span key={delta} style={{display:'contents'}}>
        {delta === 1 && <span aria-live="polite">{index + 1} / {slides.length}</span>}
        <button type="button" aria-label={delta < 0 ? 'Previous slide' : 'Next slide'}
          data-step={delta} aria-disabled={!slides[index + delta]}
          onPointerDown={event => {
            // Avoid native focus scrolling when the arrow is near a viewport edge.
            event.preventDefault();
            if (event.pointerType === 'mouse') event.currentTarget.focus({ preventScroll: true });
          }}
          onClick={() => move(delta)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d={delta < 0 ? 'M10 3L5 8l5 5' : 'M6 3l5 5-5 5'}/>
          </svg>
        </button>
      </span>)}
    </div>}
    <ImageViewer.Root handle={handle}>
      <ImageViewer.Popup label={(i, count) => `Image ${i + 1} of ${count}`}>
        <ImageViewer.Picture />
        <ImageViewer.Actions aria-label="Image actions"><DownloadImage/></ImageViewer.Actions>
        <ImageViewer.Close aria-label="Close" />
        <ImageViewer.Previous aria-label="Previous" />
        <ImageViewer.Next aria-label="Next" />
      </ImageViewer.Popup>
    </ImageViewer.Root>
  </div>;
}
