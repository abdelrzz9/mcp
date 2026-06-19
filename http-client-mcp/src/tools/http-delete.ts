import { httpDeleteSchema } from '../schemas/index.js';
import { httpClient } from '../services/http-client.js';
import type { ToolResponse } from '../types/index.js';


export const httpDeleteTool = {
  ...httpDeleteSchema,
  handler: async (args: Record<string, unknown>, _extra: Record<string, unknown>): Promise<ToolResponse> => {
    try {
      const { url, headers, timeout } = httpDeleteSchema.parameters.parse(args);
      const result = await httpClient.delete({ url, headers, timeout });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                statusCode: result.statusCode,
                statusText: result.statusText,
                headers: result.headers,
                data: result.data,
                responseTime: result.responseTime,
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
            text: (error as Error).message,
          },
        ],
        isError: true,
      };
    }
  },
};
