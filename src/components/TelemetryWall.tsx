import { useEffect, useRef } from 'react';
import { TELEMETRY_WALL_ITEMS } from '../data/floodguardData';

const ROWS = 4;
const ASPECT_RATIO = 1.33;
const GAP = 16;
const RADIUS = 14;
const ANGLE = -12;
const TILT = 0;
const SPEED = 24;
const PARALLAX = 0.5;
const SPOTLIGHT = 0.6;
const DIM = 0.35;
const FADE = 0.5;

const ROW_PADDING = 4;
const OVERSCAN = 1.3;
const SMOOTH_TAU = 0.25;
const SPOT_SMOOTH_TAU = 0.14;
const BASE_PARALLAX = 28;
const MAX_TILT = 8;

const TONE_STYLES: Record<string, string> = {
  safe: 'border-emerald-400/50 bg-emerald-950/75 text-emerald-200',
  watch: 'border-amber-400/50 bg-amber-950/75 text-amber-200',
  danger: 'border-rose-400/50 bg-rose-950/75 text-rose-200',
  blue: 'border-blue-400/50 bg-blue-950/75 text-blue-200',
};

function buildMask() {
  if (FADE <= 0) return null;
  const inset = (FADE * 30).toFixed(2);
  const outer = 'rgba(0,0,0,0)';
  const inner = 'rgba(0,0,0,1)';
  const hGrad = `linear-gradient(to right, ${outer} 0%, ${inner} ${inset}%, ${inner} ${(100 - Number(inset)).toFixed(2)}%, ${outer} 100%)`;
  const vGrad = `linear-gradient(to bottom, ${outer} 0%, ${inner} ${inset}%, ${inner} ${(100 - Number(inset)).toFixed(2)}%, ${outer} 100%)`;
  return `${hGrad}, ${vGrad}`;
}

