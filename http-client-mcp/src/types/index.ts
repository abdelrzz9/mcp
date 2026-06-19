import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

export type ToolResponse = CallToolResult;

export interface HttpHeaders {
  [key: string]: string;
}

export interface HttpClientConfig {
  timeout: number;
  maxResponseSize: number;
  retryCount: number;
}

export interface RequestOptions {
  url: string;
  headers?: HttpHeaders;
  timeout?: number;
  body?: unknown;
}

export interface ServerConfig {
  port: number;
  transport: 'stdio' | 'sse';
}

export interface StatusResult {
  url: string;
  statusCode: number;
  statusText: string;
  headers: HttpHeaders;
  responseTime: number;
}

export interface DownloadResult {
  path?: string;
  data?: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface HttpResponse {
  statusCode: number;
  statusText: string;
  headers: HttpHeaders;
  data: unknown;
  responseTime: number;
}
