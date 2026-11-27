// src/engine/energyAI.ts

export interface HeadOfHousehold {
  fullName: string;
  nationalId: string;
  phone: string;
}

export interface BillInputData {
  barcodeOrBillId: string;
  gasCubicMeters: number;
  electricityKwh: number;
  homeAreaSqm: number;
  householdMembers: number;
  district: string;
}

export interface IndustrialImpactItem {
  id: string;
  icon: string;
  factoryName: string;
  riskLevel: 'بحرانی' | 'هشدار';
  consequenceTitle: string;
  priceImpactText: string;
}

export interface LowInterestFacility {
  id: string;
  icon: string;
  title: string;
  amountToman: number;
  interestRatePercent: number;
  months: number;
  monthlyInstallmentToman: number;
  eligible: boolean;
  reasonText: string;
}

export interface SmartEnergyAnalysis {
  tierName: 'خوش‌مصرف (پله سبز)' | 'متعادل (پله استاندارد)' | 'پرمصرف (پله جریمه سنگین)';
  tierCode: 'good' | 'normal' | 'high';
  baseCostToman: number;
  tieredPenaltyToman: number;
  totalBillToman: number;
  standardBenchmarkBillToman: number;
  differenceVsStandardToman: number;
  expectedGasByHome: number;
  gasExcessPercent: number;
  recommendations: {
    id: string;
    icon: string;
    title: string;
    detail: string;
    savingToman: number;
  }[];
  facilities: LowInterestFacility[];
  industrialImpacts: IndustrialImpactItem[];
}

export const DISTRICTS_LIST = [
  'مرکز شهر سمیرم',
  'شهرک فرهنگیان',
  'بلوار پاسداران',
  'مناطق سردسیر و حومه',
];

// شبیه‌سازی خواندن اطلاعات قبض از روی بارکد / شناسه قبض
export function parseBarcodeBill(barcode: string): {
  gasCubicMeters: number;
  electricityKwh: number;
  homeAreaSqm: number;
  householdMembers: number;
  label: string;
} {
  const clean = barcode.trim();
  const sumDigits = clean
    .split('')
    .reduce((acc, ch) => (/\d/.test(ch) ? acc + Number(ch) : acc), 0);

  // اگر بارکد وارد شده عدد کوچکی بدهد، الگوی خوش‌مصرف بسازد و اگر زیاد باشد پرمصرف
  if (clean.length > 0 && sumDigits % 3 === 0) {
    return {
      gasCubicMeters: 210,
      electricityKwh: 165,
      homeAreaSqm: 95,
      householdMembers: 3,
      label: 'قبض بارکدشده: الگوی خوش‌مصرف',
    };
  }
  if (clean.length > 0 && sumDigits % 3 === 1) {
    return {
      gasCubicMeters: 540,
      electricityKwh: 380,
      homeAreaSqm: 145,
      householdMembers: 4,
      label: 'قبض بارکدشده: الگوی پرمصرف و پله جریمه',
    };
  }
  return {
    gasCubicMeters: 340,
    electricityKwh: 245,
    homeAreaSqm: 110,
    householdMembers: 3,
    label: 'قبض بارکدشده: الگوی متعادل',
  };
}

