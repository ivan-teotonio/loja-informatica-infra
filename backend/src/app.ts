import express from 'express';
import { errorHandler } from './middlewares/error-handler';
import { categoryRoutes } from './routes/category.routes';
import { healthRoutes } from './routes/health.routes';
import { productRoutes } from './routes/product.routes';

export const app = express();

app.use(express.json());
app.use('/api', healthRoutes);
app.use('/api/categorias', categoryRoutes);
app.use('/api/produtos', productRoutes);
app.use(errorHandler);
