import { TariffSchedule } from '../tariff/tariffTypes';
import { calculateProgressiveRial } from './progressivePricing';

export type ConsumptionSource = 'manual' | 'bill_image_confirmed' | 'utility_api';

export interface BillEvaluationInput {
  kwh: number;
  billingDays?: number;
  source: ConsumptionSource;
  isOfficialBill?: boolean;
  schedule: TariffSchedule;
  estimatedReductionKwh?: number;
}

export interface BillEvaluationOutput {
  tariffVersion: string;
  source: ConsumptionSource;
  allowanceKwh: number;
  excessKwh: number;
  officialBillRial: number | null;
  estimatedBillRial: number;
  estimatedExcessCostRial: number;
  potentialSavingsRial: number;
}

export function evaluateBill(input: BillEvaluationInput): BillEvaluationOutput {
  const days = input.billingDays && input.billingDays > 0 ? input.billingDays : 30;
  const normalizedMonthlyKwh = Math.round((Math.max(0, input.kwh) * 30) / days);
  const allowanceKwh = input.schedule.monthlyAllowanceKwh;
  const excessKwh = Math.max(0, normalizedMonthlyKwh - allowanceKwh);

  const actualCalc = calculateProgressiveRial(normalizedMonthlyKwh, input.schedule.tiers);
  const allowanceCalc = calculateProgressiveRial(allowanceKwh, input.schedule.tiers);

  const estimatedBillRial = input.schedule.baseFixedRial + actualCalc.totalRial;
  const allowanceBillRial = input.schedule.baseFixedRial + allowanceCalc.totalRial;
  const estimatedExcessCostRial = Math.max(0, estimatedBillRial - allowanceBillRial);

  const reductionKwh = Math.max(0, Math.round(input.estimatedReductionKwh ?? 0));
  const reducedKwh = Math.max(0, normalizedMonthlyKwh - reductionKwh);
  const reducedCalc = calculateProgressiveRial(reducedKwh, input.schedule.tiers);
  const potentialSavingsRial = Math.max(0, actualCalc.totalRial - reducedCalc.totalRial);

  const officialBillRial =
    input.isOfficialBill && input.source === 'utility_api' ? estimatedBillRial : null;

  return {
    tariffVersion: input.schedule.version,
    source: input.source,
    allowanceKwh,
    excessKwh,
    officialBillRial,
    estimatedBillRial,
    estimatedExcessCostRial,
    potentialSavingsRial,
  };
}