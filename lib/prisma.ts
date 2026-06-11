import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient as GeneratedPrismaClient } from "@/generated/prisma/client";
import type { PrismaClient as GeneratedPrismaClientType } from "@/generated/prisma/client";

const globalForPrisma = globalThis as typeof globalThis & {
  miniMarketPrisma?: GeneratedPrismaClientType;
};

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function getPrisma(): GeneratedPrismaClientType | null {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) return null;

  if (!globalForPrisma.miniMarketPrisma) {
    globalForPrisma.miniMarketPrisma = new GeneratedPrismaClient({
      adapter: new PrismaPg({ connectionString })
    });
  }

  return globalForPrisma.miniMarketPrisma;
}

export async function disconnectPrisma() {
  await globalForPrisma.miniMarketPrisma?.$disconnect();
  globalForPrisma.miniMarketPrisma = undefined;
}
