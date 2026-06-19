import { z } from 'zod';
import { InsertDataSchema } from '../schemas/index.js';
import { query } from '../services/database.js';
import type { ToolResponse } from '../types/index.js';

export const insertDataSchema = InsertDataSchema;

export async function handleInsertData(
  args: z.infer<typeof InsertDataSchema>,
): Promise<ToolResponse> {
  try {
    const { table, data, returning } = args;

    const keys = Object.keys(data);
    if (keys.length === 0) {
      return {
        content: [{ type: 'text', text: 'No data provided for insert' }],
        isError: true,
      };
    }

    const columns = keys.map((k) => `"${k.replace(/"/g, '""')}"`).join(', ');
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
    const values = keys.map((k) => data[k]);

    let sql = `INSERT INTO "${table.replace(/"/g, '""')}" (${columns}) VALUES (${placeholders})`;

    if (returning && returning.length > 0) {
      const retCols = returning
        .map((c) => `"${c.replace(/"/g, '""')}"`)
        .join(', ');
      sql += ` RETURNING ${retCols}`;
    }

    const result = await query(sql, values);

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