export default function TelemetryWall() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const planeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const plane = planeRef.current;
    if (!container || !plane) return;

    const maskStr = buildMask();
    if (maskStr) {
      container.style.maskImage = maskStr;
      container.style.webkitMaskImage = maskStr;
      container.style.maskComposite = 'intersect';
      container.style.webkitMaskComposite = 'source-in';
    }

    const rowDirections = Array.from({ length: ROWS }, (_, i) => (i % 2 === 0 ? -1 : 1));
    const pointer = { x: 0, y: 0, inside: false, spotX: 0.5, spotY: 0.5 };
    const smooth = { x: 0, y: 0, spotX: 0.5, spotY: 0.5, spotAmt: 0 };
    const rowOffsets = new Array(ROWS).fill(0);

    let layout = {
      planeW: 0,
      planeH: 0,
      tileW: 0,
      tileH: 0,
      rowStep: 0,
      stride: 0,
      cols: 0,
      ready: false,
    };

    function computeLayout() {
      if (!container || !plane) return;
      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width <= 0 || height <= 0) return;

      const rad = (Math.abs(ANGLE) * Math.PI) / 180;
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      const spanW = width * c + height * s;
      const spanH = width * s + height * c;
      const pad = PARALLAX * BASE_PARALLAX * 2;
      const planeW = spanW * OVERSCAN + pad;
      const planeH = spanH * OVERSCAN + pad;

      const totalGap = GAP * Math.max(0, ROWS - 1);
      const tileH = Math.max(40, (planeH - totalGap) / ROWS);
      const tileW = Math.max(40, tileH * ASPECT_RATIO);
      const rowStep = tileH + GAP;
      const stride = tileW + GAP;
      const cols = Math.max(2, Math.ceil(planeW / stride) + 2);

      layout = { planeW, planeH, tileW, tileH, rowStep, stride, cols, ready: true };

      plane.style.width = `${planeW}px`;
      plane.style.height = `${planeH}px`;
      plane.style.setProperty('--gm-gap', `${GAP}px`);
      plane.style.setProperty('--gm-radius', `${RADIUS}px`);
      plane.style.setProperty('--gm-dim', String(DIM));
      plane.style.opacity = '1';

      const totalTilesPerRow = cols + ROW_PADDING;
      plane.innerHTML = '';

      for (let r = 0; r < ROWS; r++) {
        const rowEl = document.createElement('div');
        rowEl.className = 'grid-motion__row';
        rowEl.style.top = `${r * rowStep}px`;
        rowEl.style.height = `${tileH}px`;
        rowEl.dataset.rowIndex = String(r);

        for (let col = 0; col < totalTilesPerRow; col++) {
          const item = TELEMETRY_WALL_ITEMS[(r * 5 + col) % TELEMETRY_WALL_ITEMS.length];
          const tile = document.createElement('div');
          tile.className =
            'grid-motion__tile relative overflow-hidden bg-charcoal-2 border border-dark-border';
          tile.style.width = `${tileW}px`;
          tile.style.height = `${tileH}px`;

          const badgeCls = TONE_STYLES[item.tone] || TONE_STYLES.blue;

          const fallbackBg = document.createElement('div');
          fallbackBg.className =
            'absolute inset-0 bg-gradient-to-br from-charcoal-2 via-dark-paper to-brand-blue/25';

          const img = document.createElement('img');
          img.src = item.img;
          img.alt = item.title;
          img.className = 'absolute inset-0 w-full h-full object-cover';
          img.loading = 'lazy';
          img.decoding = 'async';
          img.draggable = false;
          img.referrerPolicy = 'no-referrer';
          img.onerror = () => {
            img.style.display = 'none';
          };

          const scrim = document.createElement('div');
          scrim.className =
            'absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25';
          scrim.setAttribute('aria-hidden', 'true');

          const content = document.createElement('div');
          content.className =
            'relative z-10 w-full h-full p-3.5 flex flex-col justify-between text-left';

          const badge = document.createElement('span');
          badge.className = `inline-block self-start px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider border backdrop-blur-sm ${badgeCls}`;
          badge.textContent = item.tag;

          const textGroup = document.createElement('div');
          const titleEl = document.createElement('div');
          titleEl.className =
            'font-display text-sm sm:text-base font-semibold text-white leading-tight drop-shadow-sm';
          titleEl.textContent = item.title;

          const subEl = document.createElement('div');
          subEl.className = 'text-[11px] text-white/80 mt-0.5 line-clamp-2 drop-shadow-sm';
          subEl.textContent = item.sub;

          textGroup.appendChild(titleEl);
          textGroup.appendChild(subEl);
          content.appendChild(badge);
          content.appendChild(textGroup);

          tile.appendChild(fallbackBg);
          tile.appendChild(img);
          tile.appendChild(scrim);
          tile.appendChild(content);
          rowEl.appendChild(tile);
        }
        plane.appendChild(rowEl);
      }
    }

    const ro = new ResizeObserver(() => computeLayout());
    ro.observe(container);
    computeLayout();

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    io.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const sx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const sy = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      pointer.x = sx * 2 - 1;
      pointer.y = sy * 2 - 1;
      pointer.spotX = sx;
      pointer.spotY = sy;
      pointer.inside = true;
    };

    const onPointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
      pointer.inside = false;
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastTime = 0;
    let raf = 0;

    function tick(now: number) {
      raf = requestAnimationFrame(tick);
      if (!inView || !layout.ready || !container || !plane) {
        lastTime = now;
        return;
      }
      const dt = lastTime === 0 ? 0 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const factor = dt > 0 ? 1 - Math.exp(-dt / SMOOTH_TAU) : 0;
      smooth.x += (pointer.x - smooth.x) * factor;
      smooth.y += (pointer.y - smooth.y) * factor;

      const spotFactor = dt > 0 ? 1 - Math.exp(-dt / SPOT_SMOOTH_TAU) : 0;
      smooth.spotX += (pointer.spotX - smooth.spotX) * spotFactor;
      smooth.spotY += (pointer.spotY - smooth.spotY) * spotFactor;
      smooth.spotAmt += ((pointer.inside ? 1 : 0) - smooth.spotAmt) * spotFactor;

      const shiftX = -smooth.x * PARALLAX * BASE_PARALLAX;
      const shiftY = -smooth.y * PARALLAX * BASE_PARALLAX;
      const tiltY = smooth.x * PARALLAX * MAX_TILT;
      const tiltX = TILT - smooth.y * PARALLAX * MAX_TILT;
      const persp = TILT !== 0 || PARALLAX > 0 ? 'perspective(1100px) ' : '';

      plane.style.transform = `${persp}translate3d(-50%, -50%, 0) translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(${ANGLE}deg)`;

      if (SPOTLIGHT > 0) {
        const dimNow = DIM * (1 - smooth.spotAmt * SPOTLIGHT);
        plane.style.setProperty('--gm-dim', dimNow.toFixed(3));
        const rad = (ANGLE * Math.PI) / 180;
        const cosA = Math.cos(rad);
        const sinA = Math.sin(rad);
        const rect = container.getBoundingClientRect();
        const cx = (smooth.spotX - 0.5) * rect.width - shiftX;
        const cy = (smooth.spotY - 0.5) * rect.height - shiftY;
        const px = cx * cosA + cy * sinA + layout.planeW / 2;
        const py = -cx * sinA + cy * cosA + layout.planeH / 2;
        const radiusPx = Math.min(rect.width, rect.height) * 0.42;
        const reveal = (smooth.spotAmt * SPOTLIGHT * 0.85).toFixed(3);
        plane.style.setProperty(
          '--spot',
          `radial-gradient(${radiusPx.toFixed(1)}px circle at ${px.toFixed(1)}px ${py.toFixed(1)}px, rgba(0,0,0,0) 0%, rgba(0,0,0,${reveal}) 50%, rgba(0,0,0,0) 100%)`
        );
      }

      const effectiveSpeed = reducedMotion ? 0 : SPEED;
      const rowEls = plane.children;
      for (let r = 0; r < ROWS; r++) {
        const rowEl = rowEls[r] as HTMLElement | undefined;
        if (!rowEl) continue;
        let off = rowOffsets[r] + rowDirections[r] * effectiveSpeed * dt;
        if (layout.stride > 0) {
          off = ((off % layout.stride) + layout.stride) % layout.stride;
          if (off > 0) off -= layout.stride;
        }
        rowOffsets[r] = off;
        rowEl.style.transform = `translate3d(${off.toFixed(2)}px, 0, 0)`;
      }
    }

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <section
      id="telemetry-wall"
      className="bg-charcoal text-dark-ink border-y border-dark-border py-16 md:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-micro uppercase text-dark-muted">/ LIVE TELEMETRY WALL [003]</span>
            <h2 className="font-display text-section-mobile md:text-section">
              Every sensor state, always in motion.
            </h2>
          </div>
          <p className="text-body-md text-dark-muted max-w-md">
            Move your pointer across the angled telemetry wall to spotlight live FloodGuard readings,
            escalation rules, and offline ESP32 packets.
          </p>
        </div>

        <div
          ref={containerRef}
          id="grid-motion-wall"
          className="grid-motion rounded-3xl border border-dark-border bg-dark-paper w-full aspect-[16/9] min-h-[340px] max-h-[620px]"
        >
          <div ref={planeRef} id="grid-motion-plane" className="grid-motion__plane" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
