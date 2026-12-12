import { useCallback, useEffect, useRef, useState } from 'react';

interface ObjectionCardItem {
  id: string;
  icon: string;
  question: string;
  answer: string;
}

const OBJECTION_CARDS: ObjectionCardItem[] = [
  {
    id: 'wifi',
    icon: 'bluetooth_connected',
    question: 'What if Wi-Fi goes out?',
    answer: 'Direct Bluetooth to your phone.',
  },
  {
    id: 'asleep',
    icon: 'record_voice_over',
    question: "What if I'm asleep?",
    answer: 'Spoken TTS voice & push alerts.',
  },
  {
    id: 'test',
    icon: 'touch_app',
    question: 'How do I test it first?',
    answer: 'One-tap Safe, Watch & Evacuate.',
  },
];

export default function DifferenceSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const manualBarRef = useRef<HTMLDivElement | null>(null);
  const fgBarRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);

  const [manualCount, setManualCount] = useState(45);
  const [fgCount, setFgCount] = useState(2);
  const [pulsedCardId, setPulsedCardId] = useState<string | null>(null);

  const replayRace = useCallback(() => {
    const manualBar = manualBarRef.current;
    const fgBar = fgBarRef.current;
    if (!manualBar || !fgBar) return;

    cancelAnimationFrame(rafRef.current);

    manualBar.style.transition = 'none';
    fgBar.style.transition = 'none';
    manualBar.style.width = '0%';
    fgBar.style.width = '0px';
    setManualCount(0);
    setFgCount(0);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        manualBar.style.transition = 'width 1400ms cubic-bezier(0.22, 1, 0.36, 1)';
        fgBar.style.transition = 'width 420ms cubic-bezier(0.22, 1, 0.36, 1)';
        manualBar.style.width = '100%';
        fgBar.style.width = '32px';

        const start = performance.now();
        const step = (now: number) => {
          const elapsed = now - start;
          const mProg = Math.min(1, elapsed / 1400);
          const fProg = Math.min(1, elapsed / 420);
          setManualCount(Math.round(mProg * 45));
          setFgCount(Math.round(fProg * 2));
          if (mProg < 1) {
            rafRef.current = requestAnimationFrame(step);
          }
        };
        rafRef.current = requestAnimationFrame(step);
      });
    });
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let played = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !played) {
          played = true;
          replayRace();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(section);

    return () => {
      io.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [replayRace]);

  const handleCardClick = (id: string) => {
    setPulsedCardId(id);
    window.setTimeout(() => {
      setPulsedCardId((prev) => (prev === id ? null : prev));
    }, 650);
  };

  return (
    <section
      ref={sectionRef}
      id="difference"
      className="relative bg-charcoal text-dark-ink py-20 px-4 overflow-hidden"
    >
      <div
        className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-brand-blue/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="max-w-5xl mx-auto flex flex-col gap-12 relative z-10">
        <div className="flex items-center justify-between border-b border-dark-border pb-4 text-micro text-dark-muted">
          <span>/ THE DIFFERENCE</span>
          <span className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-accent animate-ping" />
            [001]
          </span>
        </div>

        <h2 className="font-display text-section-mobile md:text-section max-w-3xl text-balance">
          A flash flood rises in minutes.{' '}
          <em className="font-serif italic font-medium text-sky-accent">
            FloodGuard warns you in seconds.
          </em>
        </h2>

        {/* Animated Comparison Bars */}
        <div className="flex flex-col gap-6 max-w-2xl rounded-2xl bg-charcoal-2/50 border border-dark-border p-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-body-sm text-dark-muted">Manual storm check</span>
              <span id="diff-manual-count" className="font-display text-title-lg tabular-nums">
                {manualCount} min
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-dark-paper overflow-hidden">
              <div
                ref={manualBarRef}
                id="diff-manual-bar"
                className="h-full rounded-full bg-dark-muted/45 transition-all duration-[1400ms] ease-out"
                style={{ width: '100%' }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-body-sm text-dark-muted inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sky-accent animate-pulse" />
                FloodGuard ESP32 alert
              </span>
              <span
                id="diff-fg-count"
                className="font-display text-title-lg text-sky-accent tabular-nums"
              >
                {fgCount} sec
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-dark-paper overflow-hidden relative">
              <div
                ref={fgBarRef}
                id="diff-fg-bar"
                className="h-full rounded-full bg-sky-accent shadow-[0_0_16px_rgba(96,165,250,0.65)] transition-all duration-500 ease-out"
                style={{ width: '32px' }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-body-sm text-dark-muted">
              Drawn to scale. Continuous sensor polling, zero guesswork.
            </p>
            <button
              type="button"
              onClick={replayRace}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-dark-paper border border-dark-border text-micro text-sky-accent hover:border-sky-accent transition-colors"
            >
              <span className="material-symbols-rounded text-body-sm" aria-hidden="true">
                replay
              </span>
              Replay
            </button>
          </div>
        </div>

        {/* 3 Interactive Objection Answers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {OBJECTION_CARDS.map((card) => {
            const isPulsed = pulsedCardId === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(card.id)}
                className={`text-left rounded-2xl bg-charcoal-2/70 border p-5 flex flex-col gap-3 hover:border-sky-accent/70 hover:-translate-y-1 transition-all duration-300 ${
                  isPulsed ? 'border-sky-accent ring-2 ring-sky-accent/30' : 'border-dark-border'
                }`}
              >
                <span className="w-9 h-9 rounded-xl bg-brand-blue/20 text-sky-accent flex items-center justify-center">
                  <span
                    className="material-symbols-rounded icon-filled text-title-md"
                    aria-hidden="true"
                  >
                    {card.icon}
                  </span>
                </span>
                <q className="font-serif italic text-body-md text-dark-muted">{card.question}</q>
                <p className="font-display text-title-lg text-dark-ink">{card.answer}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
