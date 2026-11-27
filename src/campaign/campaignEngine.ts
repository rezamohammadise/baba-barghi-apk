// src/campaign/campaignEngine.ts
import {
  CAMPAIGN_MILESTONES,
  REWARD_RULES,
  getEducationalConsequence,
} from './rewardRules';
import {
  CampaignConsumptionReport,
  calculateApplianceSavingsKwh,
} from './consumptionEngine';

export type VerificationMethod = 'self_report' | 'parent_approval' | 'meter_evidence';
export type MissionDifficulty = 'آسان' | 'متوسط' | 'چالشی';
export type MissionStatus =
  | 'not_started'
  | 'in_progress'
  | 'pending_parent'
  | 'verified'
  | 'rejected'
  | 'suspended';

export interface CampaignMission {
  id: string;
  step: number; // 1..10
  title: string;
  story: string;
  actionDescription: string;
  relatedDevice: string;
  difficulty: MissionDifficulty;
  durationRequired: string;
  verificationMethod: VerificationMethod;
  deviceWatts: number | null;
  hoursBefore: number | null;
  hoursAfter: number | null;
  estimatedSavingsKwh: number | null;
  xpReward: number;
  greenLeafReward: number;
  rewardCondition: string;
  failureConsequence: string;
  icon:
    | 'bulb'
    | 'tv'
    | 'power'
    | 'snow'
    | 'snow-outline'
    | 'sunny'
    | 'moon'
    | 'water'
    | 'flash-off'
    | 'people';
}

export interface MissionProgressRecord {
  missionId: string;
  status: MissionStatus;
  completedAtIso?: string;
  verifiedAtIso?: string;
  measuredSavingsKwh: number | null;
  awardedXp: number;
  awardedLeaves: number;
  lastFeedbackMessage?: string;
}

export interface CampaignLedgerEntry {
  id: string;
  timestampIso: string;
  missionId: string;
  action:
    | 'self_report_xp'
    | 'parent_approved'
    | 'meter_verified'
    | 'milestone_bonus'
    | 'rejected_no_reward'
    | 'duplicate_blocked'
    | 'fraud_suspended';
  xpDelta: number;
  leafDelta: number;
  note: string;
  isDemo: boolean;
}

export interface FinalPrizeEligibility {
  eligible: boolean;
  verifiedMissionsCount: number;
  requiredMissionsCount: number;
  consumptionConditionMet: boolean;
  prizeTitle: string;
  pilotStatusLabel: string;
  reasonText: string;
}

