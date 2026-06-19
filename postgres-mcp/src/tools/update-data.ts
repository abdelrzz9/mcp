import { z } from 'zod';
import { UpdateDataSchema } from '../schemas/index.js';
import { query } from '../services/database.js';
import type { ToolResponse } from '../types/index.js';

export const updateDataSchema = UpdateDataSchema;

export async function handleUpdateData(
  args: z.infer<typeof UpdateDataSchema>,
): Promise<ToolResponse> {
  try {
    const { table, data, where, params, returning } = args;

    const keys = Object.keys(data);
    if (keys.length === 0) {
      return {
        content: [{ type: 'text', text: 'No data provided for update' }],
        isError: true,
      };
    }

    const setClauses = keys
      .map((k, i) => `"${k.replace(/"/g, '""')}" = $${i + 1}`)
      .join(', ');
    const values = keys.map((k) => data[k]);

    const queryParams = [...values, ...(params ?? [])];

    let sql = `UPDATE "${table.replace(/"/g, '""')}" SET ${setClauses} WHERE ${where}`;

    if (returning && returning.length > 0) {
      const retCols = returning
        .map((c) => `"${c.replace(/"/g, '""')}"`)
        .join(', ');
      sql += ` RETURNING ${retCols}`;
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
