import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { env } from '../config/env';

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  allowExitOnIdle: env.NODE_ENV === 'test',
  idleTimeoutMillis: 1_000,
});

const adapter = new PrismaPg(pool, {
  disposeExternalPool: env.NODE_ENV !== 'test',
});

export const prisma = new PrismaClient({ adapter });
