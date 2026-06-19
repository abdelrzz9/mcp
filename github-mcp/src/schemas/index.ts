import { z } from 'zod';

export const GetRepoSchema = z.object({
  owner: z.string().min(1, 'Owner is required'),
  repo: z.string().min(1, 'Repo name is required'),
});

export const ListReposSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  per_page: z.number().positive().int().max(100).optional().default(30),
  page: z.number().positive().int().optional().default(1),
});

export const GetPullRequestsSchema = z.object({
  owner: z.string().min(1, 'Owner is required'),
  repo: z.string().min(1, 'Repo name is required'),
  state: z.enum(['open', 'closed', 'all']).optional().default('open'),
  per_page: z.number().positive().int().max(100).optional().default(30),
  page: z.number().positive().int().optional().default(1),
});

export const GetIssuesSchema = z.object({
  owner: z.string().min(1, 'Owner is required'),
  repo: z.string().min(1, 'Repo name is required'),
  state: z.enum(['open', 'closed', 'all']).optional().default('open'),
  per_page: z.number().positive().int().max(100).optional().default(30),
  page: z.number().positive().int().optional().default(1),
});

export const CreateIssueSchema = z.object({
  owner: z.string().min(1, 'Owner is required'),
  repo: z.string().min(1, 'Repo name is required'),
  title: z.string().min(1, 'Title is required'),
  body: z.string().optional(),
  labels: z.array(z.string()).optional(),
});

export const SearchReposSchema = z.object({
  query: z.string().min(1, 'Search query is required'),
  per_page: z.number().positive().int().max(100).optional().default(30),
  page: z.number().positive().int().optional().default(1),
});

export const GetCommitHistorySchema = z.object({
  owner: z.string().min(1, 'Owner is required'),
  repo: z.string().min(1, 'Repo name is required'),
  per_page: z.number().positive().int().max(100).optional().default(30),
  page: z.number().positive().int().optional().default(1),
  sha: z.string().optional(),
});
