import { ClimateZone, SeasonType, TariffSchedule } from './tariffTypes';

// مقادیر پیش‌فرض پارامتریک برای نسخه ۱۴۰۵ — قابل به‌روزرسانی بدون تغییر لایه UI
const DEFAULT_ALLOWANCE: Record<SeasonType, Record<ClimateZone, number>> = {
  non_warm: {
    normal: 200,
    warm_1: 250,
    warm_2: 300,
    warm_3: 350,
  },
  warm: {
    normal: 300,
    warm_1: 450,
    warm_2: 600,
    warm_3: 800,
  },
};

export function buildTariff1405Schedule(
  climateZone: ClimateZone,
  season: SeasonType
): TariffSchedule {
  const allowance = DEFAULT_ALLOWANCE[season][climateZone];
  const tier1End = allowance;
  const tier2End = Math.round(allowance * 1.5);

  return {
    version: '1405.1',
    effectiveFrom: '2026-03-21',
    effectiveTo: '2027-03-20',
    currency: 'IRR',
    dwellingType: 'residential',
    climateZone,
    season,
    monthlyAllowanceKwh: allowance,
    baseFixedRial: 150_000,
    tiers: [
      {
        id: 'tier_1_allowance',
        minKwhInclusive: 0,
        maxKwhInclusive: tier1End,
        rateRialPerKwh: 4_500,
      },
      {
        id: 'tier_2_moderate_excess',
        minKwhInclusive: tier1End + 1,
        maxKwhInclusive: tier2End,
        rateRialPerKwh: 12_000,
      },
      {
        id: 'tier_3_high_excess',
        minKwhInclusive: tier2End + 1,
        maxKwhInclusive: null,
        rateRialPerKwh: 24_000,
      },
    ],
  };
}