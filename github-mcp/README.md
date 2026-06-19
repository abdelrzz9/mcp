# GitHub MCP Server

An MCP (Model Context Protocol) server that provides GitHub API integration. Enables AI assistants to interact with GitHub repositories, pull requests, issues, and more.

## Overview

This server implements the [Model Context Protocol](https://modelcontextprotocol.io) to expose GitHub API functionality as tools. It uses `@octokit/rest` for GitHub API access and supports both stdio and SSE transports.

## Prerequisites

- Node.js 18+
- A [GitHub Personal Access Token](https://github.com/settings/tokens) with appropriate scopes:
  - `repo` (for private repositories)
  - `public_repo` (for public repositories only)

## Setup

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Copy the environment file and set your GitHub token:

```bash
cp .env.example .env
```

3. Edit `.env` with your GitHub token:

```
GITHUB_TOKEN=ghp_your_token_here
PORT=3000
TRANSPORT=stdio
```

4. Build and run:

```bash
npm run build
npm start
```

Or for development:

```bash
npm run dev
```

## Available Tools

| Tool | Description |
|------|-------------|
| `get_repository` | Get details about a GitHub repository |
| `list_repositories` | List repositories for a GitHub user |
| `get_pull_requests` | List pull requests for a repository |
| `get_issues` | List issues for a repository |
| `create_issue` | Create a new issue in a repository |
| `search_repositories` | Search for GitHub repositories |
| `get_commit_history` | Get commit history for a repository |

### Tool Inputs

#### get_repository
- `owner` (string, required): Repository owner
- `repo` (string, required): Repository name

#### list_repositories
- `username` (string, required): GitHub username
- `per_page` (number, optional, default: 30): Results per page
- `page` (number, optional, default: 1): Page number

#### get_pull_requests
- `owner` (string, required): Repository owner
- `repo` (string, required): Repository name
- `state` (string, optional, default: "open"): PR state (open/closed/all)
- `per_page` (number, optional, default: 30): Results per page
- `page` (number, optional, default: 1): Page number

#### get_issues
- `owner` (string, required): Repository owner
- `repo` (string, required): Repository name
- `state` (string, optional, default: "open"): Issue state (open/closed/all)
- `per_page` (number, optional, default: 30): Results per page
- `page` (number, optional, default: 1): Page number

#### create_issue
- `owner` (string, required): Repository owner
- `repo` (string, required): Repository name
- `title` (string, required): Issue title
- `body` (string, optional): Issue body
- `labels` (string[], optional): Labels to apply

#### search_repositories
- `query` (string, required): Search query
- `per_page` (number, optional, default: 30): Results per page
- `page` (number, optional, default: 1): Page number

#### get_commit_history
- `owner` (string, required): Repository owner
- `repo` (string, required): Repository name
- `per_page` (number, optional, default: 30): Results per page
- `page` (number, optional, default: 1): Page number
- `sha` (string, optional): Branch or commit SHA to start from

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GITHUB_TOKEN` | Yes | - | GitHub personal access token |
| `PORT` | No | `3000` | Port for SSE transport |
| `TRANSPORT` | No | `stdio` | Transport mode (`stdio` or `sse`) |
| `LOG_LEVEL` | No | `info` | Logging level (debug/info/warn/error) |

## Docker Usage

Build and run with Docker Compose:

```bash
GITHUB_TOKEN=ghp_your_token_here docker compose up
```

Or build manually:

```bash
docker build -t github-mcp .
docker run -e GITHUB_TOKEN=ghp_your_token_here github-mcp
```

## Examples

### Get repository details

```json
{
  "owner": "octocat",
  "repo": "Hello-World"
}
```

### List user repositories

```json
{
  "username": "octocat",
  "per_page": 10
}
```

### Create an issue

```json
{
  "owner": "octocat",
  "repo": "Hello-World",
  "title": "Found a bug",
  "body": "Description of the bug",
  "labels": ["bug"]
}
```

### Search repositories

```json
{
  "query": "mcp server language:typescript",
  "per_page": 5
}
```

## Development

```bash
# Lint
npm run lint

# Format
npm run format

# Test
npm test
```

## Error Handling

The server includes:
- Automatic retry with exponential backoff for rate limits (429) and server errors (5xx)
- Rate limit checking before requests
- Descriptive error messages wrapped with "GitHub API error:" prefix
- Structured logging to stderr

## Architecture

```
src/
├── config/        # Environment configuration with Zod validation
├── schemas/       # Zod schemas for tool input validation
├── services/      # Logger and GitHub API client
├── tools/         # Tool definitions and handlers
├── types/         # TypeScript type definitions
└── index.ts       # Server entry point
```
