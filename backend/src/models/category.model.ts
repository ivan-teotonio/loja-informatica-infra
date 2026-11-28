import { prisma } from '../database/prisma';

export type Category = {
  id: number;
  name: string;
};

export type CreateCategoryInput = {
  name: string;
};

export const categoryModel = {
  async findMany(): Promise<Category[]> {
    return prisma.category.findMany({ orderBy: { id: 'asc' } });
  },

  async findById(id: number): Promise<Category | null> {
    return prisma.category.findUnique({ where: { id } });
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    return prisma.category.create({ data: { name: input.name } });
  },

  async countProducts(id: number): Promise<number> {
    return prisma.product.count({ where: { categoryId: id } });
  },

  async remove(id: number): Promise<Category> {
    return prisma.category.delete({ where: { id } });
  },
};
