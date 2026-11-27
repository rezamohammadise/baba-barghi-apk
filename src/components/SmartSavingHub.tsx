// src/components/SmartSavingHub.tsx
import React, { useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ApplianceItem,
  ApplianceType,
  HouseholdSavingProfile,
  buildDailyMission,
  calcEnergyKwh,
  detectSavingOpportunities,
} from '../smartSaving/savingEngine';
import {
  ChallengeDayLog,
  MeterReading,
  buildSevenDayReport,
  evaluateObservedChange,
} from '../smartSaving/meterTracker';
import { BabaBarghiMascot } from './BabaBarghiMascot';

const COLORS = {
  black: '#111111',
  blackLight: '#262626',
  yellow: '#FACC15',
  white: '#FFFFFF',
  bg: '#F9FAFB',
  textDark: '#111111',
  textGray: '#6B7280',
  border: '#E5E7EB',
  green: '#10B981',
  red: '#EF4444',
};

const toFa = (n: number | string) => {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(n ?? '0').replace(/\d/g, (d) => digits[parseInt(d, 10)]);
};

interface Props {
  savingProfile: HouseholdSavingProfile;
  onChangeSavingProfile: (next: HouseholdSavingProfile) => void;
  readings: MeterReading[];
  onAddReading: (kwh: number, note?: string) => void;
  challengeDay: number;
  onChangeChallengeDay: (day: number) => void;
  challengeLogs: ChallengeDayLog[];
  onCompleteDayMission: (day: number, missionId: string, missionTitle: string) => void;
  mode: 'low' | 'normal' | 'high';
  excessKwh: number;
  savedKwh: number;
  greenLeaves: number;
}

