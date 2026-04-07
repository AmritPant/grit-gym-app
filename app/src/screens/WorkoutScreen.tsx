import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Trash2,
  Check,
  ChevronDown,
  PlayCircle,
  StopCircle,
} from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { RestTimer } from '../components/RestTimer';
import { SetStepper } from '../components/SetStepper';
import { ExerciseTemplate, SetLog } from '../types';
import { Colors, FontFamily, Spacing, BorderRadius } from '../constants/theme';

function SelectExerciseModal({
  visible,
  exercises,
  onSelect,
  onClose,
}: {
  visible: boolean;
  exercises: ExerciseTemplate[];
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={modalStyles.root}>
        <View style={modalStyles.header}>
          <Text style={modalStyles.title}>SELECT EXERCISE</Text>
          <TouchableOpacity style={modalStyles.closeBtn} onPress={onClose}>
            <Text style={modalStyles.closeBtnText}>CANCEL</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={exercises}
          keyExtractor={(item) => item.id}
          contentContainerStyle={modalStyles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={modalStyles.item}
              onPress={() => { onSelect(item.id); onClose(); }}
            >
              <View style={modalStyles.itemLeft}>
                <View style={modalStyles.catTag}>
                  <Text style={modalStyles.catTagText}>{item.category.toUpperCase()}</Text>
                </View>
                <Text style={modalStyles.itemName}>{item.name.toUpperCase()}</Text>
              </View>
              <ChevronDown size={16} color={Colors.onSurfaceVariant} style={{ transform: [{ rotate: '-90deg' }] }} />
            </TouchableOpacity>
          )}
        />
      </View>
    </Modal>
  );
}

