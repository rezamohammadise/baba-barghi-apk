// src/babaBarghi/platformModels.ts

export type UserRole = 'parent_admin' | 'family_member';
export type DataTrustLevel = 'estimated' | 'recorded' | 'verified';

export interface FamilyMemberProfile {
  id: string;
  displayName: string;
  role: 'child' | 'teen' | 'adult_member';
  avatarKey: 'spark' | 'leaf' | 'sun' | 'shield';
  personalXp: number;
  personalGreenLeaves: number;
  completedMissionsCount: number;
  isDemoSample: boolean;
}

export interface FamilyAccountState {
  familyId: string;
  familyTitle: string;
  supervisorName: string;
  members: FamilyMemberProfile[];
  consecutiveGoodPeriods: number; // تعداد دوره‌های متوالی خوش‌مصرفی تأییدشده
  isDemoFamily: boolean;
}

export interface AdventureRealm {
  id: string;
  title: string;
  startStage: number;
  endStage: number | null; // null یعنی ادامه بی‌انتها
  themeTag: string;
}

export interface AdventureMapNode {
  stageNumber: number;
  realmId: string;
  realmTitle: string;
  title: string;
  missionSummary: string;
  goalLabel: string;
  xpReward: number;
  potentialGreenLeaves: number;
  verificationMethodLabel: string;
  rewardLabel: string;
  isChestNode: boolean;
  isDemoNode: boolean;
}

export const REALMS: AdventureRealm[] = [
  { id: 'r1', title: 'سرزمین اول: شروع قهرمانی', startStage: 1, endStage: 10, themeTag: 'عادت‌های پایه' },
  { id: 'r2', title: 'سرزمین دوم: قهرمان خانه', startStage: 11, endStage: 20, themeTag: 'مدیریت وسایل' },
  { id: 'r3', title: 'سرزمین سوم: خانواده سبز', startStage: 21, endStage: 30, themeTag: 'همدلی خانوادگی' },
  { id: 'r4', title: 'سرزمین چهارم: استاد انرژی', startStage: 31, endStage: 50, themeTag: 'کاهش پایدار' },
  { id: 'r5', title: 'سرزمین پنجم: آینده خورشیدی', startStage: 51, endStage: null, themeTag: 'مسیر بی‌پایان خورشیدی' },
];

export function resolveRealmForStage(stageNumber: number): AdventureRealm {
  const s = Math.max(1, Math.round(stageNumber));
  for (const r of REALMS) {
    if (r.endStage === null) {
      if (s >= r.startStage) return r;
    } else if (s >= r.startStage && s <= r.endStage) {
      return r;
    }
  }
  return REALMS[REALMS.length - 1];
}

/**
 * تولید پویا و بی‌انتهای ایستگاه‌های نقشه بر اساس تعداد مراحل نمایشی درخواستی (قابل توسعه)
 */
export function generateEndlessAdventureNodes(maxStageToGenerate = 55): AdventureMapNode[] {
  const count = Math.max(10, Math.min(200, Math.round(maxStageToGenerate)));
  const nodes: AdventureMapNode[] = [];

  const templates = [
    {
      title: 'خاموشی چراغ‌های اضافه',
      missionSummary: 'خاموش نگه داشتن روشنایی فضاهای خالی',
      goalLabel: 'کاهش اتلاف روشنایی',
      verificationMethodLabel: 'خوداظهاری (فقط XP) یا تأیید والد',
      rewardLabel: 'XP پیشرفت + برگ سبز در صورت تأیید',
    },
    {
      title: 'مهار مصرف آماده‌به‌کار',
      missionSummary: 'خاموش کردن وسایل بدون استفاده و چندراه‌یی‌ها',
      goalLabel: 'کاهش بار خاموش',
      verificationMethodLabel: 'تأیید والد در بخش خانواده',
      rewardLabel: 'XP + برگ سبز رفتاری',
    },
    {
      title: 'تنظیم دمای سرمایش و گرمایش',
      missionSummary: 'حفظ دمای متعادل و بستن مسیر تبادل هوا',
      goalLabel: 'کاهش بار اوج',
      verificationMethodLabel: 'ثبت قرائت کنتور قبل و بعد',
      rewardLabel: 'XP + برگ سبز شواهد معتبر',
    },
    {
      title: 'نگهبان یخچال و لوازم اصلی',
      missionSummary: 'کاهش زمان باز ماندن در یخچال و استفاده منظم',
      goalLabel: 'بهینه‌سازی مصرف روزانه',
      verificationMethodLabel: 'تأیید والد یا قرائت کنتور',
      rewardLabel: 'XP + برگ سبز',
    },
    {
      title: 'چالش جمعی خانواده',
      missionSummary: 'هماهنگی اعضای خانه برای کاهش مصرف دوره',
      goalLabel: 'رسیدن به هدف خانوادگی',
      verificationMethodLabel: 'تأیید سرپرست و مقایسه دوره',
      rewardLabel: 'نشان مرحله و برگ سبز',
    },
  ];

  for (let stage = 1; stage <= count; stage++) {
    const realm = resolveRealmForStage(stage);
    const tpl = templates[(stage - 1) % templates.length];
    const isChestNode = stage % 10 === 0;

    nodes.push({
      stageNumber: stage,
      realmId: realm.id,
      realmTitle: realm.title,
      title: isChestNode ? `صندوق ایستگاه ${stage}: ${tpl.title}` : `ایستگاه ${stage}: ${tpl.title}`,
      missionSummary: tpl.missionSummary,
      goalLabel: tpl.goalLabel,
      xpReward: 20 + (stage % 5) * 10,
      potentialGreenLeaves: stage % 2 === 0 ? 25 : 15,
      verificationMethodLabel: tpl.verificationMethodLabel,
      rewardLabel: isChestNode
        ? stage === 10
          ? 'شرایط بررسی بسته اینترنت ۱۰ گیگ (پایلوت / در انتظار تأمین)'
          : 'صندوق دستاورد ایستگاه (پیشنهادی / نیازمند تأمین حامی)'
        : tpl.rewardLabel,
      isChestNode,
      isDemoNode: stage > 10,
    });
  }

  return nodes;
}

