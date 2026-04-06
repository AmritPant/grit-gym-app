import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { X } from 'lucide-react-native';
import { Colors, FontFamily, Spacing } from '../constants/theme';

interface RestTimerProps {
  totalSeconds: number;
  remainingSeconds: number;
  onTick: (remaining: number) => void;
  onFinish: () => void;
  onSkip: () => void;
}

const RADIUS = 28;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function RestTimer({ totalSeconds, remainingSeconds, onTick, onFinish, onSkip }: RestTimerProps) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      const next = remainingSeconds - 1;
      if (next <= 0) {
        clearInterval(intervalRef.current!);
        onFinish();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        onTick(next);
      }
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [remainingSeconds]);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.8, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.label}>REST TIMER</Text>
        <Animated.Text style={[styles.time, { opacity: pulseAnim }]}>{timeStr}</Animated.Text>
        <Text style={styles.remaining}>REMAINING</Text>
      </View>
      <View style={styles.right}>
        <Svg width={72} height={72} style={styles.svg}>
          <Circle
            cx={36}
            cy={36}
            r={RADIUS}
            stroke={Colors.surfaceContainerHighest}
            strokeWidth={3}
            fill="none"
          />
          <Circle
            cx={36}
            cy={36}
            r={RADIUS}
            stroke={Colors.primary}
            strokeWidth={3}
            fill="none"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin="36, 36"
          />
        </Svg>
        <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
          <X size={14} color={Colors.onSurfaceVariant} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 8,
    padding: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 2,
    borderLeftColor: Colors.primary,
  },
  left: {
    gap: 2,
  },
  label: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  time: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 36,
    color: Colors.primary,
    letterSpacing: -1,
  },
  remaining: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  right: {
    alignItems: 'center',
    gap: 6,
  },
  svg: {},
  skipBtn: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: 4,
    padding: 6,
  },
});
