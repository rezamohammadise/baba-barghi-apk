// src/components/BabaBarghiMascot.tsx
import React, { useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type MascotMode = 'low' | 'normal' | 'high';

interface Props {
  mode: MascotMode;
  excessKwh: number;
  savedKwh: number;
}

const THEME: Record<
  MascotMode,
  {
    bg: string;
    subText: string;
    badgeBg: string;
    iconName: keyof typeof Ionicons.glyphMap;
  }
> = {
  low: {
    bg: '#059669',
    subText: '#D1FAE5',
    badgeBg: '#047857',
    iconName: 'leaf',
  },
  normal: {
    bg: '#F59E0B',
    subText: '#FEF3C7',
    badgeBg: '#B45309',
    iconName: 'flash',
  },
  high: {
    bg: '#DC2626',
    subText: '#FEE2E2',
    badgeBg: '#991B1B',
    iconName: 'warning',
  },
};

export const BabaBarghiMascot: React.FC<Props> = ({
  mode,
  excessKwh,
  savedKwh,
}) => {
  const bobAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, {
          toValue: -5,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(bobAnim, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1100,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1100,
          useNativeDriver: true,
        }),
      ])
    );
    bobLoop.start();
    pulseLoop.start();
    return () => {
      bobLoop.stop();
      pulseLoop.stop();
    };
  }, [bobAnim, pulseAnim]);

  const theme = THEME[mode];
  const safeExcess = excessKwh ?? 0;
  const safeSaved = savedKwh ?? 0;

  const titleText =
    mode === 'high'
      ? `هشدار بابا برقی: ${safeExcess} کیلووات بیشتر از حد مجاز مصرف کردی!`
      : mode === 'low'
      ? `آفرین از بابا برقی: ${safeSaved} کیلووات کمتر مصرف کردی (ثبت برگ سبز)`
      : 'بابا برقی: مصرف برق در محدوده استاندارد است';

  const subText =
    mode === 'high'
      ? 'مصرف مازاد هم جریمه پلکانی دارد و هم به صنعت و آینده فرزندان فشار می‌آورد.'
      : mode === 'low'
      ? 'با ادامه این روند، هر ۱۰۰۰ برگ سبز را به وام کم‌بهره تبدیل کن.'
      : 'برای دریافت برگ سبز بیشتر و نزدیک شدن به سهم وام، مصرف را بهینه نگه دار.';

  return (
    <View
      style={[styles.card, { backgroundColor: theme.bg }]}
      accessibilityRole="summary"
      accessibilityLabel={`${titleText}. ${subText}`}
    >
      <Animated.View
        style={[styles.avatarWrap, { transform: [{ translateY: bobAnim }] }]}
      >
        <Animated.View
          style={[styles.avatarPulse, { transform: [{ scale: pulseAnim }] }]}
        >
          <View style={styles.avatar}>
            <Ionicons name={theme.iconName} size={26} color={theme.badgeBg} />
            <View style={[styles.boltBadge, { backgroundColor: theme.badgeBg }]}>
              <Ionicons name="flash" size={14} color="#FFFFFF" />
            </View>
          </View>
        </Animated.View>
      </Animated.View>

      <View style={styles.content}>
        <Text style={styles.title}>{titleText}</Text>
        <Text style={[styles.sub, { color: theme.subText }]}>{subText}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarWrap: {
    // فقط آواتار bob می‌شود، نه کل کارت
  },
  avatarPulse: {
    // فقط آواتار pulse می‌شود
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  boltBadge: {
    position: 'absolute',
    bottom: -2,
    left: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    minWidth: 0,
    marginRight: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sub: {
    fontSize: 11,
    lineHeight: 18,
    marginTop: 4,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});