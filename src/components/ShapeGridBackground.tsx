import { useEffect, useRef } from 'react';

interface ShapeGridBackgroundProps {
  isDark: boolean;
}

interface Cascade {
  x: number;
  y: number;
  time: number;
  power: number;
  reach: number;
}

const DIRECTIONS = {
  diagonal: [Math.SQRT1_2, -Math.SQRT1_2],
};

const OFFSET = 32768;
const MAX_PIXELS = 8e6;

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

function smoothstep(e0: number, e1: number, v: number) {
  const t = clamp((v - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function smootherstep(t: number) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function hash(i: number, j: number) {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function keyOf(i: number, j: number) {
  return (i + OFFSET) * 65536 + (j + OFFSET);
}

function buildFadeMask(amount: number) {
  if (amount <= 0) return 'none';
  const edge = amount * 26;
  const stops: string[] = [];
  for (let k = 0; k <= 8; k++) {
    const t = k / 8;
    stops.push(`rgba(0, 0, 0, ${smootherstep(t).toFixed(3)}) ${(t * edge).toFixed(2)}%`);
  }
  const inner = stops.join(', ');
  const outer = [...stops]
    .reverse()
    .map((stop) => stop.replace(/ ([\d.]+)%$/, (_, val) => ` ${(100 - parseFloat(val)).toFixed(2)}%`))
    .join(', ');
  const axis = (dir: string) => `linear-gradient(${dir}, ${inner}, ${outer})`;
  return `${axis('to right')}, ${axis('to bottom')}`;
}

export default function ShapeGridBackground({ isDark }: ShapeGridBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef({
    lineColor: isDark ? '#2a2734' : 'rgba(28, 27, 25, 0.08)',
    hoverColor: isDark ? '#60A5FA' : '#2563EB',
    hoverFillColor: '#2563EB',
    fillOpacity: isDark ? 0.18 : 0.14,
  });

  useEffect(() => {
    themeRef.current = {
      lineColor: isDark ? '#2a2734' : 'rgba(28, 27, 25, 0.08)',
      hoverColor: isDark ? '#60A5FA' : '#2563EB',
      hoverFillColor: '#2563EB',
      fillOpacity: isDark ? 0.18 : 0.14,
    };
  }, [isDark]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const settings = {
      cellSize: 40,
      lineWidth: 1,
      speed: 0.5,
      radius: 1.5,
      trail: 0.6,
      glow: 0.35,
      twinkle: 0.12,
      fade: 1,
      clickCascade: true,
      intro: true,
    };

    const mask = buildFadeMask(settings.fade);
    if (mask !== 'none') {
      container.style.maskImage = mask;
      container.style.webkitMaskImage = mask;
      container.style.maskComposite = 'intersect';
      container.style.webkitMaskComposite = 'source-in';
    }

    const reduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const state = {
      raf: 0,
      last: 0,
      time: 0,
      width: 1,
      height: 1,
      ratio: 1,
      offsetX: 0,
      offsetY: 0,
      startedAt: 0,
      inside: false,
      pointerX: 0,
      pointerY: 0,
      spotX: 0,
      spotY: 0,
      spotVX: 0,
      spotVY: 0,
      spotPower: 0,
      lit: new Map<number, number>(),
      cascades: [] as Cascade[],
    };

    const resize = () => {
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      let ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (width * height * ratio * ratio > MAX_PIXELS) {
        ratio *= Math.sqrt(MAX_PIXELS / (width * height * ratio * ratio));
      }
      state.width = width;
      state.height = height;
      state.ratio = ratio;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const illuminate = (dt: number) => {
      const decay = Math.exp(-dt / settings.trail);
      for (const [k, v] of state.lit) {
        const next = v * decay;
        if (next < 0.004) state.lit.delete(k);
        else state.lit.set(k, next);
      }
      if (state.spotPower < 0.01) return;
      const size = settings.cellSize;
      const wx = state.spotX + state.offsetX;
      const wy = state.spotY + state.offsetY;
      const reach = Math.max(settings.radius, 0.5) * size;
      const hi = Math.floor(wx / size);
      const hj = Math.floor(wy / size);
      const span = Math.ceil(reach / size) + 2;
      for (let i = hi - span; i <= hi + span; i++) {
        for (let j = hj - span; j <= hj + span; j++) {
          const cx = (i + 0.5) * size;
          const cy = (j + 0.5) * size;
          const dist = Math.hypot(cx - wx, cy - wy);
          let val = smoothstep(reach, reach * 0.15, dist);
          if (i === hi && j === hj) val = Math.max(val, 1);
          val *= state.spotPower;
          if (val <= 0.004) continue;
          const key = keyOf(i, j);
          if (val > (state.lit.get(key) ?? 0)) state.lit.set(key, val);
        }
      }
    };

    const cascadeAt = (x: number, y: number) => {
      let value = 0;
      for (const c of state.cascades) {
        const ring = Math.round(Math.hypot(x - c.x, y - c.y) / settings.cellSize);
        const local = state.time - c.time - ring * 0.055;
        if (local < 0) continue;
        const pulse =
          Math.exp(-((local / 0.085) ** 2)) * c.power * Math.max(0, 1 - ring / c.reach);
        if (pulse > value) value = pulse;
      }
      return value;
    };

    const draw = () => {
      const size = settings.cellSize;
      const { width, height, ratio } = state;
      const theme = themeRef.current;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      const i0 = Math.floor((state.offsetX - size) / size) - 1;
      const i1 = Math.ceil((state.offsetX + width + size) / size) + 1;
      const j0 = Math.floor((state.offsetY - size) / size) - 1;
      const j1 = Math.ceil((state.offsetY + height + size) / size) + 1;

      ctx.lineWidth = settings.lineWidth;
      ctx.strokeStyle = theme.lineColor;
      ctx.beginPath();
      for (let i = i0; i <= i1; i++) {
        const x = i * size - state.offsetX;
        ctx.moveTo(x, -size);
        ctx.lineTo(x, height + size);
      }
      for (let j = j0; j <= j1; j++) {
        const y = j * size - state.offsetY;
        ctx.moveTo(-size, y);
        ctx.lineTo(width + size, y);
      }
      ctx.stroke();

      const elapsed = state.time - state.startedAt;
      const reach = Math.hypot(width, height) / 2;
      const introRadius = settings.intro && !reduce ? elapsed * reach * 1.8 : Infinity;
      const originX = width / 2;
      const originY = height / 2;
      const centerX = originX + state.offsetX;
      const centerY = originY + state.offsetY;

      for (let i = i0; i <= i1; i++) {
        for (let j = j0; j <= j1; j++) {
          const cx = (i + 0.5) * size;
          const cy = (j + 0.5) * size;
          let value = state.lit.get(keyOf(i, j)) ?? 0;
          if (state.cascades.length) {
            value = Math.max(value, cascadeAt(cx, cy));
          }
          if (settings.twinkle > 0 && !reduce) {
            const seed = hash(i, j);
            const w = Math.sin(state.time * (0.35 + seed * 0.5) + seed * 40);
            value = Math.max(value, settings.twinkle * 0.7 * Math.max(0, w) ** 18);
          }
          if (introRadius !== Infinity) {
            const front = introRadius - Math.hypot(cx - centerX, cy - centerY);
            if (front < 0) continue;
            value = Math.max(value, Math.exp(-((front / (size * 1.4)) ** 2)) * 0.85);
          }
          if (value <= 0.01) continue;
          const x = cx - state.offsetX - size / 2;
          const y = cy - state.offsetY - size / 2;
          if (theme.fillOpacity > 0) {
            ctx.globalAlpha = Math.min(1, value) * theme.fillOpacity;
            ctx.fillStyle = theme.hoverFillColor;
            ctx.fillRect(x, y, size, size);
          }
          ctx.globalAlpha = Math.min(1, value) * 0.85;
          if (settings.glow > 0) {
            ctx.shadowColor = theme.hoverColor;
            ctx.shadowBlur = settings.glow * 14 * value;
          }
          ctx.strokeStyle = theme.hoverColor;
          ctx.lineWidth = settings.lineWidth;
          ctx.strokeRect(x, y, size, size);
          ctx.shadowBlur = 0;
        }
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      const dt = state.last ? Math.min(0.05, (now - state.last) / 1000) : 1 / 60;
      state.last = now;
      resize();
      state.time += dt;
      if (!reduce) {
        const [dx, dy] = DIRECTIONS.diagonal;
        state.offsetX -= dx * settings.speed * 60 * dt;
        state.offsetY -= dy * settings.speed * 60 * dt;
      }
      const want = state.inside ? 1 : 0;
      state.spotPower += (want - state.spotPower) * (1 - Math.exp(-(want ? 10 : 5) * dt));
      const stiffness = 220;
      const damping = 2 * Math.sqrt(stiffness) * 0.85;
      state.spotVX += (stiffness * (state.pointerX - state.spotX) - damping * state.spotVX) * dt;
      state.spotVY += (stiffness * (state.pointerY - state.spotY) - damping * state.spotVY) * dt;
      state.spotX += state.spotVX * dt;
      state.spotY += state.spotVY * dt;
      illuminate(dt);
      state.cascades = state.cascades.filter((c) => state.time - c.time < c.reach * 0.055 + 0.4);
      draw();
      state.raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (e: PointerEvent) => {
      state.inside = true;
      if (state.spotPower < 0.02) {
        state.spotX = e.clientX;
        state.spotY = e.clientY;
      }
      state.pointerX = e.clientX;
      state.pointerY = e.clientY;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!settings.clickCascade) return;
      state.cascades.push({
        x: e.clientX + state.offsetX,
        y: e.clientY + state.offsetY,
        time: state.time,
        power: 1,
        reach: Math.hypot(state.width, state.height) / settings.cellSize,
      });
      if (state.cascades.length > 6) state.cascades.shift();
    };

    const onPointerLeave = () => {
      state.inside = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', resize);

    resize();
    state.raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(state.raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div ref={containerRef} id="shape-grid-bg" className="shape-grid" aria-hidden="true">
      <canvas ref={canvasRef} id="shape-grid-canvas" className="shape-grid-canvas" />
    </div>
  );
}
