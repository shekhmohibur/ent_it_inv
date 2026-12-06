// File: src/lib/prisma.js
// Description: Singleton PrismaClient instance to prevent multiple connections during Next.js dev HMR.

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

// Reuse existing client in development, create fresh instance in production
const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;