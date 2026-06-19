import { GitHubClient } from '../services/github-client.js';
import type { ToolResponse } from '../types/index.js';

export const listRepositoriesTool = {
  name: 'list_repositories',
  description: 'List repositories for a GitHub user',

  handler: async (client: GitHubClient, args: Record<string, unknown>): Promise<ToolResponse> => {
    try {
      const username = String(args.username ?? '');
      const per_page = typeof args.per_page === 'number' ? args.per_page : 30;
      const page = typeof args.page === 'number' ? args.page : 1;

      if (!username) {
        return {
          content: [{ type: 'text', text: 'Username is required' }],
          isError: true,
        };
      }

      const data = await client.listUserRepositories(username, per_page, page);

      const repos = data.map((repo) => ({
        id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        html_url: repo.html_url,
        private: repo.private,
        fork: repo.fork,
        language: repo.language,
        stars: repo.stargazers_count,
        forks_count: repo.forks_count,
        open_issues_count: repo.open_issues_count,
        default_branch: repo.default_branch,
      }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              { total: repos.length, page, per_page, repositories: repos },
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
