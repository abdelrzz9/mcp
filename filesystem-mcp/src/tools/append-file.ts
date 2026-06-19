import fs from 'node:fs/promises';
import { validatePath } from '../services/path-validator.js';
import { AppendFileSchema } from '../schemas/index.js';
import type { ServerConfig } from '../types/index.js';
import type { ToolResponse } from '../types/index.js';
import { logger } from '../services/logger.js';

export const appendFileTool = {
  name: 'append_file',
  description: 'Append content to an existing file',
  inputSchema: AppendFileSchema,
  handler: async (args: { path: string; content: string }, config: ServerConfig): Promise<ToolResponse> => {
    try {
      const { path: filePath, content } = args;
      const resolvedPath = validatePath(filePath, config.rootDir);

      await fs.appendFile(resolvedPath, content, 'utf-8');
      logger.debug(`Appended to file: ${resolvedPath}`);

      return { content: [{ type: 'text', text: `Successfully appended to ${resolvedPath}` }] };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`append_file failed: ${message}`);
      return { content: [{ type: 'text', text: `Error appending to file: ${message}` }], isError: true };
    }
  },
};
