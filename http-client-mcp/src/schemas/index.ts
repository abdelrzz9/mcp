import { z } from 'zod';

const headersSchema = z.record(z.string()).optional();
const timeoutSchema = z.number().positive().max(300000).optional();

export const httpGetSchema = {
  name: 'http_get',
  description: 'Make an HTTP GET request to a URL',
  parameters: z.object({
    url: z.string().url({ message: 'Invalid URL provided' }),
    headers: headersSchema,
    timeout: timeoutSchema,
  }),
};

export const httpPostSchema = {
  name: 'http_post',
  description: 'Make an HTTP POST request to a URL',
  parameters: z.object({
    url: z.string().url({ message: 'Invalid URL provided' }),
    body: z.unknown().optional(),
    headers: headersSchema,
    timeout: timeoutSchema,
  }),
};

export const httpPutSchema = {
  name: 'http_put',
  description: 'Make an HTTP PUT request to a URL',
  parameters: z.object({
    url: z.string().url({ message: 'Invalid URL provided' }),
    body: z.unknown().optional(),
    headers: headersSchema,
    timeout: timeoutSchema,
  }),
};

export const httpPatchSchema = {
  name: 'http_patch',
  description: 'Make an HTTP PATCH request to a URL',
  parameters: z.object({
    url: z.string().url({ message: 'Invalid URL provided' }),
    body: z.unknown().optional(),
    headers: headersSchema,
    timeout: timeoutSchema,
  }),
};

export const httpDeleteSchema = {
  name: 'http_delete',
  description: 'Make an HTTP DELETE request to a URL',
  parameters: z.object({
    url: z.string().url({ message: 'Invalid URL provided' }),
    headers: headersSchema,
    timeout: timeoutSchema,
  }),
};

export const downloadFileSchema = {
  name: 'download_file',
  description: 'Download a file from a URL',
  parameters: z.object({
    url: z.string().url({ message: 'Invalid URL provided' }),
    destination: z.string().optional(),
    headers: headersSchema,
  }),
};

export const checkStatusSchema = {
  name: 'check_status',
  description: 'Check the HTTP status of a URL',
  parameters: z.object({
    url: z.string().url({ message: 'Invalid URL provided' }),
    timeout: timeoutSchema,
  }),
};
