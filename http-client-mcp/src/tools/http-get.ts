import { httpGetSchema } from '../schemas/index.js';
import { httpClient } from '../services/http-client.js';
import type { ToolResponse } from '../types/index.js';


export const httpGetTool = {
  ...httpGetSchema,
  handler: async (args: Record<string, unknown>, _extra: Record<string, unknown>): Promise<ToolResponse> => {
    try {
      const { url, headers, timeout } = httpGetSchema.parameters.parse(args);
      const result = await httpClient.get({ url, headers, timeout });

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
