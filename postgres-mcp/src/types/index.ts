export interface ServerConfig {
  databaseUrl: string;
  maxConnections: number;
  queryTimeout: number;
  port: number;
  transport: 'stdio' | 'sse';
}

export interface ToolResponse {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
  [key: string]: unknown;
}

export interface QueryResult {
  rows: Record<string, unknown>[];
  rowCount: number | null;
  fields: Array<{ name: string; dataTypeID: number }>;
  duration: number;
}

export interface TableInfo {
  tableName: string;
  tableSchema: string;
  tableType: string;
}

export interface ColumnInfo {
  columnName: string;
  dataType: string;
  isNullable: string;
  columnDefault: string | null;
  characterMaximumLength: number | null;
  ordinalPosition: number;
}
