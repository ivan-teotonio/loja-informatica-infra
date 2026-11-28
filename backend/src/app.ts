import express from 'express';
import { errorHandler } from './middlewares/error-handler';
import { healthRoutes } from './routes/health.routes';

export const app = express();

app.use(express.json());
app.use('/api', healthRoutes);
app.use(errorHandler);
