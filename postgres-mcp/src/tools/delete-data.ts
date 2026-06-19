import { z } from 'zod';
import { DeleteDataSchema } from '../schemas/index.js';
import { query } from '../services/database.js';
import type { ToolResponse } from '../types/index.js';

export const deleteDataSchema = DeleteDataSchema;

export async function handleDeleteData(
  args: z.infer<typeof DeleteDataSchema>,
): Promise<ToolResponse> {
  try {
    const { table, where, params } = args;

    const sql = `DELETE FROM "${table.replace(/"/g, '""')}" WHERE ${where}`;

    const result = await query(sql, params ?? []);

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
