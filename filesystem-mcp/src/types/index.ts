import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

export type ToolResponse = CallToolResult;

export interface ServerConfig {
  rootDir: string;
  port: number;
  transport: 'stdio' | 'sse';
}
