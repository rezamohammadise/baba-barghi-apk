// src/smartSaving/meterTracker.ts

export interface MeterReading {
  id: string;
  readingKwh: number;
  recordedAtIso: string;
  note?: string;
}

export interface ChallengeDayLog {
  day: number; // 1..7
  missionId: string;
  missionTitle: string;
  completed: boolean;
  startReadingKwh: number | null;
  endReadingKwh: number | null;
  measuredKwh: number | null;
  completedAtIso?: string;
}

export interface MeasurementSummary {
  latestIntervalKwh: number | null;
  intervalDays: number | null;
  baselineDailyKwh: number | null;
  observedChangeKwh: number | null;       // منفی یعنی کاهش نسبت به مبنا
  observedChangePercent: number | null;
  statusLabel: string;
  evidenceNote: string;
}

export interface SevenDayReport {
  completedMissionsCount: number;
  totalDays: 7;
  totalPoints: number;
  totalMeasuredKwh: number | null;
  baselineSevenDayKwh: number | null;
  diffVsBaselineKwh: number | null;
  changePercent: number | null;
  observedSavingKwh: number | null;
  estimatedSavingKwh: number | null;
  summaryStatus: string;
}

export function calculateIntervalConsumption(readings: MeterReading[]): {
  intervalKwh: number | null;
  daysElapsed: number | null;
} {
  if (!Array.isArray(readings) || readings.length < 2) {
    return { intervalKwh: null, daysElapsed: null };
  }
  const prev = readings[readings.length - 2];
  const curr = readings[readings.length - 1];

  if (
    !Number.isFinite(prev.readingKwh) ||
    !Number.isFinite(curr.readingKwh) ||
    curr.readingKwh < prev.readingKwh
  ) {
    return { intervalKwh: null, daysElapsed: null };
  }

  const msDiff = new Date(curr.recordedAtIso).getTime() - new Date(prev.recordedAtIso).getTime();
  const daysElapsed =
    Number.isFinite(msDiff) && msDiff > 0
      ? Number((msDiff / (1000 * 60 * 60 * 24)).toFixed(2))
      : 1;

  return {
    intervalKwh: Number((curr.readingKwh - prev.readingKwh).toFixed(2)),
    daysElapsed,
  };
}

export function evaluateObservedChange(params: {
  readings: MeterReading[];
  baselineMonthlyKwh: number | null;
  baselineDays?: number;
}): MeasurementSummary {
  const { intervalKwh, daysElapsed } = calculateIntervalConsumption(params.readings);

  if (intervalKwh === null || daysElapsed === null || daysElapsed <= 0) {
    return {
      latestIntervalKwh: null,
      intervalDays: null,
      baselineDailyKwh: null,
      observedChangeKwh: null,
      observedChangePercent: null,
      statusLabel: 'نامشخص (نیاز به حداقل دو ثبت معتبر کنتور)',
      evidenceNote:
        'برای سنجش تغییر مصرف مشاهده‌شده، عدد اولیه و عدد جدید کنتور را ثبت کنید.',
    };
  }

  const observedDaily = intervalKwh / daysElapsed;

  if (
    params.baselineMonthlyKwh === null ||
    !Number.isFinite(params.baselineMonthlyKwh) ||
    params.baselineMonthlyKwh <= 0
  ) {
    return {
      latestIntervalKwh: intervalKwh,
      intervalDays: daysElapsed,
      baselineDailyKwh: null,
      observedChangeKwh: null,
      observedChangePercent: null,
      statusLabel: 'نامشخص (دوره مبنا ثبت نشده است)',
      evidenceNote: `مصرف ثبت‌شده بین دو قرائت ${intervalKwh} کیلووات‌ساعت در ${daysElapsed} روز است؛ برای مقایسه تغییر، مصرف مبنا را مشخص کنید.`,
    };
  }

  const baseDays = params.baselineDays && params.baselineDays > 0 ? params.baselineDays : 30;
  const baselineDaily = params.baselineMonthlyKwh / baseDays;
  const expectedInInterval = baselineDaily * daysElapsed;
  const diffKwh = Number((intervalKwh - expectedInInterval).toFixed(2));
  const changePercent =
    expectedInInterval > 0
      ? Number(((diffKwh / expectedInInterval) * 100).toFixed(1))
      : null;

  return {
    latestIntervalKwh: intervalKwh,
    intervalDays: daysElapsed,
    baselineDailyKwh: Number(baselineDaily.toFixed(2)),
    observedChangeKwh: diffKwh,
    observedChangePercent: changePercent,
    statusLabel:
      diffKwh < 0
        ? `کاهش مشاهده‌شده نسبت به مبنا (${Math.abs(diffKwh)} kWh)`
        : diffKwh > 0
        ? `افزایش مشاهده‌شده نسبت به مبنا (+${diffKwh} kWh)`
        : 'بدون تغییر نسبت به مبنا',
    evidenceNote:
      'این تغییر صرفاً اختلاف مصرف مشاهده‌شده بین دو قرائت کنتور نسبت به مبناست؛ کاهش مصرف را بدون کنترل سایر عوامل (دما، ساعات حضور و تعداد نفرات) صرفاً به یک مأموریت نسبت ندهید.',
  };
}

