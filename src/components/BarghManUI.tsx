// src/components/BarghManUI.tsx
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ADVENTURE_STAGES,
  AdventureStage,
  MissionDefinition,
} from '../verification/missionEngine';

export const PALETTE = {
  canvas: '#FFFDF5',
  surface: '#FFFFFF',
  sun: '#F59E0B',
  sunSoft: '#FEF3C7',
  leaf: '#10B981',
  leafSoft: '#D1FAE5',
  sky: '#0284C7',
  skySoft: '#E0F2FE',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  ink: '#0F172A',
  muted: '#64748B',
  line: '#F1E5B5',
  locked: '#F1F5F9',
};

export const toFa = (v: number | string) => {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(v ?? '0').replace(/\d/g, (d) => map[parseInt(d, 10)]);
};

export const BabaHeroBubble: React.FC<{
  headline: string;
  subline: string;
  tone?: 'cheer' | 'warn';
}> = ({ headline, subline, tone = 'cheer' }) => {
  const floatY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, { toValue: -4, duration: 1000, useNativeDriver: true }),
        Animated.timing(floatY, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatY]);

  const badgeColor = tone === 'warn' ? PALETTE.danger : PALETTE.sun;

  return (
    <View style={styles.babaCard}>
      <Animated.View
        style={[
          styles.babaCircle,
          { backgroundColor: badgeColor, transform: [{ translateY: floatY }] },
        ]}
      >
        <Ionicons name={tone === 'warn' ? 'flash' : 'happy'} size={28} color="#FFFFFF" />
      </Animated.View>
      <View style={{ flex: 1 }}>
        <Text style={styles.babaTitle}>{headline}</Text>
        <Text style={styles.babaSub}>{subline}</Text>
      </View>
    </View>
  );
};

export const SpotlightMissionCard: React.FC<{
  mission: MissionDefinition;
  statusLabel: string;
  onPress: () => void;
}> = ({ mission, statusLabel, onPress }) => {
  return (
    <View style={styles.spotlightCard}>
      <View style={styles.spotlightTop}>
        <Text style={styles.spotlightBadge}>مأموریت امروز</Text>
        <Text style={styles.spotlightStatus}>{statusLabel}</Text>
      </View>

      <View style={styles.spotlightBody}>
        <View style={styles.spotlightArt}>
          <Ionicons name={mission.icon} size={30} color={PALETTE.sun} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.spotlightTitle}>{mission.title}</Text>
          <Text style={styles.spotlightDesc}>{mission.instruction}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.primaryActionBtn} onPress={onPress} activeOpacity={0.85}>
        <Ionicons name="play" size={20} color="#FFFFFF" />
        <Text style={styles.primaryActionTxt}>شروع مأموریت</Text>
      </TouchableOpacity>
    </View>
  );
};

export const VisualAdventureMap: React.FC<{
  xpPoints: number;
  activeStage: number;
  onSelectStage: (stage: AdventureStage) => void;
}> = ({ xpPoints, activeStage, onSelectStage }) => {
  return (
    <View style={styles.mapBox}>
      <Text style={styles.mapTitle}>مسیر ماجراجویی</Text>
      {ADVENTURE_STAGES.map((st: AdventureStage, idx: number) => {
        const unlocked = xpPoints >= st.requiredXp;
        const done =
          idx < ADVENTURE_STAGES.length - 1 &&
          xpPoints >= ADVENTURE_STAGES[idx + 1].requiredXp;
        const isCurrent = unlocked && !done;
        const selected = activeStage === st.level;

        const circleBg = !unlocked
          ? PALETTE.locked
          : done
          ? PALETTE.leaf
          : isCurrent
          ? PALETTE.sun
          : PALETTE.sky;

        return (
          <TouchableOpacity
            key={st.id}
            style={[styles.mapStepRow, selected && styles.mapStepSelected]}
            onPress={() => onSelectStage(st)}
            activeOpacity={0.85}
          >
            <View style={[styles.mapNode, { backgroundColor: circleBg }]}>
              <Ionicons
                name={!unlocked ? 'lock-closed' : done ? 'checkmark' : st.icon}
                size={22}
                color={!unlocked ? PALETTE.muted : '#FFFFFF'}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.mapStepName}>
                {toFa(st.level)}. {st.title}
              </Text>
              <Text style={styles.mapStepState}>
                {!unlocked ? 'قفل‌شده' : done ? 'تکمیل‌شده' : 'مرحله فعلی'}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  babaCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    backgroundColor: PALETTE.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: PALETTE.line,
    padding: 14,
    marginBottom: 14,
  },
  babaCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  babaTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: PALETTE.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  babaSub: {
    fontSize: 12,
    color: PALETTE.muted,
    marginTop: 3,
    lineHeight: 20,
    textAlign: 'right',
    writingDirection: 'rtl',
  },

  spotlightCard: {
    backgroundColor: PALETTE.surface,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: PALETTE.sun,
    padding: 16,
    marginBottom: 14,
  },
  spotlightTop: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  spotlightBadge: {
    backgroundColor: PALETTE.sunSoft,
    color: '#92400E',
    fontSize: 11,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  spotlightStatus: {
    fontSize: 11,
    color: PALETTE.muted,
    fontWeight: 'bold',
  },
  spotlightBody: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  spotlightArt: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: PALETTE.sunSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spotlightTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: PALETTE.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  spotlightDesc: {
    fontSize: 12,
    color: PALETTE.muted,
    marginTop: 4,
    lineHeight: 20,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  primaryActionBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: PALETTE.sun,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryActionTxt: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  mapBox: {
    backgroundColor: PALETTE.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: PALETTE.line,
    padding: 16,
    marginBottom: 14,
  },
  mapTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: PALETTE.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 10,
  },
  mapStepRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 14,
    marginBottom: 8,
    backgroundColor: PALETTE.canvas,
  },
  mapStepSelected: {
    borderWidth: 1.5,
    borderColor: PALETTE.sun,
  },
  mapNode: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapStepName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: PALETTE.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  mapStepState: {
    fontSize: 11,
    color: PALETTE.muted,
    marginTop: 2,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});