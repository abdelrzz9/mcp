import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  GetRepoSchema,
  ListReposSchema,
  GetPullRequestsSchema,
  GetIssuesSchema,
  CreateIssueSchema,
  SearchReposSchema,
  GetCommitHistorySchema,
} from '../src/schemas/index.js';

const ORIGINAL_ENV = { ...process.env };

describe('Config validation', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it('should throw when GITHUB_TOKEN is missing', async () => {
    process.env = { ...ORIGINAL_ENV };
    delete process.env.GITHUB_TOKEN;

    const { getConfig } = await import('../src/config/index.js');
    expect(() => getConfig()).toThrow('Configuration validation failed');
  });

  it('should load config when all env vars are present', async () => {
    process.env = {
      ...ORIGINAL_ENV,
      GITHUB_TOKEN: 'test-token',
      PORT: '3000',
      TRANSPORT: 'stdio',
    };

    const { getConfig } = await import('../src/config/index.js');
    const cfg = getConfig();
    expect(cfg.GITHUB_TOKEN).toBe('test-token');
    expect(cfg.PORT).toBe(3000);
    expect(cfg.TRANSPORT).toBe('stdio');
  });
});

describe('Schema validation', () => {
  it('should validate get_repository schema', () => {
    const valid = GetRepoSchema.parse({ owner: 'test', repo: 'repo' });
    expect(valid.owner).toBe('test');
    expect(valid.repo).toBe('repo');

    expect(() => GetRepoSchema.parse({ owner: '' })).toThrow();
  });

  it('should validate list_repositories schema', () => {
    const valid = ListReposSchema.parse({ username: 'test' });
    expect(valid.username).toBe('test');
    expect(valid.per_page).toBe(30);
    expect(valid.page).toBe(1);
  });

  it('should validate get_pull_requests schema', () => {
    const valid = GetPullRequestsSchema.parse({ owner: 'test', repo: 'repo' });
    expect(valid.owner).toBe('test');
    expect(valid.state).toBe('open');
  });

  it('should validate get_issues schema', () => {
    const valid = GetIssuesSchema.parse({ owner: 'test', repo: 'repo', state: 'closed' });
    expect(valid.state).toBe('closed');
  });

  it('should validate create_issue schema', () => {
    const valid = CreateIssueSchema.parse({
      owner: 'test',
      repo: 'repo',
      title: 'Bug',
    });
    expect(valid.title).toBe('Bug');

    const withLabels = CreateIssueSchema.parse({
      owner: 'test',
      repo: 'repo',
      title: 'Bug',
      body: 'Description',
      labels: ['bug', 'urgent'],
    });
    expect(withLabels.labels).toEqual(['bug', 'urgent']);
  });

  it('should validate search_repositories schema', () => {
    const valid = SearchReposSchema.parse({ query: 'test' });
    expect(valid.query).toBe('test');
    expect(valid.per_page).toBe(30);
  });

  it('should validate get_commit_history schema', () => {
    const valid = GetCommitHistorySchema.parse({
      owner: 'test',
      repo: 'repo',
    });
    expect(valid.sha).toBeUndefined();

    const withSHA = GetCommitHistorySchema.parse({
      owner: 'test',
      repo: 'repo',
      sha: 'main',
    });
    expect(withSHA.sha).toBe('main');
  });

  it('should reject invalid state values', () => {
    expect(() =>
      GetPullRequestsSchema.parse({
        owner: 'test',
        repo: 'repo',
        state: 'invalid',
      }),
    ).toThrow();
  });
});

describe('GitHubClient', () => {
  beforeEach(async () => {
    vi.resetModules();
    process.env = { ...ORIGINAL_ENV, GITHUB_TOKEN: 'test-token' };
  });

  async function createMockedClient() {
    const { GitHubClient } = await import('../src/services/github-client.js');
    const client = new GitHubClient();
    vi.spyOn(client as unknown as { checkRateLimit: () => Promise<void> }, 'checkRateLimit').mockResolvedValue(undefined);
    return client;
  }

  it('should create a client with a token', async () => {
    const { GitHubClient } = await import('../src/services/github-client.js');
    const client = new GitHubClient();
    expect(client.getOctokit()).toBeDefined();
  });

  it('should handle errors from GitHub API', async () => {
    const client = await createMockedClient();
    const mockOctokit = client.getOctokit();
    vi.spyOn(mockOctokit.repos, 'get').mockRejectedValue({
      status: 404,
      message: 'Not Found',
    });

    await expect(
      client.getRepository('nonexistent', 'repo'),
    ).rejects.toThrow('GitHub API error');
  });

  it('should retry on server error', async () => {
    const client = await createMockedClient();
    const mockOctokit = client.getOctokit();

    const repoSpy = vi
      .spyOn(mockOctokit.repos, 'get')
      .mockRejectedValueOnce({ status: 500, message: 'Server Error' })
      .mockResolvedValueOnce({
        data: { id: 1, name: 'repo', owner: { login: 'test' } },
        headers: {},
        status: 200,
        url: 'https://api.github.com/repos/test/repo',
      } as unknown);

    const result = await client.getRepository('test', 'repo');
    expect(result).toBeDefined();
    expect(repoSpy).toHaveBeenCalledTimes(2);
  });

  it('should give up after max retries', async () => {
    const client = await createMockedClient();
    const mockOctokit = client.getOctokit();

    const repoSpy = vi
      .spyOn(mockOctokit.repos, 'get')
      .mockRejectedValue({ status: 500, message: 'Server Error' });

    await expect(
      client.getRepository('test', 'repo'),
    ).rejects.toThrow('GitHub API error');
    expect(repoSpy).toHaveBeenCalledTimes(3);
  });
});
