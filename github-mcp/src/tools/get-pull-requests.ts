import { GitHubClient } from '../services/github-client.js';
import type { ToolResponse } from '../types/index.js';

export const getPullRequestsTool = {
  name: 'get_pull_requests',
  description: 'List pull requests for a GitHub repository',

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

      const data = await client.listPullRequests(owner, repo, state, per_page, page);

      const prs = data.map((pr) => ({
        id: pr.id,
        number: pr.number,
        title: pr.title,
        state: pr.state,
        html_url: pr.html_url,
        body: pr.body,
        draft: pr.draft ?? false,
        merged: pr.merged_at !== null,
        created_at: pr.created_at,
        updated_at: pr.updated_at,
        closed_at: pr.closed_at,
        merged_at: pr.merged_at,
        user: pr.user
          ? { login: pr.user.login, id: pr.user.id, avatar_url: pr.user.avatar_url }
          : null,
        head: { ref: pr.head.ref, sha: pr.head.sha },
        base: { ref: pr.base.ref, sha: pr.base.sha },
      }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              { total: prs.length, page, per_page, state, pull_requests: prs },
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
