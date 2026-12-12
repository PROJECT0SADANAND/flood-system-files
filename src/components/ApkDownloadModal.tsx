import { useEffect } from 'react';
import { APK_DOWNLOAD_URL } from '../data/floodguardData';

interface ApkDownloadModalProps {
  isOpen: boolean;
  showToast: boolean;
  onClose: () => void;
  onConfirmInstall: () => void;
}

export default function ApkDownloadModal({
  isOpen,
  showToast,
  onClose,
  onConfirmInstall,
}: ApkDownloadModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && (
        <div
          id="apk-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apk-modal-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border p-6 shadow-2xl flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-blue text-on-brand-blue flex items-center justify-center">
                  <span
                    className="material-symbols-rounded icon-filled text-title-lg"
                    aria-hidden="true"
                  >
                    android
                  </span>
                </div>
                <div>
                  <h3
                    id="apk-modal-title"
                    className="font-display text-title-md text-light-ink dark:text-dark-ink"
                  >
                    FloodGuard_v26.1.apk
                  </h3>
                  <p className="text-body-sm text-light-muted dark:text-dark-muted">
                    14.2 MB • Android 8.0+
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-light-paper-2 dark:bg-dark-paper-2 text-light-ink dark:text-dark-ink flex items-center justify-center hover:opacity-80"
              >
                <span className="material-symbols-rounded text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="rounded-2xl bg-light-paper dark:bg-dark-paper border border-light-border dark:border-dark-border p-4 flex flex-col gap-2 text-body-sm text-light-muted dark:text-dark-muted">
              <div className="flex items-center justify-between">
                <span>Package</span>
                <span className="font-mono text-light-ink dark:text-dark-ink">
                  com.floodguard.esp32
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Hardware</span>
                <span className="font-mono text-light-ink dark:text-dark-ink">
                  FloodGuard_ESP32 (BLE)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Build</span>
                <span className="font-mono text-safe dark:text-safe-bright">Signed Release</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-light-border dark:border-dark-border text-label-md text-light-ink dark:text-dark-ink"
              >
                Close
              </button>
              <a
                href={APK_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                download="app-release.apk"
                onClick={onConfirmInstall}
                className="px-5 py-2.5 rounded-xl bg-brand-blue text-on-brand-blue text-label-md inline-flex items-center gap-2 transition-transform active:scale-95"
              >
                <span
                  className="material-symbols-rounded icon-filled text-body-md"
                  aria-hidden="true"
                >
                  download_done
                </span>
                <span>Start APK Install</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <div
          id="download-toast"
          role="status"
          className="fixed bottom-6 right-6 z-50 max-w-sm rounded-2xl bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border px-4 py-3 shadow-xl flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-safe-tint text-on-safe-tint flex items-center justify-center shrink-0">
            <span className="material-symbols-rounded icon-filled text-title-lg" aria-hidden="true">
              download_done
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-label-md text-light-ink dark:text-dark-ink">
              FloodGuard_v26.1.apk
            </span>
            <span className="text-body-sm text-light-muted dark:text-dark-muted">
              APK package ready for Android (14.2 MB).
            </span>
          </div>
        </div>
      )}
    </>
  );
}
