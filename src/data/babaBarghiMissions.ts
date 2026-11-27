export interface BabaMissionStep {
  id: string;
  text: string;
}

export interface BabaMission {
  id: string;
  title: string;
  xp: number;
  leaves: number;
  steps: BabaMissionStep[];
}

export const BABA_MISSIONS: BabaMission[] = [
  {
    id: 'bb_1',
    title: 'چراغ‌های اضافی را خاموش کن',
    xp: 10,
    leaves: 0,
    steps: [
      { id: 's1', text: 'همهٔ اتاق‌ها را چک کن.' },
      { id: 's2', text: 'چراغ اتاق خالی را خاموش کن.' },
      { id: 's3', text: 'حیاط و راهرو را بررسی کن.' },
    ],
  },
  {
    id: 'bb_2',
    title: 'کولر را روی ۲۵ بگذار',
    xp: 15,
    leaves: 1,
    steps: [
      { id: 's1', text: 'به ترموستات برو.' },
      { id: 's2', text: 'روی ۲۵ تنظیم کن.' },
      { id: 's3', text: '۵ دقیقه پایدار بماند.' },
    ],
  },
  {
    id: 'bb_3',
    title: 'شارژرها را از پریز بکش',
    xp: 10,
    leaves: 0,
    steps: [
      { id: 's1', text: 'شارژرها را پیدا کن.' },
      { id: 's2', text: 'بدون دستگاه‌ها را جدا کن.' },
      { id: 's3', text: 'اضافه‌ها را در کشو بگذار.' },
    ],
  },
  {
    id: 'bb_4',
    title: 'یخچال را یک درجه گرم‌تر کن',
    xp: 15,
    leaves: 0,
    steps: [
      { id: 's1', text: 'دما را بخوان.' },
      { id: 's2', text: 'یک درجه بالاتر ببر.' },
      { id: 's3', text: 'در را محکم ببند.' },
    ],
  },
  {
    id: 'bb_5',
    title: 'ماشین لباسشویی را پر کن',
    xp: 20,
    leaves: 0,
    steps: [
      { id: 's1', text: 'لباس‌ها را جمع کن.' },
      { id: 's2', text: 'مطمئن شو پر است.' },
      { id: 's3', text: 'یک بار کامل بزن.' },
    ],
  },
  {
    id: 'bb_6',
    title: 'لامپ LED جایگزین کن',
    xp: 25,
    leaves: 1,
    steps: [
      { id: 's1', text: 'لامپ‌های رشته‌ای را پیدا کن.' },
      { id: 's2', text: 'تعدادشان را بشمار.' },
      { id: 's3', text: 'برای خرید برنامه‌ریزی کن.' },
    ],
  },
  {
    id: 'bb_7',
    title: 'تلویزیون را در standby نگذار',
    xp: 10,
    leaves: 0,
    steps: [
      { id: 's1', text: 'کامل خاموش کن.' },
      { id: 's2', text: 'دکمهٔ پاور دستگاه را بزن.' },
      { id: 's3', text: 'چراغ قرمز نباشد.' },
    ],
  },
  {
    id: 'bb_8',
    title: 'اتو را فقط برای دستهٔ بزرگ روشن کن',
    xp: 15,
    leaves: 0,
    steps: [
      { id: 's1', text: 'همهٔ لباس‌ها را جمع کن.' },
      { id: 's2', text: 'یک‌جا اتو کن.' },
      { id: 's3', text: 'دوشاخه را بکش.' },
    ],
  },
  {
    id: 'bb_9',
    title: 'کولر گازی را سرویس کن',
    xp: 20,
    leaves: 0,
    steps: [
      { id: 's1', text: 'فیلتر را باز کن.' },
      { id: 's2', text: 'بشور و خشک کن.' },
      { id: 's3', text: 'جا بزن.' },
    ],
  },
  {
    id: 'bb_10',
    title: 'یک ساعت بدون برق بگذران',
    xp: 30,
    leaves: 2,
    steps: [
      { id: 's1', text: 'یک ساعت انتخاب کن.' },
      { id: 's2', text: 'وسایل غیرضروری را خاموش کن.' },
      { id: 's3', text: 'با خانواده وقت بگذران.' },
    ],
  },
];