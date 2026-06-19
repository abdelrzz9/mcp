# postgres-mcp

MCP (Model Context Protocol) server for PostgreSQL database interaction. Provides a set of tools for executing SQL queries, managing data, and exploring database schemas.

## Overview

postgres-mcp lets AI assistants (like Claude) interact with a PostgreSQL database through the MCP protocol. All queries use parameterized statements to prevent SQL injection.

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL database

### Installation

```bash
npm install
npm run build
```

### Configuration

Set the required environment variables (copy `.env.example`):

```bash
cp .env.example .env
```

**Required:**

| Variable       | Description                    | Default     |
|---------------|--------------------------------|-------------|
| `DATABASE_URL` | PostgreSQL connection string   | —           |

**Optional:**

| Variable          | Description                  | Default   |
|------------------|------------------------------|-----------|
| `MAX_CONNECTIONS` | Database pool max size       | `10`      |
| `QUERY_TIMEOUT`   | Query timeout in ms          | `30000`   |
| `PORT`           | HTTP port (SSE transport)    | `3000`    |
| `TRANSPORT`      | Transport mode (`stdio`/`sse`) | `stdio` |

### Run

```bash
# Development (hot reload)
npm run dev

# Production
npm run build && npm start
```

## MCP Tools

### `execute_query`

Execute a raw SQL query with parameterized values.

```json
{
  "query": "SELECT * FROM users WHERE id = $1",
  "params": [1],
  "timeout": 5000
}
```

### `select_data`

Select data from a table with optional filtering.

```json
{
  "table": "users",
  "columns": ["id", "name", "email"],
  "where": "age > $1 AND status = $2",
  "params": [18, "active"],
  "limit": 10,
  "offset": 0
}
```

### `insert_data`

Insert a row into a table.

```json
{
  "table": "users",
  "data": { "name": "Alice", "email": "alice@example.com" },
  "returning": ["id"]
}
```

### `update_data`

Update rows in a table.

```json
{
  "table": "users",
  "data": { "name": "Bob" },
  "where": "id = $1",
  "params": [1],
  "returning": ["id"]
}
```

### `delete_data`

Delete rows from a table.

```json
{
  "table": "users",
  "where": "id = $1",
  "params": [1]
}
```

### `list_tables`

List all tables in a schema.

```json
{
  "schema": "public"
}
```

### `describe_table`

Describe columns of a table.

```json
{
  "table": "users",
  "schema": "public"
}
```

## Environment Variables

See `.env.example` for all configuration options.

## Docker

```bash
# Start both postgres-mcp and PostgreSQL
docker compose up -d

# Or build and run standalone
docker build -t postgres-mcp .
docker run -e DATABASE_URL=postgresql://user:pass@host:5432/db postgres-mcp
```

## SQL Injection Protection

All dynamic values are passed as query parameters (`$1`, `$2`, etc.) — never concatenated into SQL strings. The PostgreSQL driver handles proper escaping. Table and column names are quoted safely using double-quote escaping.

## Development

```bash
npm run lint    # ESLint
npm run format  # Prettier
npm run test    # Vitest
```

## Transport Modes

- **stdio** (default): For local MCP client integration via stdin/stdout
- **sse**: For HTTP-based communication (Server-Sent Events)