export function calculateFamilyEfficiencyIndex(params: {
  currentPeriodKwh: number | null;
  baselinePeriodKwh: number | null;
  periodDays: number;
  activeMembers: number;
  trustLevel: DataTrustLevel;
}): {
  indexScore: number | null; // 0..100
  label: string;
  fairnessNote: string;
} {
  const { currentPeriodKwh, baselinePeriodKwh, periodDays, activeMembers, trustLevel } = params;

  if (
    currentPeriodKwh === null ||
    baselinePeriodKwh === null ||
    !Number.isFinite(currentPeriodKwh) ||
    !Number.isFinite(baselinePeriodKwh) ||
    baselinePeriodKwh <= 0 ||
    periodDays <= 0
  ) {
    return {
      indexScore: null,
      label: 'نامشخص (نیاز به داده دوره جاری و مبنا)',
      fairnessNote:
        'برای محاسبه شاخص خوش‌مصرفی، داده معتبر دوره جاری و دوره مبنا همراه با طول دوره لازم است.',
    };
  }

  const safeMembers = Math.max(1, activeMembers);
  const perMemberFactor = Math.min(1.25, Math.max(0.75, 3 / safeMembers));
  const ratio = (currentPeriodKwh / baselinePeriodKwh) * perMemberFactor;
  const rawScore = Math.round(Math.max(0, Math.min(100, (1.4 - ratio) * 100)));

  const trustTag =
    trustLevel === 'verified'
      ? 'مبتنی بر داده تأییدشده'
      : trustLevel === 'recorded'
      ? 'مبتنی بر داده ثبت‌شده'
      : 'برآورد تخمینی';

  return {
    indexScore: rawScore,
    label: `${rawScore} از ۱۰۰ (${trustTag})`,
    fairnessNote: `مقایسه با در نظر گرفتن ${periodDays} روز دوره، ${safeMembers} عضو خانوار و سطح داده (${trustTag}).`,
  };
}

export function evaluateSolarHeroPath(consecutiveGoodPeriods: number): {
  unlocked: boolean;
  periodsCompleted: number;
  periodsRequired: number;
  steps: { stepNumber: number; title: string; status: 'done' | 'current' | 'locked'; note: string }[];
  disclaimer: string;
} {
  const required = 3;
  const completed = Math.max(0, Math.round(consecutiveGoodPeriods));
  const unlocked = completed >= required;

  return {
    unlocked,
    periodsCompleted: completed,
    periodsRequired: required,
    steps: [
      {
        stepNumber: 1,
        title: 'ارزیابی سابقه خوش‌مصرفی',
        status: completed >= 1 ? 'done' : 'current',
        note: 'بررسی ۳ دوره متوالی خوش‌مصرفی تأییدشده',
      },
      {
        stepNumber: 2,
        title: 'تکمیل اطلاعات اولیه خانه',
        status: unlocked ? 'current' : 'locked',
        note: 'ثبت مشخصات عمومی ساختمان و زیرساخت',
      },
      {
        stepNumber: 3,
        title: 'بررسی مالکیت یا مجوز محل نصب',
        status: 'locked',
        note: 'تطبیق وضعیت مالکیت یا موافقت بهره‌بردار',
      },
      {
        stepNumber: 4,
        title: 'ارزیابی فنی امکان نصب پنل',
        status: 'locked',
        note: 'بررسی فضای مناسب و شرایط فنی (نیازمند ارزیابی متخصص)',
      },
      {
        stepNumber: 5,
        title: 'نمایش پیشنهادهای نصب یا خرید اقساطی',
        status: 'locked',
        note: 'مشاهده گزینه‌های پیشنهادی در صورت وجود طرح و تأمین‌کننده',
      },
      {
        stepNumber: 6,
        title: 'معرفی به شرکت همکار یا مسیر فروش برق',
        status: 'locked',
        note: 'صرفاً پس از وجود قرارداد رسمی و ضوابط معتبر قابل فعال‌سازی است',
      },
    ],
    disclaimer:
      'مسیر قهرمان خورشیدی و فرصت‌های ویژه من در این نسخه صرفاً راهنما و پیش‌نمایش هستند؛ هیچ وعده قطعی برای نصب رایگان، وام یا درآمد تضمین‌شده وجود ندارد.',
  };
}