const RAW_MISSIONS: Omit<CampaignMission, 'estimatedSavingsKwh'>[] = [
  {
    id: 'm01_lights',
    step: 1,
    title: 'شکارچی چراغ‌ها',
    story: 'در خانه چراغ‌های اتاق‌های خالی بی‌صدا برق را می‌خورند!',
    actionDescription: 'در طول امروز چراغ‌های اتاق‌ها و راهروهای بدون استفاده را خاموش نگه دار.',
    relatedDevice: 'روشنایی و لامپ‌های خانه',
    difficulty: 'آسان',
    durationRequired: '۱ روز',
    verificationMethod: 'self_report',
    deviceWatts: 100,
    hoursBefore: 5,
    hoursAfter: 2,
    xpReward: 20,
    greenLeafReward: 0,
    rewardCondition: 'اعلام انجام مأموریت (سطح خوداظهاری: فقط XP، بدون برگ سبز)',
    failureConsequence: 'عدم دریافت XP این مرحله (برگ‌های قبلی کم نمی‌شوند).',
    icon: 'bulb',
  },
  {
    id: 'm02_tv',
    step: 2,
    title: 'قهرمان تلویزیون',
    story: 'تلویزیونی که فقط صدای پس‌زمینه است، انرژی خانه را هدر می‌دهد.',
    actionDescription: 'وقتی کسی تلویزیون تماشا نمی‌کند، آن را به جای حالت آماده، کامل خاموش کن.',
    relatedDevice: 'تلویزیون و گیرنده دیجیتال',
    difficulty: 'آسان',
    durationRequired: '۲ ساعت کاهش روزانه',
    verificationMethod: 'parent_approval',
    deviceWatts: 150,
    hoursBefore: 5,
    hoursAfter: 3,
    xpReward: 30,
    greenLeafReward: 15,
    rewardCondition: 'ثبت توسط عضو خانواده و تأیید والد در بخش خانواده',
    failureConsequence: 'در صورت رد یا انجام ندادن، XP و برگ سبز این مرحله ثبت نمی‌شود.',
    icon: 'tv',
  },
  {
    id: 'm03_standby',
    step: 3,
    title: 'دشمن مصرف آماده‌به‌کار',
    story: 'شارژرها و چندراه‌یی‌های روشن در حالت Standby هم برق مصرف می‌کنند.',
    actionDescription: 'کلید چندراه‌یی میز کار/تلویزیون و شارژرهای بدون استفاده را خاموش کن.',
    relatedDevice: 'چندراه‌یی، شارژر و مودم جانبی',
    difficulty: 'آسان',
    durationRequired: '۱ شبانه‌روز',
    verificationMethod: 'parent_approval',
    deviceWatts: 40,
    hoursBefore: 12,
    hoursAfter: 2,
    xpReward: 30,
    greenLeafReward: 15,
    rewardCondition: 'بررسی و تأیید والد در بخش خانواده',
    failureConsequence: 'بدون تأیید والد، پاداشی صادر نمی‌شود.',
    icon: 'power',
  },
  {
    id: 'm04_cooler',
    step: 4,
    title: 'استاد کولر',
    story: 'کولر پرمصرف‌ترین قهرمان یا دشمن قبض برق خانه است!',
    actionDescription:
      'دمای کولر را متعادل تنظیم کن، درهای اتاق را ببند و کارکرد آن را ۲ ساعت در روز کمتر کن.',
    relatedDevice: 'کولر گازی یا کولر آبی',
    difficulty: 'چالشی',
    durationRequired: '۲ ساعت کاهش کارکرد',
    verificationMethod: 'meter_evidence',
    deviceWatts: 1500,
    hoursBefore: 8,
    hoursAfter: 6,
    xpReward: 50,
    greenLeafReward: 50,
    rewardCondition: 'ثبت قرائت کنتور قبل و بعد از مأموریت و مشاهده کاهش مصرف',
    failureConsequence: 'بدون شواهد کنتور معتبر، برگ سبز صادر نمی‌شود.',
    icon: 'snow',
  },
  {
    id: 'm05_fridge',
    step: 5,
    title: 'نگهبان یخچال',
    story: 'هر بار باز ماندن طولانی درِ یخچال، موتور آن را مجبور به کار اضافه می‌کند.',
    actionDescription: 'قبل از باز کردن در یخچال انتخاب کن چه می‌خواهی و در را سریع ببند.',
    relatedDevice: 'یخچال و فریزر',
    difficulty: 'آسان',
    durationRequired: '۱ روز',
    verificationMethod: 'parent_approval',
    deviceWatts: 200,
    hoursBefore: 4,
    hoursAfter: 2,
    xpReward: 25,
    greenLeafReward: 15,
    rewardCondition: 'تأیید والد در بخش خانواده',
    failureConsequence: 'عدم دریافت امتیاز این مرحله.',
    icon: 'snow-outline',
  },
  {
    id: 'm06_daylight',
    step: 6,
    title: 'قهرمان روشنایی طبیعی',
    story: 'نور خورشید رایگان و پرانرژی‌ترین چراغ دنیاست!',
    actionDescription: 'در ساعات روز پرده‌ها را کنار بزن و تا غروب لامپ‌ها را خاموش نگه دار.',
    relatedDevice: 'لامپ‌های پذیرایی و اتاق‌ها',
    difficulty: 'آسان',
    durationRequired: '۶ ساعت در روز',
    verificationMethod: 'self_report',
    deviceWatts: 120,
    hoursBefore: 6,
    hoursAfter: 0,
    xpReward: 20,
    greenLeafReward: 0,
    rewardCondition: 'خوداظهاری کاربر (فقط XP پیشرفت)',
    failureConsequence: 'عدم دریافت XP روزانه.',
    icon: 'sunny',
  },
  {
    id: 'm07_night_peak',
    step: 7,
    title: 'مدیر مصرف شبانه',
    story: 'ساعات اوج مصرف شبانه بیشترین فشار را به شبکه برق وارد می‌کند.',
    actionDescription:
      'استفاده از اتو، جاروبرقی و وسایل پرمصرف را از ساعات اوج شبانه به ساعات کم‌بار منتقل کن.',
    relatedDevice: 'اتو، جاروبرقی و وسایل پرمصرف',
    difficulty: 'متوسط',
    durationRequired: '۱ شب',
    verificationMethod: 'parent_approval',
    deviceWatts: 1200,
    hoursBefore: 1,
    hoursAfter: 0,
    xpReward: 35,
    greenLeafReward: 20,
    rewardCondition: 'تأیید جابه‌جایی زمان مصرف توسط والد',
    failureConsequence: 'عدم دریافت برگ سبز این مرحله.',
    icon: 'moon',
  },
  {
    id: 'm08_washer',
    step: 8,
    title: 'چالش لباس‌شویی',
    story: 'شستشو با ظرفیت کامل و برنامه اقتصادی یعنی انرژی کمتر و نتیجه یکسان.',
    actionDescription: 'لباس‌شویی را فقط با ظرفیت کامل و برنامه شستشوی اقتصادی روشن کن.',
    relatedDevice: 'ماشین لباس‌شویی',
    difficulty: 'متوسط',
    durationRequired: '۱ نوبت شستشو',
    verificationMethod: 'parent_approval',
    deviceWatts: 1000,
    hoursBefore: 2,
    hoursAfter: 1,
    xpReward: 35,
    greenLeafReward: 20,
    rewardCondition: 'تأیید والد در بخش خانواده',
    failureConsequence: 'عدم دریافت پاداش مرحله.',
    icon: 'water',
  },
  {
    id: 'm09_zero_waste',
    step: 9,
    title: 'روز بدون مصرف اضافی',
    story: 'یک روز کامل کنترل هوشمندانه تمام وسایل برقی خانه!',
    actionDescription:
      'قرائت کنتور صبح و شب را ثبت کن و مصرف روز را نسبت به میانگین مبنا کاهش بده.',
    relatedDevice: 'کل مصرف برق خانوار',
    difficulty: 'چالشی',
    durationRequired: '۲۴ ساعت',
    verificationMethod: 'meter_evidence',
    deviceWatts: null,
    hoursBefore: null,
    hoursAfter: null,
    xpReward: 60,
    greenLeafReward: 60,
    rewardCondition: 'ثبت دو قرائت کنتور معتبر و ثبت کاهش مشاهده‌شده',
    failureConsequence: 'در صورت نبود کاهش مشاهده‌شده، برگ سبز تعلق نمی‌گیرد.',
    icon: 'flash-off',
  },
  {
    id: 'm10_family_hero',
    step: 10,
    title: 'قهرمان خانواده',
    story: 'پیروزی واقعی زمانی است که همه اعضای خانه با هم برق کمتری مصرف کنند.',
    actionDescription:
      'برنامه صرفه‌جویی هفتگی خانواده را با مشارکت والدین اجرا کن و قرائت نهایی کنتور را ثبت نما.',
    relatedDevice: 'مشارکت کل خانواده و کنتور',
    difficulty: 'چالشی',
    durationRequired: 'مرحله نهایی کمپین',
    verificationMethod: 'meter_evidence',
    deviceWatts: null,
    hoursBefore: null,
    hoursAfter: null,
    xpReward: 80,
    greenLeafReward: 80,
    rewardCondition: 'تکمیل مأموریت‌های قبلی + تأیید قرائت کنتور نهایی',
    failureConsequence: 'بدون تکمیل شرط مصرف و ۱۰ مأموریت معتبر، جایزه نهایی باز نمی‌شود.',
    icon: 'people',
  },
];

