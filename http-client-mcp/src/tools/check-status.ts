import { checkStatusSchema } from '../schemas/index.js';
import { httpClient } from '../services/http-client.js';
import type { ToolResponse } from '../types/index.js';


export const checkStatusTool = {
  ...checkStatusSchema,
  handler: async (args: Record<string, unknown>, _extra: Record<string, unknown>): Promise<ToolResponse> => {
    try {
      const { url, timeout } = checkStatusSchema.parameters.parse(args);
      const result = await httpClient.checkStatus({ url, timeout });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                url: result.url,
                statusCode: result.statusCode,
                statusText: result.statusText,
                headers: result.headers,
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
