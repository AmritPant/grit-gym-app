import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { WorkoutLog } from '../types';
import { Colors, FontFamily, Spacing } from '../constants/theme';

interface HeatMapProps {
  workoutLogs: WorkoutLog[];
  weeks?: number;
}

const CELL_SIZE = 11;
const CELL_GAP = 2;
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function getHeatColor(intensity: number): string {
  if (intensity === 0) return Colors.heatLevel0;
  if (intensity < 0.25) return Colors.heatLevel1;
  if (intensity < 0.5) return Colors.heatLevel2;
  if (intensity < 0.75) return Colors.heatLevel3;
  return Colors.heatLevel4;
}

export function HeatMap({ workoutLogs, weeks = 26 }: HeatMapProps) {
  const { grid, totalVolume, maxVolume } = useMemo(() => {
    const volumeByDay: Record<string, number> = {};
    let maxVol = 0;
    let totalVol = 0;

    workoutLogs.forEach((log) => {
      const dateKey = log.date.split('T')[0];
      volumeByDay[dateKey] = (volumeByDay[dateKey] || 0) + log.totalVolume;
    });

    Object.values(volumeByDay).forEach((v) => {
      if (v > maxVol) maxVol = v;
      totalVol += v;
    });

    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const gridStart = new Date(today);
    gridStart.setDate(today.getDate() - mondayOffset - (weeks - 1) * 7);

    const cols: Array<Array<{ date: string; volume: number; intensity: number }>> = [];
    for (let w = 0; w < weeks; w++) {
      const col = [];
      for (let d = 0; d < 7; d++) {
        const cellDate = new Date(gridStart);
        cellDate.setDate(gridStart.getDate() + w * 7 + d);
        const dateKey = cellDate.toISOString().split('T')[0];
        const volume = volumeByDay[dateKey] || 0;
        const intensity = maxVol > 0 ? volume / maxVol : 0;
        col.push({ date: dateKey, volume, intensity });
      }
      cols.push(col);
    }

    return { grid: cols, totalVolume: totalVol, maxVolume: maxVol };
  }, [workoutLogs, weeks]);

  const monthLabels = useMemo(() => {
    const labels: Array<{ label: string; colIndex: number }> = [];
    let lastMonth = -1;
    grid.forEach((col, i) => {
      const d = new Date(col[0].date);
      const month = d.getMonth();
      if (month !== lastMonth) {
        labels.push({
          label: d.toLocaleString('default', { month: 'short' }).toUpperCase(),
          colIndex: i,
        });
        lastMonth = month;
      }
    });
    return labels;
  }, [grid]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.metricLabel}>PERFORMANCE METRIC</Text>
        <View style={styles.headerRight}>
          <Text style={styles.volumeNum}>
            {(totalVolume / 1000).toFixed(1).replace(/\.0$/, '')}
          </Text>
          <Text style={styles.volumeUnit}>K{'\n'}KG</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={styles.monthRow}>
            {monthLabels.map((m) => (
              <View
                key={`${m.label}_${m.colIndex}`}
                style={[styles.monthLabel, { left: m.colIndex * (CELL_SIZE + CELL_GAP) }]}
              >
                <Text style={styles.monthText}>{m.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.gridContainer}>
            <View style={styles.dayLabels}>
              {DAYS.map((d, i) => (
                <Text key={i} style={styles.dayLabel}>{i % 2 === 0 ? d : ''}</Text>
              ))}
            </View>

            <View style={styles.grid}>
              {grid.map((col, wi) => (
                <View key={wi} style={styles.col}>
                  {col.map((cell, di) => (
                    <View
                      key={di}
                      style={[
                        styles.cell,
                        { backgroundColor: getHeatColor(cell.intensity) },
                      ]}
                    />
                  ))}
                </View>
              ))}
            </View>
          </View>

          <View style={styles.legend}>
            <Text style={styles.legendLabel}>REST</Text>
            {[0, 0.2, 0.45, 0.7, 1].map((v, i) => (
              <View
                key={i}
                style={[styles.legendCell, { backgroundColor: getHeatColor(v) }]}
              />
            ))}
            <Text style={styles.legendLabel}>PEAK VOLUME</Text>
          </View>
        </View>
      </ScrollView>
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
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  metricLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  volumeNum: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 28,
    color: Colors.onBackground,
    lineHeight: 28,
  },
  volumeUnit: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
    lineHeight: 12,
    marginBottom: 2,
  },
  monthRow: {
    height: 14,
    position: 'relative',
    marginLeft: 16,
    marginBottom: 2,
  },
  monthLabel: {
    position: 'absolute',
  },
  monthText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 8,
    color: Colors.onSurfaceVariant,
    letterSpacing: 0.3,
  },
  gridContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  dayLabels: {
    gap: CELL_GAP,
  },
  dayLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 8,
    color: Colors.onSurfaceVariant,
    height: CELL_SIZE,
    width: 10,
    textAlign: 'right',
  },
  grid: {
    flexDirection: 'row',
    gap: CELL_GAP,
  },
  col: {
    gap: CELL_GAP,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 2,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: Spacing.sm,
    marginLeft: 14,
  },
  legendCell: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  legendLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 8,
    color: Colors.onSurfaceVariant,
    letterSpacing: 0.3,
    marginHorizontal: 2,
  },
});
