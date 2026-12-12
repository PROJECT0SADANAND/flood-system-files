import { useEffect, useRef, useState } from 'react';
import { FIELD_EXPAND_IMAGE } from '../data/floodguardData';

const CFG = {
  startWidth: 64,
  startHeight: 72,
  startRadius: 24,
  endRadius: 0,
  mediaZoom: 1.28,
  scrollDistance: 0.9,
  holdDistance: 0.2,
  smoothing: 0.1,
  overlayScrim: 0.5,
};

function clamp(v: number, a: number, b: number) {
  return v < a ? a : v > b ? b : v;
}

function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

export default function FieldShowcase() {
  const headerRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLImageElement | null>(null);
  const scrimRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const header = headerRef.current;
    if (header) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            header.classList.add('is-visible');
            io.disconnect();
          }
        },
        { threshold: 0.12 }
      );
      io.observe(header);
      return () => io.disconnect();
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    const media = mediaRef.current;
    const scrim = scrimRef.current;
    const title = titleRef.current;
    const overlay = overlayRef.current;
    if (!root || !track || !stage || !frame) return;

    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let current = 0;
    let target = 0;
    let stageH = 0;
    let running = false;

    function applyProgress(p: number) {
      if (!frame) return;
      const e = smoothstep(0, 1, p);
      const w = CFG.startWidth + (100 - CFG.startWidth) * e;
      const h = CFG.startHeight + (100 - CFG.startHeight) * e;
      const ix = Math.max(0, (100 - w) / 2);
      const iy = Math.max(0, (100 - h) / 2);
      const r = CFG.startRadius + (CFG.endRadius - CFG.startRadius) * e;
      frame.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`;
      if (media) {
        media.style.transform = `scale(${CFG.mediaZoom + (1 - CFG.mediaZoom) * e})`;
      }
      if (scrim) scrim.style.opacity = `${CFG.overlayScrim * e}`;
      if (title) {
        const out = smoothstep(0.35, 0.85, p);
        title.style.opacity = `${1 - out}`;
        title.style.transform = `translate3d(0, ${-28 * out}px, 0) scale(${1 + 0.06 * out})`;
      }
      if (overlay) {
        const inn = smoothstep(0.65, 1, p);
        overlay.style.opacity = `${inn}`;
        overlay.style.transform = `translate3d(0, ${18 * (1 - inn)}px, 0)`;
      }
    }

    function measure() {
      if (!stage || !track || !root) return;
      stageH = Math.min(window.innerHeight || 720, 820);
      if (stageH <= 0) return;
      stage.style.height = `${stageH}px`;
      track.style.height = `${stageH * (1 + CFG.scrollDistance + CFG.holdDistance)}px`;
      const w = root.clientWidth || stageH;
      stage.style.setProperty('--se-title-size', `${clamp(w * 0.07, 24, 78)}px`);
    }

    function readProgress() {
      if (!track) return 0;
      const span = stageH * Math.max(0.01, CFG.scrollDistance);
      const top = track.getBoundingClientRect().top;
      return clamp(-top / span, 0, 1);
    }

    function tick() {
      const k = CFG.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * CFG.smoothing));
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      raf = running ? requestAnimationFrame(tick) : 0;
    }

    function onScroll() {
      target = readProgress();
      if (CFG.smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
        return;
      }
      if (!running) {
        running = true;
        if (!raf) raf = requestAnimationFrame(tick);
      }
    }

    function onResize() {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    }

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(root);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
    };
  }, []);

  return (
    <section
      id="field-showcase"
      className="bg-charcoal text-dark-ink py-14 md:py-20"
      aria-label="FloodGuard field hardware showcase"
    >
      <div
        ref={headerRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 md:pb-12 flex flex-col md:flex-row md:items-end justify-between gap-4 reveal-on-scroll"
      >
        <div className="flex flex-col gap-2">
          <span className="text-micro uppercase text-dark-muted">/ FIELD HARDWARE [004]</span>
          <h2 className="font-display text-section-mobile md:text-section">Built for the storm.</h2>
        </div>
        <p className="text-body-md text-dark-muted max-w-md">
          Weatherproof ESP32 ultrasonic nodes keep streaming millimeter water-level readings even
          when local power and cellular networks fail.
        </p>
      </div>

      <div ref={rootRef} id="scroll-expand-root" className="scroll-expand">
        <div ref={trackRef} id="scroll-expand-track" className="scroll-expand__track">
          <div ref={stageRef} id="scroll-expand-stage" className="scroll-expand__stage">
            <div
              ref={frameRef}
              id="scroll-expand-frame"
              className="scroll-expand__frame bg-gradient-to-br from-charcoal-2 via-dark-paper to-brand-blue/30"
            >
              {!imgError && (
                <img
                  ref={mediaRef}
                  id="scroll-expand-media"
                  className="scroll-expand__media"
                  src={FIELD_EXPAND_IMAGE}
                  alt="FloodGuard ESP32 ultrasonic water-level sensor beside a storm-swollen river channel"
                  draggable={false}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                />
              )}
              <div ref={scrimRef} id="scroll-expand-scrim" className="scroll-expand__scrim" />
              <div ref={overlayRef} id="scroll-expand-overlay" className="scroll-expand__overlay">
                <span className="text-micro uppercase tracking-widest text-sky-accent mb-3">
                  / FIELD TELEMETRY · ZERO CLOUD
                </span>
                <h2 className="font-display text-section-mobile md:text-section text-white max-w-2xl mb-3">
                  Every millimeter, offline.
                </h2>
                <p className="text-body-lg text-dark-ink/90 max-w-xl">
                  From roof drainage to rising ground water, FloodGuard streams direct Bluetooth
                  telemetry and spoken alerts—even when cell towers go dark.
                </p>
              </div>
            </div>
            <div ref={titleRef} id="scroll-expand-title" className="scroll-expand__title">
              Built for the storm
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
