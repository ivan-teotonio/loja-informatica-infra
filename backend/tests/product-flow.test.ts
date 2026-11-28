import { beforeEach, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { resetDb } from './helpers/reset-db';

beforeEach(resetDb);

it('cria categoria, cria produto, lê, atualiza, valida e exclui', async () => {
  const category = await request(app).post('/api/categorias').send({ name: 'Periféricos' });
  expect(category.status).toBe(201);

  const created = await request(app).post('/api/produtos').send({
    name: 'Teclado RGB',
    description: 'Mecânico',
    price: 189,
    quantity: 4,
    categoryId: category.body.id,
  });
  expect(created.status).toBe(201);
  expect(created.body.price).toBe(189);
  expect(created.body.categoryName).toBe('Periféricos');

  const read = await request(app).get(`/api/produtos/${created.body.id}`);
  expect(read.status).toBe(200);
  expect(read.body.categoryName).toBe('Periféricos');
  expect(read.body.price).toBe(189);

  const updated = await request(app)
    .put(`/api/produtos/${created.body.id}`)
    .send({ price: 199.9, quantity: 7 });
  expect(updated.status).toBe(200);
  expect(updated.body.price).toBe(199.9);
  expect(updated.body.quantity).toBe(7);

  const badPrice = await request(app).post('/api/produtos').send({
    name: 'Ruim',
    price: -1,
    quantity: 1,
    categoryId: category.body.id,
  });
  expect(badPrice.status).toBe(400);

  const missingCategory = await request(app).post('/api/produtos').send({
    name: 'Ruim',
    price: 10,
    quantity: 1,
    categoryId: 99999,
  });
  expect(missingCategory.status).toBe(404);

  const deleted = await request(app).delete(`/api/produtos/${created.body.id}`);
  expect(deleted.status).toBe(204);

  const afterDelete = await request(app).get(`/api/produtos/${created.body.id}`);
  expect(afterDelete.status).toBe(404);
});
