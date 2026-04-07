import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, AppState, AppStateStatus, Platform } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { X } from 'lucide-react-native';
import { Colors, FontFamily, Spacing } from '../constants/theme';

// Configure how notifications are presented when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function scheduleTimerNotification(seconds: number): Promise<string | null> {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return null;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🏋️ Rest Complete!',
        body: 'Time to hit your next set. Go!',
        sound: true,
      },
      trigger: { seconds, channelId: 'rest-timer' } as any,
    });
    return id;
  } catch {
    return null;
  }
}

async function cancelTimerNotification(id: string | null) {
  if (id) {
    try { await Notifications.cancelScheduledNotificationAsync(id); } catch { /* ignore */ }
  }
}

// Set up Android notification channel once
if (Platform.OS === 'android') {
  Notifications.setNotificationChannelAsync('rest-timer', {
    name: 'Rest Timer',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
  });
}

interface RestTimerProps {
  totalSeconds: number;
  remainingSeconds: number;
  endTime: number | null;
  onTick: (remaining: number) => void;
  onFinish: () => void;
  onSkip: () => void;
}

const RADIUS = 28;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function RestTimer({ totalSeconds, remainingSeconds, endTime, onTick, onFinish, onSkip }: RestTimerProps) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const appStateRef = useRef(AppState.currentState);
  const notifIdRef = useRef<string | null>(null);

  // Schedule notification when timer first mounts (only once, when remaining == total)
  useEffect(() => {
    if (remainingSeconds === totalSeconds && remainingSeconds > 0) {
      scheduleTimerNotification(remainingSeconds).then((id) => {
        notifIdRef.current = id;
      });
    }
    return () => {
      // On unmount (skip or natural finish) cancel any pending notification
      cancelTimerNotification(notifIdRef.current);
      notifIdRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once on mount

  // Foreground countdown tick
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      const next = remainingSeconds - 1;
      if (next <= 0) {
        clearInterval(intervalRef.current!);
        // Cancel notification — it may have already fired; cancel any leftover
        cancelTimerNotification(notifIdRef.current);
        notifIdRef.current = null;
        onFinish();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        onTick(next);
      }
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [remainingSeconds]);

  // Resume from background: recalculate remaining using wall-clock endTime
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
        if (endTime) {
          const now = Date.now();
          const remaining = Math.max(0, Math.ceil((endTime - now) / 1000));
          if (remaining <= 0) {
            cancelTimerNotification(notifIdRef.current);
            notifIdRef.current = null;
            onFinish();
          } else {
            onTick(remaining);
          }
        }
      }
      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [endTime, onTick, onFinish]);

  const handleSkip = () => {
    cancelTimerNotification(notifIdRef.current);
    notifIdRef.current = null;
    onSkip();
  };

  // Pulse animation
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
        <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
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
