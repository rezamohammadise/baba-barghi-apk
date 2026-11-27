// src/components/GameWidgets.tsx
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ADVENTURE_STAGES,
  AdventureStage,
  PlayMission,
} from '../game/gameEngine';

export const GAME_THEME = {
  bg: '#FFFDF5',
  card: '#FFFFFF',
  primary: '#F59E0B',      // زرد-کهربایی شاد و گرم
  primaryDark: '#D97706',
  primarySoft: '#FEF3C7',
  accentMint: '#10B981',   // سبز برگ و پیشرفت
  accentMintSoft: '#D1FAE5',
  accentSky: '#0284C7',    // آبی روشن و دوست‌داشتنی
  accentSkySoft: '#E0F2FE',
  rewardGold: '#EAB308',
  alertRed: '#EF4444',
  alertRedSoft: '#FEE2E2',
  ink: '#1E293B',
  muted: '#64748B',
  border: '#FDE68A',
  lockedBg: '#F1F5F9',
  lockedBorder: '#CBD5E1',
};

const toFa = (n: number | string) => {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(n ?? '0').replace(/\d/g, (d) => digits[parseInt(d, 10)]);
};

export const BabaCoachCard: React.FC<{
  mood: 'cheer' | 'alert' | 'celebrate';
  message: string;
  ctaLabel?: string;
  onCtaPress?: () => void;
}> = ({ mood, message, ctaLabel, onCtaPress }) => {
  const bounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: -5, duration: 900, useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [bounce]);

  const isAlert = mood === 'alert';
  const bannerColor = isAlert ? GAME_THEME.alertRed : GAME_THEME.primary;
  const softBg = isAlert ? GAME_THEME.alertRedSoft : GAME_THEME.primarySoft;

  return (
    <View style={[styles.coachBox, { backgroundColor: softBg, borderColor: bannerColor }]}>
      <Animated.View
        style={[
          styles.coachAvatar,
          { backgroundColor: bannerColor, transform: [{ translateY: bounce }] },
        ]}
      >
        <Ionicons
          name={mood === 'celebrate' ? 'sparkles' : isAlert ? 'flash' : 'happy'}
          size={28}
          color="#FFFFFF"
        />
      </Animated.View>

      <View style={styles.coachBody}>
        <Text style={[styles.coachName, { color: isAlert ? '#991B1B' : '#92400E' }]}>
          بابا برقی
        </Text>
        <Text style={styles.coachMessage}>{message}</Text>
        {ctaLabel && onCtaPress && (
          <TouchableOpacity
            style={[styles.coachMiniBtn, { backgroundColor: bannerColor }]}
            onPress={onCtaPress}
            activeOpacity={0.85}
          >
            <Text style={styles.coachMiniBtnText}>{ctaLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export const TodayMissionHero: React.FC<{
  mission: PlayMission;
  completed: boolean;
  onStartMission: () => void;
}> = ({ mission, completed, onStartMission }) => {
  return (
    <View style={styles.missionHeroCard}>
      <View style={styles.missionTopRow}>
        <View style={styles.leafBadge}>
          <Ionicons name="leaf" size={15} color="#047857" />
          <Text style={styles.leafBadgeText}>+{toFa(mission.leafReward)} برگ سبز</Text>
        </View>
        <Text style={styles.missionTag}>مأموریت امروز</Text>
      </View>

      <View style={styles.missionCenterRow}>
        <View style={styles.missionArtCircle}>
          <Ionicons name={mission.icon} size={32} color={GAME_THEME.primaryDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.missionHeroTitle}>{mission.title}</Text>
          <Text style={styles.missionHeroAction}>{mission.actionText}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.bigStartBtn,
          completed && { backgroundColor: GAME_THEME.accentMint },
        ]}
        onPress={onStartMission}
        activeOpacity={0.85}
      >
        <Ionicons
          name={completed ? 'checkmark-circle' : 'play'}
          size={22}
          color="#FFFFFF"
        />
        <Text style={styles.bigStartBtnText}>
          {completed ? 'دوباره ببین یا ثبت کن' : 'شروع مأموریت'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export const AdventurePathView: React.FC<{
  points: number;
  selectedStageLevel: number;
  onSelectStage: (stage: AdventureStage) => void;
}> = ({ points, selectedStageLevel, onSelectStage }) => {
  return (
    <View style={styles.pathCard}>
      <Text style={styles.pathSectionTitle}>مسیر ماجراجویی برق‌من</Text>

      {ADVENTURE_STAGES.map((stage, idx) => {
        const unlocked = points >= stage.requiredPoints;
        const isCurrent =
          unlocked &&
          (idx === ADVENTURE_STAGES.length - 1 ||
            points < ADVENTURE_STAGES[idx + 1].requiredPoints);
        const isCompleted =
          idx < ADVENTURE_STAGES.length - 1 &&
          points >= ADVENTURE_STAGES[idx + 1].requiredPoints;

        const isLeft = idx % 2 === 0;
        const isSelected = selectedStageLevel === stage.level;

        const nodeBg = !unlocked
          ? GAME_THEME.lockedBg
          : isCompleted
          ? GAME_THEME.accentMint
          : isCurrent
          ? GAME_THEME.primary
          : GAME_THEME.accentSky;

        const nodeBorder = !unlocked
          ? GAME_THEME.lockedBorder
          : isSelected
          ? GAME_THEME.ink
          : nodeBg;

        return (
          <View key={stage.id} style={styles.stageRowWrap}>
            {idx > 0 && (
              <View
                style={[
                  styles.connectorLine,
                  { backgroundColor: unlocked ? GAME_THEME.accentMint : GAME_THEME.lockedBorder },
                ]}
              />
            )}

            <TouchableOpacity
              style={[
                styles.stageNodeRow,
                { justifyContent: isLeft ? 'flex-start' : 'flex-end' },
              ]}
              onPress={() => onSelectStage(stage)}
              activeOpacity={0.85}
            >
              <View style={styles.stageInfoCol}>
                <Text style={styles.stageStepLabel}>
                  مرحله {toFa(stage.level)} •{' '}
                  {!unlocked ? 'قفل' : isCompleted ? 'تکمیل‌شده' : 'مرحله فعلی'}
                </Text>
                <Text style={styles.stageName}>{stage.title}</Text>
                <Text style={styles.stageSub}>{stage.subtitle}</Text>
              </View>

              <View
                style={[
                  styles.stageCircle,
                  { backgroundColor: nodeBg, borderColor: nodeBorder },
                ]}
              >
                <Ionicons
                  name={!unlocked ? 'lock-closed' : isCompleted ? 'checkmark' : stage.icon}
                  size={28}
                  color={!unlocked ? GAME_THEME.muted : '#FFFFFF'}
                />
              </View>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
};

export const RewardCelebrationModal: React.FC<{
  visible: boolean;
  missionTitle: string;
  leavesEarned: number;
  xpEarned: number;
  onClose: () => void;
}> = ({ visible, missionTitle, leavesEarned, xpEarned, onClose }) => {
  const pop = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    if (visible) {
      pop.setValue(0.7);
      Animated.spring(pop, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, pop]);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.celebOverlay}>
        <Animated.View style={[styles.celebCard, { transform: [{ scale: pop }] }]}>
          <View style={styles.celebTrophy}>
            <Ionicons name="trophy" size={40} color="#FFFFFF" />
          </View>
          <Text style={styles.celebTitle}>آفرین! مأموریت انجام شد</Text>
          <Text style={styles.celebMission}>{missionTitle}</Text>

          <View style={styles.celebRewardsRow}>
            <View style={styles.celebPillGreen}>
              <Text style={styles.celebPillText}>+{toFa(leavesEarned)} برگ سبز</Text>
            </View>
            <View style={styles.celebPillYellow}>
              <Text style={styles.celebPillText}>+{toFa(xpEarned)} امتیاز</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.celebBtn} onPress={onClose} activeOpacity={0.85}>
            <Text style={styles.celebBtnText}>ادامه ماجراجویی</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  coachBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 2,
    padding: 14,
    marginBottom: 14,
    gap: 12,
  },
  coachAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachBody: { flex: 1 },
  coachName: {
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  coachMessage: {
    fontSize: 13,
    color: GAME_THEME.ink,
    lineHeight: 21,
    marginTop: 3,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  coachMiniBtn: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  coachMiniBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },

  missionHeroCard: {
    backgroundColor: GAME_THEME.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 2,
    borderColor: GAME_THEME.primary,
    marginBottom: 16,
  },
  missionTopRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  missionTag: {
    fontSize: 12,
    fontWeight: 'bold',
    color: GAME_THEME.primaryDark,
    writingDirection: 'rtl',
  },
  leafBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: GAME_THEME.accentMintSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  leafBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#047857',
  },
  missionCenterRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  missionArtCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: GAME_THEME.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionHeroTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: GAME_THEME.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  missionHeroAction: {
    fontSize: 13,
    color: GAME_THEME.muted,
    lineHeight: 21,
    marginTop: 4,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  bigStartBtn: {
    height: 52,
    borderRadius: 18,
    backgroundColor: GAME_THEME.primary,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bigStartBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    writingDirection: 'rtl',
  },

  pathCard: {
    backgroundColor: GAME_THEME.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: GAME_THEME.border,
    marginBottom: 16,
  },
  pathSectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: GAME_THEME.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 12,
  },
  stageRowWrap: {
    position: 'relative',
    marginBottom: 12,
  },
  connectorLine: {
    width: 4,
    height: 16,
    alignSelf: 'center',
    marginBottom: 4,
    borderRadius: 2,
  },
  stageNodeRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  stageInfoCol: {
    flex: 1,
  },
  stageStepLabel: {
    fontSize: 11,
    color: GAME_THEME.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  stageName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: GAME_THEME.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: 2,
  },
  stageSub: {
    fontSize: 11,
    color: GAME_THEME.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: 2,
  },
  stageCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },

  celebOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  celebCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 24,
    alignItems: 'center',
  },
  celebTrophy: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: GAME_THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  celebTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: GAME_THEME.ink,
    writingDirection: 'rtl',
  },
  celebMission: {
    fontSize: 13,
    color: GAME_THEME.muted,
    marginTop: 6,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  celebRewardsRow: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginTop: 16,
  },
  celebPillGreen: {
    backgroundColor: GAME_THEME.accentMintSoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  celebPillYellow: {
    backgroundColor: GAME_THEME.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  celebPillText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: GAME_THEME.ink,
  },
  celebBtn: {
    marginTop: 20,
    backgroundColor: GAME_THEME.accentMint,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
  },
  celebBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});