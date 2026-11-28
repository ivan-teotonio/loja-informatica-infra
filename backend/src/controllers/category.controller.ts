import type { NextFunction, Request, Response } from 'express';
import { categoryService } from '../services/category.service';

export async function listCategories(
  _request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    response.status(200).json(await categoryService.list());
  } catch (error) {
    next(error);
  }
}

export async function createCategory(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const category = await categoryService.create({
      name: request.body?.name ?? '',
    });
    response.status(201).json(category);
  } catch (error) {
    next(error);
  }
}

export async function removeCategory(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await categoryService.remove(Number(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}
