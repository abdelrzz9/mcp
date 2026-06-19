import { z } from 'zod';
import { ListTablesSchema } from '../schemas/index.js';
import { query } from '../services/database.js';
import type { ToolResponse } from '../types/index.js';

export const listTablesSchema = ListTablesSchema;

export async function handleListTables(
  args: z.infer<typeof ListTablesSchema>,
): Promise<ToolResponse> {
  try {
    const schema = args.schema ?? 'public';

    const sql = `
      SELECT
        table_schema AS "tableSchema",
        table_name AS "tableName",
        table_type AS "tableType"
      FROM information_schema.tables
      WHERE table_schema = $1
        AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `;

    const result = await query(sql, [schema]);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              tables: result.rows,
              count: result.rowCount,
              duration: result.duration,
            },
            null,
            2,
          ),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text:
            error instanceof Error ? error.message : 'Unknown error occurred',
        },
      ],
      isError: true,
    };
  }
}
