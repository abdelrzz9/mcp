import pg from 'pg';
import { config } from '../config/index.js';
import { logger } from './logger.js';

const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: config.maxConnections,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
});

pool.on('error', (err) => {
  logger.error('Unexpected database pool error', {
    error: err.message,
  });
});

export interface QueryOptions {
  timeout?: number;
}

export async function query(
  text: string,
  params: unknown[] = [],
  options?: QueryOptions,
) {
  const start = Date.now();
  const timeout = options?.timeout ?? config.queryTimeout;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeout);

  try {
    const client = await pool.connect();

    try {
      const signal = controller.signal;

      if (signal.aborted) {
        throw new Error(`Query timed out after ${timeout}ms`);
      }

      const result = await client.query(text, params);

      const duration = Date.now() - start;

      logger.debug('Query executed', {
        duration,
        rowCount: result.rowCount,
        text: text.substring(0, 200),
      });

      return {
        rows: result.rows as Record<string, unknown>[],
        rowCount: result.rowCount,
        fields: result.fields.map((f) => ({
          name: f.name,
          dataTypeID: f.dataTypeID,
        })),
        duration,
      };
    } finally {
      client.release();
    }
  } catch (error) {
    const duration = Date.now() - start;

    if (error instanceof Error) {
      if (error.name === 'AbortError' || error.message.includes('timed out')) {
        logger.error('Query timeout', {
          duration,
          timeout,
          text: text.substring(0, 200),
        });
        throw new Error(`Query timed out after ${timeout}ms`);
      }

      logger.error('Query error', {
        duration,
        error: error.message,
        text: text.substring(0, 200),
      });
      throw new Error(`Database query failed: ${error.message}`);
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function begin(): Promise<pg.PoolClient> {
  const client = await pool.connect();
  await client.query('BEGIN');
  logger.debug('Transaction begun');
  return client;
}

export async function commit(client: pg.PoolClient): Promise<void> {
  try {
    await client.query('COMMIT');
    logger.debug('Transaction committed');
  } finally {
    client.release();
  }
}

export async function rollback(client: pg.PoolClient): Promise<void> {
  try {
    await client.query('ROLLBACK');
    logger.debug('Transaction rolled back');
  } finally {
    client.release();
  }
}

export function getPool(): pg.Pool {
  return pool;
}

export async function shutdown(): Promise<void> {
  logger.info('Shutting down database pool');
  await pool.end();
  logger.info('Database pool closed');
}
