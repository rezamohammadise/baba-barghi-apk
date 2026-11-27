// src/smartSaving/savingEngine.ts

export type ApplianceType =
  | 'ac_cooler'
  | 'split_ac'
  | 'fridge'
  | 'washing_machine'
  | 'water_heater'
  | 'other';

export interface ApplianceItem {
  id: string;
  name: string;
  type: ApplianceType;
  watts: number | null;        // توان بر حسب وات (در صورت نامشخص بودن: null)
  hoursPerDay: number | null;  // ساعت استفاده تقریبی در روز (در صورت نامشخص بودن: null)
  peakHoursNote?: string;
}

export interface HouseholdSavingProfile {
  members: number;
  homeAreaSqm: number | null;
  recordedMonthlyKwh: number | null;
  appliances: ApplianceItem[];
}

export interface SavingOpportunity {
  id: string;
  applianceId?: string;
  title: string;
  reason: string;
  estimatedDailyKwh: number | null;
  confidence: 'calculated_from_user_input' | 'insufficient_data';
}

export interface DailyMission {
  id: string;
  dayNumber: number; // 1..7
  title: string;
  whySuggested: string;
  actionStep: string;
  relatedAppliance: string;
  suggestedDuration: string;
  measurementMethod: string;
  estimatedSavingKwh: number | null; // فقط با داده و فرمول معتبر
  estimatedSavingLabel: string;
  isDemoData: boolean;
}

/**
 * فرمول اجباری انرژی:
 * kWh = (توان بر حسب وات × ساعت استفاده) / 1000
 */
export function calcEnergyKwh(watts: number | null, hours: number | null): number | null {
  if (
    watts === null ||
    hours === null ||
    !Number.isFinite(watts) ||
    !Number.isFinite(hours) ||
    watts <= 0 ||
    hours <= 0
  ) {
    return null;
  }
  return Number(((watts * hours) / 1000).toFixed(2));
}

export function detectSavingOpportunities(profile: HouseholdSavingProfile): SavingOpportunity[] {
  const opportunities: SavingOpportunity[] = [];
  const appliances = Array.isArray(profile.appliances) ? profile.appliances : [];

  for (const app of appliances) {
    const dailyKwh = calcEnergyKwh(app.watts, app.hoursPerDay);

    if (dailyKwh !== null) {
      opportunities.push({
        id: `opp_${app.id}`,
        applianceId: app.id,
        title: `بررسی مصرف «${app.name}»`,
        reason: `بر اساس ورودی شما (${app.watts} وات × ${app.hoursPerDay} ساعت در روز = ${dailyKwh} کیلووات‌ساعت در روز).`,
        estimatedDailyKwh: dailyKwh,
        confidence: 'calculated_from_user_input',
      });
    } else {
      opportunities.push({
        id: `opp_${app.id}`,
        applianceId: app.id,
        title: `تکمیل اطلاعات مصرف «${app.name}»`,
        reason:
          'توان مصرفی (وات) یا ساعت استفاده روزانه به صورت کامل ثبت نشده است؛ برای محاسبه دقیق، مقادیر واقعی را وارد کنید.',
        estimatedDailyKwh: null,
        confidence: 'insufficient_data',
      });
    }
  }

  if (appliances.length >= 2) {
    opportunities.push({
      id: 'opp_simultaneous',
      title: 'هم‌پوشانی استفاده از چند وسیله پرمصرف',
      reason: `${appliances.length} وسیله در پروفایل ثبت شده است؛ روشن بودن هم‌زمان آن‌ها می‌تواند بار لحظه‌ای را بالا ببرد.`,
      estimatedDailyKwh: null,
      confidence: 'insufficient_data',
    });
  }

  // مرتب‌سازی بر اساس بیشترین مصرف محاسبه‌شده واقعی (موارد نامشخص در انتها)
  return opportunities.sort((a, b) => {
    if (a.estimatedDailyKwh === null && b.estimatedDailyKwh === null) return 0;
    if (a.estimatedDailyKwh === null) return 1;
    if (b.estimatedDailyKwh === null) return -1;
    return b.estimatedDailyKwh - a.estimatedDailyKwh;
  });
}

