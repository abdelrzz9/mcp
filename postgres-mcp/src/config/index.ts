import { z } from 'zod';
import type { ServerConfig } from '../types/index.js';

const configSchema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  MAX_CONNECTIONS: z.coerce.number().int().positive().default(10),
  QUERY_TIMEOUT: z.coerce.number().int().positive().default(30000),
  PORT: z.coerce.number().int().positive().default(3000),
  TRANSPORT: z.enum(['stdio', 'sse']).default('stdio'),
});

function loadConfig(): ServerConfig {
  const parsed = configSchema.safeParse(process.env);

  if (!parsed.success) {
    const missingDatabaseUrl =
      !process.env.DATABASE_URL || process.env.DATABASE_URL.trim() === '';

    if (missingDatabaseUrl) {
      throw new Error(
        'DATABASE_URL environment variable is required. ' +
          'Example: DATABASE_URL=postgresql://user:password@localhost:5432/dbname',
      );
    }

    const formatted = parsed.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');

    throw new Error(`Configuration validation failed:\n${formatted}`);
  }

  return {
    databaseUrl: parsed.data.DATABASE_URL,
    maxConnections: parsed.data.MAX_CONNECTIONS,
    queryTimeout: parsed.data.QUERY_TIMEOUT,
    port: parsed.data.PORT,
    transport: parsed.data.TRANSPORT,
  };
}

export const config = loadConfig();
