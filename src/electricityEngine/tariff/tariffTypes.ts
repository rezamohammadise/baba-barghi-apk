export type ClimateZone = 'normal' | 'warm_1' | 'warm_2' | 'warm_3';
export type SeasonType = 'non_warm' | 'warm';
export type DwellingType = 'residential';

export interface TariffTier {
  id: string;
  minKwhInclusive: number;
  maxKwhInclusive: number | null;
  rateRialPerKwh: number;
}

export interface TariffSchedule {
  version: string;
  effectiveFrom: string; // YYYY-MM-DD
  effectiveTo: string;   // YYYY-MM-DD
  currency: 'IRR';
  dwellingType: DwellingType;
  climateZone: ClimateZone;
  season: SeasonType;
  monthlyAllowanceKwh: number;
  baseFixedRial: number;
  tiers: TariffTier[];
}