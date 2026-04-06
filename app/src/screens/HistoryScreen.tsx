import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Calendar, TrendingUp, Clock } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { WorkoutLog } from '../types';
import { Colors, FontFamily, Spacing, BorderRadius } from '../constants/theme';

interface Session {
  date: string;
  logs: WorkoutLog[];
  totalVolume: number;
  totalDuration: number;
  exerciseNames: string[];
}

export function HistoryScreen() {
  const { workoutLogs, exercises, openViewer } = useApp();
  const [search, setSearch] = useState('');
  const [focused, setFocused] = useState(false);

  const sessions: Session[] = useMemo(() => {
    const byDate: Record<string, WorkoutLog[]> = {};
    workoutLogs.forEach(log => {
      const date = log.date.split('T')[0];
      if (!byDate[date]) byDate[date] = [];
      byDate[date].push(log);
    });
    return Object.entries(byDate)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, logs]) => ({
        date,
        logs,
        totalVolume: logs.reduce((s, l) => s + l.totalVolume, 0),
        totalDuration: logs.reduce((s, l) => s + (l.durationSeconds || 0), 0),
        exerciseNames: logs.map(l => {
          const ex = exercises.find(e => e.id === l.exerciseId);
          return ex?.name ?? 'Unknown Exercise';
        }),
      }));
  }, [workoutLogs, exercises]);

  const filtered = useMemo(() => {
    if (!search.trim()) return sessions;
    return sessions.filter(s =>
      s.date.includes(search) ||
      s.exerciseNames.some(n => n.toLowerCase().includes(search.toLowerCase()))
    );
  }, [sessions, search]);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return {
      day: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase(),
      full: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(),
    };
  };

  const formatDuration = (secs: number) => {
    const m = Math.round(secs / 60);
    if (m >= 60) return `${Math.floor(m / 60)}H ${m % 60}M`;
    return `${m}M`;
  };

  const renderSession = ({ item }: { item: Session }) => {
    const { day, date, full } = formatDate(item.date);
    return (
      <TouchableOpacity
        style={styles.sessionCard}
        onPress={() => openViewer(item.date)}
        activeOpacity={0.8}
      >
        <View style={styles.cardLeft}>
          <View style={styles.dateBadge}>
            <Text style={styles.dateBadgeDay}>{day}</Text>
            <Text style={styles.dateBadgeDate}>{date}</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.sessionTitle}>{full}</Text>
          <Text style={styles.sessionSubtitle} numberOfLines={1}>
            {item.exerciseNames.slice(0, 3).join(' · ')}
            {item.exerciseNames.length > 3 ? ` +${item.exerciseNames.length - 3}` : ''}
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <TrendingUp size={10} color={Colors.primary} strokeWidth={2} />
              <Text style={styles.statVal}>
                {item.totalVolume >= 1000
                  ? `${(item.totalVolume / 1000).toFixed(1)}K`
                  : item.totalVolume.toFixed(0)}
                <Text style={styles.statUnit}> KG</Text>
              </Text>
            </View>
            {item.totalDuration > 0 && (
              <View style={styles.stat}>
                <Clock size={10} color={Colors.onSurfaceVariant} strokeWidth={2} />
                <Text style={styles.statValMuted}>{formatDuration(item.totalDuration)}</Text>
              </View>
            )}
            <View style={styles.stat}>
              <Calendar size={10} color={Colors.onSurfaceVariant} strokeWidth={2} />
              <Text style={styles.statValMuted}>{item.logs.length} EXERCISE{item.logs.length !== 1 ? 'S' : ''}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>HISTORY</Text>
        <Text style={styles.subtitle}>{sessions.length} SESSIONS TRACKED</Text>
      </View>

      <View style={styles.searchWrap}>
        <View style={[styles.searchBar, focused && styles.searchBarFocused]}>
          <Search size={15} color={Colors.onSurfaceVariant} strokeWidth={1.5} />
          <TextInput
            style={styles.searchInput}
            placeholder="SEARCH BY DATE OR EXERCISE..."
            placeholderTextColor={Colors.onSurfaceMuted}
            value={search}
            onChangeText={setSearch}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
        </View>
      </View>

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>NO SESSIONS YET</Text>
          <Text style={styles.emptySub}>
            Log your first workout to start building your history.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.date}
          renderItem={renderSession}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: 4,
    gap: 2,
  },
  title: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 36,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
  },
  searchWrap: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  searchBarFocused: { borderColor: Colors.primary },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.interMedium,
    fontSize: 12,
    letterSpacing: 0.5,
    color: Colors.onBackground,
  },
  list: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 100,
    gap: Spacing.sm,
  },
  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  cardLeft: {
    alignItems: 'center',
  },
  dateBadge: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
    minWidth: 52,
  },
  dateBadgeDay: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  dateBadgeDate: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 13,
    color: Colors.onBackground,
    marginTop: 1,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  sessionTitle: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 12,
    letterSpacing: 0.3,
    color: Colors.onBackground,
  },
  sessionSubtitle: {
    fontFamily: FontFamily.interRegular,
    fontSize: 11,
    color: Colors.onSurfaceVariant,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: 2,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statVal: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 11,
    color: Colors.primary,
  },
  statUnit: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    color: Colors.onSurfaceVariant,
  },
  statValMuted: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    color: Colors.onSurfaceVariant,
    letterSpacing: 0.3,
  },
  chevron: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 20,
    color: Colors.onSurfaceVariant,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  emptyTitle: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 18,
    color: Colors.onSurfaceVariant,
    letterSpacing: 1,
  },
  emptySub: {
    fontFamily: FontFamily.interRegular,
    fontSize: 13,
    color: Colors.onSurfaceMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
