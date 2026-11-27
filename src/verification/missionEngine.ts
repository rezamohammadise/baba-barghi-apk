// src/verification/missionEngine.ts

export type MissionCategory =
  | 'unnecessary_appliances'
  | 'lighting'
  | 'cooler'
  | 'fridge'
  | 'standby'
  | 'family_challenge'
  | 'seven_day_challenge';

export type VerificationLevel =
  | 'self_report'
  | 'parent_approval'
  | 'measured_evidence'
  | 'automated_future';

export type MissionDifficulty = 'easy' | 'medium' | 'challenge';

export type MissionStatus =
  | 'not_started'
  | 'in_progress'
  | 'pending_parent'
  | 'verified'
  | 'rejected'
  | 'expired';

export interface MissionDefinition {
  id: string;
  category: MissionCategory;
  difficulty: MissionDifficulty;
  targetBehaviorOrDevice: string;
  verificationLevel: VerificationLevel;
  requiredEvidenceLabel: string;
  xpReward: number;
  greenLeafReward: number;
  title: string;
  story: string;
  instruction: string;
  measurementGuide: string;
  rewardRuleText: string;
  feedbackSuccess: string;
  icon: 'bulb' | 'power' | 'thermometer' | 'snow' | 'flash' | 'people' | 'trophy';
  stageLevel: number;
}

export interface MissionRuntimeState {
  missionId: string;
  status: MissionStatus;
  startedAtIso?: string;
  endedAtIso?: string;
  claimedCycleKey?: string; // جلوگیری از پاداش تکراری در یک بازه
  parentDecisionNote?: string;
  preReadingKwh?: number | null;
  postReadingKwh?: number | null;
  measuredDeltaKwh?: number | null;
  measurementKind?: 'observed_reduction' | 'estimated_only' | 'inconclusive';
}

export interface LedgerTransaction {
  id: string;
  createdAtIso: string;
  eventType:
    | 'mission_self_xp'
    | 'mission_parent_approved'
    | 'mission_measured_verified'
    | 'mission_rejected_no_reward';
  missionId: string;
  cycleKey: string;
  xpDelta: number;
  greenLeafDelta: number;
  note: string;
  isSimulated: boolean;
}

