export interface ToolResponse {
  content: Array<{ type: string; text: string }>;
  isError?: boolean;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  url: string;
  private: boolean;
  fork: boolean;
  language: string | null;
  stars: number;
  forks_count: number;
  open_issues_count: number;
  watchers_count: number;
  default_branch: string;
  owner: {
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
  };
  created_at: string;
  updated_at: string;
  pushed_at: string;
}

export interface PullRequest {
  id: number;
  number: number;
  title: string;
  state: string;
  html_url: string;
  body: string | null;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  merged_at: string | null;
  user: {
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
  } | null;
  head: {
    ref: string;
    sha: string;
    repo: GitHubRepository | null;
  };
  base: {
    ref: string;
    sha: string;
    repo: GitHubRepository | null;
  };
  draft: boolean;
  merged: boolean;
  mergeable: boolean | null;
  comments: number;
  review_comments: number;
  commits: number;
  additions: number;
  deletions: number;
  changed_files: number;
}

export interface Issue {
  id: number;
  number: number;
  title: string;
  state: string;
  html_url: string;
  body: string | null;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  user: {
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
  } | null;
  labels: Array<{
    id: number;
    name: string;
    color: string;
    description: string | null;
  }>;
  assignee: {
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
  } | null;
  comments: number;
  pull_request?: {
    url: string;
    html_url: string;
  };
}

export interface CommitInfo {
  sha: string;
  url: string;
  html_url: string;
  message: string;
  author: {
    name: string;
    email: string;
    date: string;
  } | null;
  committer: {
    name: string;
    email: string;
    date: string;
  } | null;
  author_user: {
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
  } | null;
  committer_user: {
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
  } | null;
}

export interface ServerConfig {
  githubToken: string;
  port: number;
  transport: 'stdio' | 'sse';
}
