import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categoryNames = [
  'Periféricos',
  'Hardware',
  'Armazenamento',
  'Redes',
  'Monitores',
];

async function main(): Promise<void> {
  for (const name of categoryNames) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
