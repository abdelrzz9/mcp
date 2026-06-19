import { z } from 'zod';
import path from 'node:path';
import { logger } from '../services/logger.js';
import type { ServerConfig } from '../types/index.js';

const envSchema = z.object({
  ROOT_DIRECTORY: z.string().min(1, 'ROOT_DIRECTORY environment variable is required'),
  PORT: z
    .string()
    .default('3000')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().positive().int()),
  TRANSPORT: z.enum(['stdio', 'sse']).default('stdio'),
});

export function loadConfig(): ServerConfig {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const missing = parsed.error.issues.find((i) => i.code === 'invalid_type' && i.received === 'undefined');
    if (missing) {
      logger.error(`Missing required environment variable: ${missing.path.join('.')}`);
    }
    throw new Error(`Configuration error: ${parsed.error.issues.map((i) => i.message).join('; ')}`);
  }

  const resolvedRoot = path.resolve(parsed.data.ROOT_DIRECTORY);

  logger.info(`Root directory resolved to: ${resolvedRoot}`);

  return {
    rootDir: resolvedRoot,
    port: parsed.data.PORT,
    transport: parsed.data.TRANSPORT,
  };
}
