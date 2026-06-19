import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import http from 'node:http';
import { config } from './config/index.js';
import { logger } from './services/logger.js';
import { shutdown } from './services/database.js';
import { tools } from './tools/index.js';

const server = new McpServer(
  {
    name: 'postgres-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

for (const tool of tools) {
  server.registerTool(
    tool.name,
    {
      description: tool.description,
      inputSchema: tool.schema,
    },
    async (args) => {
      logger.info('Tool called', { tool: tool.name });
      try {
        return await tool.handler(args as Record<string, unknown>);
      } catch (error) {
        logger.error('Tool handler error', {
          tool: tool.name,
          error: error instanceof Error ? error.message : String(error),
        });
        return {
          content: [
            {
              type: 'text' as const,
              text: error instanceof Error ? error.message : 'Unknown error',
            },
          ],
          isError: true,
        };
      }
    },
  );
}

async function startStdio(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  const shutdownHandler = async () => {
    logger.info('Shutting down stdio server');
    await shutdown();
    process.exit(0);
  };

  process.on('SIGTERM', shutdownHandler);
  process.on('SIGINT', shutdownHandler);

  logger.info('postgres-mcp server running on stdio');
}

async function startSSE(): Promise<void> {
  const transports: SSEServerTransport[] = [];

  const httpServer = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`);

    if (url.pathname === '/sse' && req.method === 'GET') {
      const transport = new SSEServerTransport('/messages', res);
      transports.push(transport);
      await server.connect(transport);
      return;
    }

    if (url.pathname === '/messages' && req.method === 'POST') {
      const sessionId = url.searchParams.get('sessionId');
      if (!sessionId) {
        res.writeHead(400);
        res.end('sessionId query parameter required');
        return;
      }
      const transport = transports.find((t) => t.sessionId === sessionId);
      if (transport) {
        await transport.handlePostMessage(req, res);
      } else {
        res.writeHead(404);
        res.end('Session not found');
      }
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  const shutdownHandler = async () => {
    logger.info('Shutting down SSE server');
    await shutdown();
    httpServer.close();
    process.exit(0);
  };

  process.on('SIGTERM', shutdownHandler);
  process.on('SIGINT', shutdownHandler);

  httpServer.listen(config.port, () => {
    logger.info('SSE server listening', { port: config.port });
  });
}

async function start(): Promise<void> {
  logger.info('Starting postgres-mcp server', {
    transport: config.transport,
  });

  if (config.transport === 'sse') {
    await startSSE();
  } else {
    await startStdio();
  }
}

start().catch((error) => {
  logger.error('Failed to start server', {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
