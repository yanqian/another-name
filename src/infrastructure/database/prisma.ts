import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

const databaseUrl = () => {
  const value = process.env.DATABASE_URL;

  if (!value) {
    throw new Error("DATABASE_URL is required.");
  }

  return value;
};

export const createPrismaClient = () =>
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl() }),
  });

const globalForPrisma = globalThis as typeof globalThis & {
  anotherNamePrisma?: PrismaClient;
};

export const prisma = globalForPrisma.anotherNamePrisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.anotherNamePrisma = prisma;
}
