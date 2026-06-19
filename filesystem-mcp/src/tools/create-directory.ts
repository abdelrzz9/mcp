import fs from 'node:fs/promises';
import { validatePath } from '../services/path-validator.js';
import { CreateDirectorySchema } from '../schemas/index.js';
import type { ServerConfig } from '../types/index.js';
import type { ToolResponse } from '../types/index.js';
import { logger } from '../services/logger.js';

export const createDirectoryTool = {
  name: 'create_directory',
  description: 'Create a new directory (including parent directories)',
  inputSchema: CreateDirectorySchema,
  handler: async (args: { path: string }, config: ServerConfig): Promise<ToolResponse> => {
    try {
      const { path: dirPath } = args;
      const resolvedPath = validatePath(dirPath, config.rootDir);

      await fs.mkdir(resolvedPath, { recursive: true });
      logger.debug(`Created directory: ${resolvedPath}`);

      return { content: [{ type: 'text', text: `Successfully created directory ${resolvedPath}` }] };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`create_directory failed: ${message}`);
      return { content: [{ type: 'text', text: `Error creating directory: ${message}` }], isError: true };
    }
  },
};
