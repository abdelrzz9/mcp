import fs from 'node:fs/promises';
import { validatePath } from '../services/path-validator.js';
import { ListDirectorySchema } from '../schemas/index.js';
import type { ServerConfig } from '../types/index.js';
import type { ToolResponse } from '../types/index.js';
import { logger } from '../services/logger.js';

export const listDirectoryTool = {
  name: 'list_directory',
  description: 'List contents of a directory',
  inputSchema: ListDirectorySchema,
  handler: async (args: { path: string }, config: ServerConfig): Promise<ToolResponse> => {
    try {
      const { path: dirPath } = args;
      const resolvedPath = validatePath(dirPath, config.rootDir);

      const entries = await fs.readdir(resolvedPath, { withFileTypes: true });

      const result = await Promise.all(
        entries.map(async (entry) => {
          const entryPath = `${resolvedPath}/${entry.name}`;
          let size: number | undefined;
          let modifiedAt: string | undefined;

          if (!entry.isDirectory()) {
            try {
              const stat = await fs.stat(entryPath);
              size = stat.size;
              modifiedAt = stat.mtime.toISOString();
            } catch {
              // stat might fail for symlinks etc.
            }
          }

          return { name: entry.name, isDirectory: entry.isDirectory(), size, modifiedAt };
        }),
      );

      logger.debug(`Listed directory: ${resolvedPath} (${result.length} entries)`);

      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`list_directory failed: ${message}`);
      return { content: [{ type: 'text', text: `Error listing directory: ${message}` }], isError: true };
    }
  },
};
