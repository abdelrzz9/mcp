import fs from 'node:fs/promises';
import { validatePath } from '../services/path-validator.js';
import { FileExistsSchema } from '../schemas/index.js';
import type { ServerConfig } from '../types/index.js';
import type { ToolResponse } from '../types/index.js';
import { logger } from '../services/logger.js';

export const fileExistsTool = {
  name: 'file_exists',
  description: 'Check if a file or directory exists at the given path',
  inputSchema: FileExistsSchema,
  handler: async (args: { path: string }, config: ServerConfig): Promise<ToolResponse> => {
    try {
      const { path: filePath } = args;
      const resolvedPath = validatePath(filePath, config.rootDir);

      let exists = false;
      try {
        await fs.access(resolvedPath);
        exists = true;
      } catch {
        exists = false;
      }

      logger.debug(`Checked existence: ${resolvedPath} -> ${exists}`);

      return { content: [{ type: 'text', text: JSON.stringify({ exists }) }] };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`file_exists failed: ${message}`);
      return { content: [{ type: 'text', text: `Error checking file: ${message}` }], isError: true };
    }
  },
};
