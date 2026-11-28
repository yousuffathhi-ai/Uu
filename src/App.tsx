import {useCallback, useEffect, useRef, useState} from 'react';
import {
  Check,
  Copy,
  FileDown,
  FileSpreadsheet,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {ResetConfirmModal} from './components/ResetConfirmModal';
import {useCounterStore} from './hooks/useCounterStore';
import {
  BAG_SIZES,
  BAG_SIZE_MAP,
  PAYMENT_TIERS,
  PaymentAmount,
  formatRs,
} from './types/counter';
import {
  buildTextSummary,
  exportCSVLogs,
  generatePDFReport,
} from './utils/exportReport';

export default function App() {
  const {
    state,
    summary,
    isFeedbackEnabled,
    recordPayment,
    undoLastEntry,
    resetAll,
    toggleFeedback,
  } = useCounterStore();

  const [lastTappedAmount, setLastTappedAmount] = useState<PaymentAmount | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState(false);
  const [csvFeedback, setCsvFeedback] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const tapTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const pdfTimerRef = useRef<number | null>(null);
  const csvTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (pdfTimerRef.current) window.clearTimeout(pdfTimerRef.current);
      if (csvTimerRef.current) window.clearTimeout(csvTimerRef.current);
    };
  }, []);

  const handlePaymentTap = useCallback(
    (amount: PaymentAmount) => {
      recordPayment(amount);
      setLastTappedAmount(amount);
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = window.setTimeout(() => {
        setLastTappedAmount(null);
      }, 180);
    },
    [recordPayment]
  );

  const handleCopySummary = useCallback(async () => {
    const text = buildTextSummary(state);
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        copied = true;
      } catch {
        copied = false;
      }
      document.body.removeChild(textarea);
    }

    if (copied) {
      setCopySuccess(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopySuccess(false), 2200);
    }
  }, [state]);

  const handleExportPDF = useCallback(() => {
    generatePDFReport(state);
    setPdfFeedback(true);
    if (pdfTimerRef.current) window.clearTimeout(pdfTimerRef.current);
    pdfTimerRef.current = window.setTimeout(() => setPdfFeedback(false), 2000);
  }, [state]);

  const handleExportCSV = useCallback(() => {
    exportCSVLogs(state);
    setCsvFeedback(true);
    if (csvTimerRef.current) window.clearTimeout(csvTimerRef.current);
    csvTimerRef.current = window.setTimeout(() => setCsvFeedback(false), 2000);
  }, [state]);

  const handleConfirmReset = useCallback(() => {
    resetAll();
    setIsResetModalOpen(false);
  }, [resetAll]);

  const latestLog = state.logs[0] ?? null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              Narsa Bag Counter
            </h1>
            <p className="truncate text-xs font-medium text-slate-500">
              Puliyam Pokkar Appa Kaburadi
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleFeedback}
              aria-label={
                isFeedbackEnabled ? 'Turn Sound and Haptics OFF' : 'Turn Sound and Haptics ON'
              }
              aria-pressed={isFeedbackEnabled}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
                isFeedbackEnabled
                  ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                  : 'border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200/70'
              }`}
            >
              {isFeedbackEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-slate-800 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">ON</span>
                  <span className="hidden sm:inline">Sound &amp; Haptics: ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">OFF</span>
                  <span className="hidden sm:inline">Sound &amp; Haptics: OFF</span>
                </>
              )}
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-5 pb-12 sm:px-6 sm:py-6">
        {/* Top Section: Live Summary Dashboard */}
        <section aria-label="Live Bag Summary">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {BAG_SIZES.map((size) => {
              const count = summary.bagSizeCounts[size.id];
              return (
                <div
                  key={size.id}
                  className={`rounded-2xl border p-4 transition-colors ${size.cardBg} ${size.cardBorder}`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`text-sm font-bold ${size.accentText}`}>{size.label}</span>
                    <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                      {size.amountsLabel}
                    </span>
                  </div>
                  <div
                    className={`mt-2 font-mono text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl ${size.numText}`}
                  >
                    {count}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Totals Summary Bar */}
          <div className="mt-3 grid grid-cols-2 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="px-4 py-3.5 sm:px-6">
              <div className="text-xs font-semibold text-slate-500">Total Bags Distributed</div>
              <div className="mt-1 font-mono text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                {summary.totalBags}
              </div>
            </div>
            <div className="px-4 py-3.5 sm:px-6">
              <div className="text-xs font-semibold text-slate-500">
                Total Payment Amount (Rs.)
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                Rs. {formatRs(summary.totalAmount)}
              </div>
            </div>
          </div>
        </section>

        {/* Main Workspace: Responsive 2-column on desktop, stacked mobile-first */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left / Middle Section: Payment Keypad & Controls */}
          <div className="space-y-4 lg:col-span-7">
            <section aria-label="Payment Keypad" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">Tap Payment Amount</h2>
                <span className="text-xs font-medium text-slate-500">
                  Adds +1 bag automatically
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {PAYMENT_TIERS.map((tier, index) => {
                  const meta = BAG_SIZE_MAP[tier.bagSize];
                  const tierCount = state.countsByAmount[tier.amount] || 0;
                  const isFlashing = lastTappedAmount === tier.amount;
                  const isLastOdd = index === PAYMENT_TIERS.length - 1;

                  return (
                    <button
                      key={tier.amount}
                      type="button"
                      onClick={() => handlePaymentTap(tier.amount)}
                      className={`group relative flex min-h-[82px] flex-col justify-between rounded-2xl border-2 px-4 py-3 text-left transition-all duration-150 active:scale-[0.97] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 sm:min-h-[90px] ${
                        meta.btnBg
                      } ${meta.btnBorder} ${meta.btnHover} ${
                        isLastOdd ? 'col-span-2' : ''
                      } ${isFlashing ? 'ring-2 ring-slate-900 ring-offset-1 brightness-95' : ''}`}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <span
                          className={`font-mono text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl ${meta.btnText}`}
                        >
                          Rs. {formatRs(tier.amount)}
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-600 tabular-nums">
                          × {tierCount}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className={`text-xs font-bold sm:text-sm ${meta.btnSubText}`}>
                          → {meta.label}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 group-hover:text-slate-800">
                          +1 Bag
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Undo Last Entry */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={undoLastEntry}
                  disabled={!latestLog}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                >
                  <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {latestLog
                      ? `Undo Last Entry (Rs. ${formatRs(latestLog.amount)} → ${
                          BAG_SIZE_MAP[latestLog.bagSize].shortLabel
                        })`
                      : 'Undo Last Entry'}
                  </span>
                </button>
              </div>
            </section>

            {/* Controls: Export PDF, Copy Summary, Export CSV, Reset All */}
            <section
              aria-label="Reports and Session Controls"
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <h2 className="mb-3 text-base font-bold text-slate-900">Reports & Actions</h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleExportPDF}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                >
                  {pdfFeedback ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>PDF Downloaded</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Export PDF Report</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                >
                  {copySuccess ? (
                    <>
                      <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">Copied Summary</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Copy Text Summary</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                >
                  {csvFeedback ? (
                    <>
                      <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">CSV Downloaded</span>
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Export CSV</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(true)}
                  disabled={summary.totalBags === 0 && state.logs.length === 0}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Reset All</span>
                </button>
              </div>
            </section>
          </div>

          {/* Right / Bottom Section: Breakdown & Recent Activity Log */}
          <div className="space-y-4 lg:col-span-5">
            {/* Payment Denomination Breakdown */}
            <section
              aria-label="Payment Denomination Breakdown"
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <h2 className="mb-3 text-base font-bold text-slate-900">
                Payment Denomination Breakdown
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="py-2 pr-2">Amount</th>
                      <th className="py-2 px-2">Size</th>
                      <th className="py-2 px-2 text-right">Count</th>
                      <th className="py-2 pl-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {PAYMENT_TIERS.map((tier) => {
                      const count = state.countsByAmount[tier.amount] || 0;
                      const subtotal = count * tier.amount;
                      const meta = BAG_SIZE_MAP[tier.bagSize];
                      return (
                        <tr key={tier.amount}>
                          <td className="py-2.5 pr-2 font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                            Rs. {formatRs(tier.amount)}
                          </td>
                          <td className={`py-2.5 px-2 text-xs font-semibold whitespace-nowrap ${meta.accentText}`}>
                            {meta.shortLabel}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono font-semibold text-slate-700 tabular-nums">
                            {count}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                            Rs. {formatRs(subtotal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-200 font-bold text-slate-900">
                      <td className="pt-3 pr-2" colSpan={2}>
                        Total
                      </td>
                      <td className="pt-3 px-2 text-right font-mono tabular-nums">
                        {summary.totalBags}
                      </td>
                      <td className="pt-3 pl-2 text-right font-mono tabular-nums whitespace-nowrap">
                        Rs. {formatRs(summary.totalAmount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            {/* Recent Activity Log */}
            <section
              aria-label="Recent Activity Log"
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">Recent Activity Log</h2>
                <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                  {state.logs.length} {state.logs.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              {state.logs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
                  <p className="text-sm font-medium text-slate-600">No entries recorded yet.</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Tap any payment button above to start counting bags.
                  </p>
                </div>
              ) : (
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 pr-1">
                  {state.logs.map((entry, idx) => {
                    const meta = BAG_SIZE_MAP[entry.bagSize];
                    const entryNumber = state.logs.length - idx;
                    const timeFormatted = new Date(entry.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                      hour12: true,
                    });

                    return (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between gap-3 py-2.5 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                              #{entryNumber}
                            </span>
                            <span className="font-mono font-bold text-slate-900 tabular-nums">
                              Rs. {formatRs(entry.amount)}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className={`text-xs font-bold ${meta.accentText}`}>
                              {meta.label}
                            </span>
                          </div>
                        </div>
                        <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                          {timeFormatted}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <OfflineIndicator />

      <ResetConfirmModal
        isOpen={isResetModalOpen}
        totalBags={summary.totalBags}
        totalAmount={summary.totalAmount}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
