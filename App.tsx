import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import {
  useFonts,
  Vazirmatn_400Regular,
  Vazirmatn_700Bold,
} from '@expo-google-fonts/vazirmatn';
import { BABA_MISSIONS, BabaMission } from './src/data/babaBarghiMissions';
import { BabaBarghiCharacter } from './src/components/BabaBarghiCharacter';
import { evaluateElectricity } from './src/engine/electricityEngine';
import {
  LedgerTransaction,
  computeBalancesFromLedger,
  getCycleKey,
  hasAlreadyClaimedInCycle,
} from './src/verification/missionEngine';

const UI = {
  bg: '#FDF6EC',
  primary: '#E8833A',
  green: '#4CAF50',
  text: '#2D2A26',
  gray: '#9E9A93',
  white: '#FFFFFF',
  softOrange: '#FDE8D7',
  softGreen: '#E6F5E7',
};

type ViewScreen =
  | 'intro'
  | 'role'
  | 'home'
  | 'detail'
  | 'done'
  | 'rewards'
  | 'profile';

type UserRole = 'parent' | 'member';

const INTRO_SLIDES = [
  'سلام! بابا برقی اینجاست.',
  'با قدم‌های ساده برق را کم کن.',
  'XP و برگ سبز جمع کن.',
  'آمادهٔ شروع بازی خانوادگی هستی؟',
];

const toFa = (v: number | string) => {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(v ?? '0').replace(/\d/g, (d) => digits[parseInt(d, 10)]);
};

export default function App() {
  return (
    <SafeAreaProvider>
      <BabaBarghiRoot />
    </SafeAreaProvider>
  );
}