export function buildDailyMission(
  profile: HouseholdSavingProfile,
  dayNumber: number
): DailyMission {
  const safeDay = Math.min(7, Math.max(1, Math.round(dayNumber || 1)));
  const opportunities = detectSavingOpportunities(profile);
  const topWithData = opportunities.find((o) => o.estimatedDailyKwh !== null);
  const targetAppliance =
    profile.appliances.find((a) => a.id === topWithData?.applianceId) ||
    profile.appliances[0] ||
    null;

  if (targetAppliance) {
    const baseKwh = calcEnergyKwh(targetAppliance.watts, targetAppliance.hoursPerDay);
    // کاهش پیشنهادی محافظه‌کارانه ۲۰٪ از مصرف محاسبه‌شده همان وسیله (فقط وقتی داده معتبر موجود است)
    const estSaving = baseKwh !== null ? Number((baseKwh * 0.2).toFixed(2)) : null;

    return {
      id: `mission_day_${safeDay}`,
      dayNumber: safeDay,
      title: `روز ${safeDay}: بهینه‌سازی کارکرد «${targetAppliance.name}»`,
      whySuggested:
        baseKwh !== null
          ? `مصرف روزانه برآوردی «${targetAppliance.name}» بر اساس ورودی شما ${baseKwh} کیلووات‌ساعت است.`
          : `وسیله «${targetAppliance.name}» در پروفایل شما ثبت شده اما توان یا ساعت دقیق آن ناقص است.`,
      actionStep:
        targetAppliance.type === 'split_ac' || targetAppliance.type === 'ac_cooler'
          ? `در روز ${safeDay}، زمان روشن بودن «${targetAppliance.name}» را محدود کنید و دما را در بازه متعادل نگه دارید.`
          : `در روز ${safeDay}، مدت استفاده غیرضروری از «${targetAppliance.name}» را کاهش داده و در پایان کار کامل خاموش کنید.`,
      relatedAppliance: targetAppliance.name,
      suggestedDuration: '۱ روز (۲۴ ساعت)',
      measurementMethod:
        'پیش از شروع مأموریت عدد کنتور را ثبت کنید و پس از ۲۴ ساعت عدد جدید را وارد نمایید تا مصرف بین دو ثبت سنجیده شود.',
      estimatedSavingKwh: estSaving,
      estimatedSavingLabel:
        estSaving !== null
          ? `صرفه‌جویی احتمالی (برآورد ۲۰٪ از ${baseKwh} kWh): حدود ${estSaving} کیلووات‌ساعت/روز`
          : 'نامشخص (نیاز به ثبت توان وات و ساعت استفاده واقعی)',
      isDemoData: false,
    };
  }

  return {
    id: `mission_day_${safeDay}`,
    dayNumber: safeDay,
    title: `روز ${safeDay}: ثبت الگوی مصرف واقعی خانه`,
    whySuggested: 'هنوز وسیله پرمصرفی با توان و ساعت استفاده در پروفایل خانوار ثبت نشده است.',
    actionStep:
      'حداقل یک وسیله پرمصرف خانه را همراه با توان (وات) و ساعت استفاده روزانه در پروفایل ثبت کنید.',
    relatedAppliance: 'ثبت نشده',
    suggestedDuration: 'امروز',
    measurementMethod: 'پس از تکمیل مشخصات وسیله و ثبت دو قرائت کنتور، تغییر مصرف محاسبه می‌شود.',
    estimatedSavingKwh: null,
    estimatedSavingLabel: 'نامشخص (داده کافی ثبت نشده است)',
    isDemoData: false,
  };
}