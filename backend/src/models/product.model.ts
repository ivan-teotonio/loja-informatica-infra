import type { Prisma } from '@prisma/client';
import { prisma } from '../database/prisma';

export type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  imageUrl: string | null;
  categoryId: number;
  categoryName: string;
};

export type CreateProductInput = {
  name: string;
  description?: string | null;
  price: number;
  quantity: number;
  imageUrl?: string | null;
  categoryId: number;
};

export type UpdateProductInput = Partial<CreateProductInput>;

export type ProductQuery = {
  q?: string;
  categoria?: string;
  page: number;
  limit: number;
};

export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  limit: number;
};

type ProductRecord = Prisma.ProductGetPayload<{ include: { category: true } }>;

function toProduct(record: ProductRecord): Product {
  return {
    id: record.id,
    name: record.name,
    description: record.description,
    price: Number(record.price),
    quantity: record.quantity,
    imageUrl: record.imageUrl,
    categoryId: record.categoryId,
    categoryName: record.category.name,
  };
}

export const productModel = {
  async findMany(query: ProductQuery): Promise<ProductPage> {
    const where: Prisma.ProductWhereInput = {
      ...(query.q
        ? { name: { contains: query.q, mode: 'insensitive' as const } }
        : {}),
      ...(query.categoria
        ? {
            category: {
              name: { equals: query.categoria, mode: 'insensitive' as const },
            },
          }
        : {}),
    };

    const [records, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        include: { category: true },
        orderBy: { id: 'asc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.product.count({ where }),
    ]);

    return {
      items: records.map(toProduct),
      total,
      page: query.page,
      limit: query.limit,
    };
  },

  async findById(id: number): Promise<Product | null> {
    const record = await prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    return record ? toProduct(record) : null;
  },

  async create(input: CreateProductInput): Promise<Product> {
    const record = await prisma.product.create({
      data: {
        name: input.name,
        description: input.description ?? null,
        price: input.price,
        quantity: input.quantity,
        imageUrl: input.imageUrl ?? null,
        category: { connect: { id: input.categoryId } },
      },
      include: { category: true },
    });
    return toProduct(record);
  },

  async update(id: number, input: UpdateProductInput): Promise<Product> {
    const data: Prisma.ProductUpdateInput = {};

    if (input.name !== undefined) data.name = input.name;
    if (input.description !== undefined) data.description = input.description;
    if (input.price !== undefined) data.price = input.price;
    if (input.quantity !== undefined) data.quantity = input.quantity;
    if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl;
    if (input.categoryId !== undefined) {
      data.category = { connect: { id: input.categoryId } };
    }

    const record = await prisma.product.update({
      where: { id },
      data,
      include: { category: true },
    });
    return toProduct(record);
  },

  async remove(id: number): Promise<void> {
    await prisma.product.delete({ where: { id } });
  },
};
