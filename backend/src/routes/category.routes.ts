import { Router } from 'express';
import {
  createCategory,
  listCategories,
  removeCategory,
} from '../controllers/category.controller';

export const categoryRoutes = Router();

categoryRoutes.get('/', listCategories);
categoryRoutes.post('/', createCategory);
categoryRoutes.delete('/:id', removeCategory);
