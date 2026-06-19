import { z } from 'zod';
import { ExecuteQuerySchema } from '../schemas/index.js';
import { query } from '../services/database.js';
import type { ToolResponse } from '../types/index.js';

export const executeQuerySchema = ExecuteQuerySchema;

export async function handleExecuteQuery(
  args: z.infer<typeof ExecuteQuerySchema>,
): Promise<ToolResponse> {
  try {
    const result = await query(
      args.query,
      args.params ?? [],
      args.timeout ? { timeout: args.timeout } : undefined,
    );

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              rows: result.rows,
              rowCount: result.rowCount,
              fields: result.fields,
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
