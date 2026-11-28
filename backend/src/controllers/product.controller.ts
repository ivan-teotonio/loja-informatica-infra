import type { NextFunction, Request, Response } from 'express';
import type { UpdateProductInput } from '../models/product.model';
import { productService } from '../services/product.service';

function nullableText(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function parseNumber(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function listProducts(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = Math.max(1, Math.trunc(parseNumber(request.query.page, 1)));
    const limit = Math.min(100, Math.max(1, Math.trunc(parseNumber(request.query.limit, 10))));
    const q = typeof request.query.q === 'string' ? request.query.q : undefined;
    const categoria =
      typeof request.query.categoria === 'string' ? request.query.categoria : undefined;

    response.status(200).json(await productService.list({ q, categoria, page, limit }));
  } catch (error) {
    next(error);
  }
}

export async function getProduct(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    response.status(200).json(await productService.findById(Number(request.params.id)));
  } catch (error) {
    next(error);
  }
}

export async function createProduct(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = request.body ?? {};
    const product = await productService.create({
      name: typeof body.name === 'string' ? body.name : '',
      description: nullableText(body.description),
      price: Number(body.price),
      quantity: Number(body.quantity),
      imageUrl: nullableText(body.imageUrl),
      categoryId: Number(body.categoryId),
    });
    response.status(201).json(product);
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const body = request.body ?? {};
    const input: UpdateProductInput = {};

    if ('name' in body) input.name = typeof body.name === 'string' ? body.name : '';
    if ('description' in body) input.description = nullableText(body.description);
    if ('price' in body) input.price = Number(body.price);
    if ('quantity' in body) input.quantity = Number(body.quantity);
    if ('imageUrl' in body) input.imageUrl = nullableText(body.imageUrl);
    if ('categoryId' in body) input.categoryId = Number(body.categoryId);

    response.status(200).json(await productService.update(Number(request.params.id), input));
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await productService.remove(Number(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}
