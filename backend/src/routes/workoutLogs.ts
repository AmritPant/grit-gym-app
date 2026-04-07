import { Router, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { supabase } from '../lib/supabase';

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  const { data, error } = await supabase
    .from('workout_logs')
    .select('*')
    .eq('user_id', req.userId!)
    .order('date', { ascending: false });

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json(data);
});

router.put('/bulk', async (req: AuthRequest, res: Response) => {
  const logs = req.body as any[];
  if (!Array.isArray(logs)) {
    res.status(400).json({ error: 'Body must be an array of workout logs' });
    return;
  }

  const { error } = await supabase
    .from('workout_logs')
    .upsert(logs.map(l => ({
      id: l.id,
      user_id: req.userId!,
      date: l.date,
      exercise_id: l.exerciseId ?? l.exercise_id,
      sets: l.sets,
      total_volume: l.totalVolume ?? l.total_volume ?? 0,
      duration_seconds: l.durationSeconds ?? l.duration_seconds ?? null,
      notes: l.notes ?? null,
    })));

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json({ success: true });
});

export default router;
