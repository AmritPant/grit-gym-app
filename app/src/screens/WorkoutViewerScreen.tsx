import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Modal,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, TrendingUp, TrendingDown, Minus as FlatIcon, Trash2, Pencil } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { LineChart } from '../components/LineChart';
import { SetStepper } from '../components/SetStepper';
import { WorkoutLog, SetLog } from '../types';
import { Colors, FontFamily, Spacing, BorderRadius } from '../constants/theme';

function SetGrid({ sets, isDistance }: { sets: SetLog[]; isDistance: boolean }) {
  return (
    <View style={sgStyles.grid}>
      {sets.map((s) => (
        <View key={s.set} style={sgStyles.cell}>
          <Text style={sgStyles.cellLabel}>SET {s.set}</Text>
          <Text style={sgStyles.cellVal}>
            {isDistance ? `${s.distance ?? 0}KM` : `${s.weight ?? 0}KG`}
          </Text>
          <Text style={sgStyles.cellSub}>
            {isDistance ? `×${s.time ?? 0}M` : `×${s.reps ?? 0}`}
          </Text>
        </View>
      ))}
    </View>
  );
}

const sgStyles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  cell: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    minWidth: 70,
  },
  cellLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  cellVal: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 16,
    color: Colors.onBackground,
    marginTop: 2,
  },
  cellSub: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    color: Colors.onSurfaceVariant,
    marginTop: 1,
  },
});

function EditWorkoutModal({
  visible,
  log,
  isDistance,
  onClose,
  onSave,
}: {
  visible: boolean;
  log: WorkoutLog | null;
  isDistance: boolean;
  onClose: () => void;
  onSave: (id: string, sets: SetLog[]) => void;
}) {
  const [sets, setSets] = useState<SetLog[]>([]);

  React.useEffect(() => {
    if (visible && log) setSets(log.sets.map(s => ({ ...s })));
  }, [visible, log]);

  const updateSet = (index: number, patch: Partial<SetLog>) => {
    setSets(prev => prev.map((s, i) => i === index ? { ...s, ...patch } : s));
  };

  const handleSave = () => {
    if (!log) return;
    const totalVolume = sets.reduce((sum, s) => {
      if (s.weight && s.reps) return sum + s.weight * s.reps;
      if (s.distance) return sum + s.distance;
      if (s.time) return sum + s.time;
      return sum;
    }, 0);
    onSave(log.id, sets);
    onClose();
  };

  if (!log) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={editStyles.root}>
        <View style={editStyles.header}>
          <Text style={editStyles.title}>EDIT SETS</Text>
          <TouchableOpacity style={editStyles.closeBtn} onPress={onClose}>
            <X size={18} color={Colors.onSurfaceVariant} />
          </TouchableOpacity>
        </View>
        <ScrollView style={editStyles.scroll} contentContainerStyle={editStyles.scrollContent}>
          {sets.map((s, i) => (
            <View key={s.set} style={editStyles.setCard}>
              <Text style={editStyles.setLabel}>SET {String(s.set).padStart(2, '0')}</Text>
              <View style={editStyles.stepperRow}>
                {isDistance ? (
                  <>
                    <SetStepper
                      value={s.distance ?? 0}
                      label="DISTANCE (KM)"
                      step={0.5}
                      min={0}
                      decimals={1}
                      onChange={(v) => updateSet(i, { distance: v })}
                    />
                    <SetStepper
                      value={s.time ?? 0}
                      label="TIME (MIN)"
                      step={1}
                      min={0}
                      onChange={(v) => updateSet(i, { time: v })}
                    />
                  </>
                ) : (
                  <>
                    <SetStepper
                      value={s.weight ?? 0}
                      label="WEIGHT (KG)"
                      step={2.5}
                      min={0}
                      decimals={1}
                      onChange={(v) => updateSet(i, { weight: v })}
                    />
                    <SetStepper
                      value={s.reps ?? 0}
                      label="REPS"
                      step={1}
                      min={0}
                      onChange={(v) => updateSet(i, { reps: v })}
                    />
                  </>
                )}
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={editStyles.footer}>
          <TouchableOpacity style={editStyles.saveBtn} onPress={handleSave}>
            <Text style={editStyles.saveBtnText}>SAVE CHANGES</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const editStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  title: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 22,
    color: Colors.primary,
    letterSpacing: 1,
  },
  closeBtn: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    padding: 8,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.lg, gap: Spacing.md },
  setCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.md,
    borderTopWidth: 2,
    borderTopColor: Colors.primary,
  },
  setLabel: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 14,
    letterSpacing: 1,
    color: Colors.onBackground,
  },
  stepperRow: { flexDirection: 'row', gap: Spacing.lg },
  footer: { padding: Spacing.lg, paddingBottom: Spacing.xl },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  saveBtnText: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 14,
    letterSpacing: 1,
    color: Colors.onPrimary,
  },
});

