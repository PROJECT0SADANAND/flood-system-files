import { useEffect, useRef } from 'react';

const ROWS_CONFIG = [
  {
    text: 'FLOODGUARD ESP32 · ROOF 12.4 M · LAND 18.2 M · BLE 5.0',
    baseVelocity: 65,
    outline: false,
  },
  {
    text: 'SAFE · WATCH · EVACUATE · OFFLINE VOICE TTS · ZERO CLOUD',
    baseVelocity: -65,
    outline: true,
  },
];

const NUM_COPIES = 6;
const SKEW_WITH_VELOCITY = 12;
const SCALE_WITH_VELOCITY = 0.12;

function smootherstep(t: number) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function wrap(min: number, max: number, v: number) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

export default function ScrollVelocityBand() {
  const bandRef = useRef<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = rootRef.current;
    const band = bandRef.current;
    if (!container || !band) return;

    const fadeSteps = Array.from({ length: 9 }, (_, i) => i / 8);
    const fadeMask = `linear-gradient(to right, ${[
      ...fadeSteps.map((t) => `rgba(0, 0, 0, ${smootherstep(t).toFixed(3)}) ${(t * 12).toFixed(1)}%`),
      ...fadeSteps.map(
        (t) => `rgba(0, 0, 0, ${smootherstep(1 - t).toFixed(3)}) ${(88 + t * 12).toFixed(1)}%`
      ),
    ].join(', ')})`;

    container.style.maskImage = fadeMask;
    container.style.webkitMaskImage = fadeMask;

    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let hovered = false;
    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    band.addEventListener('pointerenter', onEnter);
    band.addEventListener('pointerleave', onLeave);

    let lastScrollY = window.scrollY;
    let lastScrollT = performance.now();
    let rawScrollVel = 0;
    let smoothScrollVel = 0;

    const onScroll = () => {
      const now = performance.now();
      const dy = window.scrollY - lastScrollY;
      const dt = Math.max(8, now - lastScrollT) / 1000;
      rawScrollVel = Math.max(-4000, Math.min(4000, dy / dt));
      lastScrollY = window.scrollY;
      lastScrollT = now;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const cleanups: Array<() => void> = [];
    container.innerHTML = '';

    const rows = ROWS_CONFIG.map((cfg) => {
      const parallax = document.createElement('div');
      parallax.className = 'sv-parallax py-1';
      parallax.style.cursor = 'grab';
      parallax.style.touchAction = 'pan-y';

      const scroller = document.createElement('div');
      scroller.className =
        'sv-scroller text-2xl sm:text-4xl md:text-5xl leading-none text-light-ink dark:text-dark-ink' +
        (cfg.outline ? ' sv-outline opacity-75' : '');

      let firstSpan: HTMLSpanElement | null = null;
      for (let i = 0; i < NUM_COPIES; i++) {
        const span = document.createElement('span');
        span.className = 'pr-8';
        if (i > 0) span.setAttribute('aria-hidden', 'true');
        span.textContent = cfg.text + ' · ';
        scroller.appendChild(span);
        if (i === 0) firstSpan = span;
      }

      parallax.appendChild(scroller);
      container.appendChild(parallax);

      const state = {
        parallax,
        scroller,
        firstSpan: firstSpan!,
        copyWidth: 0,
        baseX: 0,
        baseVelocity: cfg.baseVelocity,
        directionFactor: 1,
        pace: 1,
        fling: 0,
        skewX: 0,
        scaleY: 1,
        drag: { active: false, pointerId: -1, lastX: 0, lastTime: 0, velocity: 0 },
      };

      const ro = new ResizeObserver(() => {
        state.copyWidth = state.firstSpan.getBoundingClientRect().width;
      });
      ro.observe(state.firstSpan);

      const onDown = (e: PointerEvent) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        state.drag.active = true;
        state.drag.pointerId = e.pointerId;
        state.drag.lastX = e.clientX;
        state.drag.lastTime = e.timeStamp;
        state.drag.velocity = 0;
        state.fling = 0;
        parallax.setPointerCapture?.(e.pointerId);
        parallax.style.cursor = 'grabbing';
      };

      const onMove = (e: PointerEvent) => {
        if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;
        const dx = e.clientX - state.drag.lastX;
        const dt = Math.max(e.timeStamp - state.drag.lastTime, 1);
        state.drag.lastX = e.clientX;
        state.drag.lastTime = e.timeStamp;
        state.baseX += dx;
        state.drag.velocity += ((dx / dt) * 1000 - state.drag.velocity) * (1 - Math.exp(-dt / 50));
      };

      const endDrag = (e: PointerEvent) => {
        if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;
        state.drag.active = false;
        const resting = e.timeStamp - state.drag.lastTime > 90;
        state.fling = resting ? 0 : Math.max(-5000, Math.min(5000, state.drag.velocity));
        state.drag.velocity = 0;
        if (parallax.hasPointerCapture?.(e.pointerId)) parallax.releasePointerCapture(e.pointerId);
        parallax.style.cursor = 'grab';
      };

      parallax.addEventListener('pointerdown', onDown);
      parallax.addEventListener('pointermove', onMove);
      parallax.addEventListener('pointerup', endDrag);
      parallax.addEventListener('pointercancel', endDrag);

      cleanups.push(() => {
        ro.disconnect();
        parallax.removeEventListener('pointerdown', onDown);
        parallax.removeEventListener('pointermove', onMove);
        parallax.removeEventListener('pointerup', endDrag);
        parallax.removeEventListener('pointercancel', endDrag);
      });

      return state;
    });

    let inView = true;
    const svObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    svObserver.observe(band);

    let lastFrame = performance.now();
    let raf = 0;

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const delta = Math.min(64, Math.max(1, now - lastFrame));
      lastFrame = now;
      if (reduceMotion || !inView) return;

      if (now - lastScrollT > 60) rawScrollVel *= Math.exp(-delta / 120);
      smoothScrollVel += (rawScrollVel - smoothScrollVel) * (1 - Math.exp(-delta / 100));
      const velFactor = (smoothScrollVel / 1000) * 5;

      for (const r of rows) {
        const seconds = delta / 1000;
        const targetPace = r.drag.active || hovered ? 0 : 1;
        r.pace += (targetPace - r.pace) * (1 - Math.exp(-delta / 150));

        if (velFactor < 0) r.directionFactor = -1;
        else if (velFactor > 0) r.directionFactor = 1;

        let moveBy = r.directionFactor * r.baseVelocity * seconds;
        moveBy += r.directionFactor * moveBy * velFactor;
        let travel = moveBy * r.pace;

        if (!r.drag.active && r.fling !== 0) {
          travel += r.fling * seconds;
          r.fling *= Math.exp(-delta / 420);
          if (Math.abs(r.fling) < 4) r.fling = 0;
        }

        r.baseX += travel;

        const thrown = r.drag.active ? r.drag.velocity : r.fling;
        const scrollSurge = Math.tanh(Math.abs(smoothScrollVel) / 1600) * r.pace;
        const throwSurge = Math.tanh(Math.abs(thrown) / 2000);
        const surge = Math.max(scrollSurge, throwSurge);
        const heading =
          throwSurge > scrollSurge
            ? Math.sign(thrown)
            : Math.sign(travel) || r.directionFactor * Math.sign(r.baseVelocity);
        const ease = 1 - Math.exp(-delta / 110);

        r.skewX += (-heading * SKEW_WITH_VELOCITY * surge - r.skewX) * ease;
        r.scaleY += (1 + SCALE_WITH_VELOCITY * surge - r.scaleY) * ease;

        const xPx = r.copyWidth > 0 ? wrap(-r.copyWidth, 0, r.baseX) : 0;
        r.scroller.style.transform = `translate3d(${xPx.toFixed(2)}px, 0, 0) skewX(${r.skewX.toFixed(2)}deg) scaleY(${r.scaleY.toFixed(4)})`;
      }
    }

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      svObserver.disconnect();
      band.removeEventListener('pointerenter', onEnter);
      band.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <section
      ref={bandRef}
      id="scroll-velocity-band"
      className="border-y border-light-border dark:border-dark-border bg-light-paper-2 dark:bg-dark-paper-2 py-6 overflow-hidden select-none"
      aria-label="FloodGuard live telemetry stream"
    >
      <div ref={rootRef} id="scroll-velocity-root" className="w-full flex flex-col gap-2" />
    </section>
  );
}
