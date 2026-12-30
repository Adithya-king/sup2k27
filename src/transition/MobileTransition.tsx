import { useEffect, useRef, useState, type RefObject } from 'react';
import { prepareMobileTransition, playbackFrame } from './mobilePlayback';
import { Breath } from '../dragon/breath';
import { useRendererFallback } from './useRendererFallback';
import './transition.css';
import { TITLES } from './titles';

type Phase = 'idle' | 'closing' | 'waiting' | 'opening';
/** Exact rig playback avoids live model upload, skinning and PMREM during phone navigation. */
export default function MobileTransition({ phase, onClosed, onOpened, targetPageRef }: {
  phase: Phase; onClosed?: () => void; onOpened?: () => void; targetPageRef: RefObject<string | null>;
}) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), fireCanvas = useRef<HTMLCanvasElement>(null);
  const callbacks = useRef({ onClosed, onOpened }); callbacks.current = { onClosed, onOpened };
  const [unavailable, setUnavailable] = useState(false);
  useRendererFallback(phase, unavailable, callbacks);
  const state = useRef({ phase, start: performance.now(), done: false });
  useEffect(() => { state.current = { phase, start: performance.now(), done: false }; }, [phase]);
  useEffect(() => {
    const cv = canvas.current!, fc = fireCanvas.current!, ctx = cv.getContext('2d'), fireContext = fc.getContext('2d');
    if (!ctx || !fireContext) { root.current?.classList.add('no-gl'); root.current?.setAttribute('data-renderer-unavailable', 'true'); setUnavailable(true); return; }
    let width = 0, height = 0, raf = 0, last = performance.now(), disposed = false;
    let warmed = false;
    let playback: Awaited<ReturnType<typeof prepareMobileTransition>> | undefined;
    let orientation = '', request = 0;
    const prepare = () => {
      const next = width > height ? 'landscape' : 'portrait';
      if (orientation === next) return;
      orientation = next;
      const current = ++request;
      void prepareMobileTransition().then(result => {
        if (disposed || current !== request) return;
        playback = result; warmed = false;
        root.current?.setAttribute('data-playback-orientation', next);
        root.current?.classList.remove('no-gl');
      }).catch(() => { if (!disposed && current === request) root.current?.classList.add('no-gl'); });
    };
    const resize = () => {
      width = cv.clientWidth; height = cv.clientHeight;
      if (cv.width !== width) cv.width = width;
      if (cv.height !== height) cv.height = height;
      fc.width = Math.max(1, Math.round(width * 0.25)); fc.height = Math.max(1, Math.round(height * 0.25));
      prepare();
    };
    resize(); const observer = new ResizeObserver(resize); observer.observe(cv);
    const breath = new Breath();
    const frame = (now: number) => {
      const st = state.current, dt = Math.min(.05, (now - last) / 1000); last = now;
      // Wall time prevents a slow frame from stretching the crossing into a multi-second pause.
      const x = Math.min(1, Math.max(0, (now - st.start) / (st.phase === 'closing' ? 650 : 1500)));
      ctx.clearRect(0, 0, width, height);
      if (playback && !warmed && st.phase !== 'opening') {
        // Upload the small raster layer during the cover, never on the first flight frame.
        ctx.save(); ctx.globalAlpha = .001; ctx.drawImage(playback.image, 0, 0, 1, 1); ctx.restore();
        warmed = true;
      }
      if (st.phase === 'opening') {
        root.current?.style.setProperty('--flight-progress', String(x));
        root.current?.setAttribute('data-flight-progress', x.toFixed(3));
        if (playback) {
          const { sheet, image } = playback, index = playbackFrame(x, sheet.frames.length), sample = sheet.frames[index];
          const scale = width / sheet.width;
          const top = height * .52 + (sheet.top / sheet.ratio - sheet.height * .52) * scale;
          ctx.drawImage(image, index % sheet.columns * sheet.frameWidth, Math.floor(index / sheet.columns) * sheet.frameHeight,
            sheet.frameWidth, sheet.frameHeight, 0, top, width, sheet.frameHeight / sheet.ratio * scale);
          const m = sample.mouth;
          const mouth = m ? { ...m, x: m.x * scale, y: height * .52 + (m.y - sheet.height * .52) * scale, k: m.k * scale } : null;
          breath.update(dt, now / 1000, mouth, width * .08, 'fire'); breath.draw(ctx, mouth, width * .08);
        }
      }
      if (playback) {
        const { sheet, fireImage } = playback, f = sheet.fire;
        const index = st.phase === 'closing' ? playbackFrame(x, f.closing)
          : st.phase === 'opening' ? f.closing + f.waiting + playbackFrame(x, f.opening)
          : f.closing + Math.floor(now / (1000 / 30)) % f.waiting;
        fireContext.clearRect(0, 0, fc.width, fc.height);
        fireContext.drawImage(fireImage, index % f.columns * f.width, Math.floor(index / f.columns) * f.height,
          f.width, f.height, 0, 0, fc.width, fc.height);
      } else if (root.current && st.phase === 'opening') root.current.style.clipPath = `inset(0 0 0 ${x * 100}%)`;
      if (x === 1 && !st.done) {
        st.done = true;
        if (st.phase === 'closing') callbacks.current.onClosed?.();
        if (st.phase === 'opening') { callbacks.current.onOpened?.(); return; }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { disposed = true; cancelAnimationFrame(raf); observer.disconnect(); };
  }, []);
  const key = (targetPageRef.current ?? '').split('?')[0].replace(/^\/|\/$/g, '');
  const [kanji, label] = TITLES[key] ?? ['道', 'SUPRAGNA'];
  return <div ref={root} className="tx tx-mobile" data-phase={phase} aria-hidden="true">
    <canvas ref={fireCanvas} className="tx-fire" />
    <div className="tx-gate"><img src={`${import.meta.env.BASE_URL}images/torii.svg`} alt="" className="tx-torii" /><p className="tx-label"><span className="kanji">{kanji}</span> {label}</p></div>
    <canvas ref={canvas} className="tx-dragon" data-mobile-playback="true" />
  </div>;
}
