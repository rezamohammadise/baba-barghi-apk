export type GreenScoreStage = 'app_points' | 'verified_credit' | 'partner_eligible';

export interface GreenScoreResult {
  stage: GreenScoreStage;
  points: number;
  verifiedReductionKwh: number;
  eligibleForProgramCheck: boolean;
  disclaimer: string;
}

export function calculateGreenScore(params: {
  allowanceKwh: number;
  currentKwh: number;
  previousVerifiedKwh: number | null;
  isVerifiedSource: boolean;
}): GreenScoreResult {
  const savedVsAllowance = Math.max(0, params.allowanceKwh - params.currentKwh);
  const savedVsPrevious =
    params.previousVerifiedKwh !== null
      ? Math.max(0, params.previousVerifiedKwh - params.currentKwh)
      : 0;

  const verifiedReductionKwh = params.isVerifiedSource
    ? Math.max(savedVsAllowance, savedVsPrevious)
    : 0;

  const points = params.isVerifiedSource
    ? verifiedReductionKwh * 10
    : Math.round(savedVsAllowance * 2);

  const stage: GreenScoreStage = !params.isVerifiedSource
    ? 'app_points'
    : points >= 1000
    ? 'partner_eligible'
    : 'verified_credit';

  return {
    stage,
    points,
    verifiedReductionKwh,
    eligibleForProgramCheck: stage === 'partner_eligible',
    disclaimer:
      'برگ سبز در مرحله اول امتیاز درون‌برنامه‌ای است و بهره‌مندی از مشوق‌ها یا برنامه‌های انرژی نیازمند تأیید داده و ضوابط برنامه مربوطه است.',
  };
}