export const MISSIONS_CATALOG: MissionDefinition[] = [
  {
    id: 'm_lights_out',
    category: 'lighting',
    difficulty: 'easy',
    targetBehaviorOrDevice: 'چراغ‌های اتاق و فضاهای خالی',
    verificationLevel: 'self_report',
    requiredEvidenceLabel: 'اعلام انجام توسط کاربر (فقط XP محدود؛ بدون برگ سبز)',
    xpReward: 20,
    greenLeafReward: 0,
    title: 'چراغ‌های اتاق خالی را خاموش کن',
    story: 'بابا برقی می‌گوید: چراغی که کسی زیرش نیست، فقط خسته می‌شود!',
    instruction: 'هر بار که از اتاقی بیرون می‌روی، کلید چراغ اضافی را بزن و خاموش کن.',
    measurementGuide: 'در این سطح، انجام کار به‌صورت خوداظهاری ثبت می‌شود و معادل کاهش مصرف قطعی نیست.',
    rewardRuleText: 'خوداظهاری فقط ۲۰ XP می‌دهد و برگ سبز ندارد.',
    feedbackSuccess: 'عالی بود! ۲۰ XP خوداظهاری در دفترچه ثبت شد.',
    icon: 'bulb',
    stageLevel: 1,
  },
  {
    id: 'm_standby_off',
    category: 'standby',
    difficulty: 'easy',
    targetBehaviorOrDevice: 'شارژرها و تجهیزات در حالت آماده‌به‌کار',
    verificationLevel: 'parent_approval',
    requiredEvidenceLabel: 'تأیید والد در بخش خانواده (XP + پاداش رفتاری محدود برگ سبز)',
    xpReward: 30,
    greenLeafReward: 15,
    title: 'خداحافظی با برق آماده‌به‌کار',
    story: 'شارژر و چندراه‌یی روشن، وقتی کاری ندارند هم کمی برق می‌کشند.',
    instruction: 'وسایل غیرضروری که کارشان تمام شده را خاموش کن تا والد در بخش خانواده بررسی کند.',
    measurementGuide: 'پس از ثبت، والد وضعیت را تأیید یا رد می‌کند.',
    rewardRuleText: 'با تأیید والد: ۳۰ XP و ۱۵ برگ سبز رفتاری (در صورت رد شدن، ۰ امتیاز).',
    feedbackSuccess: 'در انتظار بررسی والد در بخش خانواده ثبت شد.',
    icon: 'power',
    stageLevel: 2,
  },
  {
    id: 'm_cooler_balance',
    category: 'cooler',
    difficulty: 'medium',
    targetBehaviorOrDevice: 'سیستم سرمایش / کولر',
    verificationLevel: 'measured_evidence',
    requiredEvidenceLabel: 'ثبت عدد کنتور قبل و بعد از بازه مأموریت',
    xpReward: 45,
    greenLeafReward: 50,
    title: 'تنظیم هوشمند سرمایش و سنجش کنتور',
    story: 'هوای خنک و دلپذیر عالی است؛ بیایید ببینیم تغییر عادت چقدر در کنتور دیده می‌شود!',
    instruction: 'ابتدا عدد کنتور را ثبت کن، سپس دمای کولر را در حد متعادل نگه دار و عدد بعدی کنتور را وارد کن.',
    measurementGuide: 'اختلاف بین دو قرائت کنتور محاسبه می‌شود؛ صرف انجام کار به تنهایی کاهش را اثبات نمی‌کند.',
    rewardRuleText: 'با ثبت شواهد کنتور و کاهش مشاهده‌شده: ۴۵ XP و ۵۰ برگ سبز.',
    feedbackSuccess: 'شواهد مأموریت بررسی و در دفتر کل ثبت شد.',
    icon: 'thermometer',
    stageLevel: 3,
  },
  {
    id: 'm_fridge_care',
    category: 'fridge',
    difficulty: 'easy',
    targetBehaviorOrDevice: 'یخچال و فریزر خانگی',
    verificationLevel: 'parent_approval',
    requiredEvidenceLabel: 'تأیید والد در بخش خانواده',
    xpReward: 25,
    greenLeafReward: 15,
    title: 'در یخچال را سریع ببند',
    story: 'در یخچال را باز نگه داشتن، هوای خنک را فراری می‌دهد.',
    instruction: 'قبل از باز کردن در یخچال تصمیم بگیر چه چیزی می‌خواهی و در را سریع ببند.',
    measurementGuide: 'بررسی رفتاری توسط والد در بخش خانواده.',
    rewardRuleText: 'با تأیید والد: ۲۵ XP و ۱۵ برگ سبز رفتاری.',
    feedbackSuccess: 'برای تأیید والد ارسال شد.',
    icon: 'snow',
    stageLevel: 4,
  },
  {
    id: 'm_unnecessary_dev',
    category: 'unnecessary_appliances',
    difficulty: 'medium',
    targetBehaviorOrDevice: 'تجهیزات برقی غیرضروری',
    verificationLevel: 'measured_evidence',
    requiredEvidenceLabel: 'ثبت دو قرائت کنتور با فاصله زمانی معتبر',
    xpReward: 40,
    greenLeafReward: 45,
    title: 'خاموش‌کردن تجهیزات غیرضروری',
    story: 'هر وسیله اضافه که بی‌جهت روشن بماند، مسیر برگ سبز را کندتر می‌کند.',
    instruction: 'تجهیزات غیرضروری را خاموش نگه دار و دو قرائت کنتور ثبت کن.',
    measurementGuide: 'مصرف بین دو قرائت با دوره مبنا مقایسه می‌شود.',
    rewardRuleText: 'با کاهش اندازه‌گیری‌شده معتبر: ۴۰ XP و ۴۵ برگ سبز.',
    feedbackSuccess: 'نتیجه در دفتر کل ثبت شد.',
    icon: 'flash',
    stageLevel: 2,
  },
  {
    id: 'm_family_team',
    category: 'family_challenge',
    difficulty: 'challenge',
    targetBehaviorOrDevice: 'هماهنگی اعضای خانواده',
    verificationLevel: 'parent_approval',
    requiredEvidenceLabel: 'تأیید هماهنگی خانوادگی توسط والد',
    xpReward: 50,
    greenLeafReward: 30,
    title: 'تیم کم‌مصرف خانواده',
    story: 'وقتی همه اعضای خانه هم‌دل شوند، برق خانه خیلی قشنگ‌تر می‌چرخد!',
    instruction: 'امشب برای کاهش مصرف هم‌زمان با اعضای خانواده هماهنگ شو و از والد تأیید بگیر.',
    measurementGuide: 'تأیید هماهنگی در بخش خانواده انجام می‌شود.',
    rewardRuleText: 'با تأیید والد: ۵۰ XP و ۳۰ برگ سبز خانوادگی.',
    feedbackSuccess: 'در انتظار تأیید والد ثبت شد.',
    icon: 'people',
    stageLevel: 5,
  },
  {
    id: 'm_seven_day_quest',
    category: 'seven_day_challenge',
    difficulty: 'challenge',
    targetBehaviorOrDevice: 'استمرار ۷ روزه با ثبت کنتور',
    verificationLevel: 'measured_evidence',
    requiredEvidenceLabel: 'ثبت قرائت کنتور در بازه چالش ۷ روزه',
    xpReward: 70,
    greenLeafReward: 80,
    title: 'ماجراجویی هفت‌روزه برق‌من',
    story: 'هفت روز همراهی قدم‌به‌قدم، عادت خوب را در خانه ماندگار می‌کند!',
    instruction: 'در طول چالش ۷ روزه قرائت کنتور را ثبت کن تا تغییر مصرف سنجیده شود.',
    measurementGuide: 'بر اساس قرائت‌های کنتور؛ در صورت ناکافی بودن داده، نتیجه نامشخص اعلام می‌شود.',
    rewardRuleText: 'با شواهد کنتور معتبر: ۷۰ XP و ۸۰ برگ سبز.',
    feedbackSuccess: 'وضعیت چالش ۷ روزه به‌روزرسانی شد.',
    icon: 'trophy',
    stageLevel: 5,
  },
];

