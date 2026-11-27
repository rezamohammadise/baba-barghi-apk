// src/components/NotifListenerBar.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Mode = 'low' | 'normal' | 'high';

interface Props {
  mode: Mode;
  excessKwh: number;
  leavesToNextLoan: number;
  missedLoanPotentialToman: number;
}

const THEME: Record<
  Mode,
  { bg: string; border: string; color: string; iconName: keyof typeof Ionicons.glyphMap }
> = {
  low: {
    bg: '#ECFDF5',
    border: '#6EE7B7',
    color: '#047857',
    iconName: 'leaf',
  },
  normal: {
    bg: '#FFFBEB',
    border: '#FCD34D',
    color: '#B45309',
    iconName: 'notifications-active',
  },
  high: {
    bg: '#FEF2F2',
    border: '#FCA5A5',
    color: '#991B1B',
    iconName: 'warning',
  },
};

const ROTATE_MS = 5500;

export const NotifListenerBar: React.FC<Props> = ({
  mode,
  excessKwh,
  leavesToNextLoan,
  missedLoanPotentialToman,
}) => {
  const [idx, setIdx] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const safeExcess = excessKwh ?? 0;
  const safeLeaves = leavesToNextLoan ?? 1000;
  const safeMissed = missedLoanPotentialToman ?? 0;

  const messages = useMemo<string[]>(() => {
    if (mode === 'high') {
      return [
        `پوش‌نوتیف: اگر این ماه ${safeExcess} کیلووات کمتر مصرف کرده بودی، به جای جریمه به وام نزدیک‌تر می‌شدی (پتانسیل وام از دست‌رفته: ${Math.round(
          safeMissed / 1_000_000
        )} میلیون تومان).`,
        'شنونده هشدار: می‌دونستی مصرف زیاد برق امروز باعث میشه در آینده بچه‌هات بی‌برقی و گرانی رو تجربه کنن؟',
      ];
    }
    if (mode === 'low') {
      return [
        `پوش‌نوتیف خوش‌مصرفی: عالیه! فقط ${safeLeaves} برگ سبز دیگه تا دریافت وام بعدی فاصله داری.`,
        'شنونده تشویقی: با الگوی کم‌مصرف فعلی، هم قبضت کمتره و هم سهم وام کم‌بهره‌ات جلو می‌رود.',
      ];
    }
    return [
      `شنونده برق: هر ۱۰۰۰ برگ سبز برابر با ۱ وام است؛ ${safeLeaves} برگ سبز تا وام بعدی باقی است.`,
      'پوش‌نوتیف: مصرف را پایین نگه دار تا از پله جریمه دور بمانی و برگ سبز بیشتری بگیری.',
    ];
  }, [mode, safeExcess, safeLeaves, safeMissed]);

  // ریست ایندکس وقتی محتوا عوض می‌شود
  useEffect(() => {
    setIdx(0);
  }, [messages]);

  // چرخش پیام‌ها
  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % messages.length);
    }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [messages]);

  // fade-in برای هر پیام جدید
  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [idx, fadeAnim]);

  const theme = THEME[mode];
  const currentMessage = messages[idx] ?? messages[0] ?? '';

  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: theme.bg, borderColor: theme.border },
      ]}
    >
      <Ionicons name={theme.iconName} size={19} color={theme.color} />
      <Animated.Text
        style={[styles.text, { color: theme.color, opacity: fadeAnim }]}
        accessibilityLiveRegion="polite"
        accessibilityRole="text"
      >
        {currentMessage}
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    minHeight: 62, // جلوی پرش ارتفاع هنگام تغییر پیام کوتاه/بلند را می‌گیرد
  },
  text: {
    flex: 1,
    minWidth: 0,
    marginRight: 10,
    fontSize: 12,
    lineHeight: 19,
    fontWeight: '600',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});