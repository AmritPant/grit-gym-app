import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authMiddleware } from './middleware/auth';
import exercisesRouter from './routes/exercises';
import workoutLogsRouter from './routes/workoutLogs';

dotenv.config({ override: true });

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'grit-gym-backend' });
});

app.use('/api/exercises', authMiddleware, exercisesRouter);
app.use('/api/workout-logs', authMiddleware, workoutLogsRouter);

app.listen(PORT, () => {
  console.log(`GRIT backend running on http://localhost:${PORT}`);
});