function BabaBarghiRoot() {
  const insets = useSafeAreaInsets();
  const [fontsLoaded] = useFonts({
    Vazirmatn_400Regular,
    Vazirmatn_700Bold,
  });

  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<ViewScreen>('intro');
  const [introIdx, setIntroIdx] = useState(0);
  const [role, setRole] = useState<UserRole>('member');
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [selectedMissionIdx, setSelectedMissionIdx] = useState(0);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [nudgeText, setNudgeText] = useState('قدم‌به‌قدم با هم می‌ریم.');
  const [ledger, setLedger] = useState<LedgerTransaction[]>([]);
  const [lastEarned, setLastEarned] = useState<{ xp: number; leaves: number }>({
    xp: 0,
    leaves: 0,
  });

  const doneScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [savedRole, savedDone, savedLedger] = await Promise.all([
          AsyncStorage.getItem('@bb_v2:role'),
          AsyncStorage.getItem('@bb_v2:done'),
          AsyncStorage.getItem('@bb_v2:ledger'),
        ]);
        if (!alive) return;
        if (savedRole === 'parent' || savedRole === 'member') setRole(savedRole);
        if (savedDone) {
          const parsedDone = JSON.parse(savedDone);
          if (Array.isArray(parsedDone)) setDoneIds(parsedDone);
        }
        if (savedLedger) {
          const parsedLedger = JSON.parse(savedLedger);
          if (Array.isArray(parsedLedger)) setLedger(parsedLedger);
        }
      } catch {}
      if (alive) setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.multiSet([
      ['@bb_v2:role', role],
      ['@bb_v2:done', JSON.stringify(doneIds)],
      ['@bb_v2:ledger', JSON.stringify(ledger)],
    ]).catch(() => {});
  }, [ready, role, doneIds, ledger]);

  const currentIdx = useMemo(() => {
    const idx = BABA_MISSIONS.findIndex((m) => !doneIds.includes(m.id));
    return idx === -1 ? BABA_MISSIONS.length - 1 : idx;
  }, [doneIds]);

  const activeMission: BabaMission =
    BABA_MISSIONS[selectedMissionIdx] || BABA_MISSIONS[currentIdx];

  useEffect(() => {
    if (screen !== 'detail') return;
    setCheckedSteps({});
    setNudgeText('قدم‌به‌قدم با هم می‌ریم.');
    const timer = setTimeout(() => {
      setCheckedSteps((curr) => {
        if (Object.keys(curr).length === 0) {
          setNudgeText('قدم اول رو بزن، کمکت می‌کنم!');
        }
        return curr;
      });
    }, 30000);
    return () => clearTimeout(timer);
  }, [screen, activeMission.id]);

  useEffect(() => {
    if (screen !== 'done') return;
    doneScale.setValue(0.8);
    Animated.spring(doneScale, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();
  }, [screen, doneScale]);

  const ledgerTotals = useMemo(() => computeBalancesFromLedger(ledger), [ledger]);
  const baseEval = useMemo(
    () =>
      evaluateElectricity({
        kwh: Math.max(80, 220 - doneIds.length * 10),
        homeArea: 110,
        members: 3,
        baseGreenLeaves: 3,
      }),
    [doneIds.length]
  );

  const totalXp = 45 + ledgerTotals.totalXp;
  const totalLeaves = 3 + ledgerTotals.totalGreenLeaves;
  const efficiencyPct = Math.min(99, 72 + doneIds.length * 2);

  const openMission = (idx: number) => {
    setSelectedMissionIdx(idx);
    setScreen('detail');
  };

  const allStepsChecked =
    activeMission.steps.length > 0 &&
    activeMission.steps.every((s) => Boolean(checkedSteps[s.id]));

  const completeMission = () => {
    if (!allStepsChecked) return;
    const cycle = getCycleKey();
    const alreadyClaimed = hasAlreadyClaimedInCycle(ledger, activeMission.id, cycle);

    if (!doneIds.includes(activeMission.id)) {
      setDoneIds((prev) => [...prev, activeMission.id]);
    }

    if (!alreadyClaimed) {
      const tx: LedgerTransaction = {
        id: `tx_${Date.now()}`,
        createdAtIso: new Date().toISOString(),
        eventType: 'mission_self_xp',
        missionId: activeMission.id,
        cycleKey: cycle,
        xpDelta: activeMission.xp,
        greenLeafDelta: activeMission.leaves,
        note: activeMission.title,
        isSimulated: false,
      };
      setLedger((prev) => [tx, ...prev]);
      setLastEarned({ xp: activeMission.xp, leaves: activeMission.leaves });
    } else {
      setLastEarned({ xp: 0, leaves: 0 });
    }

    setScreen('done');
  };

  if (!fontsLoaded || !ready) {
    return (
      <View style={styles.center}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={UI.primary} />
      </View>
    );
  }

  const showBottomTabs =
    screen === 'home' || screen === 'rewards' || screen === 'profile';

  const currentMissionObj = BABA_MISSIONS[currentIdx];
  const isCurrentMissionUndone =
    currentMissionObj && !doneIds.includes(currentMissionObj.id);

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top, paddingBottom: showBottomTabs ? 0 : insets.bottom },
      ]}
    >
      <StatusBar barStyle="dark-content" />

      {screen === 'intro' && (
        <View style={styles.padScreen}>
          <Text style={styles.stepCounter} numberOfLines={1}>
            {toFa(introIdx + 1)} / {toFa(INTRO_SLIDES.length)}
          </Text>
          <View style={styles.card}>
            <BabaBarghiCharacter mode="floating" />
            <Text style={styles.introTitle} numberOfLines={1}>
              {INTRO_SLIDES[introIdx]}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              if (introIdx < INTRO_SLIDES.length - 1) setIntroIdx((i) => i + 1);
              else setScreen('role');
            }}
          >
            <Text style={styles.primaryBtnText}>بعدی</Text>
          </TouchableOpacity>
        </View>
      )}

      {screen === 'role' && (
        <View style={styles.padScreen}>
          <Text style={styles.screenHeading} numberOfLines={1}>
            نقش را انتخاب کن
          </Text>
          <View style={styles.roleStack}>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => {
                setRole('parent');
                setScreen('home');
              }}
            >
              <Ionicons name="shield-checkmark-outline" size={22} color={UI.white} />
              <Text style={styles.primaryBtnText}>سرپرست خانواده</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.greenBtn}
              onPress={() => {
                setRole('member');
                setScreen('home');
              }}
            >
              <Ionicons name="happy-outline" size={22} color={UI.white} />
              <Text style={styles.primaryBtnText}>عضو خانواده</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {screen === 'home' && (
        <View style={styles.flexOne}>
          {isCurrentMissionUndone && (
            <View style={styles.banner}>
              <Ionicons name="notifications-outline" size={18} color={UI.primary} />
              <Text style={styles.bannerText} numberOfLines={1}>
                ۱ مأموریت امروز باقی مونده
              </Text>
              <TouchableOpacity
                style={styles.bannerGo}
                onPress={() => openMission(currentIdx)}
              >
                <Text style={styles.bannerGoText}>بریم</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{toFa(totalXp)}</Text>
              <Text style={styles.statLbl} numberOfLines={1}>XP</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: UI.green }]}>
                {toFa(totalLeaves)}
              </Text>
              <Text style={styles.statLbl} numberOfLines={1}>برگ سبز</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{toFa(efficiencyPct)}٪</Text>
              <Text style={styles.statLbl} numberOfLines={1}>خوش‌مصرفی ٪</Text>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.mapScroll}
            showsVerticalScrollIndicator={false}
          >
            {BABA_MISSIONS.map((m, idx) => {
              const done = doneIds.includes(m.id);
              const isCurr = idx === currentIdx && !done;
              const isLocked = idx > currentIdx;
              const shiftX = idx % 2 === 0 ? -34 : 34;

              return (
                <View key={m.id} style={styles.stationSlot}>
                  {idx > 0 && <View style={styles.curveLine} />}
                  <View style={{ transform: [{ translateX: shiftX }], alignItems: 'center' }}>
                    <TouchableOpacity
                      disabled={isLocked}
                      onPress={() => openMission(idx)}
                      style={[
                        styles.stationCircle,
                        {
                          backgroundColor: done
                            ? UI.green
                            : isCurr
                            ? UI.primary
                            : '#D8D4CC',
                        },
                        isCurr && styles.stationCurrent,
                      ]}
                    >
                      {done ? (
                        <Ionicons name="checkmark" size={26} color={UI.white} />
                      ) : isLocked ? (
                        <Ionicons name="lock-closed" size={20} color={UI.white} />
                      ) : (
                        <Text style={styles.stationNum}>{toFa(idx + 1)}</Text>
                      )}
                    </TouchableOpacity>
                    <Text style={styles.stationTitle} numberOfLines={1}>
                      {m.title}
                    </Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.homeMascot}>
            <BabaBarghiCharacter
              mode="pointing"
              bubbleText={
                isCurrentMissionUndone ? 'مأموریت امروز منتظرته! 👇' : 'اینو انجام بده!'
              }
            />
          </View>
        </View>
      )}

      {screen === 'detail' && (
        <View style={styles.padScreen}>
          <BabaBarghiCharacter mode="floating" bubbleText={nudgeText} />

          <Text style={styles.missionTitle} numberOfLines={1}>
            {activeMission.title}
          </Text>
          <Text style={styles.rewardTag} numberOfLines={1}>
            +{toFa(activeMission.xp)} XP • +{toFa(activeMission.leaves)} برگ سبز
          </Text>

          <ScrollView style={styles.flexOne} showsVerticalScrollIndicator={false}>
            {activeMission.steps.map((step, i) => {
              const checked = Boolean(checkedSteps[step.id]);
              return (
                <TouchableOpacity
                  key={step.id}
                  style={[styles.stepRow, checked && styles.stepRowChecked]}
                  onPress={() =>
                    setCheckedSteps((prev) => ({ ...prev, [step.id]: !checked }))
                  }
                >
                  <View style={styles.stepNumCircle}>
                    <Text style={styles.stepNumText}>{toFa(i + 1)}</Text>
                  </View>
                  <Text style={styles.stepText} numberOfLines={1}>
                    {step.text}
                  </Text>
                  <Ionicons
                    name={checked ? 'checkmark-circle' : 'checkmark-circle-outline'}
                    size={24}
                    color={checked ? UI.green : UI.gray}
                  />
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <TouchableOpacity
            disabled={!allStepsChecked}
            style={[
              styles.primaryBtn,
              { backgroundColor: allStepsChecked ? UI.green : UI.gray },
            ]}
            onPress={completeMission}
          >
            <Text style={styles.primaryBtnText}>
              {allStepsChecked ? 'انجام دادم ✓' : 'اول قدم‌ها رو تیک بزن'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {screen === 'done' && (
        <View style={styles.padScreen}>
          <BabaBarghiCharacter mode="floating" bubbleText="آفرین قهرمان! ⚡" />

          <Animated.View style={[styles.doneCard, { transform: [{ scale: doneScale }] }]}>
            <Text style={styles.doneText} numberOfLines={1}>
              +{toFa(lastEarned.xp)} XP • +{toFa(lastEarned.leaves)} برگ سبز
            </Text>
          </Animated.View>

          <TouchableOpacity style={styles.primaryBtn} onPress={() => setScreen('home')}>
            <Text style={styles.primaryBtnText}>برگشت به نقشه</Text>
          </TouchableOpacity>
        </View>
      )}

      {screen === 'rewards' && (
        <View style={styles.padScreen}>
          <View style={styles.card}>
            <Ionicons name="gift-outline" size={32} color={UI.primary} />
            <Text style={styles.infoLine} numberOfLines={1}>
              جایزهٔ فعلی: {toFa(doneIds.length)} / {toFa(10)}
            </Text>
          </View>
          <View style={styles.solarBox}>
            <Ionicons name="sunny-outline" size={30} color={UI.green} />
            <Text style={styles.infoLine} numberOfLines={1}>
              مسیر خورشیدی به‌زودی
            </Text>
          </View>
        </View>
      )}

      {screen === 'profile' && (
        <View style={styles.padScreen}>
          <View style={styles.card}>
            <Text style={styles.infoLine} numberOfLines={1}>
              نقش: {role === 'parent' ? 'سرپرست خانواده' : 'عضو خانواده'}
            </Text>
            <Text style={styles.infoLine} numberOfLines={1}>
              XP: {toFa(totalXp)} • برگ سبز: {toFa(totalLeaves)}
            </Text>
            <Text style={styles.infoLine} numberOfLines={1}>
              نشان‌ها: {toFa(doneIds.length)} • وضعیت: {baseEval.mode}
            </Text>
          </View>
          <TouchableOpacity style={styles.greenBtn} onPress={() => setScreen('role')}>
            <Text style={styles.primaryBtnText}>تغییر نقش</Text>
          </TouchableOpacity>
        </View>
      )}

      {showBottomTabs && (
        <View style={[styles.bottomTabs, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <TouchableOpacity style={styles.tabItem} onPress={() => setScreen('home')}>
            <Ionicons
              name={screen === 'home' ? 'map' : 'map-outline'}
              size={22}
              color={screen === 'home' ? UI.primary : UI.gray}
            />
            <Text
              style={[styles.tabTxt, screen === 'home' && styles.tabTxtActive]}
              numberOfLines={1}
            >
              نقشه
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabItem} onPress={() => setScreen('rewards')}>
            <Ionicons
              name={screen === 'rewards' ? 'gift' : 'gift-outline'}
              size={22}
              color={screen === 'rewards' ? UI.primary : UI.gray}
            />
            <Text
              style={[styles.tabTxt, screen === 'rewards' && styles.tabTxtActive]}
              numberOfLines={1}
            >
              جوایز
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tabItem} onPress={() => setScreen('profile')}>
            <Ionicons
              name={screen === 'profile' ? 'person' : 'person-outline'}
              size={22}
              color={screen === 'profile' ? UI.primary : UI.gray}
            />
            <Text
              style={[styles.tabTxt, screen === 'profile' && styles.tabTxtActive]}
              numberOfLines={1}
            >
              پروفایل
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: UI.bg },
  flexOne: { flex: 1 },
  center: { flex: 1, backgroundColor: UI.bg, alignItems: 'center', justifyContent: 'center' },
  padScreen: { flex: 1, padding: 18, justifyContent: 'space-between' },
  stepCounter: {
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 13,
    color: UI.gray,
    textAlign: 'left',
  },
  card: {
    backgroundColor: UI.white,
    borderRadius: 18,
    padding: 22,
    alignItems: 'center',
    gap: 14,
    shadowColor: UI.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  introTitle: {
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 18,
    color: UI.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  screenHeading: {
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 20,
    color: UI.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  roleStack: { gap: 14 },
  primaryBtn: {
    height: 58,
    borderRadius: 16,
    backgroundColor: UI.primary,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  greenBtn: {
    height: 58,
    borderRadius: 16,
    backgroundColor: UI.green,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 17,
    color: UI.white,
    writingDirection: 'rtl',
  },
  banner: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: UI.softOrange,
    marginHorizontal: 16,
    marginTop: 6,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  bannerText: {
    flex: 1,
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 12,
    color: UI.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  bannerGo: {
    backgroundColor: UI.primary,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  bannerGoText: {
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 12,
    color: UI.white,
  },
  statsRow: {
    flexDirection: 'row-reverse',
    backgroundColor: UI.white,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 18,
    paddingVertical: 12,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statNum: { fontFamily: 'Vazirmatn_700Bold', fontSize: 17, color: UI.text },
  statLbl: { fontFamily: 'Vazirmatn_400Regular', fontSize: 11, color: UI.gray },
  mapScroll: { alignItems: 'center', paddingTop: 8, paddingBottom: 130 },
  stationSlot: { alignItems: 'center' },
  curveLine: { width: 3, height: 18, backgroundColor: '#E5DDD0' },
  stationCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: UI.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stationCurrent: { transform: [{ scale: 1.12 }] },
  stationNum: { fontFamily: 'Vazirmatn_700Bold', fontSize: 20, color: UI.white },
  stationTitle: {
    marginTop: 6,
    maxWidth: 150,
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 12,
    color: UI.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  homeMascot: { position: 'absolute', left: 16, bottom: 12 },
  missionTitle: {
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 19,
    color: UI.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  rewardTag: {
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 13,
    color: UI.green,
    textAlign: 'center',
    marginBottom: 10,
  },
  stepRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: UI.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    gap: 10,
  },
  stepRowChecked: { backgroundColor: UI.softGreen },
  stepNumCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: UI.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { fontFamily: 'Vazirmatn_700Bold', fontSize: 13, color: UI.primary },
  stepText: {
    flex: 1,
    fontFamily: 'Vazirmatn_400Regular',
    fontSize: 14,
    color: UI.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  doneCard: {
    backgroundColor: UI.softGreen,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
  },
  doneText: { fontFamily: 'Vazirmatn_700Bold', fontSize: 18, color: UI.text },
  solarBox: {
    backgroundColor: UI.softGreen,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    gap: 10,
  },
  infoLine: {
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 15,
    color: UI.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  bottomTabs: {
    flexDirection: 'row-reverse',
    backgroundColor: UI.white,
    borderTopWidth: 1,
    borderTopColor: '#ECE4D8',
    paddingTop: 8,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabTxt: { fontFamily: 'Vazirmatn_400Regular', fontSize: 11, color: UI.gray, marginTop: 2 },
  tabTxtActive: { fontFamily: 'Vazirmatn_700Bold', color: UI.primary },
});