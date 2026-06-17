import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

beforeEach(async () => {
  await prisma.idempotencyKey.deleteMany({});
  await prisma.userPreference.deleteMany({});
});

afterAll(async () => {
  await prisma.$disconnect();
});
