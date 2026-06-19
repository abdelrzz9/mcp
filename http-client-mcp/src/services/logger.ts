type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const LOG_LEVEL = (process.env.LOG_LEVEL || 'info').toLowerCase() as LogLevel;

function shouldLog(level: LogLevel): boolean {
  return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[LOG_LEVEL];
}

function formatTimestamp(): string {
  return new Date().toISOString();
}

function structuredLog(level: LogLevel, message: string, meta?: Record<string, unknown>) {
  if (!shouldLog(level)) return;

  const entry = {
    timestamp: formatTimestamp(),
    level,
    message,
    ...(meta ? { meta } : {}),
  };

  process.stderr.write(JSON.stringify(entry) + '\n');
}

export const logger = {
  debug: (message: string, meta?: Record<string, unknown>) =>
    structuredLog('debug', message, meta),
  info: (message: string, meta?: Record<string, unknown>) =>
    structuredLog('info', message, meta),
  warn: (message: string, meta?: Record<string, unknown>) =>
    structuredLog('warn', message, meta),
  error: (message: string, meta?: Record<string, unknown>) =>
    structuredLog('error', message, meta),
};
