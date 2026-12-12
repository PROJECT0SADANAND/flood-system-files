import { APK_DOWNLOAD_URL } from '../data/floodguardData';

interface BottomCtaAndFooterProps {
  onDownloadApk: () => void;
}

export default function BottomCtaAndFooter({ onDownloadApk }: BottomCtaAndFooterProps) {
  return (
    <>
      {/* Bottom Download CTA */}
      <section id="get" className="pb-20 px-4">
        <div className="max-w-4xl mx-auto rounded-3xl bg-charcoal text-dark-ink p-8 md:p-12 text-center flex flex-col items-center gap-6">
          <span className="text-micro uppercase text-sky-accent">READY FOR STORM SEASON</span>
          <h2 className="font-display text-section-mobile md:text-section max-w-xl text-balance">
            Get FloodGuard for Android today.
          </h2>
          <p className="text-body-md text-dark-muted max-w-lg">
            Version 26.1 • Signed Android APK (14.2 MB) • Compatible with FloodGuard_ESP32
          </p>
          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            download="app-release.apk"
            onClick={onDownloadApk}
            className="inline-flex items-center gap-3 rounded-xl bg-brand-blue text-on-brand-blue px-6 py-3.5 text-label-md font-semibold transition-transform hover:scale-[1.02] active:scale-95"
          >
            <span className="material-symbols-rounded icon-filled text-title-lg" aria-hidden="true">
              download
            </span>
            <span>Download Android APK (v26.1)</span>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-light-border dark:border-dark-border py-8 px-4 text-center md:text-left">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-body-sm text-light-muted dark:text-dark-muted">
          <span>FloodGuard — ESP32 Early Flood Warning</span>
          <span className="font-mono">v26.1 • Android APK</span>
        </div>
      </footer>
    </>
  );
}
