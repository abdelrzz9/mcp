import { GitHubClient } from '../services/github-client.js';
import type { ToolResponse } from '../types/index.js';

export const createIssueTool = {
  name: 'create_issue',
  description: 'Create a new issue in a GitHub repository',

  handler: async (client: GitHubClient, args: Record<string, unknown>): Promise<ToolResponse> => {
    try {
      const owner = String(args.owner ?? '');
      const repo = String(args.repo ?? '');
      const title = String(args.title ?? '');
      const body = args.body ? String(args.body) : undefined;
      const labels = Array.isArray(args.labels) ? args.labels.map(String) : undefined;

      if (!owner || !repo || !title) {
        return {
          content: [{ type: 'text', text: 'Owner, repo, and title are required' }],
          isError: true,
        };
      }

      const data = await client.createIssue(owner, repo, title, body, labels);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                id: data.id,
                number: data.number,
                title: data.title,
                state: data.state,
                html_url: data.html_url,
                body: data.body,
                created_at: data.created_at,
                user: data.user
                  ? { login: data.user.login, id: data.user.id }
                  : null,
                labels: data.labels.map((label) => {
                  if (typeof label === 'string') return { name: label };
                  return { id: label.id, name: label.name, color: label.color };
                }),
              },
              null,
              2,
            ),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          { type: 'text', text: error instanceof Error ? error.message : 'Unknown error' },
        ],
        isError: true,
      };
    }
  },
};