export const TEN_CAMPAIGN_MISSIONS: CampaignMission[] = RAW_MISSIONS.map((m) => ({
  ...m,
  estimatedSavingsKwh: calculateApplianceSavingsKwh(
    m.deviceWatts,
    m.hoursBefore,
    m.hoursAfter
  ),
}));

export function evaluateCampaignEligibility(
  progressMap: Record<string, MissionProgressRecord>,
  consumptionReport: CampaignConsumptionReport,
  suspended: boolean
): FinalPrizeEligibility {
  const verifiedCount = TEN_CAMPAIGN_MISSIONS.filter(
    (m) => progressMap[m.id]?.status === 'verified'
  ).length;

  const consumptionConditionMet =
    consumptionReport.hasValidObservedData &&
    consumptionReport.changePercent !== null &&
    consumptionReport.changePercent <= -REWARD_RULES.finalPrizeMinReductionPercent;

  const eligible =
    !suspended &&
    verifiedCount >= REWARD_RULES.finalPrizeRequiredVerifiedCount &&
    consumptionConditionMet;

  let reasonText = '';
  if (suspended) {
    reasonText = 'پاداش کمپین به دلیل بررسی شواهد نامعتبر موقتاً معلق است.';
  } else if (verifiedCount < REWARD_RULES.finalPrizeRequiredVerifiedCount) {
    reasonText = `${verifiedCount} از ${REWARD_RULES.finalPrizeRequiredVerifiedCount} مأموریت معتبر تکمیل شده است.`;
  } else if (!consumptionConditionMet) {
    reasonText = `۱۰ مأموریت تکمیل شد، اما حداقل ${REWARD_RULES.finalPrizeMinReductionPercent}٪ کاهش مصرف مشاهده‌شده در کنتور هنوز احراز نشده است.`;
  } else {
    reasonText =
      'شرایط کمپین احراز شد! وضعیت جایزه: جایزه پایلوت / در انتظار تأمین (دمو).';
  }

  return {
    eligible,
    verifiedMissionsCount: verifiedCount,
    requiredMissionsCount: REWARD_RULES.finalPrizeRequiredVerifiedCount,
    consumptionConditionMet,
    prizeTitle: REWARD_RULES.finalPrizeTitle,
    pilotStatusLabel: REWARD_RULES.finalPrizePilotStatus,
    reasonText,
  };
}

