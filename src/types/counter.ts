export type BagSizeId = 'no1' | 'no2' | 'no3' | 'no4';

export type PaymentAmount = 500 | 1000 | 1500 | 2000 | 3000 | 4000 | 5000;

export interface BagSizeMeta {
  id: BagSizeId;
  label: string;
  shortLabel: string;
  amountsLabel: string;
  cardBg: string;
  cardBorder: string;
  accentText: string;
  numText: string;
  btnBg: string;
  btnBorder: string;
  btnHover: string;
  btnText: string;
  btnSubText: string;
}

export const BAG_SIZES: readonly BagSizeMeta[] = [
  {
    id: 'no1',
    label: 'No 1 Size',
    shortLabel: 'No 1',
    amountsLabel: 'Rs. 500',
    cardBg: 'bg-sky-50/70',
    cardBorder: 'border-sky-200',
    accentText: 'text-sky-800',
    numText: 'text-slate-900',
    btnBg: 'bg-sky-50',
    btnBorder: 'border-sky-300',
    btnHover: 'hover:bg-sky-100/80 hover:border-sky-400',
    btnText: 'text-sky-950',
    btnSubText: 'text-sky-800',
  },
  {
    id: 'no2',
    label: 'No 2 Size',
    shortLabel: 'No 2',
    amountsLabel: 'Rs. 1,000 · 1,500',
    cardBg: 'bg-emerald-50/70',
    cardBorder: 'border-emerald-200',
    accentText: 'text-emerald-800',
    numText: 'text-slate-900',
    btnBg: 'bg-emerald-50',
    btnBorder: 'border-emerald-300',
    btnHover: 'hover:bg-emerald-100/80 hover:border-emerald-400',
    btnText: 'text-emerald-950',
    btnSubText: 'text-emerald-800',
  },
  {
    id: 'no3',
    label: 'No 3 Size',
    shortLabel: 'No 3',
    amountsLabel: 'Rs. 2,000 · 3,000',
    cardBg: 'bg-amber-50/70',
    cardBorder: 'border-amber-200',
    accentText: 'text-amber-800',
    numText: 'text-slate-900',
    btnBg: 'bg-amber-50',
    btnBorder: 'border-amber-300',
    btnHover: 'hover:bg-amber-100/80 hover:border-amber-400',
    btnText: 'text-amber-950',
    btnSubText: 'text-amber-800',
  },
  {
    id: 'no4',
    label: 'No 4 Size',
    shortLabel: 'No 4',
    amountsLabel: 'Rs. 4,000 · 5,000',
    cardBg: 'bg-indigo-50/70',
    cardBorder: 'border-indigo-200',
    accentText: 'text-indigo-800',
    numText: 'text-slate-900',
    btnBg: 'bg-indigo-50',
    btnBorder: 'border-indigo-300',
    btnHover: 'hover:bg-indigo-100/80 hover:border-indigo-400',
    btnText: 'text-indigo-950',
    btnSubText: 'text-indigo-800',
  },
] as const;

export interface PaymentTier {
  amount: PaymentAmount;
  bagSize: BagSizeId;
}

export const PAYMENT_TIERS: readonly PaymentTier[] = [
  {amount: 500, bagSize: 'no1'},
  {amount: 1000, bagSize: 'no2'},
  {amount: 1500, bagSize: 'no2'},
  {amount: 2000, bagSize: 'no3'},
  {amount: 3000, bagSize: 'no3'},
  {amount: 4000, bagSize: 'no4'},
  {amount: 5000, bagSize: 'no4'},
] as const;

export const AMOUNT_TO_BAG_SIZE: Record<PaymentAmount, BagSizeId> = {
  500: 'no1',
  1000: 'no2',
  1500: 'no2',
  2000: 'no3',
  3000: 'no3',
  4000: 'no4',
  5000: 'no4',
};

export const BAG_SIZE_MAP: Record<BagSizeId, BagSizeMeta> = {
  no1: BAG_SIZES[0],
  no2: BAG_SIZES[1],
  no3: BAG_SIZES[2],
  no4: BAG_SIZES[3],
};

export interface LogEntry {
  id: string;
  timestamp: number;
  amount: PaymentAmount;
  bagSize: BagSizeId;
}

export interface CounterState {
  countsByAmount: Record<PaymentAmount, number>;
  logs: LogEntry[];
}

export function formatRs(amount: number): string {
  return amount.toLocaleString('en-IN');
}
