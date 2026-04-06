import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import {
  AppSettings,
  ExerciseTemplate,
  WorkoutLog,
  ActiveWorkout,
  SetLog,
} from '../types';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

const SETTINGS_KEY = '@grit_settings';

function storageKeys(userId: string) {
  return {
    EXERCISES: `@grit_exercises_${userId}`,
    WORKOUT_LOGS: `@grit_logs_${userId}`,
  };
}

const DEFAULT_SETTINGS: AppSettings = {
  unit: 'metric',
  restTimer: 120,
  restTimerEnabled: true,
  theme: 'dark',
  startOfWeek: 'Monday',
  autoSync: false,
};

interface AppContextType {
  settings: AppSettings;
  exercises: ExerciseTemplate[];
  workoutLogs: WorkoutLog[];
  activeWorkout: ActiveWorkout | null;
  viewerDate: string | null;
  openViewer: (date: string) => void;
  closeViewer: () => void;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  addExercise: (exercise: ExerciseTemplate) => Promise<void>;
  updateExercise: (id: string, updates: Partial<ExerciseTemplate>) => Promise<void>;
  deleteExercise: (id: string) => Promise<void>;
  deleteWorkoutLog: (id: string) => Promise<void>;
  updateWorkoutLog: (id: string, updates: Partial<WorkoutLog>) => Promise<void>;
  startWorkout: (exerciseId: string, plannedSets?: number) => void;
  logSet: (setLog: SetLog) => void;
  finishWorkout: () => Promise<void>;
  cancelWorkout: () => void;
  setActiveCurrentSet: (patch: Partial<ActiveWorkout['currentSet']>) => void;
  setRestTimer: (remaining: number) => void;
  deactivateRestTimer: () => void;
  importFromCSV: () => Promise<{ imported: number; errors: number }>;
  syncToCloud: (userId: string) => Promise<void>;
  loadFromCloud: (userId: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [exercises, setExercises] = useState<ExerciseTemplate[]>([]);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(null);
  const [viewerDate, setViewerDate] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const prevUserId = prevUserIdRef.current;
    const currentUserId = user?.id ?? null;

    // When user changes (login/logout/switch), clear state immediately
    if (prevUserId !== undefined && prevUserId !== currentUserId) {
      setExercises([]);
      setWorkoutLogs([]);
      setActiveWorkout(null);
    }
    prevUserIdRef.current = currentUserId;

    setLoaded(false);

    (async () => {
      try {
        const sRaw = await AsyncStorage.getItem(SETTINGS_KEY);
        if (sRaw) setSettings(JSON.parse(sRaw));

        if (user) {
          // Try cloud first; fall back to user-scoped local cache
          try {
            await loadFromCloud(user.id);
          } catch (cloudErr) {
            console.warn('Cloud load failed, falling back to local cache', cloudErr);
            const keys = storageKeys(user.id);
            const [eRaw, lRaw] = await Promise.all([
              AsyncStorage.getItem(keys.EXERCISES),
              AsyncStorage.getItem(keys.WORKOUT_LOGS),
            ]);
            if (eRaw) setExercises(JSON.parse(eRaw));
            if (lRaw) setWorkoutLogs(JSON.parse(lRaw));
          }
        } else {
          // Not signed in — use anonymous local storage (not user-scoped)
          const [eRaw, lRaw] = await Promise.all([
            AsyncStorage.getItem('@grit_exercises_anonymous'),
            AsyncStorage.getItem('@grit_logs_anonymous'),
          ]);
          if (eRaw) setExercises(JSON.parse(eRaw));
          if (lRaw) setWorkoutLogs(JSON.parse(lRaw));
        }
      } catch (e) {
        console.error('Failed to load data', e);
      }
      setLoaded(true);
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  }, [settings]);

  const addExercise = useCallback(async (exercise: ExerciseTemplate) => {
    const next = [...exercises, exercise];
    setExercises(next);
    const keys = user ? storageKeys(user.id) : { EXERCISES: '@grit_exercises_anonymous', WORKOUT_LOGS: '@grit_logs_anonymous' };
    await AsyncStorage.setItem(keys.EXERCISES, JSON.stringify(next));
    if (user) await api.exercises.bulkUpsert(next);
  }, [exercises, user]);

  const updateExercise = useCallback(async (id: string, updates: Partial<ExerciseTemplate>) => {
    const next = exercises.map(e => e.id === id ? { ...e, ...updates } : e);
    setExercises(next);
    const keys = user ? storageKeys(user.id) : { EXERCISES: '@grit_exercises_anonymous', WORKOUT_LOGS: '@grit_logs_anonymous' };
    await AsyncStorage.setItem(keys.EXERCISES, JSON.stringify(next));
    if (user) await api.exercises.bulkUpsert(next);
  }, [exercises, user]);

  const deleteExercise = useCallback(async (id: string) => {
    const next = exercises.filter(e => e.id !== id);
    setExercises(next);
    const keys = user ? storageKeys(user.id) : { EXERCISES: '@grit_exercises_anonymous', WORKOUT_LOGS: '@grit_logs_anonymous' };
    await AsyncStorage.setItem(keys.EXERCISES, JSON.stringify(next));
    if (user) await api.exercises.bulkUpsert(next);
  }, [exercises, user]);

  const startWorkout = useCallback((exerciseId: string, plannedSets = 3) => {
    setActiveWorkout({
      exerciseId,
      loggedSets: [],
      plannedSets,
      startTime: Date.now(),
      currentSet: { weight: 40, reps: 10, distance: 5, time: 30 },
      restTimerActive: false,
      restTimeRemaining: 0,
    });
  }, []);

  const logSet = useCallback((setLog: SetLog) => {
    setActiveWorkout(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        loggedSets: [...prev.loggedSets, setLog],
        restTimerActive: true,
        restTimeRemaining: settings.restTimerEnabled ? settings.restTimer : 0,
      };
    });
  }, [settings.restTimer, settings.restTimerEnabled]);

  const finishWorkout = useCallback(async () => {
    if (!activeWorkout) return;
    const { exerciseId, loggedSets, startTime } = activeWorkout;
    const totalVolume = loggedSets.reduce((sum, s) => {
      if (s.weight && s.reps) return sum + s.weight * s.reps;
      if (s.distance) return sum + s.distance;
      if (s.time) return sum + s.time;
      return sum;
    }, 0);
    const newLog: WorkoutLog = {
      id: `log_${Date.now()}`,
      date: new Date().toISOString(),
      exerciseId,
      sets: loggedSets,
      totalVolume,
      durationSeconds: Math.floor((Date.now() - startTime) / 1000),
    };
    const next = [...workoutLogs, newLog];
    setWorkoutLogs(next);
    setActiveWorkout(null);
    const keys = user ? storageKeys(user.id) : { EXERCISES: '@grit_exercises_anonymous', WORKOUT_LOGS: '@grit_logs_anonymous' };
    await AsyncStorage.setItem(keys.WORKOUT_LOGS, JSON.stringify(next));
    if (user) await api.workoutLogs.bulkUpsert(next);
  }, [activeWorkout, workoutLogs, user]);

  const cancelWorkout = useCallback(() => {
    setActiveWorkout(null);
  }, []);

  const openViewer = useCallback((date: string) => setViewerDate(date), []);
  const closeViewer = useCallback(() => setViewerDate(null), []);

  const importFromCSV = useCallback(async (): Promise<{ imported: number; errors: number }> => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['text/csv', 'text/comma-separated-values', 'public.comma-separated-values-text', 'text/plain'],
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return { imported: 0, errors: 0 };

    const content = await FileSystem.readAsStringAsync(result.assets[0].uri);
    const lines = content.split('\n').filter(l => l.trim());
    if (lines.length < 2) return { imported: 0, errors: 0 };

    const headers = lines[0].toLowerCase().split(',').map(h => h.trim());
    const dateIdx = headers.indexOf('date');
    const exIdx = headers.indexOf('exercise_name');
    const setIdx = headers.indexOf('set');
    const weightIdx = headers.indexOf('weight');
    const repsIdx = headers.indexOf('reps');
    const distIdx = headers.indexOf('distance');
    const timeIdx = headers.indexOf('time');

    if (dateIdx < 0 || exIdx < 0) return { imported: 0, errors: lines.length - 1 };

    const grouped: Record<string, { exerciseName: string; sets: SetLog[]; date: string }> = {};
    let errors = 0;

    for (let i = 1; i < lines.length; i++) {
      try {
        const cols = lines[i].split(',').map(c => c.trim());
        const date = cols[dateIdx];
        const exName = cols[exIdx];
        const key = `${date}__${exName}`;
        if (!grouped[key]) grouped[key] = { exerciseName: exName, sets: [], date };
        const setNum = setIdx >= 0 ? parseInt(cols[setIdx]) || grouped[key].sets.length + 1 : grouped[key].sets.length + 1;
        const s: SetLog = { set: setNum };
        if (weightIdx >= 0 && cols[weightIdx]) s.weight = parseFloat(cols[weightIdx]);
        if (repsIdx >= 0 && cols[repsIdx]) s.reps = parseInt(cols[repsIdx]);
        if (distIdx >= 0 && cols[distIdx]) s.distance = parseFloat(cols[distIdx]);
        if (timeIdx >= 0 && cols[timeIdx]) s.time = parseInt(cols[timeIdx]);
        grouped[key].sets.push(s);
      } catch { errors++; }
    }

    const newLogs: WorkoutLog[] = Object.values(grouped).map(g => {
      let matchedEx = exercises.find(e => e.name.toLowerCase() === g.exerciseName.toLowerCase());
      if (!matchedEx) {
        matchedEx = {
          id: `ex_csv_${Date.now()}_${Math.random().toString(36).slice(2)}`,
          name: g.exerciseName,
          category: 'Chest',
          type: 'weight_reps',
        };
      }
      const vol = g.sets.reduce((s, set) => s + (set.weight || 0) * (set.reps || 1) + (set.distance || 0), 0);
      return {
        id: `log_csv_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        date: new Date(g.date).toISOString(),
        exerciseId: matchedEx.id,
        sets: g.sets,
        totalVolume: vol,
      };
    });

    const allLogs = [...workoutLogs, ...newLogs];
    setWorkoutLogs(allLogs);
    const keys = user ? storageKeys(user.id) : { EXERCISES: '@grit_exercises_anonymous', WORKOUT_LOGS: '@grit_logs_anonymous' };
    await AsyncStorage.setItem(keys.WORKOUT_LOGS, JSON.stringify(allLogs));
    return { imported: newLogs.length, errors };
  }, [exercises, workoutLogs, user]);

  const syncToCloud = useCallback(async (_userId: string) => {
    await Promise.all([
      api.workoutLogs.bulkUpsert(workoutLogs),
      api.exercises.bulkUpsert(exercises),
    ]);
  }, [workoutLogs, exercises]);

  const loadFromCloud = useCallback(async (_userId: string) => {
    const [logs, exs] = await Promise.all([
      api.workoutLogs.getAll(),
      api.exercises.getAll(),
    ]);

    // Always update state (even if empty — clears previous user's data)
    const mappedLogs: WorkoutLog[] = (logs ?? []).map((l: any) => ({
      id: l.id, date: l.date, exerciseId: l.exercise_id ?? l.exerciseId,
      sets: l.sets, totalVolume: l.total_volume ?? l.totalVolume,
      durationSeconds: l.duration_seconds ?? l.durationSeconds,
      notes: l.notes, userId: l.user_id,
    }));
    const mappedExs: ExerciseTemplate[] = (exs ?? []).map((e: any) => ({
      id: e.id, name: e.name, category: e.category, type: e.type,
      notes: e.notes, difficulty: e.difficulty, subType: e.sub_type ?? e.subType,
    }));

    setWorkoutLogs(mappedLogs);
    setExercises(mappedExs);

    if (_userId) {
      const keys = storageKeys(_userId);
      await Promise.all([
        AsyncStorage.setItem(keys.WORKOUT_LOGS, JSON.stringify(mappedLogs)),
        AsyncStorage.setItem(keys.EXERCISES, JSON.stringify(mappedExs)),
      ]);
    }
  }, []);

  const setActiveCurrentSet = useCallback((patch: Partial<ActiveWorkout['currentSet']>) => {
    setActiveWorkout(prev => {
      if (!prev) return prev;
      return { ...prev, currentSet: { ...prev.currentSet, ...patch } };
    });
  }, []);

  const setRestTimer = useCallback((remaining: number) => {
    setActiveWorkout(prev => {
      if (!prev) return prev;
      return { ...prev, restTimeRemaining: remaining, restTimerActive: remaining > 0 };
    });
  }, []);

  const deactivateRestTimer = useCallback(() => {
    setActiveWorkout(prev => {
      if (!prev) return prev;
      return { ...prev, restTimerActive: false, restTimeRemaining: 0 };
    });
  }, []);

  const deleteWorkoutLog = useCallback(async (id: string) => {
    const next = workoutLogs.filter(log => log.id !== id);
    setWorkoutLogs(next);
    const keys = user ? storageKeys(user.id) : { EXERCISES: '@grit_exercises_anonymous', WORKOUT_LOGS: '@grit_logs_anonymous' };
    await AsyncStorage.setItem(keys.WORKOUT_LOGS, JSON.stringify(next));
    if (user) await api.workoutLogs.bulkUpsert(next);
  }, [workoutLogs, user]);

  const updateWorkoutLog = useCallback(async (id: string, updates: Partial<WorkoutLog>) => {
    const next = workoutLogs.map(log =>
      log.id === id ? { ...log, ...updates } : log
    );
    setWorkoutLogs(next);
    const keys = user ? storageKeys(user.id) : { EXERCISES: '@grit_exercises_anonymous', WORKOUT_LOGS: '@grit_logs_anonymous' };
    await AsyncStorage.setItem(keys.WORKOUT_LOGS, JSON.stringify(next));
    if (user) await api.workoutLogs.bulkUpsert(next);
  }, [workoutLogs, user]);

  if (!loaded) return null;

  return (
    <AppContext.Provider
      value={{
        settings,
        exercises,
        workoutLogs,
        activeWorkout,
        viewerDate,
        openViewer,
        closeViewer,
        updateSettings,
        addExercise,
        updateExercise,
        deleteExercise,
        deleteWorkoutLog,
        updateWorkoutLog,
        startWorkout,
        logSet,
        finishWorkout,
        cancelWorkout,
        setActiveCurrentSet,
        setRestTimer,
        deactivateRestTimer,
        importFromCSV,
        syncToCloud,
        loadFromCloud,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
