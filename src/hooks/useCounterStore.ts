import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  AMOUNT_TO_BAG_SIZE,
  CounterState,
  LogEntry,
  PAYMENT_TIERS,
  PaymentAmount,
} from '../types/counter';
import {computeSummary} from '../utils/exportReport';
import {
  triggerResetFeedback,
  triggerTapFeedback,
  triggerUndoFeedback,
} from '../utils/sound';

const STORAGE_KEY = 'narsa_bag_counter_state_v1';
const FEEDBACK_KEY = 'narsa_bag_feedback_enabled_v1';
const LEGACY_MUTE_KEY = 'narsa_bag_sound_muted_v1';

function createInitialState(): CounterState {
  return {
    countsByAmount: {
      500: 0,
      1000: 0,
      1500: 0,
      2000: 0,
      3000: 0,
      4000: 0,
      5000: 0,
    },
    logs: [],
  };
}

function loadPersistedState(): CounterState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<CounterState>;
    const base = createInitialState();

    if (parsed.countsByAmount && typeof parsed.countsByAmount === 'object') {
      for (const tier of PAYMENT_TIERS) {
        const val = Number((parsed.countsByAmount as Record<string, unknown>)[String(tier.amount)]);
        if (Number.isFinite(val) && val >= 0) {
          base.countsByAmount[tier.amount] = Math.floor(val);
        }
      }
    }

    if (Array.isArray(parsed.logs)) {
      base.logs = parsed.logs.filter(
        (item): item is LogEntry =>
          !!item &&
          typeof item.id === 'string' &&
          typeof item.timestamp === 'number' &&
          typeof item.amount === 'number' &&
          item.amount in AMOUNT_TO_BAG_SIZE
      );
    }

    return base;
  } catch {
    return createInitialState();
  }
}

function loadFeedbackPreference(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const stored = window.localStorage.getItem(FEEDBACK_KEY);
    if (stored !== null) {
      return stored === 'true';
    }
    const legacyMuted = window.localStorage.getItem(LEGACY_MUTE_KEY);
    if (legacyMuted !== null) {
      return legacyMuted !== 'true';
    }
    return true;
  } catch {
    return true;
  }
}

export function useCounterStore() {
  const [state, setState] = useState<CounterState>(loadPersistedState);
  const [isFeedbackEnabled, setIsFeedbackEnabled] = useState<boolean>(loadFeedbackPreference);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FEEDBACK_KEY, String(isFeedbackEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [isFeedbackEnabled]);

  const summary = useMemo(() => computeSummary(state), [state]);

  const recordPayment = useCallback(
    (amount: PaymentAmount) => {
      triggerTapFeedback(isFeedbackEnabled);
      const bagSize = AMOUNT_TO_BAG_SIZE[amount];
      const entry: LogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
        amount,
        bagSize,
      };
      setState((prev) => ({
        countsByAmount: {
          ...prev.countsByAmount,
          [amount]: (prev.countsByAmount[amount] || 0) + 1,
        },
        logs: [entry, ...prev.logs],
      }));
    },
    [isFeedbackEnabled]
  );

  const undoLastEntry = useCallback(() => {
    if (state.logs.length === 0) return;
    triggerUndoFeedback(isFeedbackEnabled);
    setState((prev) => {
      if (prev.logs.length === 0) return prev;
      const [latest, ...rest] = prev.logs;
      const currentCount = prev.countsByAmount[latest.amount] || 0;
      return {
        countsByAmount: {
          ...prev.countsByAmount,
          [latest.amount]: Math.max(0, currentCount - 1),
        },
        logs: rest,
      };
    });
  }, [state.logs.length, isFeedbackEnabled]);

  const resetAll = useCallback(() => {
    triggerResetFeedback(isFeedbackEnabled);
    setState(createInitialState());
  }, [isFeedbackEnabled]);

  const toggleFeedback = useCallback(() => {
    setIsFeedbackEnabled((prev) => {
      const next = !prev;
      if (next) {
        triggerTapFeedback(true);
      }
      return next;
    });
  }, []);

  return {
    state,
    summary,
    isFeedbackEnabled,
    recordPayment,
    undoLastEntry,
    resetAll,
    toggleFeedback,
  };
}
