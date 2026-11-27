// src/game/gameEngine.ts

export interface AdventureStage {
  id: string;
  level: number;
  title: string;
  subtitle: string;
  requiredPoints: number;
  icon: 'home' | 'flash' | 'snow' | 'snow-outline' | 'shield-checkmark';
}

export interface PlayMission {
  id: string;
  stageLevel: number;
  title: string;
  story: string;
  actionText: string;
  durationLabel: string;
  leafReward: number;
  xpReward: number;
  icon: 'bulb' | 'power' | 'thermometer' | 'snow' | 'people' | 'trophy';
}

export interface FamilyMemberProgress {
  id: string;
  name: string;
  roleLabel: string;
  completedMissions: number;
  leavesEarned: number;
  isDemo: boolean;
}

export type PlayerRankTitle =
  | 'تازه‌کار انرژی'
  | 'قهرمان خانه'
  | 'استاد صرفه‌جویی'
  | 'نگهبان انرژی';

export const ADVENTURE_STAGES: AdventureStage[] = [
  {
    id: 'stage_1',
    level: 1,
    title: 'قهرمان خانه',
    subtitle: 'شروع عادت‌های خوب در اتاق‌ها',
    requiredPoints: 0,
    icon: 'home',
  },
  {
    id: 'stage_2',
    level: 2,
    title: 'شکارچی مصرف اضافی',
    subtitle: 'خاموش کردن چراغ‌ها و وسایل اضافه',
    requiredPoints: 80,
    icon: 'flash',
  },
  {
    id: 'stage_3',
    level: 3,
    title: 'استاد کولر',
    subtitle: 'تنظیم هوشمند سرمایش و زمان‌بندی',
    requiredPoints: 180,
    icon: 'snow',
  },
  {
    id: 'stage_4',
    level: 4,
    title: 'نگهبان یخچال',
    subtitle: 'کاهش باز و بسته کردن بی‌جا و اتلاف',
    requiredPoints: 300,
    icon: 'snow-outline',
  },
  {
    id: 'stage_5',
    level: 5,
    title: 'نجات‌دهنده انرژی',
    subtitle: 'هماهنگی خانواده و کاهش پایدار مصرف',
    requiredPoints: 450,
    icon: 'shield-checkmark',
  },
];

export const PLAY_MISSIONS: PlayMission[] = [
  {
    id: 'm_lights',
    stageLevel: 1,
    title: 'شکار چراغ‌های روشن اضافی',
    story: 'بابا برقی می‌گوید: چراغی که کسی زیرش نیست، فقط برق را خسته می‌کند!',
    actionText: 'هر بار که از اتاقی بیرون می‌روی، چراغ‌های اضافی را خاموش کن.',
    durationLabel: 'مأموریت امروز • ۵ دقیقه',
    leafReward: 45,
    xpReward: 30,
    icon: 'bulb',
  },
  {
    id: 'm_standby',
    stageLevel: 2,
    title: 'قهرمان خاموش‌کردن وسایل',
    story: 'شارژرها و وسایل در حال انتظار، یواش‌یواش برگ سبز را فراری می‌دهند.',
    actionText: 'وسایل برقی بدون استفاده را پس از پایان کار خاموش یا از برق بکش.',
    durationLabel: 'چالش روزانه • ۱۰ دقیقه',
    leafReward: 55,
    xpReward: 40,
    icon: 'power',
  },
  {
    id: 'm_cooler',
    stageLevel: 3,
    title: 'استاد تنظیم کولر',
    story: 'هوای خنک و دلپذیر عالی است، اما یخچال کردن اتاق همیشه لازم نیست!',
    actionText: 'دمای کولر را روی عدد متعادل تنظیم کن و درهای اتاق را بسته نگه دار.',
    durationLabel: 'مأموریت امروز',
    leafReward: 70,
    xpReward: 50,
    icon: 'thermometer',
  },
  {
    id: 'm_fridge',
    stageLevel: 4,
    title: 'نجات یخچال از مصرف اضافی',
    story: 'در یخچال را باز نگه داشتن، مثل باز گذاشتن پنجره در روز گرم است.',
    actionText: 'قبل از باز کردن در یخچال تصمیم بگیر چه چیزی می‌خواهی و سریع ببند.',
    durationLabel: 'چالش روزانه',
    leafReward: 65,
    xpReward: 45,
    icon: 'snow',
  },
  {
    id: 'm_family',
    stageLevel: 5,
    title: 'چالش خانواده کم‌مصرف',
    story: 'وقتی همه اعضای خانه دست‌به‌دست بدهند، برق خانه خیلی قشنگ‌تر می‌چرخد!',
    actionText: 'امشب یک ساعت مصرف هم‌زمان وسایل پرمصرف را با خانواده هماهنگ کن.',
    durationLabel: 'چالش گروهی',
    leafReward: 90,
    xpReward: 65,
    icon: 'people',
  },
  {
    id: 'm_7day_hero',
    stageLevel: 5,
    title: 'مأموریت هفت‌روزه نجات انرژی',
    story: 'هفت روز همراهی قدم‌به‌قدم، یک عادت ماندگار برای تمام خانواده می‌سازد.',
    actionText: 'مأموریت روزانه را در چالش ۷ روزه ثبت کن تا نشان طلایی نجات انرژی بگیری.',
    durationLabel: 'مسیر ۷ روزه',
    leafReward: 100,
    xpReward: 80,
    icon: 'trophy',
  },
];

export function getPlayerRank(totalPoints: number): PlayerRankTitle {
  if (totalPoints >= 450) return 'نگهبان انرژی';
  if (totalPoints >= 260) return 'استاد صرفه‌جویی';
  if (totalPoints >= 110) return 'قهرمان خانه';
  return 'تازه‌کار انرژی';
}

export function buildDemoFamilyMembers(
  supervisorName: string,
  completedMissionsCount: number,
  bonusLeaves: number
): FamilyMemberProgress[] {
  const cleanName = supervisorName?.trim() || 'سرپرست خانه';
  return [
    {
      id: 'mem_1',
      name: `${cleanName} (شما)`,
      roleLabel: 'راهبر خانه',
      completedMissions: completedMissionsCount,
      leavesEarned: Math.max(40, bonusLeaves),
      isDemo: false,
    },
    {
      id: 'mem_2',
      name: 'آرش (نمونه نوجوان)',
      roleLabel: 'شکارچی روشنایی',
      completedMissions: 2,
      leavesEarned: 95,
      isDemo: true,
    },
    {
      id: 'mem_3',
      name: 'سارا (نمونه کودک)',
      roleLabel: 'نگهبان یخچال',
      completedMissions: 2,
      leavesEarned: 85,
      isDemo: true,
    },
  ];
}