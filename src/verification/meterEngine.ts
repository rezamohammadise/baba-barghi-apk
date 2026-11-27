// src/verification/meterEngine.ts

export type MeterDataSource = 'manual_entry' | 'bill_simulated' | 'future_smart_meter';

export interface MeterLogEntry {
  id: string;
  readingKwh: number;
  recordedAtIso: string;
  source: MeterDataSource;
  recordedBy: string; // مثلاً نام یا نقش بدون جمع‌آوری داده حساس اضافه
  billingPeriodLabel: string;
  isSimulatedData: boolean;
}

export interface ConsumptionComparison {
  betweenTwoReadingsKwh: number | null;
  elapsedDays: number | null;
  dailyAverageKwh: number | null;
  changePercentVsBaseline: number | null;
  classification:
    | 'measured_reduction'
    | 'measured_increase'
    | 'estimated_only'
    | 'inconclusive';
  summaryText: string;
}

export function analyzeMeterEntries(
  entries: MeterLogEntry[],
  baselineMonthlyKwh: number | null,
  baselineDays = 30
): ConsumptionComparison {
  if (!Array.isArray(entries) || entries.length < 2) {
    return {
      betweenTwoReadingsKwh: null,
      elapsedDays: null,
      dailyAverageKwh: null,
      changePercentVsBaseline: null,
      classification: 'inconclusive',
      summaryText: 'نامشخص: برای محاسبه مصرف بین دو قرائت، حداقل دو ثبت کنتور لازم است.',
    };
  }

  const prev = entries[entries.length - 2];
  const curr = entries[entries.length - 1];

  if (
    !Number.isFinite(prev.readingKwh) ||
    !Number.isFinite(curr.readingKwh) ||
    curr.readingKwh < prev.readingKwh
  ) {
    return {
      betweenTwoReadingsKwh: null,
      elapsedDays: null,
      dailyAverageKwh: null,
      changePercentVsBaseline: null,
      classification: 'inconclusive',
      summaryText: 'نامشخص: ترتیب یا مقدار دو قرائت کنتور برای مقایسه معتبر نیست.',
    };
  }

  const deltaKwh = Number((curr.readingKwh - prev.readingKwh).toFixed(2));
  const ms = new Date(curr.recordedAtIso).getTime() - new Date(prev.recordedAtIso).getTime();
  const elapsedDays =
    Number.isFinite(ms) && ms > 0
      ? Number(Math.max(0.05, ms / (1000 * 60 * 60 * 24)).toFixed(2))
      : 1;

  const dailyAverageKwh = Number((deltaKwh / elapsedDays).toFixed(2));

  if (
    baselineMonthlyKwh === null ||
    !Number.isFinite(baselineMonthlyKwh) ||
    baselineMonthlyKwh <= 0 ||
    baselineDays <= 0
  ) {
    return {
      betweenTwoReadingsKwh: deltaKwh,
      elapsedDays,
      dailyAverageKwh,
      changePercentVsBaseline: null,
      classification: 'estimated_only',
      summaryText: `مصرف بین دو قرائت: ${deltaKwh} کیلووات‌ساعت در ${elapsedDays} روز (میانگین ${dailyAverageKwh} kWh/روز). درصد تغییر نسبت به مبنا نامشخص است چون مبنای معتبر ثبت نشده است.`,
    };
  }

  const expectedInPeriod = (baselineMonthlyKwh / baselineDays) * elapsedDays;
  const diffVsExpected = deltaKwh - expectedInPeriod;
  const changePercentVsBaseline =
    expectedInPeriod > 0
      ? Number(((diffVsExpected / expectedInPeriod) * 100).toFixed(1))
      : null;

  const isMeasuredSource = curr.source === 'manual_entry' || curr.source === 'future_smart_meter';

  if (!isMeasuredSource) {
    return {
      betweenTwoReadingsKwh: deltaKwh,
      elapsedDays,
      dailyAverageKwh,
      changePercentVsBaseline,
      classification: 'estimated_only',
      summaryText: `داده برآوردی/آزمایشی (${deltaKwh} kWh در ${elapsedDays} روز). کاهش مصرف قطعی اثبات نشده است.`,
    };
  }

  if (diffVsExpected < 0) {
    return {
      betweenTwoReadingsKwh: deltaKwh,
      elapsedDays,
      dailyAverageKwh,
      changePercentVsBaseline,
      classification: 'measured_reduction',
      summaryText: `مصرف بین دو قرائت: ${deltaKwh} کیلووات‌ساعت (${dailyAverageKwh} kWh/روز) • تغییر نسبت به مبنای هم‌مدت: ${changePercentVsBaseline}%.`,
    };
  }

  return {
    betweenTwoReadingsKwh: deltaKwh,
    elapsedDays,
    dailyAverageKwh,
    changePercentVsBaseline,
    classification: 'measured_increase',
    summaryText: `مصرف بین دو قرائت: ${deltaKwh} کیلووات‌ساعت (${dailyAverageKwh} kWh/روز) • تغییر نسبت به مبنای هم‌مدت: +${changePercentVsBaseline}%.`,
  };
}