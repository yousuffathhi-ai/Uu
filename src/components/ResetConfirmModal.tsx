import React, {useEffect} from 'react';
import {AlertTriangle} from 'lucide-react';
import {formatRs} from '../types/counter';

interface ResetConfirmModalProps {
  isOpen: boolean;
  totalBags: number;
  totalAmount: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  totalBags,
  totalAmount,
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      aria-describedby="reset-modal-desc"
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="reset-modal-title" className="text-lg font-bold text-slate-900">
            Reset All Counts?
          </h2>
        </div>

        <p id="reset-modal-desc" className="mt-3 text-sm leading-relaxed text-slate-600">
          Are you sure you want to reset all counts? This will permanently clear{' '}
          <strong className="font-mono font-semibold text-slate-900 tabular-nums">
            {totalBags}
          </strong>{' '}
          {totalBags === 1 ? 'bag' : 'bags'} and{' '}
          <strong className="font-mono font-semibold text-slate-900 tabular-nums">
            Rs. {formatRs(totalAmount)}
          </strong>{' '}
          from this session and activity log.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
          >
            Reset All
          </button>
        </div>
      </div>
    </div>
  );
};