export function WorkoutViewerScreen() {
  const { viewerDate, closeViewer, workoutLogs, exercises, settings, deleteWorkoutLog, updateWorkoutLog } = useApp();
  const [editingLog, setEditingLog] = useState<WorkoutLog | null>(null);
  const { width } = useWindowDimensions();

  const unit = settings.unit === 'metric' ? 'KG' : 'LBS';

  const sessionLogs = useMemo(() => {
    if (!viewerDate) return [];
    return workoutLogs.filter(l => l.date.startsWith(viewerDate));
  }, [viewerDate, workoutLogs]);

  const sessionDate = useMemo(() => {
    if (!viewerDate) return null;
    return new Date(viewerDate);
  }, [viewerDate]);

  const totalVolume = useMemo(
    () => sessionLogs.reduce((s, l) => s + l.totalVolume, 0),
    [sessionLogs]
  );

  const exerciseHistories = useMemo(() => {
    return sessionLogs.map(log => {
      const ex = exercises.find(e => e.id === log.exerciseId);
      const allLogs = workoutLogs
        .filter(l => l.exerciseId === log.exerciseId)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-12);
      const volumes = allLogs.map(l => l.totalVolume);
      const prevVols = volumes.slice(0, -1);
      const currVol = log.totalVolume;
      const avgPrev = prevVols.length > 0
        ? prevVols.reduce((a, b) => a + b, 0) / prevVols.length
        : currVol;
      const pctChange = avgPrev > 0 ? ((currVol - avgPrev) / avgPrev) * 100 : 0;
      return { log, ex, volumes, pctChange };
    });
  }, [sessionLogs, workoutLogs, exercises]);

  const overallTrend = useMemo(() => {
    if (exerciseHistories.length === 0) return 0;
    return exerciseHistories.reduce((s, h) => s + h.pctChange, 0) / exerciseHistories.length;
  }, [exerciseHistories]);

  const chartWidth = width - Spacing.md * 2 - 2;

  if (!viewerDate) return null;

  return (
    <Modal
      visible={!!viewerDate}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={closeViewer}
    >
      <SafeAreaView style={styles.root} edges={['top']}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.eyebrow}>PERFORMANCE ARCHIVE</Text>
            {sessionDate && (
              <Text style={styles.dateHeadline}>
                {sessionDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase()}
              </Text>
            )}
            <Text style={styles.sessionDesc}>
              {sessionLogs.length} EXERCISE{sessionLogs.length !== 1 ? 'S' : ''} ·{' '}
              {sessionLogs.reduce((s, l) => s + l.sets.length, 0)} SETS TRACKED
            </Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={closeViewer}>
            <X size={18} color={Colors.onSurfaceVariant} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {exerciseHistories.length > 0 && exerciseHistories[0].volumes.length >= 2 && (
            <View style={styles.graphCard}>
              <View style={styles.graphHeader}>
                <Text style={styles.graphLabel}>PERFORMANCE INTERVAL</Text>
                <View style={styles.trendBadge}>
                  {overallTrend > 0 ? (
                    <TrendingUp size={12} color={Colors.primary} strokeWidth={2} />
                  ) : overallTrend < 0 ? (
                    <TrendingDown size={12} color={Colors.error} strokeWidth={2} />
                  ) : (
                    <FlatIcon size={12} color={Colors.onSurfaceVariant} strokeWidth={2} />
                  )}
                  <Text style={[
                    styles.trendPct,
                    overallTrend > 0 ? styles.trendPos : overallTrend < 0 ? styles.trendNeg : styles.trendFlat
                  ]}>
                    {overallTrend > 0 ? '+' : ''}{overallTrend.toFixed(1)}%
                  </Text>
                </View>
              </View>
              <Text style={styles.graphSub}>VOLUME DELTA VS AVG</Text>
              <LineChart
                data={exerciseHistories[0].volumes}
                width={chartWidth}
                height={100}
              />
              <View style={styles.graphDateRow}>
                {exerciseHistories[0].volumes.length >= 3 && (() => {
                  const allDates = workoutLogs
                    .filter(l => l.exerciseId === exerciseHistories[0].log.exerciseId)
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .slice(-12)
                    .map(l => new Date(l.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
                  const first = allDates[0];
                  const mid = allDates[Math.floor(allDates.length / 2)];
                  const last = allDates[allDates.length - 1];
                  return (
                    <>
                      <Text style={styles.graphDateLabel}>{first?.toUpperCase()}</Text>
                      <Text style={styles.graphDateLabel}>{mid?.toUpperCase()}</Text>
                      <Text style={styles.graphDateLabel}>{last?.toUpperCase()}</Text>
                    </>
                  );
                })()}
              </View>
            </View>
          )}

          <View style={styles.volCard}>
            <Text style={styles.volLabel}>TOTAL VOLUME</Text>
            <View style={styles.volRow}>
              <Text style={styles.volNum}>
                {totalVolume >= 1000
                  ? `${(totalVolume / 1000).toFixed(1)}K`
                  : totalVolume.toFixed(0)}
              </Text>
              <Text style={styles.volUnit}>{unit}</Text>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>EXERCISE LOG</Text>
            <Text style={styles.sectionCount}>{sessionLogs.length} MOVEMENTS TRACKED</Text>
          </View>

          {exerciseHistories.map(({ log, ex, pctChange }) => {
            const isDistance = ex?.type === 'distance_time';
            const hasTrend = Math.abs(pctChange) > 0.5;
            const handleDelete = () => {
              Alert.alert(
                'Delete Workout',
                `Are you sure you want to delete the "${ex?.name ?? 'Unknown'}" workout?`,
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: () => deleteWorkoutLog(log.id) },
                ]
              );
            };
            return (
              <View key={log.id} style={styles.exerciseCard}>
                <View style={styles.exHeader}>
                  <View style={styles.exHeaderLeft}>
                    <Text style={styles.exName}>{ex?.name?.toUpperCase() ?? 'UNKNOWN EXERCISE'}</Text>
                    <Text style={styles.exMeta}>
                      {ex?.category?.toUpperCase() ?? '—'} · {ex?.subType?.toUpperCase() ?? 'PRIMARY COMPOUND'}
                    </Text>
                  </View>
                  <View style={styles.exHeaderRight}>
                    {hasTrend && (
                      <View style={[styles.prBadge, pctChange >= 5 ? styles.prBadgeGold : styles.prBadgeNeutral]}>
                        <Text style={[styles.prBadgeText, pctChange >= 5 ? styles.prBadgeTextGold : styles.prBadgeTextNeutral]}>
                          {pctChange >= 5 ? 'PERSONAL BEST' : pctChange > 0 ? 'IMPROVING' : 'CONSISTENT'}
                        </Text>
                      </View>
                    )}
                    <View style={styles.cardBtnRow}>
                      <TouchableOpacity style={styles.deleteWorkoutBtn} onPress={() => setEditingLog({ ...log, _isDistance: isDistance } as any)}>
                        <Pencil size={15} color={Colors.onSurfaceVariant} strokeWidth={1.5} />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.deleteWorkoutBtn} onPress={handleDelete}>
                        <Trash2 size={15} color={Colors.error} strokeWidth={1.5} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                <SetGrid sets={log.sets} isDistance={isDistance} />

                {log.totalVolume > 0 && (
                  <View style={styles.exFooter}>
                    <Text style={styles.exFooterLabel}>VOLUME</Text>
                    <Text style={styles.exFooterVal}>{log.totalVolume.toFixed(0)} {unit}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>

        <EditWorkoutModal
          visible={!!editingLog}
          log={editingLog}
          isDistance={exercises.find(e => e.id === editingLog?.exerciseId)?.type === 'distance_time'}
          onClose={() => setEditingLog(null)}
          onSave={(id, sets) => {
            const totalVolume = sets.reduce((sum, s) => {
              if (s.weight && s.reps) return sum + s.weight * s.reps;
              if (s.distance) return sum + s.distance;
              if (s.time) return sum + s.time;
              return sum;
            }, 0);
            updateWorkoutLog(id, { sets, totalVolume });
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  eyebrow: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
    marginBottom: 4,
  },
  dateHeadline: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 26,
    color: Colors.onBackground,
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  sessionDesc: {
    fontFamily: FontFamily.interMedium,
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    letterSpacing: 0.3,
    marginTop: 4,
  },
  closeBtn: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    padding: 8,
    marginTop: 4,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  graphCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: 4,
  },
  graphHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  graphLabel: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 12,
    letterSpacing: 0.5,
    color: Colors.onBackground,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendPct: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 14,
  },
  trendPos: { color: Colors.primary },
  trendNeg: { color: Colors.error },
  trendFlat: { color: Colors.onSurfaceVariant },
  graphSub: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
    marginBottom: 4,
  },
  graphDateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  graphDateLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.onSurfaceMuted,
  },
  volCard: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: 4,
  },
  volLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onPrimary,
    opacity: 0.7,
  },
  volRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  volNum: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 40,
    color: Colors.onPrimary,
    letterSpacing: -1,
  },
  volUnit: {
    fontFamily: FontFamily.interMedium,
    fontSize: 12,
    letterSpacing: 1,
    color: Colors.onPrimary,
    opacity: 0.8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 18,
    color: Colors.onBackground,
    letterSpacing: 0.3,
  },
  sectionCount: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
  },
  exerciseCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderLeftWidth: 2,
    borderLeftColor: Colors.surfaceContainerHighest,
  },
  exHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  exHeaderLeft: { flex: 1, gap: 4 },
  exHeaderRight: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 8,
  },
  exName: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 16,
    color: Colors.onBackground,
    letterSpacing: -0.2,
  },
  exMeta: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  prBadge: {
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  prBadgeGold: { backgroundColor: 'rgba(209,252,0,0.15)' },
  prBadgeNeutral: { backgroundColor: Colors.surfaceContainerHighest },
  prBadgeText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 8,
    letterSpacing: 0.5,
  },
  prBadgeTextGold: { color: Colors.primary },
  prBadgeTextNeutral: { color: Colors.onSurfaceVariant },
  exFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
    paddingTop: Spacing.sm,
    marginTop: 4,
  },
  exFooterLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
  },
  exFooterVal: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 14,
    color: Colors.onBackground,
  },
  cardBtnRow: {
    flexDirection: 'row',
    gap: 6,
  },
  deleteWorkoutBtn: {
    padding: 4,
  },
});
