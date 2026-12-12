import { FAQ_ITEMS } from '../data/floodguardData';

export default function FaqSection() {
  return (
    <section id="faq" className="py-20 px-4">
      <div className="max-w-3xl mx-auto flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <span className="text-micro uppercase text-light-muted dark:text-dark-muted">
            / QUESTIONS
          </span>
          <h2 className="font-display text-section-mobile md:text-section">Frequently asked</h2>
        </div>

        <div className="flex flex-col divide-y divide-light-border dark:divide-dark-border border-y border-light-border dark:border-dark-border">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} className="group py-5" open={item.defaultOpen}>
              <summary className="flex items-center justify-between cursor-pointer list-none font-display text-title-md">
                <span>{item.question}</span>
                <span
                  className="material-symbols-rounded text-title-lg text-light-muted dark:text-dark-muted group-open:rotate-45 transition-transform"
                  aria-hidden="true"
                >
                  add
                </span>
              </summary>
              <p className="pt-3 text-body-md text-light-muted dark:text-dark-muted">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
