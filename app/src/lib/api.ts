import { supabase } from './supabase';
import { ExerciseTemplate, WorkoutLog } from '../types';

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001').replace(/\/$/, '');

async function getAuthToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getAuthToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string> ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as any).error ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  exercises: {
    getAll: () => request<ExerciseTemplate[]>('/api/exercises'),
    bulkUpsert: (exercises: ExerciseTemplate[]) =>
      request<{ success: boolean }>('/api/exercises/bulk', {
        method: 'PUT',
        body: JSON.stringify(exercises),
      }),
  },
  workoutLogs: {
    getAll: () => request<any[]>('/api/workout-logs'),
    bulkUpsert: (logs: WorkoutLog[]) =>
      request<{ success: boolean }>('/api/workout-logs/bulk', {
        method: 'PUT',
        body: JSON.stringify(logs),
      }),
  },
};
