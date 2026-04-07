import { Router, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { supabase } from '../lib/supabase';

const router = Router();

router.get('/', async (req: AuthRequest, res: Response) => {
  const { data, error } = await supabase
    .from('exercises')
    .select('*')
    .eq('user_id', req.userId!);

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json(data);
});

router.put('/bulk', async (req: AuthRequest, res: Response) => {
  const exercises = req.body as any[];
  if (!Array.isArray(exercises)) {
    res.status(400).json({ error: 'Body must be an array of exercises' });
    return;
  }

  const { error } = await supabase
    .from('exercises')
    .upsert(exercises.map(e => ({
      id: e.id,
      user_id: req.userId!,
      name: e.name,
      category: e.category,
      type: e.type,
      notes: e.notes ?? null,
      difficulty: e.difficulty ?? null,
      sub_type: e.subType ?? e.sub_type ?? null,
      youtube_url: e.youtubeUrl ?? e.youtube_url ?? null,
    })));

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json({ success: true });
});

export default router;
