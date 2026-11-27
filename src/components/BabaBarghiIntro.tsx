// src/components/BabaBarghiIntro.tsx
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type ChosenRole = 'parent' | 'member';

export const INTRO_THEME = {
  creamBg: '#FAF6EE',     // 1. پس‌زمینه کرم/شیری ملایم
  terracotta: '#C86D51',  // 2. رنگ اصلی گرم (تراکوتای ملایم)
  sage: '#4F7765',        // 3. رنگ اقدام ثانویه / مکمل آرام
  surface: '#FFFFFF',     // 4. خنثی روشن (کارت گرد و نرم)
  ink: '#2B2623',         // 5. خنثی تیره گرم برای خوانایی
  muted: '#6E655F',
  softLine: '#EAE1D3',
};

const toFa = (n: number) => {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(n).replace(/\d/g, (d) => digits[parseInt(d, 10)]);
};

interface Props {
  step: number; // 1..4
  onNext: () => void;
  onChooseRole: (role: ChosenRole) => void;
  topInset: number;
  bottomInset: number;
}

export const BabaBarghiIntro: React.FC<Props> = ({
  step,
  onNext,
  onChooseRole,
  topInset,
  bottomInset,
}) => {
  const safeStep = Math.min(4, Math.max(1, step));
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -6,
          duration: 1100,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1100,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  const slideContent = (() => {
    switch (safeStep) {
      case 1:
        return {
          icon: 'flash' as const,
          text: 'سلام قهرمان! من بابا برقی هستم. آماده‌ای با خانواده‌ات قهرمان انرژی بشی؟',
        };
      case 2:
        return {
          icon: 'checkmark-circle-outline' as const,
          text: 'با انجام مأموریت‌ها، مصرف برق خانه‌ات رو مدیریت کن.',
        };
      case 3:
        return {
          icon: 'sunny-outline' as const,
          text: 'امتیاز بگیر، جایزه ببر و به دنیای انرژی خورشیدی برس.',
        };
      default:
        return {
          icon: 'people-outline' as const,
          text: 'نقش خودت را در بازی خانواده انتخاب کن.',
        };
    }
  })();

  return (
    <View
      style={[
        styles.container,
        { paddingTop: topInset + 24, paddingBottom: bottomInset + 28 },
      ]}
    >
      {/* هدر ساده با عنوان و نشانگر مرحله */}
      <View style={styles.headerRow}>
        <View style={styles.brandRow}>
          <Ionicons name="flash" size={20} color={INTRO_THEME.terracotta} />
          <Text style={styles.brandTitle}>بابا برقی</Text>
        </View>
        <Text style={styles.stepIndicator}>
          {toFa(safeStep)} از {toFa(4)}
        </Text>
      </View>

      {/* فضای سفید سخاوتمندانه و عنصر قهرمان میانی */}
      <View style={styles.centerStage}>
        <Animated.View
          style={[
            styles.characterBadge,
            { transform: [{ translateY: floatAnim }] },
          ]}
        >
          <Ionicons name={slideContent.icon} size={46} color={INTRO_THEME.surface} />
          <Text style={styles.characterLabel}>بابا برقی</Text>
        </Animated.View>

        <View style={styles.messageCard}>
          <Text style={styles.headlineText}>{slideContent.text}</Text>
          {safeStep === 1 && (
            <Text style={styles.sloganText}>کمتر مصرف کن، بیشتر به دست بیار!</Text>
          )}
        </View>
      </View>

      {/* دکمه‌های اقدام‌محور پایین صفحه (حداکثر ۲ دکمه) */}
      <View style={styles.footerActions}>
        {safeStep < 4 ? (
          <TouchableOpacity
            style={styles.primaryActionBtn}
            onPress={onNext}
            activeOpacity={0.85}
          >
            <Ionicons name="arrow-back" size={20} color={INTRO_THEME.surface} />
            <Text style={styles.primaryActionLabel}>رفتن به قدم بعد</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={() => onChooseRole('parent')}
              activeOpacity={0.85}
            >
              <Ionicons name="shield-checkmark-outline" size={22} color={INTRO_THEME.surface} />
              <Text style={styles.primaryActionLabel}>من سرپرست خانواده هستم</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryActionBtn}
              onPress={() => onChooseRole('member')}
              activeOpacity={0.85}
            >
              <Ionicons name="happy-outline" size={22} color={INTRO_THEME.surface} />
              <Text style={styles.secondaryActionLabel}>من عضو خانواده هستم</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: INTRO_THEME.creamBg,
    paddingHorizontal: 22,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  brandTitle: {
    fontSize: 18,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.ink,
    writingDirection: 'rtl',
  },
  stepIndicator: {
    fontSize: 13,
    fontFamily: 'Vazirmatn_400Regular',
    color: INTRO_THEME.muted,
    writingDirection: 'rtl',
  },
  centerStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  characterBadge: {
    width: 112,
    height: 112,
    borderRadius: 28,
    backgroundColor: INTRO_THEME.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: INTRO_THEME.ink,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  characterLabel: {
    marginTop: 4,
    fontSize: 12,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.surface,
    writingDirection: 'rtl',
  },
  messageCard: {
    width: '100%',
    backgroundColor: INTRO_THEME.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: INTRO_THEME.softLine,
    paddingVertical: 22,
    paddingHorizontal: 18,
    shadowColor: INTRO_THEME.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  headlineText: {
    fontSize: 18,
    lineHeight: 30,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.ink,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  sloganText: {
    marginTop: 12,
    fontSize: 13,
    fontFamily: 'Vazirmatn_400Regular',
    color: INTRO_THEME.muted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  footerActions: {
    gap: 12,
  },
  primaryActionBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: INTRO_THEME.terracotta,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryActionLabel: {
    fontSize: 15,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.surface,
    writingDirection: 'rtl',
  },
  secondaryActionBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: INTRO_THEME.sage,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  secondaryActionLabel: {
    fontSize: 15,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.surface,
    writingDirection: 'rtl',
  },
});