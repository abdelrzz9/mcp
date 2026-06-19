import { downloadFileSchema } from '../schemas/index.js';
import { httpClient } from '../services/http-client.js';
import type { ToolResponse } from '../types/index.js';


export const downloadFileTool = {
  ...downloadFileSchema,
  handler: async (args: Record<string, unknown>, _extra: Record<string, unknown>): Promise<ToolResponse> => {
    try {
      const { url, destination, headers } = downloadFileSchema.parameters.parse(args);
      const result = await httpClient.download({ url, destination, headers });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                path: result.path,
                fileName: result.fileName,
                mimeType: result.mimeType,
                size: result.size,
                data: result.data ? result.data.substring(0, 100) + '...' : undefined,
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
