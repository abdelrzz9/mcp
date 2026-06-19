# filesystem-mcp

A production-ready MCP (Model Context Protocol) server that provides filesystem operations to AI assistants and client applications.

## Overview

Filesystem MCP exposes a set of tools for reading, writing, and managing files and directories within a restricted root directory. It prevents directory traversal attacks by validating all requested paths against the configured root directory.

## Tools

| Tool              | Description                                      | Input                     |
| ----------------- | ------------------------------------------------ | ------------------------- |
| `read_file`       | Read the contents of a file                      | `path`                    |
| `write_file`      | Write content to a file (creates or overwrites)  | `path`, `content`         |
| `append_file`     | Append content to an existing file               | `path`, `content`         |
| `list_directory`  | List contents of a directory                     | `path`                    |
| `create_directory`| Create a new directory (recursive)               | `path`                    |
| `delete_file`     | Delete a file                                    | `path`                    |
| `file_exists`     | Check if a file or directory exists              | `path`                    |

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
git clone <repo-url>
cd filesystem-mcp
npm install
```

### Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

### Environment Variables

| Variable         | Default   | Description                            |
| ---------------- | --------- | -------------------------------------- |
| `ROOT_DIRECTORY` | `./allowed_files` | Allowed root directory for file operations |
| `PORT`           | `3000`    | Port for SSE transport                 |
| `TRANSPORT`      | `stdio`   | Transport type: `stdio` or `sse`       |

### Running

```bash
# Development mode (stdio)
npm run dev

# Build and run
npm run build
npm start

# SSE mode
TRANSPORT=sse npm start
```

## Docker

### Build and run

```bash
docker compose up --build
```

This runs the server in SSE mode on port 3000, with `./allowed_files` mounted as the data directory.

### Manual Docker

```bash
docker build -t filesystem-mcp .
docker run -e ROOT_DIRECTORY=/app/data -e TRANSPORT=sse -p 3000:3000 -v $(pwd)/allowed_files:/app/data filesystem-mcp
```

## Usage with MCP Clients

### Stdio (default)

Configure your MCP client to run:

```bash
node /path/to/filesystem-mcp/dist/index.js
```

### SSE

Start the server in SSE mode, then connect from your MCP client to `http://localhost:3000/sse`.

## Development

```bash
npm run dev       # Run with hot reload
npm run lint      # Lint code
npm run format    # Format code
npm test          # Run tests
```

## Security

Path validation prevents directory traversal attacks. All file operations are scoped to the configured `ROOT_DIRECTORY`. Paths containing `..` that would escape the root directory are rejected.