export function WorkoutScreen() {
  const {
    exercises,
    activeWorkout,
    startWorkout,
    logSet,
    removeSet,
    finishWorkout,
    cancelWorkout,
    setActiveCurrentSet,
    setRestTimer,
    deactivateRestTimer,
    settings,
  } = useApp();

  const [selectVisible, setSelectVisible] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!activeWorkout) { setElapsed(0); return; }
    const interval = setInterval(() => {
      const secs = Math.floor((Date.now() - activeWorkout.startTime) / 1000);
      setElapsed(secs);
    }, 1000);
    return () => clearInterval(interval);
  }, [activeWorkout?.startTime]);

  const currentExercise = useMemo(
    () => exercises.find((e) => e.id === activeWorkout?.exerciseId),
    [exercises, activeWorkout?.exerciseId]
  );

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleLogSet = () => {
    if (!activeWorkout) return;
    const { loggedSets, currentSet } = activeWorkout;
    const setNum = loggedSets.length + 1;
    const newSet: SetLog = currentExercise?.type === 'distance_time'
      ? { set: setNum, distance: currentSet.distance, time: currentSet.time }
      : { set: setNum, weight: currentSet.weight, reps: currentSet.reps };
    logSet(newSet);
  };

  const unit = settings.unit === 'metric' ? 'KG' : 'LBS';

  const totalVolume = useMemo(() => {
    if (!activeWorkout) return 0;
    return activeWorkout.loggedSets.reduce((sum, s) => {
      if (s.weight != null && s.reps != null) return sum + s.weight * s.reps;
      return sum;
    }, 0);
  }, [activeWorkout?.loggedSets]);

  const getYoutubeId = (url?: string) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&]{11})/);
    return match ? match[1] : null;
  };

  const setsLeft = activeWorkout
    ? Math.max(0, activeWorkout.plannedSets - activeWorkout.loggedSets.length)
    : 0;

  if (!activeWorkout) {
    return (
      <SafeAreaView style={styles.root} edges={['top']}>
        <View style={styles.emptyState}>
          <PlayCircle size={64} color={Colors.surfaceContainerHighest} strokeWidth={1} />
          <Text style={styles.emptyTitle}>START A WORKOUT</Text>
          <Text style={styles.emptyBody}>
            Select an exercise from your library and begin logging your sets.
          </Text>
          <TouchableOpacity
            style={styles.startBtn}
            onPress={() => setSelectVisible(true)}
          >
            <Text style={styles.startBtnText}>SELECT EXERCISE</Text>
          </TouchableOpacity>
        </View>

        <SelectExerciseModal
          visible={selectVisible}
          exercises={exercises}
          onSelect={(id) => startWorkout(id, 4)}
          onClose={() => setSelectVisible(false)}
        />
      </SafeAreaView>
    );
  }

  const isDistanceTime = currentExercise?.type === 'distance_time';

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>Log Workout</Text>
        <TouchableOpacity style={styles.endBtn} onPress={cancelWorkout}>
          <StopCircle size={18} color={Colors.error} strokeWidth={1.5} />
          <Text style={styles.endBtnText}>END</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.exerciseHeader}>
          <View style={styles.exerciseHeaderLeft}>
            <Text style={styles.exerciseEyebrow}>CURRENT EXERCISE</Text>
            <Text style={styles.exerciseName}>{currentExercise?.name.toUpperCase()}</Text>
          </View>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>
              {currentExercise?.category.toUpperCase()}{'\n'}/{'  '}
              {currentExercise?.subType?.toUpperCase()}
            </Text>
          </View>
        </View>

        {currentExercise?.notes && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesLabel}>CUES & NOTES</Text>
            <Text style={styles.notesText}>{currentExercise.notes}</Text>
          </View>
        )}

        {currentExercise?.youtubeUrl && getYoutubeId(currentExercise.youtubeUrl) && (
          <View style={styles.youtubeContainer}>
            <YoutubePlayer
              height={200}
              play={false}
              videoId={getYoutubeId(currentExercise.youtubeUrl)!}
              initialPlayerParams={{ preventFullScreen: false, rel: false }}
            />
          </View>
        )}

        {activeWorkout.restTimerActive && activeWorkout.restTimeRemaining > 0 && (
          <RestTimer
            totalSeconds={settings.restTimer}
            remainingSeconds={activeWorkout.restTimeRemaining}
            endTime={activeWorkout.restTimerEndTime}
            onTick={setRestTimer}
            onFinish={deactivateRestTimer}
            onSkip={deactivateRestTimer}
          />
        )}

        {activeWorkout.loggedSets.length > 0 && (
          <View style={styles.executionLog}>
            <Text style={styles.executionLogTitle}>EXECUTION LOG</Text>
            <View style={styles.tableContainer}>
              <View style={styles.tableHeader}>
                <Text style={styles.tableColHeader}>SET</Text>
                <Text style={styles.tableColHeader}>{isDistanceTime ? 'DIST (KM)' : `WEIGHT (${unit})`}</Text>
                <Text style={styles.tableColHeader}>{isDistanceTime ? 'TIME (MIN)' : 'REPS'}</Text>
                <Text style={styles.tableColHeader}>ACTIONS</Text>
              </View>
              {activeWorkout.loggedSets.map((s, index) => {
                const isLast = index === activeWorkout.loggedSets.length - 1;
                return (
                  <View key={s.set} style={[styles.tableRow, isLast && styles.tableRowLast]}>
                    <View style={styles.tableCell}>
                      <Text style={styles.tableCellSetNum}>{String(s.set).padStart(2, '0')}</Text>
                    </View>
                    <View style={styles.tableCell}>
                      <Text style={styles.tableCellText}>{isDistanceTime ? s.distance?.toFixed(1) : s.weight?.toFixed(1)}</Text>
                    </View>
                    <View style={styles.tableCell}>
                      <Text style={styles.tableCellText}>{isDistanceTime ? s.time : s.reps}</Text>
                    </View>
                    <View style={[styles.tableCell, styles.actionCell]}>
                      <View style={styles.checkIconSm}>
                        <Check size={12} color={Colors.primary} strokeWidth={3} />
                      </View>
                      <TouchableOpacity onPress={() => removeSet(index)} style={styles.deleteSetActionSm}>
                        <Trash2 size={16} color={Colors.error} strokeWidth={1.5} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.setCard}>
          <View style={styles.setCardHeader}>
            <Text style={styles.setLabel}>
              SET {String(activeWorkout.loggedSets.length + 1).padStart(2, '0')}
            </Text>
            <TouchableOpacity
              style={styles.deleteSetBtn}
              onPress={() => {/* future: remove set */}}
            >
              <Trash2 size={16} color={Colors.onSurfaceVariant} strokeWidth={1.5} />
            </TouchableOpacity>
          </View>

          <View style={styles.stepperRow}>
            {isDistanceTime ? (
              <>
                <SetStepper
                  value={activeWorkout.currentSet.distance}
                  label="DISTANCE (KM)"
                  step={0.5}
                  min={0}
                  decimals={1}
                  onChange={(v) => setActiveCurrentSet({ distance: v })}
                />
                <SetStepper
                  value={activeWorkout.currentSet.time}
                  label="TIME (MIN)"
                  step={1}
                  min={1}
                  onChange={(v) => setActiveCurrentSet({ time: v })}
                />
              </>
            ) : (
              <>
                <SetStepper
                  value={activeWorkout.currentSet.weight}
                  label={`ADJUST WEIGHT (${unit})`}
                  step={settings.weightIncrement}
                  min={0}
                  decimals={1}
                  allowCustomInput
                  onChange={(v) => setActiveCurrentSet({ weight: v })}
                />
                <SetStepper
                  value={activeWorkout.currentSet.reps}
                  label="ADJUST REPS"
                  step={1}
                  min={1}
                  onChange={(v) => setActiveCurrentSet({ reps: v })}
                />
              </>
            )}
          </View>

          <TouchableOpacity style={styles.logSetBtn} onPress={handleLogSet} activeOpacity={0.85}>
            <Text style={styles.logSetBtnText}>LOG SET & START TIMER</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerStat}>
          <Text style={styles.footerStatNum}>{totalVolume.toLocaleString()}</Text>
          <Text style={styles.footerStatLabel}>VOLUME{'\n'}{unit}</Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerStat}>
          <Text style={styles.footerStatNum}>{formatDuration(elapsed)}</Text>
          <Text style={styles.footerStatLabel}>DURATION</Text>
        </View>
        <View style={styles.footerDivider} />
        <View style={styles.footerStat}>
          <Text style={styles.footerStatNum}>{setsLeft}</Text>
          <Text style={styles.footerStatLabel}>SETS LEFT</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.finishBtn} onPress={finishWorkout}>
        <Text style={styles.finishBtnText}>END WORKOUT</Text>
      </TouchableOpacity>

      <SelectExerciseModal
        visible={selectVisible}
        exercises={exercises}
        onSelect={(id) => startWorkout(id, 4)}
        onClose={() => setSelectVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  emptyTitle: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 24,
    color: Colors.onBackground,
    letterSpacing: 1,
    marginTop: Spacing.md,
  },
  emptyBody: {
    fontFamily: FontFamily.interRegular,
    fontSize: 14,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 22,
  },
  startBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  startBtnText: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 13,
    letterSpacing: 1,
    color: Colors.onPrimary,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  topBarTitle: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 18,
    color: Colors.primary,
  },
  endBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.errorDim,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  endBtnText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: 11,
    letterSpacing: 0.5,
    color: Colors.error,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  exerciseHeaderLeft: { flex: 1, gap: 4 },
  exerciseEyebrow: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.primary,
    textTransform: 'uppercase',
  },
  exerciseName: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 28,
    color: Colors.onBackground,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  categoryBadge: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 20,
  },
  categoryBadgeText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
  },
  executionLog: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: 10,
  },
  executionLogTitle: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 14,
    color: Colors.onBackground,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  tableContainer: {
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainerHighest,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  tableColHeader: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FontFamily.interSemiBold,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
  },
  tableRowLast: {
    borderBottomWidth: 0,
  },
  tableCell: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableCellText: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 15,
    color: Colors.onBackground,
  },
  tableCellSetNum: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 13,
    color: Colors.onSurfaceVariant,
  },
  actionCell: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIconSm: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(209,252,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteSetActionSm: {
    padding: 5,
    backgroundColor: Colors.errorDim,
    borderRadius: 12,
  },
  setCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.md,
    borderTopWidth: 2,
    borderTopColor: Colors.primary,
  },
  setCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  setLabel: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 16,
    letterSpacing: 1,
    color: Colors.onBackground,
  },
  deleteSetBtn: {
    padding: 4,
  },
  stepperRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  logSetBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  logSetBtnText: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 13,
    letterSpacing: 1,
    color: Colors.onPrimary,
  },
  footer: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainerLow,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  footerStat: {
    flex: 1,
    gap: 2,
  },
  footerStatNum: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 20,
    color: Colors.onBackground,
  },
  footerStatLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  footerDivider: {
    width: 1,
    backgroundColor: Colors.outline,
    marginHorizontal: Spacing.md,
  },
  finishBtn: {
    backgroundColor: Colors.surfaceContainerHighest,
    margin: Spacing.md,
    marginTop: 4,
    borderRadius: BorderRadius.md,
    padding: 14,
    alignItems: 'center',
  },
  finishBtnText: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 12,
    letterSpacing: 1,
    color: Colors.primary,
  },
  notesContainer: {
    backgroundColor: Colors.surfaceContainerLow,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 2,
    borderLeftColor: Colors.primary,
  },
  notesLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  notesText: {
    fontFamily: FontFamily.interRegular,
    fontSize: 14,
    color: Colors.onBackground,
    lineHeight: 20,
  },
  youtubeContainer: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    backgroundColor: Colors.surfaceContainerHighest,
  },
});

const modalStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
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
    fontSize: 20,
    color: Colors.primary,
    letterSpacing: 1,
  },
  closeBtn: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  closeBtnText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 11,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  list: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  itemLeft: {
    flex: 1,
    gap: 6,
  },
  catTag: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  catTagText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
  },
  itemName: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 16,
    color: Colors.onBackground,
    letterSpacing: -0.2,
  },
});
