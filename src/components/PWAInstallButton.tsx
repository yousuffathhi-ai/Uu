import React, {useEffect, useState} from 'react';
import {Download, HelpCircle, Laptop, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
      >
        <HelpCircle className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
        <span>How to Install</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="install-guide-title" className="text-lg font-bold text-slate-900">
                  Install Narsa Bag Counter
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  Add this counter to your home screen for quick offline use.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-slate-700">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Smartphone className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span>Android (Chrome)</span>
                </div>
                <p className="mt-1 leading-relaxed text-slate-600">
                  Tap the three-dot menu (<strong className="font-mono text-slate-900">⋮</strong>)
                  at the top right, then select{' '}
                  <strong className="font-semibold text-slate-900">Install app</strong> or{' '}
                  <strong className="font-semibold text-slate-900">Add to Home screen</strong>.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Share className="h-4 w-4 text-sky-700" aria-hidden="true" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <p className="mt-1 leading-relaxed text-slate-600">
                  Tap the <strong className="font-semibold text-slate-900">Share</strong> button in
                  the Safari toolbar, scroll down, and tap{' '}
                  <strong className="font-semibold text-slate-900">Add to Home Screen</strong>.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Laptop className="h-4 w-4 text-indigo-700" aria-hidden="true" />
                  <span>Desktop (Chrome / Edge)</span>
                </div>
                <p className="mt-1 leading-relaxed text-slate-600">
                  Click the install icon in the browser address bar or menu, then select{' '}
                  <strong className="font-semibold text-slate-900">
                    Install Narsa Bag Counter
                  </strong>
                  .
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
