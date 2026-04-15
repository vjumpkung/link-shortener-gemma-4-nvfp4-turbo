import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const globalForPrisma = global as unknown as { prisma: any };

export const prisma = new PrismaClient({
  adapter: new PrismaPg(new pg.Pool({
    connectionString: process.env.DATABASE_URL,
  })),
});

if (process.env.NODE_ENV !== "production") {
  (global as any).prisma = prisma;
}
