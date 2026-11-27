// src/campaign/rewardRules.ts

export interface MilestoneReward {
  id: string;
  requiredVerifiedMissions: number;
  title: string;
  type: 'badge' | 'bonus_xp' | 'final_prize';
  bonusXp: number;
  statusLabel: string;
  isPilotOrDemo: boolean;
}

export const REWARD_RULES = {
  campaignId: 'save_energy_10_v1',
  campaignTitle: '۱۰ مأموریت برای نجات انرژی',
  maxDailySelfReportXp: 40, // سقف XP روزانه برای خوداظهاری
  selfReportGreenLeaves: 0, // خوداظهاری هرگز برگ سبز نمی‌دهد
  parentApprovalGreenLeafCap: 25, // سقف برگ سبز برای تأیید رفتاری والد
  allowDuplicateMissionReward: false,
  autoDeductPreviousLeavesOnMiss: false, // هرگز برگ‌های قبلی خودکار کم نمی‌شوند
  finalPrizeRequiredVerifiedCount: 10,
  finalPrizeMinReductionPercent: 5, // حداقل ۵٪ کاهش مشاهده‌شده نسبت به مبنا برای احراز شرط مصرف
  finalPrizeTitle: '۱۰ گیگابایت اینترنت',
  finalPrizePilotStatus: 'جایزه پایلوت / در انتظار تأمین (دمو - بدون اتصال به اپراتور)',
};

export const CAMPAIGN_MILESTONES: MilestoneReward[] = [
  {
    id: 'ms_3',
    requiredVerifiedMissions: 3,
    title: 'نشان شکارچی انرژی',
    type: 'badge',
    bonusXp: 0,
    statusLabel: 'نشان درون‌برنامه‌ای',
    isPilotOrDemo: false,
  },
  {
    id: 'ms_5',
    requiredVerifiedMissions: 5,
    title: 'پاداش پیشرفت (+۵۰ XP اضافه)',
    type: 'bonus_xp',
    bonusXp: 50,
    statusLabel: 'امتیاز پیشرفت بازی',
    isPilotOrDemo: false,
  },
  {
    id: 'ms_7',
    requiredVerifiedMissions: 7,
    title: 'نشان قهرمان خانه',
    type: 'badge',
    bonusXp: 0,
    statusLabel: 'نشان درون‌برنامه‌ای',
    isPilotOrDemo: false,
  },
  {
    id: 'ms_10',
    requiredVerifiedMissions: 10,
    title: 'جایزه ۱۰ گیگابایت اینترنت',
    type: 'final_prize',
    bonusXp: 100,
    statusLabel: 'جایزه پایلوت / در انتظار تأمین',
    isPilotOrDemo: true,
  },
];

export type PenaltyEventType =
  | 'not_completed'
  | 'rejected_by_parent'
  | 'duplicate_attempt'
  | 'missed_day'
  | 'fraud_suspected';

export function getEducationalConsequence(event: PenaltyEventType): {
  title: string;
  message: string;
  leavesDeducted: 0;
  streakReset: boolean;
  campaignSuspended: boolean;
} {
  switch (event) {
    case 'not_completed':
      return {
        title: 'مأموریت تکمیل نشد',
        message: 'پاداشی برای این مرحله ثبت نشد؛ برگ‌های سبز قبلی شما محفوظ است.',
        leavesDeducted: 0,
        streakReset: false,
        campaignSuspended: false,
      };
    case 'rejected_by_parent':
      return {
        title: 'عدم تأیید والد',
        message: 'این مأموریت تأیید نشد و پاداشی تعلق نگرفت. می‌توانید دوباره با دقت انجام دهید.',
        leavesDeducted: 0,
        streakReset: false,
        campaignSuspended: false,
      };
    case 'duplicate_attempt':
      return {
        title: 'محدودیت تکرار پاداش',
        message: 'هر مأموریت فقط یک بار در این کمپین پاداش می‌دهد تا رقابت منصفانه بماند.',
        leavesDeducted: 0,
        streakReset: false,
        campaignSuspended: false,
      };
    case 'missed_day':
      return {
        title: 'وقفه در زنجیره روزانه',
        message: 'استریک روزانه از نو شروع می‌شود، اما برگ‌های سبز قبلی شما کم نمی‌شود.',
        leavesDeducted: 0,
        streakReset: true,
        campaignSuspended: false,
      };
    case 'fraud_suspected':
      return {
        title: 'بررسی شواهد نامعتبر',
        message:
          'به دلیل ثبت داده غیرمنطقی یا دست‌کاری‌شده، پاداش کمپین تا زمان بررسی معلق می‌شود. برگ‌های معتبر قبلی خودکار کسر نمی‌شوند.',
        leavesDeducted: 0,
        streakReset: false,
        campaignSuspended: true,
      };
  }
}