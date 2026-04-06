import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { WorkoutLog } from '../types';
import { Colors, FontFamily, Spacing } from '../constants/theme';

interface TrainingCalendarProps {
  workoutLogs: WorkoutLog[];
  startOfWeek?: 'Monday' | 'Sunday';
  onDayPress?: (dateStr: string) => void;
}

const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
];

export function TrainingCalendar({ workoutLogs, startOfWeek = 'Monday', onDayPress }: TrainingCalendarProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const workoutDays = useMemo(() => {
    const days = new Set<string>();
    workoutLogs.forEach((log) => {
      const d = new Date(log.date);
      if (d.getFullYear() === viewYear && d.getMonth() === viewMonth) {
        days.add(d.getDate().toString());
      }
    });
    return days;
  }, [workoutLogs, viewYear, viewMonth]);

  const dayHeaders = startOfWeek === 'Monday'
    ? ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
    : ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const lastDay = new Date(viewYear, viewMonth + 1, 0);
    const totalDays = lastDay.getDate();

    let startOffset = firstDay.getDay();
    if (startOfWeek === 'Monday') {
      startOffset = startOffset === 0 ? 6 : startOffset - 1;
    }

    const cells: Array<number | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);

    return cells;
  }, [viewYear, viewMonth, startOfWeek]);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const isToday = (day: number) =>
    day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          TRAINING LOG: {MONTH_NAMES[viewMonth]} {viewYear}
        </Text>
        <View style={styles.navRow}>
          <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
            <ChevronLeft size={16} color={Colors.onSurfaceVariant} />
          </TouchableOpacity>
          <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
            <ChevronRight size={16} color={Colors.onSurfaceVariant} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.dayHeaders}>
        {dayHeaders.map((d) => (
          <Text key={d} style={styles.dayHeader}>{d}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {calendarDays.map((day, i) => {
          const hasWorkout = day !== null && workoutDays.has(day.toString());
          const todayFlag = day !== null && isToday(day);
          const dateStr = day !== null
            ? `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            : '';
          return (
            <TouchableOpacity
              key={i}
              style={[styles.cell, hasWorkout && styles.cellTappable]}
              onPress={() => hasWorkout && onDayPress && onDayPress(dateStr)}
              disabled={!hasWorkout || !onDayPress}
              activeOpacity={0.7}
            >
              {day !== null && (
                <>
                  <Text
                    style={[
                      styles.dayNum,
                      hasWorkout && styles.dayNumWorkout,
                      todayFlag && styles.dayNumToday,
                    ]}
                  >
                    {day}
                  </Text>
                  {hasWorkout && <View style={styles.dot} />}
                </>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surfaceContainerLow,
    padding: Spacing.md,
    borderRadius: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 13,
    color: Colors.onBackground,
    letterSpacing: 0.3,
  },
  navRow: {
    flexDirection: 'row',
    gap: 4,
  },
  navBtn: {
    padding: 4,
  },
  dayHeaders: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  dayHeader: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayNum: {
    fontFamily: FontFamily.interMedium,
    fontSize: 13,
    color: Colors.onSurfaceVariant,
  },
  dayNumWorkout: {
    color: Colors.onBackground,
    fontFamily: FontFamily.spaceGroteskSemiBold,
  },
  dayNumToday: {
    color: Colors.primary,
    fontFamily: FontFamily.spaceGroteskBold,
  },
  cellTappable: {
    borderRadius: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
});
