import { PrismaClient } from "@prisma/client";

// Una sola instancia de PrismaClient. En desarrollo, Next.js recarga los módulos
// y sin esto se abrirían conexiones nuevas en cada recarga.
const globalParaPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalParaPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalParaPrisma.prisma = prisma;
}
