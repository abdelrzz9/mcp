import { GitHubClient } from '../services/github-client.js';
import type { ToolResponse } from '../types/index.js';

export const getIssuesTool = {
  name: 'get_issues',
  description: 'List issues for a GitHub repository',

  handler: async (client: GitHubClient, args: Record<string, unknown>): Promise<ToolResponse> => {
    try {
      const owner = String(args.owner ?? '');
      const repo = String(args.repo ?? '');
      const state = (String(args.state ?? 'open')) as 'open' | 'closed' | 'all';
      const per_page = typeof args.per_page === 'number' ? args.per_page : 30;
      const page = typeof args.page === 'number' ? args.page : 1;

      if (!owner || !repo) {
        return {
          content: [{ type: 'text', text: 'Owner and repo are required' }],
          isError: true,
        };
      }

      const data = await client.listIssues(owner, repo, state, per_page, page);

      const issues = data.map((issue) => ({
        id: issue.id,
        number: issue.number,
        title: issue.title,
        state: issue.state,
        html_url: issue.html_url,
        body: issue.body,
        created_at: issue.created_at,
        updated_at: issue.updated_at,
        closed_at: issue.closed_at,
        user: issue.user
          ? { login: issue.user.login, id: issue.user.id, avatar_url: issue.user.avatar_url }
          : null,
        labels: issue.labels.map((label) => {
          if (typeof label === 'string') return { name: label };
          return { id: label.id, name: label.name, color: label.color, description: label.description };
        }),
        assignee: issue.assignee
          ? { login: issue.assignee.login, id: issue.assignee.id, avatar_url: issue.assignee.avatar_url }
          : null,
        comments: issue.comments,
        pull_request: issue.pull_request
          ? { url: issue.pull_request.url, html_url: issue.pull_request.html_url }
          : undefined,
      }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              { total: issues.length, page, per_page, state, issues },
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
