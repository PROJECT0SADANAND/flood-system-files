import { useEffect, useRef, useState } from 'react';
import {
  ALERT_CONFIGS,
  APK_DOWNLOAD_URL,
  AlertLevel,
  QR_IMAGE_SRC,
  TELEMETRY_SAMPLES,
  speakFloodAlert,
} from '../data/floodguardData';

interface HeroSectionProps {
  onDownloadApk: () => void;
}

const SOUND_WAVE_BARS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  delay: `${-((i * 37) % 13) / 10}s`,
  duration: `${1 + ((i * 7) % 5) / 10}s`,
}));

export default function HeroSection({ onDownloadApk }: HeroSectionProps) {
  const [btActive, setBtActive] = useState(true);
  const [alertLevel, setAlertLevel] = useState<AlertLevel>('SAFE');
  const [sampleIdx, setSampleIdx] = useState(0);
  const [qrOpen, setQrOpen] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const heroVisibleRef = useRef(true);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const layers = stage.querySelectorAll<HTMLElement>('.hero-trio-parallax');

    const onPointerMove = (e: PointerEvent) => {
      if (reduceMotion || !layers.length) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      layers.forEach((el) => {
        const depth = parseFloat(el.dataset.depth || '1');
        const tx = (nx * 14 * depth).toFixed(1);
        const ty = (ny * 10 * depth).toFixed(1);
        const ry = (nx * 5 * depth).toFixed(2);
        const rx = (-ny * 4 * depth).toFixed(2);
        el.style.transform = `perspective(1100px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
    };

    const onPointerLeave = () => {
      layers.forEach((el) => {
        el.style.transform = '';
      });
    };

    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', onPointerLeave);

    const io = new IntersectionObserver(
      (entries) => {
        heroVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    io.observe(stage);

    const interval = window.setInterval(() => {
      if (reduceMotion || !heroVisibleRef.current || !btActive || alertLevel !== 'SAFE') return;
      setSampleIdx((prev) => (prev + 1) % TELEMETRY_SAMPLES.length);
    }, 2400);

    return () => {
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      io.disconnect();
      window.clearInterval(interval);
    };
  }, [btActive, alertLevel]);

  const activeConfig = ALERT_CONFIGS[alertLevel];
  const currentSample = TELEMETRY_SAMPLES[sampleIdx];
  const roofReading = alertLevel === 'SAFE' ? currentSample.roof : activeConfig.roofValue;
  const landReading = alertLevel === 'SAFE' ? currentSample.land : activeConfig.landValue;
  const roofWidth = alertLevel === 'SAFE' ? currentSample.rPct : activeConfig.roofPct;
  const landWidth = alertLevel === 'SAFE' ? currentSample.lPct : activeConfig.landPct;
  const rssiReading = currentSample.rssi;

  const boxBorderClass =
    alertLevel === 'SAFE'
      ? 'border-safe'
      : alertLevel === 'WATCH'
        ? 'border-watch'
        : 'border-danger';

  const titleColorClass =
    alertLevel === 'SAFE'
      ? 'text-safe dark:text-safe-bright'
      : alertLevel === 'WATCH'
        ? 'text-watch'
        : 'text-danger';

  const barColorClass =
    alertLevel === 'SAFE'
      ? 'bg-safe dark:bg-safe-bright'
      : alertLevel === 'WATCH'
        ? 'bg-watch'
        : 'bg-danger';

  const handleSelectAlert = (level: AlertLevel) => {
    setAlertLevel(level);
    speakFloodAlert(ALERT_CONFIGS[level].ttsUtterance, 'en-US');
  };

  return (
    <section className="relative overflow-hidden pt-10 pb-16 md:pt-14 md:pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto text-center flex flex-col items-center gap-6">
        {/* Pill Badge */}
        <div className="hero-rise inline-flex items-center gap-2 rounded-full bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border px-3.5 py-1.5 shadow-sm">
          <span className="w-5 h-5 rounded-md bg-brand-blue text-on-brand-blue flex items-center justify-center">
            <span className="material-symbols-rounded icon-filled text-body-sm" aria-hidden="true">
              tsunami
            </span>
          </span>
          <span className="text-label-md text-light-ink dark:text-dark-ink">
            ESP32 Flood Early-Warning
          </span>
        </div>

        {/* Editorial Headline with Serif Italic Accent */}
        <h1 className="hero-rise-2 font-display text-hero-mobile md:text-hero text-light-ink dark:text-dark-ink text-balance max-w-3xl">
          Trade the guesswork for{' '}
          <em className="font-serif italic font-medium text-brand-blue">instant flood clarity.</em>
        </h1>

        {/* Lede */}
        <p className="hero-rise-3 text-body-lg text-light-muted dark:text-dark-muted max-w-2xl text-pretty">
          FloodGuard is an Android companion for your ESP32 water-level sensors: Roof and Land
          levels in real time, offline Bluetooth monitoring, and spoken TTS alerts. No cloud
          required.
        </p>

        {/* Download APK + QR Pop Row */}
        <div className="hero-rise-4 flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            download="app-release.apk"
            onClick={onDownloadApk}
            className="inline-flex items-center gap-3 rounded-xl bg-light-ink dark:bg-dark-ink text-light-paper dark:text-dark-paper px-5 py-3 transition-transform hover:scale-[1.02] active:scale-95 shadow-sm"
          >
            <span className="material-symbols-rounded icon-filled text-2xl" aria-hidden="true">
              android
            </span>
            <span className="text-left flex flex-col">
              <span className="text-micro uppercase opacity-75">Download Android</span>
              <span className="text-title-md">FloodGuard APK</span>
            </span>
          </a>

          <button
            type="button"
            onClick={() => setQrOpen((prev) => !prev)}
            onBlur={() => setQrOpen(false)}
            className={`qr-chip-pop inline-flex items-center gap-3 rounded-xl bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border px-4 py-2.5 text-left ${qrOpen ? 'is-open' : ''}`}
          >
            <div className="w-9 h-9 rounded-lg bg-white p-1 border border-light-border/60 flex items-center justify-center shrink-0">
              <img
                src={QR_IMAGE_SRC}
                alt="FloodGuard APK QR code"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-label-md text-light-ink dark:text-dark-ink">
                v26.1 • 14.2 MB
              </span>
              <span className="text-body-sm text-light-muted dark:text-dark-muted">
                Hover or tap for QR
              </span>
            </div>
            <div className="qr-pop absolute left-1/2 bottom-full mb-3 w-48 rounded-2xl bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border p-4 shadow-2xl text-center z-50">
              <div className="w-32 h-32 mx-auto rounded-xl bg-white p-2 border border-light-border/60 flex items-center justify-center mb-2">
                <img
                  src={QR_IMAGE_SRC}
                  alt="Scan QR code to download FloodGuard APK"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-body-sm text-light-muted dark:text-dark-muted block">
                Scan with your Android phone
              </span>
            </div>
          </button>
        </div>

        <p className="hero-rise-4 text-body-sm text-light-muted dark:text-dark-muted">
          <strong className="font-semibold text-light-ink dark:text-dark-ink">
            Free &amp; offline-first.
          </strong>{' '}
          Pairs directly with <span className="font-mono">FloodGuard_ESP32</span>.
        </p>
      </div>

      {/* Hero Phone Trio + Floating Note Chips */}
      <div
        ref={stageRef}
        id="hero-trio-stage"
        className="hero-rise-4 max-w-5xl mx-auto mt-14 relative"
      >
        {/* Ambient Stage Halo */}
        <div
          className="stage-glow pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 md:w-[440px] md:h-[440px] rounded-full bg-brand-blue/15 dark:bg-sky-accent/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 md:grid-cols-12 items-center justify-items-center gap-6 relative py-6">
          {/* Left Tilted Phone (Dark Mode Preview) */}
          <div className="hidden md:block md:col-span-3 hero-trio-parallax" data-depth="0.55">
            <div className="phone-float-left">
              <div className="w-56 rounded-3xl bg-charcoal border-4 border-charcoal-2 p-3 text-dark-ink shadow-xl transition-transform duration-300 hover:scale-105">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-micro text-dark-ink">DARK MODE</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-charcoal-2 border text-micro ${
                      btActive
                        ? 'border-safe-bright/40 text-safe-bright'
                        : 'border-dark-border text-dark-muted'
                    }`}
                  >
                    {btActive ? 'Active' : 'Stopped'}
                  </span>
                </div>
                <div className="rounded-xl border border-safe-bright p-3 text-center mb-3 bg-charcoal-2">
                  <div className="text-micro text-dark-ink">OVERALL LEVEL</div>
                  <div className="font-display text-title-lg text-safe-bright">
                    {activeConfig.title}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-charcoal-2 p-2">
                    <div className="text-micro text-dark-ink">Roof</div>
                    <div
                      id="hero-dark-roof-val"
                      className="font-mono text-body-sm text-dark-ink tabular-nums"
                    >
                      {roofReading}
                    </div>
                  </div>
                  <div className="rounded-lg bg-charcoal-2 p-2">
                    <div className="text-micro text-dark-ink">Land</div>
                    <div
                      id="hero-dark-land-val"
                      className="font-mono text-body-sm text-dark-ink tabular-nums"
                    >
                      {landReading}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Center Main Phone (Interactive App Screen) */}
          <div className="md:col-span-6 z-10 w-full max-w-xs hero-trio-parallax" data-depth="1">
            <div className="phone-float-center">
              <div className="rounded-3xl bg-light-card dark:bg-dark-card border-4 border-light-ink dark:border-dark-border p-4 shadow-2xl flex flex-col gap-3 transition-shadow duration-300 hover:shadow-[0_28px_60px_-15px_rgba(37,99,235,0.28)]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-brand-blue text-on-brand-blue flex items-center justify-center">
                      <span
                        className="material-symbols-rounded icon-filled text-body-md"
                        aria-hidden="true"
                      >
                        tsunami
                      </span>
                    </div>
                    <span className="font-display text-title-md text-light-ink dark:text-dark-ink">
                      FloodGuard
                    </span>
                  </div>
                  <span
                    id="hero-phone-bt-pill"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-paper-2 dark:bg-dark-paper-2 text-micro text-light-muted dark:text-dark-muted"
                  >
                    <span className="relative flex h-2 w-2 items-center justify-center">
                      {btActive && (
                        <span
                          id="hero-phone-bt-ping"
                          className="beacon-ring absolute inline-flex h-full w-full rounded-full bg-safe-bright opacity-75"
                        />
                      )}
                      <span
                        id="hero-phone-bt-dot"
                        className={`relative inline-flex w-1.5 h-1.5 rounded-full ${
                          btActive ? 'bg-safe-bright' : 'bg-light-muted'
                        }`}
                      />
                    </span>
                    <span id="hero-phone-bt-text">{btActive ? 'Active' : 'Stopped'}</span>
                  </span>
                </div>

                <div
                  id="hero-phone-status-box"
                  className={`rounded-2xl border-2 ${boxBorderClass} p-4 text-center bg-light-paper dark:bg-dark-paper transition-all duration-300`}
                >
                  <div className="text-micro uppercase text-light-muted dark:text-dark-muted">
                    OVERALL FLOOD LEVEL
                  </div>
                  <div
                    id="hero-phone-status-title"
                    className={`font-display text-section-mobile ${titleColorClass} my-0.5 transition-transform duration-300`}
                  >
                    {activeConfig.title}
                  </div>
                  <p
                    id="hero-phone-status-desc"
                    className="text-body-sm text-light-muted dark:text-dark-muted"
                  >
                    {activeConfig.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-light-border dark:border-dark-border p-3 bg-light-paper dark:bg-dark-paper">
                    <div className="flex items-center justify-between text-body-sm text-light-muted dark:text-dark-muted mb-1">
                      <span>Roof Level</span>
                      <span
                        className="material-symbols-rounded icon-filled text-body-md text-brand-blue"
                        aria-hidden="true"
                      >
                        home
                      </span>
                    </div>
                    <div className="font-display text-title-md">{activeConfig.title}</div>
                    <div
                      id="hero-phone-roof-val"
                      className="font-mono text-micro text-light-muted dark:text-dark-muted mt-0.5 transition-colors duration-300 tabular-nums"
                    >
                      {roofReading}
                    </div>
                    <div className="mt-2 h-1 w-full rounded-full bg-light-paper-2 dark:bg-dark-paper-2 overflow-hidden">
                      <div
                        id="hero-phone-roof-bar"
                        className={`h-full rounded-full ${barColorClass} transition-all duration-700`}
                        style={{ width: roofWidth }}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-light-border dark:border-dark-border p-3 bg-light-paper dark:bg-dark-paper">
                    <div className="flex items-center justify-between text-body-sm text-light-muted dark:text-dark-muted mb-1">
                      <span>Land Level</span>
                      <span
                        className="material-symbols-rounded icon-filled text-body-md text-brand-blue"
                        aria-hidden="true"
                      >
                        water
                      </span>
                    </div>
                    <div className="font-display text-title-md">{activeConfig.title}</div>
                    <div
                      id="hero-phone-land-val"
                      className="font-mono text-micro text-light-muted dark:text-dark-muted mt-0.5 transition-colors duration-300 tabular-nums"
                    >
                      {landReading}
                    </div>
                    <div className="mt-2 h-1 w-full rounded-full bg-light-paper-2 dark:bg-dark-paper-2 overflow-hidden">
                      <div
                        id="hero-phone-land-bar"
                        className={`h-full rounded-full ${barColorClass} transition-all duration-700`}
                        style={{ width: landWidth }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  id="hero-phone-bt-btn"
                  type="button"
                  onClick={() => setBtActive((prev) => !prev)}
                  className="w-full py-2.5 rounded-xl bg-brand-blue text-on-brand-blue text-label-md flex items-center justify-center gap-1.5 transition-all hover:brightness-110 active:scale-95"
                >
                  <span className="material-symbols-rounded icon-filled text-body-md" aria-hidden="true">
                    bolt
                  </span>
                  <span id="hero-phone-bt-label">
                    {btActive ? 'Stop Bluetooth Service' : 'Start Bluetooth Service'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Tilted Phone (Alert Guidance Preview) */}
          <div className="hidden md:block md:col-span-3 hero-trio-parallax" data-depth="0.55">
            <div className="phone-float-right">
              <div className="w-56 rounded-3xl bg-light-card dark:bg-dark-card border-4 border-light-border dark:border-dark-border p-3 shadow-xl flex flex-col gap-2.5 transition-transform duration-300 hover:scale-105">
                <div className="text-micro text-light-muted dark:text-dark-muted uppercase">
                  ALERT SIMULATION
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectAlert('SAFE')}
                  className={`text-left rounded-xl bg-safe-tint text-on-safe-tint p-2.5 text-body-sm transition-transform hover:scale-[1.03] active:scale-95 ${
                    alertLevel === 'SAFE' ? 'ring-2 ring-safe' : ''
                  }`}
                >
                  <strong>SAFE:</strong> Water levels are normal so you can continue your work.
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAlert('WATCH')}
                  className={`text-left rounded-xl bg-watch-tint text-on-watch-tint p-2.5 text-body-sm transition-transform hover:scale-[1.03] active:scale-95 ${
                    alertLevel === 'WATCH' ? 'ring-2 ring-watch' : ''
                  }`}
                >
                  <strong>WATCH:</strong> Water level is rising, keep an eye on it.
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAlert('EVACUATE')}
                  className={`text-left rounded-xl bg-danger-tint text-on-danger-tint p-2.5 text-body-sm transition-transform hover:scale-[1.03] active:scale-95 ${
                    alertLevel === 'EVACUATE' ? 'ring-2 ring-danger' : ''
                  }`}
                >
                  <strong>EVACUATE:</strong> Move to higher altitudes immediately.
                </button>
              </div>
            </div>
          </div>

          {/* 4 Floating Note Chips (Desktop) */}
          <div
            className="hidden lg:flex hero-trio-parallax note-float absolute -top-2 left-4 rounded-2xl bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border px-4 py-3 shadow-md flex-col gap-1 z-20"
            data-depth="1.35"
          >
            <span className="text-micro uppercase text-light-muted dark:text-dark-muted">
              Today&apos;s reading
            </span>
            <span id="hero-chip-roof" className="font-display text-title-md tabular-nums">
              Roof: {roofReading}
            </span>
            <span className="text-body-sm text-light-muted dark:text-dark-muted">
              Normal · 7-day baseline
            </span>
          </div>

          <div
            className="hidden lg:flex hero-trio-parallax note-float-2 absolute top-4 right-4 rounded-2xl bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border px-4 py-3 shadow-md items-center gap-3 z-20"
            data-depth="1.35"
          >
            <span
              className="material-symbols-rounded icon-filled text-2xl text-safe dark:text-safe-bright"
              aria-hidden="true"
            >
              bluetooth_connected
            </span>
            <div className="flex flex-col">
              <span className="font-display text-title-md">BLE 5.0 Direct</span>
              <span className="text-body-sm text-light-muted dark:text-dark-muted">
                Zero Wi-Fi needed.
              </span>
            </div>
          </div>

          <div
            className="hidden lg:flex hero-trio-parallax note-float-3 absolute -bottom-4 -left-4 rounded-2xl bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border px-4 py-3 shadow-md flex-col gap-2 z-20"
            data-depth="1.35"
          >
            <span className="text-micro uppercase text-light-muted dark:text-dark-muted">
              TTS Voice
            </span>
            <span className="text-label-md">Every alert, spoken aloud</span>
            <div id="hero-sound-wave" className="sound-wave flex items-end gap-1 h-4" aria-hidden="true">
              {SOUND_WAVE_BARS.map((bar) => (
                <i
                  key={bar.id}
                  style={{
                    animationDelay: bar.delay,
                    animationDuration: bar.duration,
                  }}
                />
              ))}
            </div>
          </div>

          <div
            className="hidden lg:flex hero-trio-parallax note-float-4 absolute -bottom-4 -right-4 rounded-2xl bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border px-4 py-3 shadow-md flex-col gap-0.5 z-20"
            data-depth="1.35"
          >
            <span className="text-micro uppercase text-light-muted dark:text-dark-muted">
              ESP32 Node
            </span>
            <span className="font-mono text-label-md text-brand-blue">FloodGuard_ESP32</span>
            <span id="hero-chip-rssi" className="text-body-sm text-light-muted dark:text-dark-muted tabular-nums">
              {rssiReading}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
