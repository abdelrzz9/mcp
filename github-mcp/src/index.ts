#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createServer } from 'node:http';
import { z } from 'zod';
import { getConfig } from './config/index.js';
import { GitHubClient } from './services/github-client.js';
import { logger } from './services/logger.js';
import {
  GetRepoSchema,
  ListReposSchema,
  GetPullRequestsSchema,
  GetIssuesSchema,
  CreateIssueSchema,
  SearchReposSchema,
  GetCommitHistorySchema,
} from './schemas/index.js';
import { getRepositoryTool } from './tools/get-repository.js';
import { listRepositoriesTool } from './tools/list-repositories.js';
import { getPullRequestsTool } from './tools/get-pull-requests.js';
import { getIssuesTool } from './tools/get-issues.js';
import { createIssueTool } from './tools/create-issue.js';
import { searchRepositoriesTool } from './tools/search-repositories.js';
import { getCommitHistoryTool } from './tools/get-commit-history.js';

async function main() {
  logger.info('Starting GitHub MCP server');

  const client = new GitHubClient();

  const server = new McpServer({
    name: 'github-mcp',
    version: '1.0.0',
  });

  type ToolHandler = (client: GitHubClient, args: Record<string, unknown>) => Promise<{
    content: Array<{ type: string; text: string }>;
    isError?: boolean;
  }>;

  const toolRegistrations: Array<{
    name: string;
    description: string;
    inputSchema: z.ZodTypeAny;
    handler: ToolHandler;
  }> = [
    {
      ...getRepositoryTool,
      inputSchema: GetRepoSchema,
    },
    {
      ...listRepositoriesTool,
      inputSchema: ListReposSchema,
    },
    {
      ...getPullRequestsTool,
      inputSchema: GetPullRequestsSchema,
    },
    {
      ...getIssuesTool,
      inputSchema: GetIssuesSchema,
    },
    {
      ...createIssueTool,
      inputSchema: CreateIssueSchema,
    },
    {
      ...searchRepositoriesTool,
      inputSchema: SearchReposSchema,
    },
    {
      ...getCommitHistoryTool,
      inputSchema: GetCommitHistorySchema,
    },
  ];

  for (const tool of toolRegistrations) {
    server.registerTool(
      tool.name,
      {
        description: tool.description,
        inputSchema: tool.inputSchema,
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      async (args: any, _extra: any) => {
        const result = await tool.handler(client, args);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return result as any;
      },
    );
    logger.debug(`Registered tool: ${tool.name}`);
  }

  const cfg = getConfig();

  if (cfg.TRANSPORT === 'sse') {
    const sseTransport = new StreamableHTTPServerTransport();

    const httpServer = createServer(async (req, res) => {
      try {
        await sseTransport.handleRequest(req, res);
      } catch (error) {
        logger.error('SSE request handling error', error);
        res.writeHead(500).end('Internal Server Error');
      }
    });

    await server.connect(sseTransport);

    httpServer.listen(cfg.PORT, () => {
      logger.info(`SSE HTTP server listening on port ${cfg.PORT}`);
    });
  } else {
    const transport = new StdioServerTransport();
    logger.info('Using stdio transport');
    await server.connect(transport);
  }

  logger.info('GitHub MCP server connected and ready');
}

main().catch((error) => {
  logger.error('Fatal error starting server', error);
  process.exit(1);
});
