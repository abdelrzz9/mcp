import { GitHubClient } from '../services/github-client.js';
import type { ToolResponse } from '../types/index.js';

export const getCommitHistoryTool = {
  name: 'get_commit_history',
  description: 'Get commit history for a GitHub repository',

  handler: async (client: GitHubClient, args: Record<string, unknown>): Promise<ToolResponse> => {
    try {
      const owner = String(args.owner ?? '');
      const repo = String(args.repo ?? '');
      const per_page = typeof args.per_page === 'number' ? args.per_page : 30;
      const page = typeof args.page === 'number' ? args.page : 1;
      const sha = args.sha ? String(args.sha) : undefined;

      if (!owner || !repo) {
        return {
          content: [{ type: 'text', text: 'Owner and repo are required' }],
          isError: true,
        };
      }

      const data = await client.listCommits(owner, repo, per_page, page, sha);

      const commits = data.map((commit) => ({
        sha: commit.sha,
        url: commit.url,
        html_url: commit.html_url,
        message: commit.commit.message,
        author: commit.commit.author
          ? {
              name: commit.commit.author.name,
              email: commit.commit.author.email,
              date: commit.commit.author.date,
            }
          : null,
        committer: commit.commit.committer
          ? {
              name: commit.commit.committer.name,
              email: commit.commit.committer.email,
              date: commit.commit.committer.date,
            }
          : null,
        author_user: commit.author
          ? {
              login: commit.author.login,
              id: commit.author.id,
              avatar_url: commit.author.avatar_url,
              html_url: commit.author.html_url,
            }
          : null,
        committer_user: commit.committer
          ? {
              login: commit.committer.login,
              id: commit.committer.id,
              avatar_url: commit.committer.avatar_url,
              html_url: commit.committer.html_url,
            }
          : null,
      }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              { total: commits.length, page, per_page, sha: sha ?? null, commits },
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
