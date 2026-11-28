import { expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/database/prisma';
import { resetDb } from './helpers/reset-db';

it('retorna 409 ao excluir categoria com produtos', async () => {
  await resetDb();

  const category = await request(app).post('/api/categorias').send({ name: 'Hardware' });
  expect(category.status).toBe(201);

  await prisma.product.create({
    data: {
      name: 'SSD 512GB',
      price: 249.9,
      quantity: 5,
      category: { connect: { id: category.body.id } },
    },
  });

  const response = await request(app).delete(`/api/categorias/${category.body.id}`);
  expect(response.status).toBe(409);
  expect(response.body.message).toContain('1 produtos usam esta categoria');
});
