import fs from 'node:fs/promises';
import { validatePath } from '../services/path-validator.js';
import { WriteFileSchema } from '../schemas/index.js';
import type { ServerConfig } from '../types/index.js';
import type { ToolResponse } from '../types/index.js';
import { logger } from '../services/logger.js';

export const writeFileTool = {
  name: 'write_file',
  description: 'Write content to a file (creates or overwrites)',
  inputSchema: WriteFileSchema,
  handler: async (args: { path: string; content: string }, config: ServerConfig): Promise<ToolResponse> => {
    try {
      const { path: filePath, content } = args;
      const resolvedPath = validatePath(filePath, config.rootDir);

      await fs.writeFile(resolvedPath, content, 'utf-8');
      logger.debug(`Wrote file: ${resolvedPath}`);

      return { content: [{ type: 'text', text: `Successfully wrote ${resolvedPath}` }] };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`write_file failed: ${message}`);
      return { content: [{ type: 'text', text: `Error writing file: ${message}` }], isError: true };
    }
  },
};
