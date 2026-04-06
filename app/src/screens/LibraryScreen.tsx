import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Plus, Trash2, Pencil } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { AddExerciseModal } from '../components/AddExerciseModal';
import { ExerciseCategory, ExerciseTemplate } from '../types';
import { Colors, FontFamily, Spacing, BorderRadius } from '../constants/theme';

const CATEGORIES: Array<'ALL' | ExerciseCategory> = [
  'ALL', 'Abs', 'Back', 'Biceps', 'Cardio', 'Chest', 'Legs', 'Shoulders', 'Triceps',
];

function DifficultyDots({ level = 1 }: { level?: number }) {
  return (
    <View style={styles.dots}>
      {[1, 2, 3].map((i) => (
        <View
          key={i}
          style={[styles.dot, i <= level ? styles.dotFilled : styles.dotEmpty]}
        />
      ))}
    </View>
  );
}

function ExerciseCard({ exercise, onDelete, onEdit }: { exercise: ExerciseTemplate; onDelete: (id: string) => void; onEdit: (exercise: ExerciseTemplate) => void }) {
  const handleDelete = () => {
    Alert.alert(
      'Delete Exercise',
      `Are you sure you want to delete "${exercise.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(exercise.id) },
      ]
    );
  };

  return (
    <View style={styles.exerciseCard}>
      <View style={styles.cardTop}>
        <View style={styles.categoryTag}>
          <Text style={styles.categoryTagText}>{exercise.category.toUpperCase()}</Text>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.infoBtn} onPress={() => onEdit(exercise)}>
            <Pencil size={16} color={Colors.onSurfaceVariant} strokeWidth={1.5} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Trash2 size={16} color={Colors.error} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.exerciseName}>{exercise.name.toUpperCase()}</Text>
      {exercise.notes ? (
        <Text style={styles.exerciseNotes} numberOfLines={2}>{exercise.notes}</Text>
      ) : null}
      <View style={styles.cardBottom}>
        <DifficultyDots level={exercise.difficulty} />
        {exercise.subType ? (
          <Text style={styles.subType}>{exercise.subType.toUpperCase()}</Text>
        ) : null}
      </View>
    </View>
  );
}

export function LibraryScreen() {
  const { exercises, addExercise, updateExercise, deleteExercise } = useApp();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'ALL' | ExerciseCategory>('ALL');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingExercise, setEditingExercise] = useState<ExerciseTemplate | undefined>(undefined);
  const [searchFocused, setSearchFocused] = useState(false);

  const filtered = useMemo(() => {
    return exercises.filter((ex) => {
      const matchCat = activeCategory === 'ALL' || ex.category === activeCategory;
      const matchSearch = !search.trim() ||
        ex.name.toLowerCase().includes(search.toLowerCase()) ||
        ex.category.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [exercises, search, activeCategory]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>LIBRARY</Text>
      </View>

      <View style={styles.searchRow}>
        <View style={[styles.searchBar, searchFocused && styles.searchBarFocused]}>
          <Search size={16} color={Colors.onSurfaceVariant} strokeWidth={1.5} />
          <TextInput
            style={styles.searchInput}
            placeholder="SEARCH EXERCISES..."
            placeholderTextColor={Colors.onSurfaceMuted}
            value={search}
            onChangeText={setSearch}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            returnKeyType="search"
          />
        </View>
      </View>

      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>MUSCLE GROUPS</Text>
        <Text style={styles.filterCount}>ALL ({exercises.length})</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.catChip, activeCategory === cat && styles.catChipActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.catChipText, activeCategory === cat && styles.catChipTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ExerciseCard exercise={item} onDelete={deleteExercise} onEdit={(ex) => { setEditingExercise(ex); setModalVisible(true); }} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>NO EXERCISES FOUND</Text>
            <Text style={styles.emptySubText}>Add a new exercise to get started</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={() => { setEditingExercise(undefined); setModalVisible(true); }} activeOpacity={0.85}>
        <Plus size={24} color={Colors.onPrimary} strokeWidth={2.5} />
      </TouchableOpacity>

      <AddExerciseModal
        visible={modalVisible}
        onClose={() => { setModalVisible(false); setEditingExercise(undefined); }}
        onAdd={addExercise}
        onUpdate={updateExercise}
        initialExercise={editingExercise}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: 4,
  },
  title: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 36,
    color: Colors.primary,
    letterSpacing: -0.5,
  },

  searchRow: {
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
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  searchBarFocused: {
    borderColor: Colors.primary,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.interMedium,
    fontSize: 13,
    letterSpacing: 0.5,
    color: Colors.onBackground,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  filterLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
  },
  filterCount: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  categoryScroll: {
    maxHeight: 36,
    marginBottom: Spacing.sm,
  },
  categoryContent: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
  },
  catChipActive: {
    backgroundColor: Colors.primary,
  },
  catChipText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 11,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  catChipTextActive: {
    color: Colors.onPrimary,
    fontFamily: FontFamily.interSemiBold,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 100,
    gap: Spacing.md,
  },
  exerciseCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: 6,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryTag: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryTagText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
  },
  infoBtn: {
    padding: 2,
  },
  deleteBtn: {
    padding: 2,
  },
  exerciseName: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 20,
    color: Colors.onBackground,
    letterSpacing: -0.3,
  },
  exerciseNotes: {
    fontFamily: FontFamily.interRegular,
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    lineHeight: 18,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  dots: {
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  dotFilled: {
    backgroundColor: Colors.onBackground,
  },
  dotEmpty: {
    backgroundColor: Colors.surfaceContainerHighest,
  },
  subType: {
    fontFamily: FontFamily.interMedium,
    fontSize: 9,
    letterSpacing: 0.8,
    color: Colors.onSurfaceVariant,
  },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyText: {
    fontFamily: FontFamily.spaceGroteskSemiBold,
    fontSize: 14,
    color: Colors.onSurfaceVariant,
    letterSpacing: 1,
  },
  emptySubText: {
    fontFamily: FontFamily.interRegular,
    fontSize: 12,
    color: Colors.onSurfaceMuted,
  },
});
