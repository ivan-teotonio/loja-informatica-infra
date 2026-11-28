import { beforeEach, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { resetDb } from './helpers/reset-db';

beforeEach(resetDb);

it('busca por nome, filtra por categoria, pagina e trata listas vazias', async () => {
  const perifericos = await request(app).post('/api/categorias').send({ name: 'Periféricos' });
  const hardware = await request(app).post('/api/categorias').send({ name: 'Hardware' });
  expect(perifericos.status).toBe(201);
  expect(hardware.status).toBe(201);

  const products = [
    { name: 'Teclado RGB', price: 189, quantity: 2, categoryId: perifericos.body.id },
    { name: 'Mouse Sem Fio', price: 79.9, quantity: 3, categoryId: perifericos.body.id },
    { name: 'SSD 512GB', price: 249.9, quantity: 5, categoryId: hardware.body.id },
  ];

  for (const product of products) {
    const created = await request(app).post('/api/produtos').send(product);
    expect(created.status).toBe(201);
  }

  const search = await request(app).get('/api/produtos?q=TECLADO');
  expect(search.status).toBe(200);
  expect(search.body.total).toBe(1);
  expect(search.body.items[0].name).toBe('Teclado RGB');

  const filtered = await request(app).get('/api/produtos?categoria=Hardware');
  expect(filtered.status).toBe(200);
  expect(filtered.body.total).toBe(1);
  expect(filtered.body.items[0].categoryName).toBe('Hardware');

  const firstPage = await request(app).get('/api/produtos?page=1&limit=2');
  expect(firstPage.status).toBe(200);
  expect(firstPage.body.items).toHaveLength(2);
  expect(firstPage.body.total).toBe(3);
  expect(firstPage.body.page).toBe(1);
  expect(firstPage.body.limit).toBe(2);

  const empty = await request(app).get('/api/produtos?q=inexistente');
  expect(empty.status).toBe(200);
  expect(empty.body).toEqual({ items: [], total: 0, page: 1, limit: 10 });

  const beyond = await request(app).get('/api/produtos?page=5&limit=2');
  expect(beyond.status).toBe(200);
  expect(beyond.body.items).toEqual([]);
  expect(beyond.body.total).toBe(3);
});
