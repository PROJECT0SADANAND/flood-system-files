import { useEffect, useRef, useState } from 'react';
import { LANGUAGE_PROFILES, speakFloodAlert } from '../data/floodguardData';

export default function LanguageShowcase() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(33);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayedIdx, setDisplayedIdx] = useState(0);
  const animTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeIdx === displayedIdx) return;
    setIsTransitioning(true);
    if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    animTimerRef.current = window.setTimeout(() => {
      setDisplayedIdx(activeIdx);
      setIsTransitioning(false);
    }, 140);
    return () => {
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    };
  }, [activeIdx, displayedIdx]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    function measureTrack() {
      if (!track) return;
      if (window.innerWidth >= 1024) {
        const stageH = Math.max(window.innerHeight || 800, 680);
        track.style.height = `${stageH * 2.2}px`;
      } else {
        track.style.height = 'auto';
      }
    }

    let ticking = false;
    function syncOnScroll() {
      ticking = false;
      if (!track || window.innerWidth < 1024) return;
      const stageH = Math.max(window.innerHeight || 800, 680);
      const scrollable = Math.max(1, track.offsetHeight - stageH);
      const top = track.getBoundingClientRect().top;
      const p = Math.max(0, Math.min(1, -top / scrollable));

      setScrollProgress(Math.max(10, p * 100));
      const idx = Math.min(
        LANGUAGE_PROFILES.length - 1,
        Math.floor(p * LANGUAGE_PROFILES.length * 0.999)
      );
      setActiveIdx(idx);
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(syncOnScroll);
      }
    };

    measureTrack();
    syncOnScroll();

    window.addEventListener('resize', measureTrack);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', measureTrack);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const jumpToLanguage = (idx: number) => {
    setActiveIdx(idx);
    const profile = LANGUAGE_PROFILES[idx];
    if (profile) {
      speakFloodAlert(profile.message, profile.ttsLang);
    }
    const track = trackRef.current;
    if (!track || window.innerWidth < 1024) return;
    const stageH = Math.max(window.innerHeight || 800, 680);
    const scrollable = Math.max(1, track.offsetHeight - stageH);
    const targetProgress = idx / (LANGUAGE_PROFILES.length - 1);
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: trackTop + scrollable * targetProgress, behavior: 'smooth' });
  };

  const activeProfile = LANGUAGE_PROFILES[activeIdx];
  const displayedProfile = LANGUAGE_PROFILES[displayedIdx];
  const inactiveCardCls =
    'lang-step-card text-left rounded-2xl border border-light-border dark:border-dark-border bg-light-card dark:bg-dark-card p-4';

  return (
    <section
      id="languages"
      className="relative"
      aria-label="No Language Barriers multilingual voice and text alerts"
    >
      <div ref={trackRef} id="lang-scroll-track" className="relative w-full">
        <div
          id="lang-scroll-stage"
          className="lg:sticky lg:top-0 lg:min-h-screen flex items-center py-12 md:py-16 px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-6xl mx-auto w-full flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-micro uppercase text-brand-blue dark:text-sky-accent">
                  / VOICE &amp; LOCALIZATION [005]
                </span>
                <h2 className="font-display text-section-mobile md:text-section">
                  No Language{' '}
                  <span className="font-serif italic font-normal text-brand-blue dark:text-sky-accent">
                    Barriers.
                  </span>
                </h2>
              </div>
              <div className="w-full md:w-64">
                <div className="h-1.5 w-full rounded-full bg-light-paper-2 dark:bg-dark-paper-2 overflow-hidden">
                  <div
                    id="lang-scroll-progress"
                    className={`h-full rounded-full ${activeProfile.accentBg} transition-all duration-200`}
                    style={{ width: `${scrollProgress.toFixed(1)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left: 3 Colorful Scroll-Linked Language Cards */}
              <div id="lang-steps-list" className="lg:col-span-5 flex flex-col gap-3">
                {LANGUAGE_PROFILES.map((profile) => {
                  const isActive = profile.idx === activeIdx;
                  return (
                    <button
                      key={profile.idx}
                      type="button"
                      onClick={() => jumpToLanguage(profile.idx)}
                      data-lang-idx={profile.idx}
                      className={
                        isActive
                          ? `lang-step-card text-left rounded-2xl p-4 ${profile.cardActive}`
                          : inactiveCardCls
                      }
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={`text-micro uppercase ${profile.stepEyebrowColor}`}>
                          {profile.stepEyebrow}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-mono text-micro ${profile.stepChipClass}`}
                        >
                          {profile.stepChip}
                        </span>
                      </div>
                      <h3 className="font-display text-title-md">{profile.stepTitle}</h3>
                      <p className="text-body-sm text-light-muted dark:text-dark-muted">
                        {profile.stepDesc}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right: Bigger Colorful Animated Phone Preview */}
              <div className="lg:col-span-7 flex justify-center">
                <div id="lang-phone-stage-bg" className={displayedProfile.stageBg}>
                  <div id="lang-phone-glow" className={displayedProfile.glowBg} aria-hidden="true" />

                  <div className="relative z-10 w-full max-w-[360px] sm:max-w-[380px] rounded-[2rem] bg-light-card dark:bg-dark-card border-4 border-light-ink dark:border-dark-border p-5 sm:p-6 shadow-2xl flex flex-col gap-4 transition-transform duration-300 hover:scale-[1.015]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          id="lang-phone-icon-box"
                          className={`w-8 h-8 rounded-lg ${displayedProfile.accentBg} text-white flex items-center justify-center transition-colors duration-300`}
                        >
                          <span
                            className="material-symbols-rounded icon-filled text-title-md"
                            aria-hidden="true"
                          >
                            translate
                          </span>
                        </div>
                        <span className="font-display text-title-lg text-light-ink dark:text-dark-ink">
                          FloodGuard
                        </span>
                      </div>
                      <span
                        id="lang-phone-badge"
                        className={`px-3 py-1 rounded-full ${displayedProfile.accentBg} text-white text-micro transition-colors duration-300`}
                      >
                        {displayedProfile.badge}
                      </span>
                    </div>

                    {/* Animated Swapping Content */}
                    <div
                      id="lang-phone-screen"
                      className="flex flex-col gap-3.5 transition-all duration-300"
                      style={{
                        opacity: isTransitioning ? 0 : 1,
                        transform: isTransitioning
                          ? 'translateY(12px) scale(0.98)'
                          : 'translateY(0) scale(1)',
                      }}
                    >
                      <div id="lang-phone-card" className={displayedProfile.phoneCard}>
                        <div
                          id="lang-phone-eyebrow"
                          className="text-micro uppercase text-light-muted dark:text-dark-muted"
                        >
                          {displayedProfile.eyebrow}
                        </div>
                        <div
                          id="lang-phone-status"
                          className="font-display text-section-mobile md:text-section text-safe dark:text-safe-bright my-1.5"
                        >
                          {displayedProfile.status}
                        </div>
                        <p
                          id="lang-phone-message"
                          dir={displayedProfile.dir}
                          className="text-body-md text-light-ink dark:text-dark-ink"
                        >
                          {displayedProfile.message}
                        </p>
                      </div>

                      <div
                        id="lang-phone-sublist"
                        className="rounded-xl border border-light-border dark:border-dark-border p-3.5 bg-light-paper dark:bg-dark-paper flex flex-col gap-2 text-body-md"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-light-muted dark:text-dark-muted">
                            {displayedProfile.roofLabel}:{' '}
                            <strong className="font-mono text-light-ink dark:text-dark-ink tabular-nums">
                              12.4 m
                            </strong>
                          </span>
                          <span className="text-light-muted dark:text-dark-muted">
                            {displayedProfile.landLabel}:{' '}
                            <strong className="font-mono text-light-ink dark:text-dark-ink tabular-nums">
                              18.2 m
                            </strong>
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          speakFloodAlert(displayedProfile.message, displayedProfile.ttsLang)
                        }
                        className="rounded-xl bg-light-paper-2 dark:bg-dark-paper-2 p-3.5 flex items-center justify-between gap-3 text-left hover:brightness-95 dark:hover:brightness-110 transition-all"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            id="lang-phone-tts-icon"
                            className={`material-symbols-rounded icon-filled text-title-lg ${displayedProfile.accentText} shrink-0 transition-colors duration-300`}
                            aria-hidden="true"
                          >
                            record_voice_over
                          </span>
                          <span id="lang-phone-tts" className="text-body-sm font-semibold truncate">
                            {displayedProfile.tts}
                          </span>
                        </div>
                        <div className="sound-wave flex items-end gap-0.5 h-4 shrink-0" aria-hidden="true">
                          <i style={{ animationDelay: '0ms' }} />
                          <i style={{ animationDelay: '180ms' }} />
                          <i style={{ animationDelay: '360ms' }} />
                          <i style={{ animationDelay: '120ms' }} />
                        </div>
                      </button>
                    </div>

                    {/* Language Step Dots */}
                    <div className="flex items-center justify-between pt-1">
                      <span
                        id="lang-phone-counter"
                        className="font-mono text-micro text-light-muted dark:text-dark-muted tabular-nums"
                      >
                        {displayedProfile.counter}
                      </span>
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        {LANGUAGE_PROFILES.map((p) => (
                          <span
                            key={p.idx}
                            className={
                              p.idx === activeIdx
                                ? `lang-dot w-6 h-1.5 rounded-full ${activeProfile.accentBg} transition-all duration-300`
                                : 'lang-dot w-1.5 h-1.5 rounded-full bg-light-border dark:bg-dark-border transition-all duration-300'
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