export function buildSevenDayReport(params: {
  logs: ChallengeDayLog[];
  baselineMonthlyKwh: number | null;
  estimatedSingleDaySavingKwh: number | null;
}): SevenDayReport {
  const safeLogs = Array.isArray(params.logs) ? params.logs : [];
  const completedLogs = safeLogs.filter((l) => l.completed);
  const completedMissionsCount = completedLogs.length;
  const totalPoints = completedMissionsCount * 25;

  const measuredEntries = completedLogs.filter(
    (l) => l.measuredKwh !== null && Number.isFinite(l.measuredKwh)
  );
  const totalMeasuredKwh =
    measuredEntries.length > 0
      ? Number(
          measuredEntries
            .reduce((acc, item) => acc + (item.measuredKwh ?? 0), 0)
            .toFixed(2)
        )
      : null;

  const baselineSevenDayKwh =
    params.baselineMonthlyKwh !== null && params.baselineMonthlyKwh > 0
      ? Number(((params.baselineMonthlyKwh / 30) * 7).toFixed(2))
      : null;

  const diffVsBaselineKwh =
    totalMeasuredKwh !== null && baselineSevenDayKwh !== null
      ? Number((totalMeasuredKwh - baselineSevenDayKwh).toFixed(2))
      : null;

  const changePercent =
    diffVsBaselineKwh !== null && baselineSevenDayKwh && baselineSevenDayKwh > 0
      ? Number(((diffVsBaselineKwh / baselineSevenDayKwh) * 100).toFixed(1))
      : null;

  const observedSavingKwh =
    diffVsBaselineKwh !== null && diffVsBaselineKwh < 0
      ? Number(Math.abs(diffVsBaselineKwh).toFixed(2))
      : null;

  const estimatedSavingKwh =
    params.estimatedSingleDaySavingKwh !== null && completedMissionsCount > 0
      ? Number((params.estimatedSingleDaySavingKwh * completedMissionsCount).toFixed(2))
      : null;

  let summaryStatus = 'ناقص (نیاز به ثبت قرائت کنتور در روزهای چالش)';
  if (totalMeasuredKwh !== null && baselineSevenDayKwh !== null) {
    summaryStatus =
      observedSavingKwh !== null
        ? `کاهش مصرف مشاهده‌شده: ${observedSavingKwh} کیلووات‌ساعت در مقایسه با مبنای ۷ روزه`
        : 'کاهش مصرف مشاهده‌شده ثبت نشده است';
  }

  return {
    completedMissionsCount,
    totalDays: 7,
    totalPoints,
    totalMeasuredKwh,
    baselineSevenDayKwh,
    diffVsBaselineKwh,
    changePercent,
    observedSavingKwh,
    estimatedSavingKwh,
    summaryStatus,
  };
}