export function processMissionSubmission(params: {
  mission: CampaignMission;
  currentProgress?: MissionProgressRecord;
  ledger: CampaignLedgerEntry[];
  observedReductionKwh: number | null;
  suspiciousFlag?: boolean;
}): {
  nextRecord: MissionProgressRecord;
  newLedgerEntry: CampaignLedgerEntry | null;
  feedbackTitle: string;
  feedbackMessage: string;
} {
  const { mission, currentProgress, ledger, observedReductionKwh, suspiciousFlag } = params;
  const nowIso = new Date().toISOString();

  // ۱. بررسی جعل شواهد
  if (suspiciousFlag) {
    const penalty = getEducationalConsequence('fraud_suspected');
    return {
      nextRecord: {
        missionId: mission.id,
        status: 'suspended',
        measuredSavingsKwh: null,
        awardedXp: 0,
        awardedLeaves: 0,
        lastFeedbackMessage: penalty.message,
      },
      newLedgerEntry: {
        id: `led_${Date.now()}_fraud`,
        timestampIso: nowIso,
        missionId: mission.id,
        action: 'fraud_suspended',
        xpDelta: 0,
        leafDelta: 0,
        note: `تعلیق بررسی برای «${mission.title}»`,
        isDemo: false,
      },
      feedbackTitle: penalty.title,
      feedbackMessage: penalty.message,
    };
  }

  // ۲. جلوگیری از دریافت تکراری پاداش
  const alreadyRewarded =
    currentProgress?.status === 'verified' ||
    ledger.some(
      (e) =>
        e.missionId === mission.id && (e.xpDelta > 0 || e.leafDelta > 0)
    );

  if (alreadyRewarded) {
    const dup = getEducationalConsequence('duplicate_attempt');
    return {
      nextRecord: currentProgress!,
      newLedgerEntry: {
        id: `led_${Date.now()}_dup`,
        timestampIso: nowIso,
        missionId: mission.id,
        action: 'duplicate_blocked',
        xpDelta: 0,
        leafDelta: 0,
        note: `جلوگیری از پاداش تکراری «${mission.title}»`,
        isDemo: false,
      },
      feedbackTitle: dup.title,
      feedbackMessage: dup.message,
    };
  }

  // ۳. سطح خوداظهاری: فقط XP محدود و بدون برگ سبز
  if (mission.verificationMethod === 'self_report') {
    const xp = Math.min(mission.xpReward, REWARD_RULES.maxDailySelfReportXp);
    return {
      nextRecord: {
        missionId: mission.id,
        status: 'verified',
        completedAtIso: nowIso,
        verifiedAtIso: nowIso,
        measuredSavingsKwh: null,
        awardedXp: xp,
        awardedLeaves: REWARD_RULES.selfReportGreenLeaves,
        lastFeedbackMessage: 'ثبت خوداظهاری انجام شد (فقط XP؛ برگ سبز صادر نشد).',
      },
      newLedgerEntry: {
        id: `led_${Date.now()}_self`,
        timestampIso: nowIso,
        missionId: mission.id,
        action: 'self_report_xp',
        xpDelta: xp,
        leafDelta: 0,
        note: `خوداظهاری «${mission.title}» (+${xp} XP، ۰ برگ سبز)`,
        isDemo: false,
      },
      feedbackTitle: 'خوداظهاری ثبت شد',
      feedbackMessage: `${xp} XP دریافت کردید. برای دریافت برگ سبز، مأموریت‌های دارای تأیید والد یا کنتور را انجام دهید.`,
    };
  }

  // ۴. سطح تأیید والد: انتقال به وضعیت در انتظار تأیید
  if (mission.verificationMethod === 'parent_approval') {
    return {
      nextRecord: {
        missionId: mission.id,
        status: 'pending_parent',
        completedAtIso: nowIso,
        measuredSavingsKwh: null,
        awardedXp: 0,
        awardedLeaves: 0,
        lastFeedbackMessage: 'در انتظار تأیید والد در بخش خانواده.',
      },
      newLedgerEntry: null,
      feedbackTitle: 'ارسال برای تأیید والد',
      feedbackMessage:
        'انجام مأموریت ثبت شد. پس از تأیید والد در بخش خانواده، XP و برگ سبز صادر می‌شود.',
    };
  }

  // ۵. سطح شواهد کنتور
  if (observedReductionKwh === null || observedReductionKwh <= 0) {
    return {
      nextRecord: {
        missionId: mission.id,
        status: 'in_progress',
        completedAtIso: nowIso,
        measuredSavingsKwh: null,
        awardedXp: 0,
        awardedLeaves: 0,
        lastFeedbackMessage: 'نیاز به ثبت قرائت قبل و بعد کنتور با کاهش مصرف مشاهده‌شده.',
      },
      newLedgerEntry: null,
      feedbackTitle: 'شواهد کنتور کافی نیست',
      feedbackMessage:
        'ابتدا قرائت قبل و بعد کنتور را ثبت کنید تا کاهش مصرف مشاهده‌شده محاسبه شود.',
    };
  }

  return {
    nextRecord: {
      missionId: mission.id,
      status: 'verified',
      completedAtIso: nowIso,
      verifiedAtIso: nowIso,
      measuredSavingsKwh: observedReductionKwh,
      awardedXp: mission.xpReward,
      awardedLeaves: mission.greenLeafReward,
      lastFeedbackMessage: `تأیید شد با ${observedReductionKwh} kWh کاهش مشاهده‌شده.`,
    },
    newLedgerEntry: {
      id: `led_${Date.now()}_meter`,
      timestampIso: nowIso,
      missionId: mission.id,
      action: 'meter_verified',
      xpDelta: mission.xpReward,
      leafDelta: mission.greenLeafReward,
      note: `تأیید شواهد کنتور «${mission.title}» (+${mission.xpReward} XP، +${mission.greenLeafReward} برگ سبز)`,
      isDemo: false,
    },
    feedbackTitle: 'تأیید با شواهد کنتور',
    feedbackMessage: `${mission.xpReward} XP و ${mission.greenLeafReward} برگ سبز به دفتر کل اضافه شد.`,
  };
}

