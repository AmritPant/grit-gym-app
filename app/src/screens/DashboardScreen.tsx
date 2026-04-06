import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { HeatMap } from '../components/HeatMap';
import { TrainingCalendar } from '../components/TrainingCalendar';
import { Colors, FontFamily, Spacing } from '../constants/theme';

export function DashboardScreen() {
  const { workoutLogs, settings, openViewer } = useApp();

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    let thisMonthVol = 0;
    let lastMonthVol = 0;
    const workoutDaysThisMonth = new Set<string>();
    const personalRecords = new Set<string>();

    workoutLogs.forEach((log) => {
      const d = new Date(log.date);
      if (d >= thisMonthStart) {
        thisMonthVol += log.totalVolume;
        workoutDaysThisMonth.add(d.toISOString().split('T')[0]);
      }
      if (d >= lastMonthStart && d <= lastMonthEnd) {
        lastMonthVol += log.totalVolume;
      }
      personalRecords.add(log.exerciseId);
    });

    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const consistency = Math.round((workoutDaysThisMonth.size / daysInMonth) * 100);
    const pctChange = lastMonthVol > 0
      ? Math.round(((thisMonthVol - lastMonthVol) / lastMonthVol) * 100)
      : 0;

    const peakDay = (() => {
      const byDay: Record<number, number> = {};
      workoutLogs.forEach((log) => {
        const day = new Date(log.date).getDay();
        byDay[day] = (byDay[day] || 0) + log.totalVolume;
      });
      let bestDay = 0;
      let bestVol = 0;
      Object.entries(byDay).forEach(([d, v]) => {
        if (v > bestVol) { bestVol = v; bestDay = Number(d); }
      });
      const names = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
      return names[bestDay];
    })();

    const avgDuration = workoutLogs.length > 0
      ? Math.round(workoutLogs.reduce((s, l) => s + (l.durationSeconds || 0), 0) / workoutLogs.length / 60)
      : 0;

    return {
      thisMonthVol,
      pctChange,
      consistency,
      prCount: personalRecords.size,
      peakDay,
      avgDuration,
    };
  }, [workoutLogs]);

  const unit = settings.unit === 'metric' ? 'KG' : 'LBS';

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.appName}>GRIT</Text>
          <TouchableOpacity style={styles.settingsBtn}>
            <Settings size={20} color={Colors.onSurfaceVariant} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>

        <HeatMap workoutLogs={workoutLogs} weeks={26} />

        <View style={styles.row}>
          <View style={[styles.card, styles.cardFlex]}>
            <Text style={styles.cardEyebrow}>MONTHLY AGGREGATION</Text>
            <Text style={styles.cardBigNum}>
              {stats.thisMonthVol >= 1000
                ? `${(stats.thisMonthVol / 1000).toFixed(1)}K`
                : stats.thisMonthVol.toFixed(0)}
            </Text>
            <Text style={styles.cardUnit}>{unit}</Text>
            <Text style={styles.cardBody}>
              Total weight displacement{'\n'}across all disciplines this period.
            </Text>
            <Text style={[styles.cardChange, stats.pctChange >= 0 ? styles.positive : styles.negative]}>
              {stats.pctChange >= 0 ? `+${stats.pctChange}%` : `${stats.pctChange}%`}
              {' '}
              <Text style={styles.cardChangeSub}>VS PREVIOUS MONTH</Text>
            </Text>
          </View>
        </View>

        <View style={[styles.card, styles.peakCard]}>
          <Text style={styles.peakEyebrow}>PEAK PERFORMANCE</Text>
          <Text style={styles.peakDay}>{stats.peakDay}</Text>
          <Text style={styles.peakDaySub}>NIGHT</Text>
          <View style={styles.peakStat}>
            <Text style={styles.peakStatNum}>{stats.avgDuration}m</Text>
            <Text style={styles.peakStatLabel}>AVG. DURATION</Text>
          </View>
        </View>

        <TrainingCalendar
          workoutLogs={workoutLogs}
          startOfWeek={settings.startOfWeek}
          onDayPress={openViewer}
        />

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statEyebrow}>CONSISTENCY</Text>
            <View style={styles.statValueRow}>
              <Text style={styles.statBigNum}>{stats.consistency}%</Text>
              <Text style={styles.statLabel}>TARGET MET</Text>
            </View>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statEyebrow}>PERSONAL RECORDS</Text>
            <View style={styles.statValueRow}>
              <Text style={styles.statBigNum}>{stats.prCount}</Text>
              <Text style={styles.statLabel}>THIS MONTH</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: { flex: 1 },
  content: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  appName: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 22,
    color: Colors.onBackground,
    letterSpacing: 4,
  },
  settingsBtn: {
    padding: 4,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 8,
    padding: Spacing.md,
  },
  cardFlex: {
    flex: 1,
  },
  cardEyebrow: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  cardBigNum: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 40,
    color: Colors.onBackground,
    lineHeight: 44,
  },
  cardUnit: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
    marginBottom: Spacing.sm,
  },
  cardBody: {
    fontFamily: FontFamily.interRegular,
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    lineHeight: 18,
    marginBottom: Spacing.sm,
  },
  cardChange: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 13,
  },
  cardChangeSub: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  positive: { color: Colors.primary },
  negative: { color: Colors.error },
  peakCard: {
    backgroundColor: Colors.primary,
    padding: Spacing.lg,
  },
  peakEyebrow: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onPrimary,
    opacity: 0.7,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  peakDay: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 38,
    color: Colors.onPrimary,
    letterSpacing: -1,
    lineHeight: 40,
  },
  peakDaySub: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 38,
    color: Colors.onPrimary,
    letterSpacing: -1,
    lineHeight: 40,
    marginBottom: Spacing.lg,
  },
  peakStat: {
    gap: 2,
  },
  peakStatNum: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 32,
    color: Colors.onPrimary,
    letterSpacing: -1,
  },
  peakStatLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onPrimary,
    opacity: 0.7,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 8,
    overflow: 'hidden',
  },
  statBox: {
    flex: 1,
    padding: Spacing.md,
    gap: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.outline,
    marginVertical: Spacing.md,
  },
  statEyebrow: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  statBigNum: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 28,
    color: Colors.onBackground,
  },
  statLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
});
