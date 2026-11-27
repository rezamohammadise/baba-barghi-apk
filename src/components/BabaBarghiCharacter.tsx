import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

const PALETTE = {
  primary: '#E8833A',
  white: '#FFFFFF',
  text: '#2D2A26',
  gray: '#9E9A93',
};

interface BabaBarghiCharacterProps {
  mode?: 'floating' | 'pointing';
  bubbleText?: string;
}

export const BabaBarghiCharacter: React.FC<BabaBarghiCharacterProps> = ({
  mode = 'floating',
  bubbleText,
}) => {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pointAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -8,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  useEffect(() => {
    Animated.timing(pointAnim, {
      toValue: mode === 'pointing' ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [mode, pointAnim]);

  const rotateDeg = pointAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '15deg'],
  });

  return (
    <View style={styles.container}>
      {bubbleText ? (
        <View style={styles.bubbleBox}>
          <Text style={styles.bubbleText} numberOfLines={1}>
            {bubbleText}
          </Text>
          <View style={styles.bubblePointer} />
        </View>
      ) : null}

      <Animated.View
        style={[
          styles.avatarCircle,
          {
            transform: [{ translateY: floatAnim }, { rotate: rotateDeg }],
          },
        ]}
      >
        <Text style={styles.avatarEmoji}>⚡</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleBox: {
    backgroundColor: PALETTE.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 8,
    maxWidth: 240,
    shadowColor: PALETTE.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  bubbleText: {
    fontFamily: 'Vazirmatn_700Bold',
    fontSize: 12,
    color: PALETTE.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  bubblePointer: {
    position: 'absolute',
    bottom: -6,
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: PALETTE.white,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: PALETTE.primary,
    borderWidth: 3,
    borderColor: PALETTE.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: PALETTE.text,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarEmoji: {
    fontSize: 32,
  },
});