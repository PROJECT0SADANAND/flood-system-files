const ALERT_LEVEL_CARDS = [
  {
    level: 'SAFE',
    borderClass: 'border-safe',
    badgeClass: 'bg-safe-tint text-on-safe-tint',
    description: 'Water levels are normal so you can continue your work.',
  },
  {
    level: 'WATCH',
    borderClass: 'border-watch',
    badgeClass: 'bg-watch-tint text-on-watch-tint',
    description: 'Water level is rising — keep an eye on it and prepare for flood.',
  },
  {
    level: 'EVACUATE',
    borderClass: 'border-danger',
    badgeClass: 'bg-danger-tint text-on-danger-tint',
    description:
      "Very high chances for flood at any moment — evacuate to higher altitudes or regions that aren't prone to flood.",
  },
];

export default function AlertLevelsSection() {
  return (
    <section
      id="alerts"
      className="bg-light-paper-2 dark:bg-dark-paper-2 py-20 px-4 border-y border-light-border dark:border-dark-border"
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-10">
        <div className="flex flex-col gap-2">
          <span className="text-micro uppercase text-light-muted dark:text-dark-muted">
            / ALERT ESCALATION
          </span>
          <h2 className="font-display text-section-mobile md:text-section">
            Three clear states. Zero panic.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {ALERT_LEVEL_CARDS.map((card) => (
            <article
              key={card.level}
              className={`rounded-2xl bg-light-card dark:bg-dark-card border ${card.borderClass} p-6 flex flex-col gap-3`}
            >
              <span className={`self-start px-2.5 py-1 rounded-md ${card.badgeClass} text-micro`}>
                {card.level}
              </span>
              <p className="text-body-md text-light-muted dark:text-dark-muted">
                {card.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