export const SmartSavingHub: React.FC<Props> = ({
  savingProfile,
  onChangeSavingProfile,
  readings,
  onAddReading,
  challengeDay,
  onChangeChallengeDay,
  challengeLogs,
  onCompleteDayMission,
  mode,
  excessKwh,
  savedKwh,
  greenLeaves,
}) => {
  const [appName, setAppName] = useState('');
  const [appType, setAppType] = useState<ApplianceType>('split_ac');
  const [wattsText, setWattsText] = useState('');
  const [hoursText, setHoursText] = useState('');
  const [meterInputText, setMeterInputText] = useState('');

  const opportunities = useMemo(
    () => detectSavingOpportunities(savingProfile),
    [savingProfile]
  );

  const todayMission = useMemo(
    () => buildDailyMission(savingProfile, challengeDay),
    [savingProfile, challengeDay]
  );

  const measurement = useMemo(
    () =>
      evaluateObservedChange({
        readings,
        baselineMonthlyKwh: savingProfile.recordedMonthlyKwh,
        baselineDays: 30,
      }),
    [readings, savingProfile.recordedMonthlyKwh]
  );

  const sevenDayReport = useMemo(
    () =>
      buildSevenDayReport({
        logs: challengeLogs,
        baselineMonthlyKwh: savingProfile.recordedMonthlyKwh,
        estimatedSingleDaySavingKwh: todayMission.estimatedSavingKwh,
      }),
    [challengeLogs, savingProfile.recordedMonthlyKwh, todayMission.estimatedSavingKwh]
  );

  const handleAddAppliance = () => {
    const cleanName = appName.trim();
    if (!cleanName) return;

    const parsedWatts =
      wattsText.trim() !== '' && Number(wattsText) > 0 ? Number(wattsText) : null;
    const parsedHours =
      hoursText.trim() !== '' && Number(hoursText) > 0 ? Number(hoursText) : null;

    const newItem: ApplianceItem = {
      id: `app_${Date.now()}`,
      name: cleanName,
      type: appType,
      watts: parsedWatts,
      hoursPerDay: parsedHours,
    };

    onChangeSavingProfile({
      ...savingProfile,
      appliances: [...savingProfile.appliances, newItem],
    });
    setAppName('');
    setWattsText('');
    setHoursText('');
  };

  const handleSaveMeter = () => {
    const val = Number(meterInputText);
    if (!Number.isFinite(val) || val < 0) return;
    onAddReading(val, `ثبت دستی در روز ${toFa(challengeDay)}`);
    setMeterInputText('');
  };

  const topOpportunity = opportunities[0] || null;
  const currentDayLog = challengeLogs.find((l) => l.day === challengeDay);

  return (
    <View style={styles.wrap}>
      {/* برچسب شفاف داده‌های آزمایشی */}
      <View style={styles.demoBanner}>
        <Ionicons name="flask-outline" size={16} color={COLORS.black} />
        <Text style={styles.demoBannerText}>
          محاسبات قبض/تسهیلات آزمایشی است؛ تحلیل وسایل و قرائت کنتور بر اساس ورودی شما انجام می‌شود.
        </Text>
      </View>

      {/* مربی هوشمند بابا برقی */}
      <BabaBarghiMascot mode={mode} excessKwh={excessKwh} savedKwh={savedKwh} />

      {/* داشبورد ۶ بخشی */}
      <View style={styles.darkCard}>
        <Text style={styles.darkHeading}>داشبورد هوشمند کاهش مصرف</Text>

        <View style={styles.kpiGrid}>
          <View style={styles.kpiItem}>
            <Text style={styles.kpiLabel}>۱. وضعیت مصرف امروز</Text>
            <Text style={styles.kpiValue}>
              {mode === 'high' ? 'پرمصرف (برآورد)' : mode === 'low' ? 'کم‌مصرف (برآورد)' : 'متعادل'}
            </Text>
          </View>

          <View style={styles.kpiItem}>
            <Text style={styles.kpiLabel}>۲. فرصت اصلی خانه</Text>
            <Text style={styles.kpiValue} numberOfLines={2}>
              {topOpportunity ? topOpportunity.title : 'هنوز وسیله‌ای ثبت نشده'}
            </Text>
          </View>

          <View style={styles.kpiItem}>
            <Text style={styles.kpiLabel}>۳. مأموریت امروز</Text>
            <Text style={styles.kpiValue} numberOfLines={2}>
              {todayMission.title}
            </Text>
          </View>

          <View style={styles.kpiItem}>
            <Text style={styles.kpiLabel}>۴. پیشرفت چالش ۷ روزه</Text>
            <Text style={styles.kpiValue}>
              {toFa(sevenDayReport.completedMissionsCount)} از {toFa(7)} روز
            </Text>
          </View>

          <View style={styles.kpiItem}>
            <Text style={styles.kpiLabel}>۵. تغییر مصرف مشاهده‌شده</Text>
            <Text style={styles.kpiValue} numberOfLines={2}>
              {measurement.observedChangeKwh !== null
                ? `${measurement.observedChangeKwh > 0 ? '+' : ''}${toFa(measurement.observedChangeKwh)} kWh`
                : 'نامشخص'}
            </Text>
          </View>

          <View style={styles.kpiItem}>
            <Text style={styles.kpiLabel}>۶. برگ سبز (آزمایشی)</Text>
            <Text style={styles.kpiValue}>
              {toFa(greenLeaves + sevenDayReport.totalPoints)} برگ سبز
            </Text>
          </View>
        </View>
      </View>

      {/* ۱ و ۲: شناخت الگوی مصرف خانوار و فرصت‌ها */}
      <View style={styles.whiteCard}>
        <Text style={styles.cardTitle}>۱. شناخت الگوی مصرف و وسایل پرمصرف</Text>
        <Text style={styles.subText}>
          خانوار: {toFa(savingProfile.members)} نفر • متراژ:{' '}
          {savingProfile.homeAreaSqm !== null ? `${toFa(savingProfile.homeAreaSqm)} متر` : 'ثبت نشده'} • مصرف ثبت‌شده:{' '}
          {savingProfile.recordedMonthlyKwh !== null
            ? `${toFa(savingProfile.recordedMonthlyKwh)} kWh`
            : 'ثبت نشده'}
        </Text>

        <Text style={styles.fieldLabel}>نام وسیله برقی</Text>
        <TextInput
          style={styles.input}
          placeholder="مثال: کولر گازی اتاق یا یخچال"
          value={appName}
          onChangeText={setAppName}
        />

        <View style={styles.typeRow}>
          {(
            [
              ['split_ac', 'کولر گازی'],
              ['ac_cooler', 'کولر آبی'],
              ['fridge', 'یخچال'],
              ['other', 'سایر'],
            ] as [ApplianceType, string][]
          ).map(([key, label]) => (
            <TouchableOpacity
              key={key}
              style={[styles.typeChip, appType === key && styles.typeChipActive]}
              onPress={() => setAppType(key)}
            >
              <Text style={[styles.typeChipText, appType === key && styles.typeChipTextActive]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.row2}>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>توان (وات)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="مثال: 1800"
              value={wattsText}
              onChangeText={(v) => setWattsText(v.replace(/\D/g, ''))}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.fieldLabel}>ساعت استفاده در روز</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="مثال: 6"
              value={hoursText}
              onChangeText={(v) => setHoursText(v.replace(/[^0-9.]/g, ''))}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.yellowBtn} onPress={handleAddAppliance}>
          <Text style={styles.yellowBtnText}>افزودن وسیله به پروفایل خانوار</Text>
        </TouchableOpacity>

        <View style={{ marginTop: 12 }}>
          <Text style={styles.subHeading}>وسایل ثبت‌شده و محاسبه انرژی (kWh = وات × ساعت ÷ ۱۰۰۰):</Text>
          {savingProfile.appliances.length === 0 ? (
            <Text style={styles.mutedNote}>هنوز وسیله‌ای ثبت نشده است.</Text>
          ) : (
            savingProfile.appliances.map((a) => {
              const kwh = calcEnergyKwh(a.watts, a.hoursPerDay);
              return (
                <View key={a.id} style={styles.listRow}>
                  <Text style={styles.listMain}>{a.name}</Text>
                  <Text style={styles.listSub}>
                    {kwh !== null
                      ? `${toFa(kwh)} کیلووات‌ساعت/روز (${toFa(a.watts ?? 0)}W × ${toFa(a.hoursPerDay ?? 0)}h)`
                      : 'مقدار نامشخص (وات یا ساعت ناقص است)'}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        <View style={{ marginTop: 12 }}>
          <Text style={styles.subHeading}>۲. فرصت‌های تشخیص‌داده‌شده بر اساس داده شما:</Text>
          {opportunities.map((opp) => (
            <View key={opp.id} style={styles.oppBox}>
              <Text style={styles.listMain}>{opp.title}</Text>
              <Text style={styles.listSub}>{opp.reason}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ۳. مأموریت روزانه هوشمند */}
      <View style={styles.whiteCard}>
        <Text style={styles.cardTitle}>۳. مأموریت روزانه شخصی‌سازی‌شده</Text>
        <Text style={styles.missionTitle}>{todayMission.title}</Text>
        <Text style={styles.listSub}>علت پیشنهاد: {todayMission.whySuggested}</Text>
        <Text style={styles.listSub}>اقدام دقیق: {todayMission.actionStep}</Text>
        <Text style={styles.listSub}>وسیله مرتبط: {todayMission.relatedAppliance}</Text>
        <Text style={styles.listSub}>مدت اجرا: {todayMission.suggestedDuration}</Text>
        <Text style={styles.listSub}>روش اندازه‌گیری: {todayMission.measurementMethod}</Text>
        <Text style={styles.highlightNote}>{todayMission.estimatedSavingLabel}</Text>

        <TouchableOpacity
          style={styles.yellowBtn}
          onPress={() =>
            onCompleteDayMission(challengeDay, todayMission.id, todayMission.title)
          }
        >
          <Text style={styles.yellowBtnText}>
            {currentDayLog?.completed
              ? `مأموریت روز ${toFa(challengeDay)} ثبت شد`
              : `ثبت انجام مأموریت روز ${toFa(challengeDay)}`}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ۴. ثبت عدد کنتور و اندازه‌گیری نتیجه */}
      <View style={styles.whiteCard}>
        <Text style={styles.cardTitle}>۴. ثبت عدد کنتور و اندازه‌گیری تغییر مصرف</Text>
        <Text style={styles.listSub}>{measurement.statusLabel}</Text>
        <Text style={styles.mutedNote}>{measurement.evidenceNote}</Text>

        <Text style={styles.fieldLabel}>عدد جدید کنتور (کیلووات‌ساعت)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          placeholder="مثال: 1420"
          value={meterInputText}
          onChangeText={(v) => setMeterInputText(v.replace(/\D/g, ''))}
        />

        <TouchableOpacity style={styles.yellowBtn} onPress={handleSaveMeter}>
          <Text style={styles.yellowBtnText}>ثبت قرائت جدید کنتور با زمان فعلی</Text>
        </TouchableOpacity>

        <View style={{ marginTop: 10 }}>
          {readings.slice(-3).reverse().map((r) => (
            <Text key={r.id} style={styles.mutedNote}>
              • عدد {toFa(r.readingKwh)} kWh — {r.recordedAtIso}
            </Text>
          ))}
        </View>
      </View>

      {/* ۵. چالش هفت‌روزه، نمودار و گزارش پایانی */}
      <View style={styles.whiteCard}>
        <Text style={styles.cardTitle}>۵. چالش هفت‌روزه و گزارش دوره</Text>

        <View style={styles.daySelectorRow}>
          {[1, 2, 3, 4, 5, 6, 7].map((d) => {
            const active = d === challengeDay;
            const done = challengeLogs.some((l) => l.day === d && l.completed);
            return (
              <TouchableOpacity
                key={d}
                style={[
                  styles.dayPill,
                  active && styles.dayPillActive,
                  done && !active && styles.dayPillDone,
                ]}
                onPress={() => onChangeChallengeDay(d)}
              >
                <Text style={[styles.dayPillText, active && styles.dayPillTextActive]}>
                  روز {toFa(d)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* نمودار میله‌ای ساده بومی برای امتیاز/انجام روزهای ۷ روزه */}
        <View style={styles.chartBox}>
          {challengeLogs.map((log) => (
            <View key={log.day} style={styles.barCol}>
              <View
                style={[
                  styles.barFill,
                  { height: log.completed ? 44 : 10, backgroundColor: log.completed ? COLORS.yellow : COLORS.border },
                ]}
              />
              <Text style={styles.barLabel}>{toFa(log.day)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.reportBox}>
          <Text style={styles.listSub}>
            مأموریت‌های انجام‌شده: {toFa(sevenDayReport.completedMissionsCount)} از {toFa(7)} • امتیاز چالش: {toFa(sevenDayReport.totalPoints)}
          </Text>
          <Text style={styles.listSub}>
            مصرف ثبت‌شده دوره: {sevenDayReport.totalMeasuredKwh !== null ? `${toFa(sevenDayReport.totalMeasuredKwh)} kWh` : 'نامشخص'}
          </Text>
          <Text style={styles.listSub}>
            مصرف مبنای ۷ روزه: {sevenDayReport.baselineSevenDayKwh !== null ? `${toFa(sevenDayReport.baselineSevenDayKwh)} kWh` : 'نامشخص'}
          </Text>
          <Text style={styles.listSub}>
            اختلاف / درصد تغییر: {sevenDayReport.diffVsBaselineKwh !== null ? `${toFa(sevenDayReport.diffVsBaselineKwh)} kWh (${sevenDayReport.changePercent ?? 0}%)` : 'نامشخص'}
          </Text>
          <Text style={styles.listSub}>
            صرفه‌جویی مشاهده‌شده: {sevenDayReport.observedSavingKwh !== null ? `${toFa(sevenDayReport.observedSavingKwh)} kWh` : 'نامشخص (شواهد کافی ثبت نشده)'}
          </Text>
          <Text style={styles.listSub}>
            صرفه‌جویی تخمینی: {sevenDayReport.estimatedSavingKwh !== null ? `${toFa(sevenDayReport.estimatedSavingKwh)} kWh (برآورد آزمایشی)` : 'نامشخص'}
          </Text>
          <Text style={styles.highlightNote}>{sevenDayReport.summaryStatus}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  demoBanner: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF9C3',
    borderWidth: 1,
    borderColor: COLORS.yellow,
    borderRadius: 14,
    padding: 10,
  },
  demoBannerText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textDark,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 18,
  },
  darkCard: {
    backgroundColor: COLORS.black,
    borderRadius: 20,
    padding: 16,
  },
  darkHeading: {
    color: COLORS.yellow,
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 10,
  },
  kpiGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  kpiItem: {
    width: '48%',
    backgroundColor: COLORS.blackLight,
    borderRadius: 14,
    padding: 10,
  },
  kpiLabel: {
    color: '#D1D5DB',
    fontSize: 10,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  kpiValue: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  whiteCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textDark,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 6,
  },
  subHeading: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.textDark,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 6,
  },
  subText: {
    fontSize: 11,
    color: COLORS.textGray,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 18,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textDark,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: 10,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    color: COLORS.textDark,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  typeRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  typeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typeChipActive: {
    backgroundColor: COLORS.yellow,
    borderColor: COLORS.black,
  },
  typeChipText: {
    fontSize: 11,
    color: COLORS.textDark,
    writingDirection: 'rtl',
  },
  typeChipTextActive: {
    fontWeight: 'bold',
  },
  row2: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  yellowBtn: {
    backgroundColor: COLORS.yellow,
    borderRadius: 14,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  yellowBtnText: {
    color: COLORS.black,
    fontSize: 13,
    fontWeight: 'bold',
    writingDirection: 'rtl',
  },
  listRow: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bg,
  },
  listMain: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.textDark,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  listSub: {
    fontSize: 11,
    color: COLORS.textGray,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: 3,
    lineHeight: 18,
  },
  mutedNote: {
    fontSize: 11,
    color: COLORS.textGray,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: 4,
    lineHeight: 17,
  },
  oppBox: {
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 10,
    marginTop: 6,
  },
  missionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.textDark,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: 4,
  },
  highlightNote: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.textDark,
    backgroundColor: '#FEF9C3',
    padding: 8,
    borderRadius: 10,
    marginTop: 8,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 18,
  },
  daySelectorRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  dayPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayPillActive: {
    backgroundColor: COLORS.black,
    borderColor: COLORS.black,
  },
  dayPillDone: {
    backgroundColor: '#D1FAE5',
    borderColor: COLORS.green,
  },
  dayPillText: {
    fontSize: 11,
    color: COLORS.textDark,
    writingDirection: 'rtl',
  },
  dayPillTextActive: {
    color: COLORS.yellow,
    fontWeight: 'bold',
  },
  chartBox: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 68,
    backgroundColor: COLORS.bg,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 6,
    marginTop: 10,
  },
  barCol: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: 18,
    borderRadius: 6,
  },
  barLabel: {
    fontSize: 10,
    color: COLORS.textGray,
    marginTop: 4,
  },
  reportBox: {
    backgroundColor: COLORS.bg,
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
  },
});