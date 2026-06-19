import { z } from 'zod';
import type { ToolResponse } from '../types/index.js';
import { executeQuerySchema, handleExecuteQuery } from './execute-query.js';
import { selectDataSchema, handleSelectData } from './select-data.js';
import { insertDataSchema, handleInsertData } from './insert-data.js';
import { updateDataSchema, handleUpdateData } from './update-data.js';
import { deleteDataSchema, handleDeleteData } from './delete-data.js';
import { listTablesSchema, handleListTables } from './list-tables.js';
import { describeTableSchema, handleDescribeTable } from './describe-table.js';

interface ToolRegistration {
  name: string;
  description: string;
  schema: z.ZodTypeAny;
  handler: (args: Record<string, unknown>) => Promise<ToolResponse>;
}

export const tools: ToolRegistration[] = [
  {
    name: 'execute_query',
    description:
      'Execute a raw SQL query with optional parameterized values. Use $1, $2, etc for parameters.',
    schema: executeQuerySchema,
    handler: handleExecuteQuery as (
      args: Record<string, unknown>,
    ) => Promise<ToolResponse>,
  },
  {
    name: 'select_data',
    description:
      'Select data from a table with optional filtering, limiting, and pagination.',
    schema: selectDataSchema,
    handler: handleSelectData as (
      args: Record<string, unknown>,
    ) => Promise<ToolResponse>,
  },
  {
    name: 'insert_data',
    description: 'Insert a row into a table with parameterized values.',
    schema: insertDataSchema,
    handler: handleInsertData as (
      args: Record<string, unknown>,
    ) => Promise<ToolResponse>,
  },
  {
    name: 'update_data',
    description: 'Update rows in a table with parameterized values.',
    schema: updateDataSchema,
    handler: handleUpdateData as (
      args: Record<string, unknown>,
    ) => Promise<ToolResponse>,
  },
  {
    name: 'delete_data',
    description: 'Delete rows from a table with parameterized WHERE clause.',
    schema: deleteDataSchema,
    handler: handleDeleteData as (
      args: Record<string, unknown>,
    ) => Promise<ToolResponse>,
  },
  {
    name: 'list_tables',
    description:
      'List all tables in the database, optionally filtered by schema.',
    schema: listTablesSchema,
    handler: handleListTables as (
      args: Record<string, unknown>,
    ) => Promise<ToolResponse>,
  },
  {
    name: 'describe_table',
    description: 'Describe the columns of a table in the database.',
    schema: describeTableSchema,
    handler: handleDescribeTable as (
      args: Record<string, unknown>,
    ) => Promise<ToolResponse>,
  },
];
