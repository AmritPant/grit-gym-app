export type ExerciseCategory =
  | 'Abs'
  | 'Back'
  | 'Biceps'
  | 'Cardio'
  | 'Chest'
  | 'Legs'
  | 'Shoulders'
  | 'Triceps';

export type ExerciseType = 'weight_reps' | 'distance_time';

export type DifficultyLevel = 1 | 2 | 3;

export interface ExerciseTemplate {
  id: string;
  name: string;
  category: ExerciseCategory;
  type: ExerciseType;
  notes?: string;
  difficulty?: DifficultyLevel;
  subType?: string;
  youtubeUrl?: string;
}

export interface SetLog {
  set: number;
  weight?: number;
  reps?: number;
  distance?: number;
  time?: number;
}

export interface WorkoutLog {
  id: string;
  date: string;
  exerciseId: string;
  sets: SetLog[];
  totalVolume: number;
  durationSeconds?: number;
  notes?: string;
  userId?: string;
}

export interface GritUser {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  unit: 'metric',
  restTimer: 120,
  restTimerEnabled: true,
  theme: 'dark',
  startOfWeek: 'Monday',
  autoSync: false,
  weightIncrement: 2.5,
};

export interface AppSettings {
  unit: 'metric' | 'imperial';
  restTimer: number;
  restTimerEnabled: boolean;
  theme: 'dark' | 'light';
  startOfWeek: 'Monday' | 'Sunday';
  autoSync: boolean;
  weightIncrement: number;
}

export interface ActiveSet {
  weight: number;
  reps: number;
  distance: number;
  time: number;
}

export interface ActiveWorkout {
  id: string;
  exerciseId: string;
  loggedSets: SetLog[];
  plannedSets: number;
  startTime: number;
  currentSet: ActiveSet;
  restTimerActive: boolean;
  restTimeRemaining: number;
  restTimerEndTime: number | null;
}
