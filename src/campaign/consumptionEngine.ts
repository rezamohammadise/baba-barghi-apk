// src/campaign/consumptionEngine.ts

export interface MeterSnapshot {
  id: string;
  readingKwh: number;
  recordedAtIso: string;
  source: 'manual_user' | 'demo_sample';
}

export interface HouseholdConsumptionTarget {
  baselinePeriodKwh: number | null; // مصرف دوره مبنا (kWh)
  targetReductionPercent: number;   // هدف کاهش قابل تنظیم خانوار (مثلاً 10%)
  targetPeriodKwh: number | null;   // هدف مصرف دوره (kWh)
}

export interface CampaignConsumptionReport {
  baselinePeriodKwh: number | null;
  newPeriodKwh: number | null;
  changeKwh: number | null;
  changePercent: number | null;
  observedReductionKwh: number | null;
  hasValidObservedData: boolean;
  statusMessage: string;
}

/**
 * فرمول پایه اجباری:
 * kWh = توان دستگاه بر حسب وات × ساعت استفاده ÷ ۱۰۰۰
 */
export function calculateApplianceSavingsKwh(
  watts: number | null,
  hoursBefore: number | null,
  hoursAfter: number | null
): number | null {
  if (
    watts === null ||
    hoursBefore === null ||
    hoursAfter === null ||
    !Number.isFinite(watts) ||
    !Number.isFinite(hoursBefore) ||
    !Number.isFinite(hoursAfter) ||
    watts <= 0 ||
    hoursBefore < 0 ||
    hoursAfter < 0 ||
    hoursAfter >= hoursBefore
  ) {
    return null;
  }

  const reducedHours = hoursBefore - hoursAfter;
  const kwh = (watts * reducedHours) / 1000;
  return Number(kwh.toFixed(3));
}

export function buildHouseholdTarget(
  baselinePeriodKwh: number | null,
  targetReductionPercent: number
): HouseholdConsumptionTarget {
  const safePercent = Math.min(50, Math.max(1, Math.round(targetReductionPercent || 10)));
  if (
    baselinePeriodKwh === null ||
    !Number.isFinite(baselinePeriodKwh) ||
    baselinePeriodKwh <= 0
  ) {
    return {
      baselinePeriodKwh: null,
      targetReductionPercent: safePercent,
      targetPeriodKwh: null,
    };
  }

  const targetPeriodKwh = Number(
    (baselinePeriodKwh * (1 - safePercent / 100)).toFixed(2)
  );

  return {
    baselinePeriodKwh,
    targetReductionPercent: safePercent,
    targetPeriodKwh,
  };
}

export function evaluateCampaignConsumption(
  snapshots: MeterSnapshot[],
  baselinePeriodKwh: number | null
): CampaignConsumptionReport {
  if (!Array.isArray(snapshots) || snapshots.length < 2) {
    return {
      baselinePeriodKwh,
      newPeriodKwh: null,
      changeKwh: null,
      changePercent: null,
      observedReductionKwh: null,
      hasValidObservedData: false,
      statusMessage: 'نامشخص (نیاز به ثبت حداقل دو قرائت معتبر کنتور)',
    };
  }

  const first = snapshots[0];
  const last = snapshots[snapshots.length - 1];

  if (
    !Number.isFinite(first.readingKwh) ||
    !Number.isFinite(last.readingKwh) ||
    last.readingKwh < first.readingKwh
  ) {
    return {
      baselinePeriodKwh,
      newPeriodKwh: null,
      changeKwh: null,
      changePercent: null,
      observedReductionKwh: null,
      hasValidObservedData: false,
      statusMessage: 'داده قرائت کنتور نامعتبر است (عدد جدید نباید کمتر از عدد قبلی باشد)',
    };
  }

  const newPeriodKwh = Number((last.readingKwh - first.readingKwh).toFixed(2));

  if (
    baselinePeriodKwh === null ||
    !Number.isFinite(baselinePeriodKwh) ||
    baselinePeriodKwh <= 0
  ) {
    return {
      baselinePeriodKwh: null,
      newPeriodKwh,
      changeKwh: null,
      changePercent: null,
      observedReductionKwh: null,
      hasValidObservedData: false,
      statusMessage: `مصرف ثبت‌شده: ${newPeriodKwh} kWh (مصرف مبنا برای مقایسه ثبت نشده است)`,
    };
  }

  const changeKwh = Number((newPeriodKwh - baselinePeriodKwh).toFixed(2));
  const changePercent = Number(((changeKwh / baselinePeriodKwh) * 100).toFixed(1));
  const observedReductionKwh =
    changeKwh < 0 ? Number(Math.abs(changeKwh).toFixed(2)) : 0;

  return {
    baselinePeriodKwh,
    newPeriodKwh,
    changeKwh,
    changePercent,
    observedReductionKwh,
    hasValidObservedData: true,
    statusMessage:
      changeKwh < 0
        ? `کاهش مشاهده‌شده: ${observedReductionKwh} kWh (${Math.abs(changePercent)}٪ کمتر از مبنا)`
        : `تغییر مصرف: +${changeKwh} kWh نسبت به دوره مبنا`,
  };
}