import fs from 'node:fs/promises';
import { validatePath } from '../services/path-validator.js';
import { ReadFileSchema } from '../schemas/index.js';
import type { ServerConfig } from '../types/index.js';
import type { ToolResponse } from '../types/index.js';
import { logger } from '../services/logger.js';

export const readFileTool = {
  name: 'read_file',
  description: 'Read the contents of a file at the given path',
  inputSchema: ReadFileSchema,
  handler: async (args: { path: string }, config: ServerConfig): Promise<ToolResponse> => {
    try {
      const { path: filePath } = args;
      const resolvedPath = validatePath(filePath, config.rootDir);

      await fs.access(resolvedPath);

      const content = await fs.readFile(resolvedPath, 'utf-8');
      logger.debug(`Read file: ${resolvedPath}`);

      return { content: [{ type: 'text', text: content }] };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`read_file failed: ${message}`);
      return { content: [{ type: 'text', text: `Error reading file: ${message}` }], isError: true };
    }
  },
};
