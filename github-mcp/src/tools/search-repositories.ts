import { GitHubClient } from '../services/github-client.js';
import type { ToolResponse } from '../types/index.js';

export const searchRepositoriesTool = {
  name: 'search_repositories',
  description: 'Search for GitHub repositories',

  handler: async (client: GitHubClient, args: Record<string, unknown>): Promise<ToolResponse> => {
    try {
      const query = String(args.query ?? '');
      const per_page = typeof args.per_page === 'number' ? args.per_page : 30;
      const page = typeof args.page === 'number' ? args.page : 1;

      if (!query) {
        return {
          content: [{ type: 'text', text: 'Search query is required' }],
          isError: true,
        };
      }

      const data = await client.searchRepositories(query, per_page, page);

      const repos = data.items.map((repo) => ({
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
        score: repo.score,
      }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                total_count: data.total_count,
                incomplete_results: data.incomplete_results,
                page,
                per_page,
                repositories: repos,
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
