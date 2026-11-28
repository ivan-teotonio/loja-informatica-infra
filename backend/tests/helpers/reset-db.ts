import { prisma } from '../../src/database/prisma';

export async function resetDb(): Promise<void> {
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
}
