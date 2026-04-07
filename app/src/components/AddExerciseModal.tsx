import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { X, Check } from 'lucide-react-native';
import { ExerciseCategory, ExerciseTemplate, ExerciseType } from '../types';
import { Colors, FontFamily, Spacing, BorderRadius } from '../constants/theme';

interface AddExerciseModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (exercise: ExerciseTemplate) => void;
  onUpdate?: (id: string, updates: Partial<ExerciseTemplate>) => void;
  initialExercise?: ExerciseTemplate;
}

const CATEGORIES: ExerciseCategory[] = [
  'Abs', 'Back', 'Biceps', 'Cardio', 'Chest', 'Legs', 'Shoulders', 'Triceps',
];

export function AddExerciseModal({ visible, onClose, onAdd, onUpdate, initialExercise }: AddExerciseModalProps) {
  const isEditing = !!initialExercise;
  const [name, setName] = useState(initialExercise?.name ?? '');
  const [category, setCategory] = useState<ExerciseCategory>(initialExercise?.category ?? 'Chest');
  const [type, setType] = useState<ExerciseType>(initialExercise?.type ?? 'weight_reps');
  const [notes, setNotes] = useState(initialExercise?.notes ?? '');
  const [youtubeUrl, setYoutubeUrl] = useState(initialExercise?.youtubeUrl ?? '');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  React.useEffect(() => {
    if (visible) {
      setName(initialExercise?.name ?? '');
      setCategory(initialExercise?.category ?? 'Chest');
      setType(initialExercise?.type ?? 'weight_reps');
      setNotes(initialExercise?.notes ?? '');
      setYoutubeUrl(initialExercise?.youtubeUrl ?? '');
    }
  }, [visible, initialExercise]);

  const handleSubmit = () => {
    if (!name.trim()) return;
    if (isEditing && onUpdate && initialExercise) {
      onUpdate(initialExercise.id, {
        name: name.trim(),
        category,
        type,
        notes: notes.trim() || undefined,
        youtubeUrl: youtubeUrl.trim() || undefined,
        subType: type === 'weight_reps' ? 'Strength' : 'Cardio',
      });
    } else {
      onAdd({
        id: `ex_${Date.now()}`,
        name: name.trim(),
        category,
        type,
        notes: notes.trim() || undefined,
        youtubeUrl: youtubeUrl.trim() || undefined,
        difficulty: 1,
        subType: type === 'weight_reps' ? 'Strength' : 'Cardio',
      });
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{isEditing ? 'EDIT EXERCISE' : 'NEW EXERCISE'}</Text>
            <Text style={styles.subtitle}>{isEditing ? 'Update your template' : 'Define your template'}</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <X size={18} color={Colors.onSurfaceVariant} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>EXERCISE NAME</Text>
            <TextInput
              style={[styles.input, focusedField === 'name' && styles.inputFocused]}
              placeholder="e.g. Barbell Squat"
              placeholderTextColor={Colors.onSurfaceMuted}
              value={name}
              onChangeText={setName}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>CATEGORY</Text>
            <View style={styles.chipGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, category === cat && styles.chipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                    {cat.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>TYPE</Text>
            <View style={styles.typeRow}>
              <TouchableOpacity
                style={[styles.typeBtn, type === 'weight_reps' && styles.typeBtnActive]}
                onPress={() => setType('weight_reps')}
              >
                {type === 'weight_reps' && <Check size={12} color={Colors.onPrimary} strokeWidth={3} />}
                <Text style={[styles.typeBtnText, type === 'weight_reps' && styles.typeBtnTextActive]}>
                  WEIGHT & REPS
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, type === 'distance_time' && styles.typeBtnActive]}
                onPress={() => setType('distance_time')}
              >
                {type === 'distance_time' && <Check size={12} color={Colors.onPrimary} strokeWidth={3} />}
                <Text style={[styles.typeBtnText, type === 'distance_time' && styles.typeBtnTextActive]}>
                  DISTANCE & TIME
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>NOTES / CUES (OPTIONAL)</Text>
            <TextInput
              style={[styles.input, styles.inputMulti, focusedField === 'notes' && styles.inputFocused]}
              placeholder="Coaching cues, tips for execution..."
              placeholderTextColor={Colors.onSurfaceMuted}
              value={notes}
              onChangeText={setNotes}
              onFocus={() => setFocusedField('notes')}
              onBlur={() => setFocusedField(null)}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>YOUTUBE LINK (OPTIONAL)</Text>
            <TextInput
              style={[styles.input, focusedField === 'youtubeUrl' && styles.inputFocused]}
              placeholder="e.g. https://youtu.be/..."
              placeholderTextColor={Colors.onSurfaceMuted}
              value={youtubeUrl}
              onChangeText={setYoutubeUrl}
              onFocus={() => setFocusedField('youtubeUrl')}
              onBlur={() => setFocusedField(null)}
              autoCapitalize="none"
              keyboardType="url"
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.addBtn, !name.trim() && styles.addBtnDisabled]}
            onPress={handleSubmit}
            disabled={!name.trim()}
          >
            <Text style={styles.addBtnText}>{isEditing ? 'SAVE CHANGES' : 'ADD EXERCISE'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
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
    alignItems: 'flex-start',
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  title: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 22,
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontFamily: FontFamily.interMedium,
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  closeBtn: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    padding: 8,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  field: {
    marginBottom: Spacing.lg,
  },
  fieldLabel: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 1,
    color: Colors.onSurfaceVariant,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontFamily: FontFamily.interMedium,
    fontSize: 15,
    color: Colors.onBackground,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  inputFocused: {
    borderColor: Colors.primary,
  },
  inputMulti: {
    height: 80,
    paddingTop: Spacing.md,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipActive: {
    backgroundColor: 'rgba(209,252,0,0.12)',
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 11,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  chipTextActive: {
    color: Colors.primary,
  },
  typeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  typeBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  typeBtnText: {
    fontFamily: FontFamily.interMedium,
    fontSize: 10,
    letterSpacing: 0.5,
    color: Colors.onSurfaceVariant,
  },
  typeBtnTextActive: {
    color: Colors.onPrimary,
    fontFamily: FontFamily.interSemiBold,
  },
  footer: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  addBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  addBtnDisabled: {
    opacity: 0.4,
  },
  addBtnText: {
    fontFamily: FontFamily.spaceGroteskBold,
    fontSize: 14,
    letterSpacing: 1,
    color: Colors.onPrimary,
  },
});
