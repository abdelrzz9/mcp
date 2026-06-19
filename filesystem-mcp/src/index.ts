import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import http from 'node:http';
import { loadConfig } from './config/index.js';
import { tools } from './tools/index.js';
import type { ToolResponse } from './types/index.js';
import { logger } from './services/logger.js';

const config = loadConfig();

const server = new McpServer({
  name: 'filesystem-mcp',
  version: '1.0.0',
  description: 'MCP server for filesystem operations',
});

for (const tool of tools) {
  server.registerTool(
    tool.name,
    { description: tool.description, inputSchema: tool.inputSchema },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (args: any, _extra: any) => {
      const result = await tool.handler(args, config);
      return result as ToolResponse;
    },
  );
}

async function startStdio() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info('Filesystem MCP server running on stdio');
}

async function startSSE() {
  const transport = new StreamableHTTPServerTransport();

  const app = http.createServer(async (req, res) => {
    try {
      await transport.handleRequest(req, res);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Request handler error: ${message}`);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: message }));
      }
    }
  });

  await server.connect(transport);

  app.listen(config.port, () => {
    logger.info(`Filesystem MCP server running on HTTP at http://localhost:${config.port}/`);
  });
}

async function main() {
  try {
    if (config.transport === 'sse') {
      await startSSE();
    } else {
      await startStdio();
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logger.error(`Failed to start server: ${message}`);
    process.exit(1);
  }
}

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', reason);
  process.exit(1);
});

process.on('SIGINT', async () => {
  logger.info('Shutting down...');
  await server.close().catch(() => {});
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Shutting down...');
  await server.close().catch(() => {});
  process.exit(0);
});

main();