export function processParentApproval(params: {
  mission: CampaignMission;
  approve: boolean;
  ledger: CampaignLedgerEntry[];
}): {
  nextRecord: MissionProgressRecord;
  newLedgerEntry: CampaignLedgerEntry;
  feedbackTitle: string;
  feedbackMessage: string;
} {
  const { mission, approve, ledger } = params;
  const nowIso = new Date().toISOString();

  if (!approve) {
    const rej = getEducationalConsequence('rejected_by_parent');
    return {
      nextRecord: {
        missionId: mission.id,
        status: 'rejected',
        measuredSavingsKwh: null,
        awardedXp: 0,
        awardedLeaves: 0,
        lastFeedbackMessage: rej.message,
      },
      newLedgerEntry: {
        id: `led_${Date.now()}_rej`,
        timestampIso: nowIso,
        missionId: mission.id,
        action: 'rejected_no_reward',
        xpDelta: 0,
        leafDelta: 0,
        note: `رد توسط والد: «${mission.title}»`,
        isDemo: false,
      },
      feedbackTitle: rej.title,
      feedbackMessage: rej.message,
    };
  }

  const already = ledger.some(
    (e) => e.missionId === mission.id && (e.xpDelta > 0 || e.leafDelta > 0)
  );
  if (already) {
    const dup = getEducationalConsequence('duplicate_attempt');
    return {
      nextRecord: {
        missionId: mission.id,
        status: 'verified',
        verifiedAtIso: nowIso,
        measuredSavingsKwh: null,
        awardedXp: mission.xpReward,
        awardedLeaves: Math.min(
          mission.greenLeafReward,
          REWARD_RULES.parentApprovalGreenLeafCap
        ),
        lastFeedbackMessage: dup.message,
      },
      newLedgerEntry: {
        id: `led_${Date.now()}_dup2`,
        timestampIso: nowIso,
        missionId: mission.id,
        action: 'duplicate_blocked',
        xpDelta: 0,
        leafDelta: 0,
        note: `جلوگیری از تأیید تکراری «${mission.title}»`,
        isDemo: false,
      },
      feedbackTitle: dup.title,
      feedbackMessage: dup.message,
    };
  }

  const cappedLeaves = Math.min(
    mission.greenLeafReward,
    REWARD_RULES.parentApprovalGreenLeafCap
  );

  return {
    nextRecord: {
      missionId: mission.id,
      status: 'verified',
      completedAtIso: nowIso,
      verifiedAtIso: nowIso,
      measuredSavingsKwh: null,
      awardedXp: mission.xpReward,
      awardedLeaves: cappedLeaves,
      lastFeedbackMessage: 'تأیید والد ثبت شد.',
    },
    newLedgerEntry: {
      id: `led_${Date.now()}_par`,
      timestampIso: nowIso,
      missionId: mission.id,
      action: 'parent_approved',
      xpDelta: mission.xpReward,
      leafDelta: cappedLeaves,
      note: `تأیید والد برای «${mission.title}» (+${mission.xpReward} XP، +${cappedLeaves} برگ سبز)`,
      isDemo: false,
    },
    feedbackTitle: 'تأیید والد انجام شد',
    feedbackMessage: `${mission.xpReward} XP و ${cappedLeaves} برگ سبز صادر شد.`,
  };
}

