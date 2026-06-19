import { GitHubClient } from '../services/github-client.js';
import type { ToolResponse } from '../types/index.js';

export const getRepositoryTool = {
  name: 'get_repository',
  description: 'Get details about a GitHub repository',

  handler: async (client: GitHubClient, args: Record<string, unknown>): Promise<ToolResponse> => {
    try {
      const owner = String(args.owner ?? '');
      const repo = String(args.repo ?? '');

      if (!owner || !repo) {
        return {
          content: [{ type: 'text', text: 'Owner and repo are required' }],
          isError: true,
        };
      }

      const data = await client.getRepository(owner, repo);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                id: data.id,
                name: data.name,
                full_name: data.full_name,
                description: data.description,
                html_url: data.html_url,
                private: data.private,
                fork: data.fork,
                language: data.language,
                stars: data.stargazers_count,
                forks_count: data.forks_count,
                open_issues_count: data.open_issues_count,
                watchers_count: data.subscribers_count,
                default_branch: data.default_branch,
                owner: {
                  login: data.owner.login,
                  id: data.owner.id,
                  avatar_url: data.owner.avatar_url,
                  html_url: data.owner.html_url,
                },
                created_at: data.created_at,
                updated_at: data.updated_at,
                pushed_at: data.pushed_at,
                topics: data.topics,
                license: data.license
                  ? { key: data.license.key, name: data.license.name, spdx_id: data.license.spdx_id }
                  : null,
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
