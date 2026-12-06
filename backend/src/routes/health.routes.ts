import { Router } from 'express';
import client from 'prom-client';

client.collectDefaultMetrics();

export const healthRoutes = Router();

healthRoutes.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

healthRoutes.get('/metrics', async (_request, response) => {
  response.set('Content-Type', client.register.contentType);
  response.end(await client.register.metrics());
});

