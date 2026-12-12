import { useState } from 'react';
import { HOW_IT_WORKS_STEPS } from '../data/floodguardData';

export default function HowItWorksSection() {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const currentStep = HOW_IT_WORKS_STEPS[activeStepIdx];

  return (
    <section id="how" className="py-20 px-4">
      <div className="max-w-5xl mx-auto flex flex-col gap-12">
        <div className="flex items-center justify-between border-b border-light-border dark:border-dark-border pb-4 text-micro text-light-muted dark:text-dark-muted">
          <span>/ HOW IT WORKS</span>
          <span>[002]</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
          <h2 className="font-display text-section-mobile md:text-section text-balance">
            Pair it. Monitor it.{' '}
            <em className="font-serif italic font-medium text-brand-blue">
              Act before it floods.
            </em>
          </h2>
          <p className="text-body-lg text-light-muted dark:text-dark-muted text-pretty">
            Place your ESP32 water sensors on the roof and ground level. FloodGuard handles pairing,
            live meter tracking, and instant alert simulation.
          </p>
        </div>

        {/* Interactive 2-Column Steps + Live Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 flex flex-col gap-4">
            {HOW_IT_WORKS_STEPS.map((step, idx) => {
              const isSelected = idx === activeStepIdx;
              return (
                <button
                  key={step.badge}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  id={`step-${idx}`}
                  className={`text-left rounded-2xl border bg-light-card dark:bg-dark-card p-6 transition-all ${
                    isSelected
                      ? 'border-brand-blue'
                      : 'border-light-border dark:border-dark-border'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-label-md ${
                        isSelected
                          ? 'bg-brand-blue text-on-brand-blue'
                          : 'bg-light-paper-2 dark:bg-dark-paper-2 text-light-ink dark:text-dark-ink'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span
                      className={`text-micro uppercase ${
                        isSelected ? 'text-brand-blue' : 'text-light-muted dark:text-dark-muted'
                      }`}
                    >
                      {step.badge}
                    </span>
                  </div>
                  <h3 className="font-display text-title-lg mb-1">{step.title}</h3>
                  <p className="text-body-md text-light-muted dark:text-dark-muted">
                    {idx === 0 ? (
                      <>
                        Connects directly to your{' '}
                        <span className="font-mono">FloodGuard_ESP32</span> node and streams live
                        payload status at the bottom of your screen.
                      </>
                    ) : idx === 1 ? (
                      <>
                        Track both sensors side-by-side with clear{' '}
                        <span className="font-mono">NORMAL</span> badges, meter values, and
                        fill bars.
                      </>
                    ) : (
                      step.description
                    )}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6 rounded-3xl bg-light-paper-2 dark:bg-dark-paper-2 border border-light-border dark:border-dark-border p-8 flex flex-col items-center justify-center min-h-[380px]">
            <div
              id="stage-card"
              className="w-full max-w-xs rounded-2xl bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border p-5 shadow-lg flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span id="stage-tag" className="text-micro uppercase text-brand-blue">
                  {currentStep.stageTag}
                </span>
                <span
                  id="stage-icon"
                  className="material-symbols-rounded icon-filled text-title-lg text-brand-blue"
                  aria-hidden="true"
                >
                  {currentStep.stageIcon}
                </span>
              </div>
              <h4 id="stage-title" className="font-display text-title-lg">
                {currentStep.stageTitle}
              </h4>
              <p id="stage-desc" className="text-body-md text-light-muted dark:text-dark-muted">
                {currentStep.stageDesc}
              </p>
              <div className="rounded-xl bg-light-paper dark:bg-dark-paper border border-light-border dark:border-dark-border p-3 font-mono text-body-sm">
                {currentStep.payload}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
