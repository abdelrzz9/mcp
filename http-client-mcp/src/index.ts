import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import * as http from 'node:http';
import { config } from './config/index.js';
import { logger } from './services/logger.js';
import { tools } from './tools/index.js';

async function main() {
  try {
    const server = new McpServer({
      name: 'http-client-mcp',
      version: '1.0.0',
      description: 'MCP server for making HTTP requests (GET, POST, PUT, PATCH, DELETE) and downloading files',
    });

    for (const tool of tools) {
      server.tool(
        tool.name,
        tool.description,
        tool.parameters.shape,
        tool.handler,
      );
    }

    if (config.TRANSPORT === 'sse') {
      let transport: SSEServerTransport | undefined;

      const httpServer = http.createServer(async (req, res) => {
        const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

        if (req.method === 'GET' && url.pathname === '/sse') {
          transport = new SSEServerTransport('/messages', res);
          await server.connect(transport);
          return;
        }

        if (req.method === 'POST' && url.pathname === '/messages') {
          if (transport) {
            await transport.handlePostMessage(req, res);
            return;
          }
          res.writeHead(404);
          res.end('No active SSE session');
          return;
        }

        res.writeHead(404);
        res.end('Not found');
      });

      httpServer.listen(config.PORT, () => {
        logger.info('MCP server listening', { port: config.PORT, transport: 'sse' });
      });
    } else {
      const transport = new StdioServerTransport();
      await server.connect(transport);
      logger.info('MCP server started', { transport: 'stdio' });
    }
  } catch (error) {
    logger.error('Failed to start MCP server', { error: (error as Error).message });
    process.exit(1);
  }
}

main();
