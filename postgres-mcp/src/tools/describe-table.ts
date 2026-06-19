import { z } from 'zod';
import { DescribeTableSchema } from '../schemas/index.js';
import { query } from '../services/database.js';
import type { ToolResponse } from '../types/index.js';

export const describeTableSchema = DescribeTableSchema;

export async function handleDescribeTable(
  args: z.infer<typeof DescribeTableSchema>,
): Promise<ToolResponse> {
  try {
    const { table, schema } = args;
    const tableSchema = schema ?? 'public';

    const sql = `
      SELECT
        column_name AS "columnName",
        data_type AS "dataType",
        is_nullable AS "isNullable",
        column_default AS "columnDefault",
        character_maximum_length AS "characterMaximumLength",
        ordinal_position AS "ordinalPosition"
      FROM information_schema.columns
      WHERE table_schema = $1
        AND table_name = $2
      ORDER BY ordinal_position
    `;

    const result = await query(sql, [tableSchema, table]);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              table,
              schema: tableSchema,
              columns: result.rows,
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
