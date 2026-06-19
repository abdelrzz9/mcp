import { getRepositoryTool } from './get-repository.js';
import { listRepositoriesTool } from './list-repositories.js';
import { getPullRequestsTool } from './get-pull-requests.js';
import { getIssuesTool } from './get-issues.js';
import { createIssueTool } from './create-issue.js';
import { searchRepositoriesTool } from './search-repositories.js';
import { getCommitHistoryTool } from './get-commit-history.js';

export const tools = [
  getRepositoryTool,
  listRepositoriesTool,
  getPullRequestsTool,
  getIssuesTool,
  createIssueTool,
  searchRepositoriesTool,
  getCommitHistoryTool,
] as const;