export function getCycleKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeBalancesFromLedger(ledger: LedgerTransaction[]): {
  totalXp: number;
  totalGreenLeaves: number;
} {
  let totalXp = 0;
  let totalGreenLeaves = 0;
  for (const tx of ledger) {
    totalXp += Number.isFinite(tx.xpDelta) ? tx.xpDelta : 0;
    totalGreenLeaves += Number.isFinite(tx.greenLeafDelta) ? tx.greenLeafDelta : 0;
  }
  return {
    totalXp: Math.max(0, totalXp),
    totalGreenLeaves: Math.max(0, totalGreenLeaves),
  };
}

export function hasAlreadyClaimedInCycle(
  ledger: LedgerTransaction[],
  missionId: string,
  cycleKey: string
): boolean {
  return ledger.some(
    (tx) =>
      tx.missionId === missionId &&
      tx.cycleKey === cycleKey &&
      (tx.xpDelta > 0 || tx.greenLeafDelta > 0)
  );
}
export interface AdventureStage {
  id: string;
  level: number;
  title: string;
  subtitle: string;
  requiredXp: number;
  icon: 'home' | 'flash' | 'snow' | 'snow-outline' | 'shield-checkmark';
}

export const ADVENTURE_STAGES: AdventureStage[] = [
  {
    id: 'stage_1',
    level: 1,
    title: 'قهرمان خانه',
    subtitle: 'شروع عادت‌های خوب در اتاق‌ها',
    requiredXp: 0,
    icon: 'home',
  },
  {
    id: 'stage_2',
    level: 2,
    title: 'شکارچی مصرف اضافی',
    subtitle: 'خاموش کردن وسایل غیرضروری و آماده‌به‌کار',
    requiredXp: 40,
    icon: 'flash',
  },
  {
    id: 'stage_3',
    level: 3,
    title: 'استاد کولر',
    subtitle: 'تنظیم هوشمند سرمایش و سنجش کنتور',
    requiredXp: 90,
    icon: 'snow',
  },
  {
    id: 'stage_4',
    level: 4,
    title: 'نگهبان یخچال',
    subtitle: 'کاهش باز و بسته کردن بی‌جا',
    requiredXp: 140,
    icon: 'snow-outline',
  },
  {
    id: 'stage_5',
    level: 5,
    title: 'نجات‌دهنده انرژی',
    subtitle: 'هماهنگی خانواده و استمرار هفت‌روزه',
    requiredXp: 200,
    icon: 'shield-checkmark',
  },
];