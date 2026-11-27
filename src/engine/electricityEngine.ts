// src/engine/electricityEngine.ts

export interface SubscriberProfile {
  fullName: string;
  nationalId: string;
  phone: string;
  province: string;
  county: string;
}

export interface ChainImpact {
  id: string;
  icon: string;
  factory: string;
  chainSummary: string;
  childFutureImpact: string;
}

export interface ElectricityResult {
  isSimulated: boolean;
  mode: 'low' | 'normal' | 'high';
  monthlyKwh: number;
  allowedLimitKwh: number;
  excessKwh: number;
  savedKwh: number;
  billAmountToman: number;
  tieredExtraToman: number;
  differenceVsLimitToman: number;
  greenLeavesEarned: number;
  totalGreenLeaves: number;
  availableLoansCount: number;
  leavesToNextLoan: number;
  missedLoanPotentialToman: number;
  tips: { id: string; icon: string; title: string; savingKwh: number; savingToman: number }[];
  chainImpacts: ChainImpact[];
}

const safeNum = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

export function parseElectricityBarcode(code: string): {
  kwh: number;
  homeArea: number;
  members: number;
} {
  const digits = String(code || '').replace(/\D/g, '');
  if (!digits) {
    return { kwh: 150, homeArea: 110, members: 3 };
  }
  const sum = digits.split('').reduce((acc, d) => acc + safeNum(d, 0), 0);
  if (sum % 3 === 0) {
    return { kwh: 115, homeArea: 90, members: 3 };
  }
  if (sum % 3 === 1) {
    return { kwh: 470, homeArea: 130, members: 4 };
  }
  return { kwh: 205, homeArea: 105, members: 3 };
}

export function evaluateElectricity(params: {
  kwh: number;
  homeArea: number;
  members: number;
  baseGreenLeaves: number;
}): ElectricityResult {
  const kwh = Math.max(0, Math.round(safeNum(params.kwh, 0)));
  const homeArea = Math.max(20, Math.round(safeNum(params.homeArea, 100)));
  const members = Math.max(1, Math.round(safeNum(params.members, 1)));
  const baseGreenLeaves = Math.max(0, Math.round(safeNum(params.baseGreenLeaves, 0)));

  // محاسبه برآوردی آزمایشی (غیررسمی)
  const allowedLimitKwh = Math.max(50, Math.round(110 + homeArea * 0.45 + members * 25));
  const excessKwh = Math.max(0, kwh - allowedLimitKwh);
  const savedKwh = Math.max(0, allowedLimitKwh - kwh);

  const baseRate = 600;
  const standardBillToman = allowedLimitKwh * baseRate;
  const normalPartBill = Math.min(kwh, allowedLimitKwh) * baseRate;
  const tieredRate = excessKwh > 120 ? 3500 : 1950;
  const tieredExtraToman = Math.round(excessKwh * tieredRate);
  const billAmountToman = Math.round(normalPartBill + tieredExtraToman);
  const differenceVsLimitToman = billAmountToman - standardBillToman;

  let mode: ElectricityResult['mode'] = 'normal';
  if (kwh === 0 || kwh <= allowedLimitKwh * 0.85) {
    mode = 'low';
  } else if (excessKwh > 0) {
    mode = 'high';
  }

  const greenLeavesEarned =
    mode === 'low' ? Math.max(120, savedKwh * 10) : mode === 'normal' ? 30 : 0;
  const totalGreenLeaves = baseGreenLeaves + greenLeavesEarned;

  const availableLoansCount = Math.floor(totalGreenLeaves / 1000);
  const modLeaves = totalGreenLeaves % 1000;
  const leavesToNextLoan =
    modLeaves === 0 && availableLoansCount > 0 ? 1000 : Math.max(0, 1000 - modLeaves);

  const missedLoanPotentialToman =
    excessKwh > 0 ? Math.min(100_000_000, excessKwh * 350_000) : 0;

  const tips = [
    {
      id: 't1',
      icon: 'time-outline',
      title: 'کاهش مصرف در ساعات اوج بار (برآورد آزمایشی)',
      savingKwh: Math.max(10, Math.round(kwh * 0.14)),
      savingToman: Math.max(15_000, Math.round(billAmountToman * 0.16)),
    },
    {
      id: 't2',
      icon: 'thermometer-outline',
      title: 'تنظیم دمای کولر روی ۲۵ درجه و سرویس فیلتر (برآورد آزمایشی)',
      savingKwh: Math.max(15, Math.round(kwh * 0.18)),
      savingToman: Math.max(20_000, Math.round(billAmountToman * 0.22)),
    },
    {
      id: 't3',
      icon: 'power-outline',
      title: 'قطع برق وسایل در حالت آماده‌به‌کار (برآورد آزمایشی)',
      savingKwh: Math.max(5, Math.round(kwh * 0.08)),
      savingToman: Math.max(10_000, Math.round(billAmountToman * 0.1)),
    },
  ];

  const chainImpacts: ChainImpact[] = [
    {
      id: 'c1',
      icon: 'business-outline',
      factory: 'فشار بر شبکه و صنایع انرژی‌بر (نمونه توضیحی آزمایشی)',
      chainSummary: `مصرف مازاد برآوردی ${excessKwh} کیلووات‌ساعت می‌تواند فشار شبکه را در زمان اوج بار افزایش دهد.`,
      childFutureImpact:
        'ناترازی انرژی می‌تواند هزینه‌های تولید و زنجیره تامین را در بلندمدت تحت تاثیر قرار دهد.',
    },
    {
      id: 'c2',
      icon: 'construct-outline',
      factory: 'مصالح و صنایع وابسته (نمونه توضیحی آزمایشی)',
      chainSummary: 'محدودیت‌های احتمالی برق صنعتی بر روند تولید اثرگذار است.',
      childFutureImpact:
        'مدیریت مصرف امروز به پایداری بیشتر زیرساخت‌ها کمک می‌کند.',
    },
  ];

  return {
    isSimulated: true,
    mode,
    monthlyKwh: kwh,
    allowedLimitKwh,
    excessKwh,
    savedKwh,
    billAmountToman,
    tieredExtraToman,
    differenceVsLimitToman,
    greenLeavesEarned,
    totalGreenLeaves,
    availableLoansCount,
    leavesToNextLoan,
    missedLoanPotentialToman,
    tips,
    chainImpacts,
  };
}