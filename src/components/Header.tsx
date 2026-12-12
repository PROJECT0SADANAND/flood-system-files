import { useState } from 'react';
import { APK_DOWNLOAD_URL } from '../data/floodguardData';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onDownloadApk: () => void;
}

const NAV_LINKS = [
  { href: '#difference', label: 'Why FloodGuard' },
  { href: '#how', label: 'How it works' },
  { href: '#telemetry-wall', label: 'Telemetry Wall' },
  { href: '#alerts', label: 'Alert levels' },
  { href: '#faq', label: 'FAQs' },
];

export default function Header({ isDark, onToggleTheme, onDownloadApk }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 pointer-events-none">
      <div className="pointer-events-auto max-w-7xl mx-auto rounded-full bg-light-card/90 dark:bg-dark-card/90 border border-light-border dark:border-dark-border px-4 md:px-6 py-2.5 flex items-center justify-between gap-4 shadow-sm backdrop-blur-md">
        <nav className="hidden lg:flex items-center gap-6" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-label-md text-light-muted dark:text-dark-muted hover:text-light-ink dark:hover:text-dark-ink transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <button
            id="theme-toggle-btn"
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle light and dark theme"
            className="w-9 h-9 rounded-full bg-light-paper-2 dark:bg-dark-paper-2 text-light-ink dark:text-dark-ink border border-light-border dark:border-dark-border flex items-center justify-center transition-transform active:scale-95"
          >
            <span className="material-symbols-rounded icon-filled text-title-md" aria-hidden="true">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <button
            id="mobile-menu-btn"
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden w-9 h-9 rounded-full bg-light-paper-2 dark:bg-dark-paper-2 text-light-ink dark:text-dark-ink border border-light-border dark:border-dark-border flex items-center justify-center transition-transform active:scale-95"
          >
            <span className="material-symbols-rounded text-title-md" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>

          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            download="app-release.apk"
            onClick={onDownloadApk}
            className="btn-swap inline-flex items-center gap-2 rounded-full bg-light-ink dark:bg-dark-ink text-light-paper dark:text-dark-paper px-3.5 sm:px-4 py-2 text-label-md transition-transform active:scale-95 whitespace-nowrap shrink-0"
          >
            <span>Get the APK</span>
            <span className="hidden sm:inline-block relative w-4 h-4 overflow-hidden" aria-hidden="true">
              <span className="material-symbols-rounded text-body-sm arrow arrow-out">
                north_east
              </span>
              <span className="material-symbols-rounded text-body-sm arrow arrow-in">
                north_east
              </span>
            </span>
          </a>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-menu-panel"
          className="pointer-events-auto lg:hidden max-w-7xl mx-auto mt-2 rounded-2xl bg-light-card/95 dark:bg-dark-card/95 border border-light-border dark:border-dark-border p-4 shadow-xl backdrop-blur-md"
        >
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl text-label-md text-light-ink dark:text-dark-ink hover:bg-light-paper-2 dark:hover:bg-dark-paper-2"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