export interface EndOfChallengeReport {
  baselinePeriodKwh: number | null;
  newPeriodKwh: number | null;
  changeKwh: number | null;
  changePercent: number | null;
  completedMissionsCount: number;
  verifiedMissionsCount: number;
  totalEstimatedSavingsKwh: number;
  totalObservedSavingsKwh: number | null;
  unlockedMilestones: string[];
  finalPrizeStatus: string;
  isDemoReportLabel: string;
}

export function buildEndOfChallengeReport(
  progressMap: Record<string, MissionProgressRecord>,
  consumptionReport: CampaignConsumptionReport,
  eligibility: FinalPrizeEligibility
): EndOfChallengeReport {
  let completedMissionsCount = 0;
  let verifiedMissionsCount = 0;
  let totalEstimatedSavingsKwh = 0;

  for (const m of TEN_CAMPAIGN_MISSIONS) {
    const rec = progressMap[m.id];
    if (!rec) continue;
    if (rec.status === 'verified' || rec.status === 'pending_parent') {
      completedMissionsCount += 1;
    }
    if (rec.status === 'verified') {
      verifiedMissionsCount += 1;
      if (m.estimatedSavingsKwh !== null) {
        totalEstimatedSavingsKwh += m.estimatedSavingsKwh;
      }
    }
  }

  const unlockedMilestones = CAMPAIGN_MILESTONES.filter(
    (ms) => verifiedMissionsCount >= ms.requiredVerifiedMissions
  ).map((ms) => `${ms.title} (${ms.statusLabel})`);

  return {
    baselinePeriodKwh: consumptionReport.baselinePeriodKwh,
    newPeriodKwh: consumptionReport.newPeriodKwh,
    changeKwh: consumptionReport.changeKwh,
    changePercent: consumptionReport.changePercent,
    completedMissionsCount,
    verifiedMissionsCount,
    totalEstimatedSavingsKwh: Number(totalEstimatedSavingsKwh.toFixed(2)),
    totalObservedSavingsKwh: consumptionReport.hasValidObservedData
      ? consumptionReport.observedReductionKwh
      : null,
    unlockedMilestones,
    finalPrizeStatus: eligibility.pilotStatusLabel,
    isDemoReportLabel: 'گزارش پایلوت / دمو — داده‌های کنتور و مبنا بر اساس ورودی کاربر است',
  };
}