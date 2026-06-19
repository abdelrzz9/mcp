import { Octokit } from '@octokit/rest';
import { getConfig } from '../config/index.js';
import { logger } from './logger.js';

const MAX_RETRIES = 3;
const INITIAL_BACKOFF_MS = 1000;

export class GitHubClient {
  private octokit: Octokit;

  constructor() {
    const cfg = getConfig();
    this.octokit = new Octokit({
      auth: cfg.GITHUB_TOKEN,
      userAgent: 'github-mcp-server/1.0.0',
    });
  }

  getOctokit(): Octokit {
    return this.octokit;
  }

  private async wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async checkRateLimit(): Promise<void> {
    try {
      const { data } = await this.octokit.rateLimit.get();
      const remaining = data.rate.remaining;
      const resetTime = new Date(data.rate.reset * 1000);

      logger.debug(`Rate limit: ${remaining}/${data.rate.limit} remaining`);

      if (remaining === 0) {
        const waitMs = Math.max(resetTime.getTime() - Date.now(), 0) + 1000;
        logger.warn(
          `Rate limit exceeded. Waiting ${Math.ceil(waitMs / 1000)}s until ${resetTime.toISOString()}`,
        );
        await this.wait(waitMs);
      }
    } catch (error) {
      logger.error('Failed to check rate limit', error);
    }
  }

  async executeWithRetry<T>(
    operation: () => Promise<T>,
    retries = MAX_RETRIES,
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        await this.checkRateLimit();
        return await operation();
      } catch (error: unknown) {
        lastError = error instanceof Error ? error : new Error(String(error));

        const status =
          error && typeof error === 'object' && 'status' in error
            ? (error as { status: number }).status
            : null;

        if (status === 429 || (status && status >= 500)) {
          if (attempt < retries) {
            const backoff = INITIAL_BACKOFF_MS * Math.pow(2, attempt - 1);
            logger.warn(
              `Request failed with status ${status}. Retrying in ${backoff}ms (attempt ${attempt}/${retries})`,
            );
            await this.wait(backoff);
            continue;
          }
        }

        throw this.wrapError(lastError);
      }
    }

    throw this.wrapError(lastError ?? new Error('Unknown error'));
  }

  private wrapError(error: Error): Error {
    const message = `GitHub API error: ${error.message}`;
    const wrapped = new Error(message);
    wrapped.stack = error.stack;
    return wrapped;
  }

  async getRepository(owner: string, repo: string) {
    return this.executeWithRetry(async () => {
      const response = await this.octokit.repos.get({ owner, repo });
      return response.data;
    });
  }

  async listUserRepositories(
    username: string,
    per_page = 30,
    page = 1,
  ) {
    return this.executeWithRetry(async () => {
      const response = await this.octokit.repos.listForUser({
        username,
        per_page,
        page,
      });
      return response.data;
    });
  }

  async listPullRequests(
    owner: string,
    repo: string,
    state: 'open' | 'closed' | 'all' = 'open',
    per_page = 30,
    page = 1,
  ) {
    return this.executeWithRetry(async () => {
      const response = await this.octokit.pulls.list({
        owner,
        repo,
        state,
        per_page,
        page,
      });
      return response.data;
    });
  }

  async listIssues(
    owner: string,
    repo: string,
    state: 'open' | 'closed' | 'all' = 'open',
    per_page = 30,
    page = 1,
  ) {
    return this.executeWithRetry(async () => {
      const response = await this.octokit.issues.listForRepo({
        owner,
        repo,
        state,
        per_page,
        page,
      });
      return response.data;
    });
  }

  async createIssue(
    owner: string,
    repo: string,
    title: string,
    body?: string,
    labels?: string[],
  ) {
    return this.executeWithRetry(async () => {
      const response = await this.octokit.issues.create({
        owner,
        repo,
        title,
        body,
        labels,
      });
      return response.data;
    });
  }

  async searchRepositories(
    query: string,
    per_page = 30,
    page = 1,
  ) {
    return this.executeWithRetry(async () => {
      const response = await this.octokit.search.repos({
        q: query,
        per_page,
        page,
      });
      return response.data;
    });
  }

  async listCommits(
    owner: string,
    repo: string,
    per_page = 30,
    page = 1,
    sha?: string,
  ) {
    return this.executeWithRetry(async () => {
      const response = await this.octokit.repos.listCommits({
        owner,
        repo,
        per_page,
        page,
        sha,
      });
      return response.data;
    });
  }
}
