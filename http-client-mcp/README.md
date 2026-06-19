# HTTP Client MCP Server

A production-ready MCP (Model Context Protocol) server for making HTTP requests. Provides tools for GET, POST, PUT, PATCH, DELETE requests, file downloads, and URL status checking.

## Overview

This MCP server enables AI assistants (like Claude) to make HTTP requests to external services. It handles request retries, response size limits, content type detection, and provides structured error messages.

## Available Tools

| Tool | Description |
|------|-------------|
| `http_get` | Make an HTTP GET request |
| `http_post` | Make an HTTP POST request with a body |
| `http_put` | Make an HTTP PUT request with a body |
| `http_patch` | Make an HTTP PATCH request with a body |
| `http_delete` | Make an HTTP DELETE request |
| `download_file` | Download a file from a URL (returns base64 or saves to disk) |
| `check_status` | Check HTTP status of a URL (HEAD request) |

## Setup

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
npm run build
```

### Running

```bash
# Development with hot reload
npm run dev

# Production
npm start
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `REQUEST_TIMEOUT` | `30000` | Request timeout in milliseconds |
| `MAX_RESPONSE_SIZE` | `10485760` | Maximum response body size in bytes (10 MB) |
| `RETRY_COUNT` | `3` | Number of retry attempts on failure |
| `PORT` | `3000` | Port for SSE transport mode |
| `TRANSPORT` | `stdio` | Transport mode: `stdio` or `sse` |

Copy `.env.example` to `.env` to customize.

## Docker Usage

### Build and Run

```bash
docker compose up --build
```

### Environment Variables with Docker

```bash
docker compose run -e REQUEST_TIMEOUT=60000 http-client-mcp
```

## Examples

### GET Request

```json
{
  "url": "https://api.example.com/users"
}
```

### POST Request with Body

```json
{
  "url": "https://api.example.com/users",
  "body": { "name": "John", "email": "john@example.com" },
  "headers": {
    "Content-Type": "application/json",
    "Authorization": "Bearer your-token"
  }
}
```

### Download File

```json
{
  "url": "https://example.com/file.pdf",
  "destination": "/tmp/file.pdf"
}
```

### Check Status

```json
{
  "url": "https://example.com"
}
```

## Response Size Limits

- Default maximum response size is 10 MB
- Configurable via `MAX_RESPONSE_SIZE` environment variable
- JSON responses are parsed and returned as structured data
- Non-JSON responses are returned as text
- Binary responses are encoded as base64 when using `download_file` without a destination path

## Retry Behavior

- Retries on network errors (ENOTFOUND, ECONNREFUSED, ECONNABORTED, ERR_NETWORK)
- Retries on server errors (HTTP 5xx) and rate limiting (HTTP 429)
- Exponential backoff: delay = 1000ms × 2^(attempt)
- Maximum retry count configurable via `RETRY_COUNT`
- No retry on client errors (HTTP 4xx except 429)
