import { z } from 'zod';

const envSchema = z.object({
  REQUEST_TIMEOUT: z
    .string()
    .default('30000')
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().positive().max(300000)),
  MAX_RESPONSE_SIZE: z
    .string()
    .default('10485760')
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().positive().max(1073741824)),
  RETRY_COUNT: z
    .string()
    .default('3')
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().min(0).max(10)),
  PORT: z
    .string()
    .default('3000')
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().min(1024).max(65535)),
  TRANSPORT: z
    .string()
    .default('stdio')
    .pipe(z.enum(['stdio', 'sse'])),
});

function loadConfig() {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join(', ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  return result.data;
}

export const config = loadConfig();
export type EnvConfig = z.infer<typeof envSchema>;
