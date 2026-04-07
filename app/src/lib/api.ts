import { supabase } from './supabase';
import { ExerciseTemplate, WorkoutLog } from '../types';

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001').replace(/\/$/, '');

async function getAuthToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  // Proactively refresh if the token expires within the next 60 seconds
  const expiresAt = session.expires_at ?? 0; // Unix timestamp in seconds
  const nowSecs = Math.floor(Date.now() / 1000);
  if (expiresAt - nowSecs < 60) {
    const { data: refreshed, error } = await supabase.auth.refreshSession();
    if (error || !refreshed.session) return null;
    return refreshed.session.access_token;
  }

  return session.access_token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getAuthToken();
  
  // If no token, return empty results for GET requests to prevent auth errors
  if (!token && (!options.method || options.method === 'GET')) {
    console.warn('No auth token available, returning empty results');
    return [] as T;
  }
  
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
    const errorMsg = (body as any).error ?? `Request failed: ${res.status}`;
    
    // If it's an auth error, log it and don't throw to prevent app crashes
    if (res.status === 401 || errorMsg.includes('token')) {
      console.warn('Authentication error:', errorMsg);
      return [] as T;
    }
    
    throw new Error(errorMsg);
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
