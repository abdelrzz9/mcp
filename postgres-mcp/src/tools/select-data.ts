import { z } from 'zod';
import { SelectDataSchema } from '../schemas/index.js';
import { query } from '../services/database.js';
import type { ToolResponse } from '../types/index.js';

export const selectDataSchema = SelectDataSchema;

export async function handleSelectData(
  args: z.infer<typeof SelectDataSchema>,
): Promise<ToolResponse> {
  try {
    const { table, columns, where, params, limit, offset } = args;

    const cols =
      columns && columns.length > 0
        ? columns.map((c) => `"${c.replace(/"/g, '""')}"`).join(', ')
        : '*';

    let sql = `SELECT ${cols} FROM "${table.replace(/"/g, '""')}"`;

    const queryParams: unknown[] = [...(params ?? [])];

    if (where) {
      sql += ` WHERE ${where}`;
    }

    if (limit !== undefined) {
      sql += ` LIMIT $${queryParams.length + 1}`;
      queryParams.push(limit);
    }

    if (offset !== undefined) {
      sql += ` OFFSET $${queryParams.length + 1}`;
      queryParams.push(offset);
    }

    const result = await query(sql, queryParams);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              rows: result.rows,
              rowCount: result.rowCount,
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
