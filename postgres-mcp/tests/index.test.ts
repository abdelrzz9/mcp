import { describe, it, expect, vi, beforeEach } from 'vitest';

// ---------------------------------------------------------------------------
// Config validation tests
// ---------------------------------------------------------------------------
describe('Config validation', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  it('should throw if DATABASE_URL is missing', async () => {
    delete process.env.DATABASE_URL;
    await expect(async () => {
      await import('../src/config/index.js');
    }).rejects.toThrow();
  });

  it('should load config with valid DATABASE_URL', async () => {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/db';
    process.env.MAX_CONNECTIONS = '5';
    process.env.QUERY_TIMEOUT = '15000';
    process.env.PORT = '4000';
    process.env.TRANSPORT = 'stdio';

    const { config: cfg } = await import('../src/config/index.js');
    expect(cfg.databaseUrl).toBe('postgresql://user:pass@localhost:5432/db');
    expect(cfg.maxConnections).toBe(5);
    expect(cfg.queryTimeout).toBe(15000);
    expect(cfg.port).toBe(4000);
    expect(cfg.transport).toBe('stdio');
  });

  it('should apply defaults for optional fields', async () => {
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/d';

    const { config: cfg } = await import('../src/config/index.js');
    expect(cfg.maxConnections).toBe(10);
    expect(cfg.queryTimeout).toBe(30000);
    expect(cfg.port).toBe(3000);
    expect(cfg.transport).toBe('stdio');
  });
});

// ---------------------------------------------------------------------------
// Tool schema validation tests
// ---------------------------------------------------------------------------
describe('Tool schemas', () => {
  it('execute_query should accept valid input', async () => {
    const { ExecuteQuerySchema } = await import('../src/schemas/index.js');
    const result = ExecuteQuerySchema.safeParse({
      query: 'SELECT * FROM users WHERE id = $1',
      params: [1],
      timeout: 5000,
    });
    expect(result.success).toBe(true);
  });

  it('execute_query should reject empty query', async () => {
    const { ExecuteQuerySchema } = await import('../src/schemas/index.js');
    const result = ExecuteQuerySchema.safeParse({ query: '' });
    expect(result.success).toBe(false);
  });

  it('select_data should accept minimal input', async () => {
    const { SelectDataSchema } = await import('../src/schemas/index.js');
    const result = SelectDataSchema.safeParse({ table: 'users' });
    expect(result.success).toBe(true);
  });

  it('select_data should accept full input', async () => {
    const { SelectDataSchema } = await import('../src/schemas/index.js');
    const result = SelectDataSchema.safeParse({
      table: 'users',
      columns: ['id', 'name'],
      where: 'age > $1',
      params: [18],
      limit: 10,
      offset: 0,
    });
    expect(result.success).toBe(true);
  });

  it('insert_data should accept valid input', async () => {
    const { InsertDataSchema } = await import('../src/schemas/index.js');
    const result = InsertDataSchema.safeParse({
      table: 'users',
      data: { name: 'Alice', age: 30 },
      returning: ['id'],
    });
    expect(result.success).toBe(true);
  });

  it('update_data should accept valid input', async () => {
    const { UpdateDataSchema } = await import('../src/schemas/index.js');
    const result = UpdateDataSchema.safeParse({
      table: 'users',
      data: { name: 'Bob' },
      where: 'id = $1',
      params: [1],
      returning: ['id'],
    });
    expect(result.success).toBe(true);
  });

  it('update_data should reject missing where', async () => {
    const { UpdateDataSchema } = await import('../src/schemas/index.js');
    const result = UpdateDataSchema.safeParse({
      table: 'users',
      data: { name: 'Bob' },
    });
    expect(result.success).toBe(false);
  });

  it('delete_data should accept valid input', async () => {
    const { DeleteDataSchema } = await import('../src/schemas/index.js');
    const result = DeleteDataSchema.safeParse({
      table: 'users',
      where: 'id = $1',
      params: [1],
    });
    expect(result.success).toBe(true);
  });

  it('list_tables should accept empty input', async () => {
    const { ListTablesSchema } = await import('../src/schemas/index.js');
    const result = ListTablesSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it('describe_table should accept valid input', async () => {
    const { DescribeTableSchema } = await import('../src/schemas/index.js');
    const result = DescribeTableSchema.safeParse({
      table: 'users',
      schema: 'public',
    });
    expect(result.success).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Database service tests (mocked pg.Pool)
// ---------------------------------------------------------------------------
describe('Database service', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should execute a parameterized query', async () => {
    const mockRows = [{ id: 1, name: 'Alice' }];
    const mockQuery = vi.fn().mockResolvedValue({
      rows: mockRows,
      rowCount: 1,
      fields: [
        { name: 'id', dataTypeID: 23 },
        { name: 'name', dataTypeID: 25 },
      ],
    });

    const mockRelease = vi.fn();
    const mockConnect = vi.fn().mockResolvedValue({
      query: mockQuery,
      release: mockRelease,
    });

    vi.doMock('pg', () => {
      const MockPool = vi.fn().mockImplementation(() => ({
        connect: mockConnect,
        on: vi.fn(),
        end: vi.fn().mockResolvedValue(undefined),
      }));
      return {
        default: { Pool: MockPool },
        Pool: MockPool,
      };
    });

    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/d';

    const { query } = await import('../src/services/database.js');

    const result = await query('SELECT * FROM users WHERE id = $1', [1]);

    expect(mockConnect).toHaveBeenCalled();
    expect(mockQuery).toHaveBeenCalledWith(
      'SELECT * FROM users WHERE id = $1',
      [1],
    );
    expect(result.rows).toEqual(mockRows);
    expect(result.rowCount).toBe(1);
    expect(result.duration).toBeGreaterThanOrEqual(0);
  });
});