export function analyzeSmartEnergy(input: BillInputData): SmartEnergyAnalysis {
  const gas = Math.max(0, input.gasCubicMeters);
  const elec = Math.max(0, input.electricityKwh);
  const area = Math.max(30, input.homeAreaSqm);
  const members = Math.max(1, input.householdMembers);

  // الگوی استاندارد گاز بر اساس متراژ خانه و تعداد خانوار
  const expectedGasByHome = Math.round(140 + area * 1.15 + members * 38);
  const gasExcessPercent = Math.round(((gas - expectedGasByHome) / Math.max(1, expectedGasByHome)) * 100);

  // نرخ پایه (بدون جریمه پلکانی بالا)
  const baseGasRate = 450;
  const baseElecRate = 550;
  const baseCostToman = Math.round(gas * baseGasRate + elec * baseElecRate);

  // محاسبه پلکانی گاز و برق (شامل افزایش پلکانی و مابه‌التفاوت)
  let gasTierCost = 0;
  if (gas <= expectedGasByHome) {
    gasTierCost = gas * 420;
  } else if (gas <= expectedGasByHome * 1.35) {
    const normalPart = expectedGasByHome * 420;
    const extraPart = (gas - expectedGasByHome) * 1450;
    gasTierCost = normalPart + extraPart;
  } else {
    const normalPart = expectedGasByHome * 420;
    const midPart = expectedGasByHome * 0.35 * 1450;
    const highPart = (gas - expectedGasByHome * 1.35) * 3200;
    gasTierCost = normalPart + midPart + highPart;
  }

  let elecTierCost = 0;
  const expectedElecByHome = Math.round(110 + members * 35);
  if (elec <= expectedElecByHome) {
    elecTierCost = elec * 500;
  } else if (elec <= expectedElecByHome * 1.4) {
    elecTierCost = expectedElecByHome * 500 + (elec - expectedElecByHome) * 1500;
  } else {
    elecTierCost =
      expectedElecByHome * 500 +
      expectedElecByHome * 0.4 * 1500 +
      (elec - expectedElecByHome * 1.4) * 3400;
  }

  const totalBillToman = Math.round(gasTierCost + elecTierCost);
  const tieredPenaltyToman = Math.max(0, totalBillToman - baseCostToman);

  // قبض مرجع استاندارد (معادل الگوی نرمال خانه و خانوار)
  const standardBenchmarkBillToman = Math.round(
    expectedGasByHome * 420 + expectedElecByHome * 500
  );
  const differenceVsStandardToman = totalBillToman - standardBenchmarkBillToman;

  // تعیین پله مصرف
  let tierName: SmartEnergyAnalysis['tierName'] = 'متعادل (پله استاندارد)';
  let tierCode: SmartEnergyAnalysis['tierCode'] = 'normal';

  if (gas <= expectedGasByHome && elec <= expectedElecByHome) {
    tierName = 'خوش‌مصرف (پله سبز)';
    tierCode = 'good';
  } else if (gasExcessPercent > 25 || elec > expectedElecByHome * 1.35) {
    tierName = 'پرمصرف (پله جریمه سنگین)';
    tierCode = 'high';
  }

  // راهکارهای پیشنهادی کاهش مصرف
  const recommendations = [
    {
      id: 'r1',
      icon: 'thermometer-outline',
      title: 'کاهش دمای گرمایشی و تنظیم پکیج روی ۵۵ درجه',
      detail: `با توجه به متراژ ${area} متری و ${members} نفر خانوار، کاهش ۲ درجه دما در شب از جهش پلکانی گاز جلوگیری می‌کند.`,
      savingToman: Math.max(45000, Math.round(gasTierCost * 0.17)),
    },
    {
      id: 'r2',
      icon: 'shield-checkmark-outline',
      title: 'درزگیری درب و پنجره و عایق‌کاری نقاط اتلاف حرارت',
      detail: 'جلوگیری از خروج هوای گرم و ورود سرما در مناطق سردسیر باعث کاهش مستقیم مترمکعب مصرفی می‌شود.',
      savingToman: Math.max(60000, Math.round(gasTierCost * 0.21)),
    },
    {
      id: 'r3',
      icon: 'flash-outline',
      title: 'جابه‌جایی مصرف لباسشویی، اتو و جاروبرقی به خارج از پیک',
      detail: 'خروج از ساعات اوج مصرف برق، جریمه پلکانی تعرفه را به حداقل می‌رساند.',
      savingToman: Math.max(35000, Math.round(elecTierCost * 0.19)),
    },
  ];

  // تسهیلات کم‌بهره ویژه خوش‌مصرف‌ها
  const isGood = tierCode === 'good';
  const calcInstallment = (principal: number, rate: number, n: number) => {
    const r = rate / 100 / 12;
    if (r === 0) return Math.round(principal / n);
    return Math.round((principal * r) / (1 - Math.pow(1 + r, -n)));
  };

  const facilities: LowInterestFacility[] = [
    {
      id: 'f1',
      icon: 'card-outline',
      title: 'تسهیلات خرد بهینه‌سازی خانگی (کارمزد ۴٪)',
      amountToman: 50000000,
      interestRatePercent: 4,
      months: 18,
      monthlyInstallmentToman: calcInstallment(50000000, 4, 18),
      eligible: isGood,
      reasonText: isGood
        ? 'شما در پله خوش‌مصرف قرار دارید و واجد دریافت این تسهیلات کم‌بهره هستید.'
        : 'برای فعال‌سازی این وام ۴٪، مصرف گاز و برق را به محدوده الگوی استاندارد خانه و خانوار برسانید.',
    },
    {
      id: 'f2',
      icon: 'sunny-outline',
      title: 'وام خرید تجهیزات کم‌مصرف و پنل خورشیدی (کارمزد ۶٪)',
      amountToman: 120000000,
      interestRatePercent: 6,
      months: 24,
      monthlyInstallmentToman: calcInstallment(120000000, 6, 24),
      eligible: isGood,
      reasonText: isGood
        ? 'امتیاز خوش‌مصرفی شما تایید شده است؛ امکان ثبت درخواست تسهیلات فعال است.'
        : 'پس از خروج از پله پرمصرف و ماندگاری در الگوی خوش‌مصرف، این تسهیلات باز می‌شود.',
    },
  ];

  // اثر مصرف زیاد بر کارخانه‌ها و گرانی کالا
  const industrialImpacts: IndustrialImpactItem[] = [
    {
      id: 'i1',
      icon: 'business-outline',
      factoryName: 'کارخانه‌های سیمان، فولاد و مصالح ساختمانی',
      riskLevel: tierCode === 'high' ? 'بحرانی' : 'هشدار',
      consequenceTitle: 'ریسک محدودیت سوخت و کاهش شیفت کاری کارخانه‌ها',
      priceImpactText: 'کاهش تولید مصالح می‌تواند باعث گران شدن هزینه ساخت‌وساز، مسکن و تعمیرات شود.',
    },
    {
      id: 'i2',
      icon: 'nutrition-outline',
      factoryName: 'واحدهای تولید مواد غذایی، سردخانه‌ها و لبنیات',
      riskLevel: tierCode === 'high' ? 'بحرانی' : 'هشدار',
      consequenceTitle: 'فشار به زنجیره تامین و نگهداری مواد فاسدشدنی',
      priceImpactText: 'افزایش هزینه انرژی تولید و سردخانه‌ها مستقیماً روی قیمت نهایی مواد غذایی و خوراکی اثر می‌گذارد.',
    },
    {
      id: 'i3',
      icon: 'shirt-outline',
      factoryName: 'کارگاه‌ها و کارخانه‌های نساجی، شوینده و بسته‌بندی',
      riskLevel: 'هشدار',
      consequenceTitle: 'کاهش بهره‌وری و افزایش هزینه سربار تولید',
      priceImpactText: 'وقتی انرژی به سمت مصارف خانگی مازاد برود، قیمت کالاهای مصرفی روزمره در بازار بالا می‌رود.',
    },
  ];

  return {
    tierName,
    tierCode,
    baseCostToman,
    tieredPenaltyToman,
    totalBillToman,
    standardBenchmarkBillToman,
    differenceVsStandardToman,
    expectedGasByHome,
    gasExcessPercent,
    recommendations,
    facilities,
    industrialImpacts,
  };
}