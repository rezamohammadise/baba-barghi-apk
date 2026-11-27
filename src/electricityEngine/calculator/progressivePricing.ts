import { TariffTier } from '../tariff/tariffTypes';

export interface TierBreakdownItem {
  tierId: string;
  kwhInTier: number;
  rateRialPerKwh: number;
  amountRial: number;
}

// محاسبه کاملاً با عدد صحیح (ریال) برای جلوگیری از خطاهای اعشاری JS
export function calculateProgressiveRial(
  totalKwh: number,
  tiers: TariffTier[]
): { totalRial: number; breakdown: TierBreakdownItem[] } {
  const kwh = Math.max(0, Math.round(totalKwh));
  let totalRial = 0;
  const breakdown: TierBreakdownItem[] = [];

  for (const tier of tiers) {
    if (kwh < tier.minKwhInclusive) {
      breakdown.push({
        tierId: tier.id,
        kwhInTier: 0,
        rateRialPerKwh: tier.rateRialPerKwh,
        amountRial: 0,
      });
      continue;
    }

    const upper = tier.maxKwhInclusive === null ? kwh : Math.min(kwh, tier.maxKwhInclusive);
    const kwhInTier = Math.max(0, upper - tier.minKwhInclusive + 1);
    const amountRial = kwhInTier * tier.rateRialPerKwh;
    totalRial += amountRial;

    breakdown.push({
      tierId: tier.id,
      kwhInTier,
      rateRialPerKwh: tier.rateRialPerKwh,
      amountRial,
    });
  }

  return { totalRial, breakdown };
}