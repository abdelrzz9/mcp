import fs from 'node:fs/promises';
import { validatePath } from '../services/path-validator.js';
import { DeleteFileSchema } from '../schemas/index.js';
import type { ServerConfig } from '../types/index.js';
import type { ToolResponse } from '../types/index.js';
import { logger } from '../services/logger.js';

export const deleteFileTool = {
  name: 'delete_file',
  description: 'Delete a file (not a directory)',
  inputSchema: DeleteFileSchema,
  handler: async (args: { path: string }, config: ServerConfig): Promise<ToolResponse> => {
    try {
      const { path: filePath } = args;
      const resolvedPath = validatePath(filePath, config.rootDir);

      const stat = await fs.stat(resolvedPath);
      if (stat.isDirectory()) {
        throw new Error(`"${resolvedPath}" is a directory. Use a directory deletion tool instead.`);
      }

      await fs.unlink(resolvedPath);
      logger.debug(`Deleted file: ${resolvedPath}`);

      return { content: [{ type: 'text', text: `Successfully deleted ${resolvedPath}` }] };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`delete_file failed: ${message}`);
      return { content: [{ type: 'text', text: `Error deleting file: ${message}` }], isError: true };
    }
  },
};
