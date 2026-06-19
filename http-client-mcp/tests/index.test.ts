import { describe, it, expect, beforeEach } from 'vitest';
import { config } from '../src/config/index.js';
import {
  httpGetSchema,
  httpPostSchema,
  httpPutSchema,
  httpPatchSchema,
  httpDeleteSchema,
  downloadFileSchema,
  checkStatusSchema,
} from '../src/schemas/index.js';
import { HttpClient } from '../src/services/http-client.js';

describe('Config validation', () => {
  it('should use default values when env vars are not set', () => {
    expect(config.REQUEST_TIMEOUT).toBe(30000);
    expect(config.MAX_RESPONSE_SIZE).toBe(10485760);
    expect(config.RETRY_COUNT).toBe(3);
    expect(config.PORT).toBe(3000);
    expect(config.TRANSPORT).toBe('stdio');
  });

  it('should have valid config values from defaults', () => {
    expect(config.TRANSPORT).toBe('stdio');
    expect(config.REQUEST_TIMEOUT).toBeGreaterThan(0);
    expect(config.MAX_RESPONSE_SIZE).toBeGreaterThan(0);
    expect(config.RETRY_COUNT).toBeGreaterThanOrEqual(0);
    expect(config.PORT).toBeGreaterThanOrEqual(1024);
  });
});

describe('Tool schemas', () => {
  it('http_get schema should validate valid input', () => {
    const result = httpGetSchema.parameters.parse({
      url: 'https://example.com/api',
    });
    expect(result.url).toBe('https://example.com/api');
  });

  it('http_get schema should reject invalid URL', () => {
    expect(() =>
      httpGetSchema.parameters.parse({ url: 'not-a-url' }),
    ).toThrow();
  });

  it('http_get schema should accept optional headers', () => {
    const result = httpGetSchema.parameters.parse({
      url: 'https://example.com',
      headers: { Authorization: 'Bearer token123' },
    });
    expect(result.headers?.Authorization).toBe('Bearer token123');
  });

  it('http_post schema should validate with body', () => {
    const result = httpPostSchema.parameters.parse({
      url: 'https://example.com',
      body: { key: 'value' },
    });
    expect(result.body).toEqual({ key: 'value' });
  });

  it('http_post schema should work without body', () => {
    const result = httpPostSchema.parameters.parse({
      url: 'https://example.com',
    });
    expect(result.url).toBe('https://example.com');
    expect(result.body).toBeUndefined();
  });

  it('http_put schema should validate', () => {
    const result = httpPutSchema.parameters.parse({
      url: 'https://example.com',
      body: { name: 'test' },
    });
    expect(result.body).toEqual({ name: 'test' });
  });

  it('http_patch schema should validate', () => {
    const result = httpPatchSchema.parameters.parse({
      url: 'https://example.com',
      body: { name: 'updated' },
    });
    expect(result.body).toEqual({ name: 'updated' });
  });

  it('http_delete schema should validate', () => {
    const result = httpDeleteSchema.parameters.parse({
      url: 'https://example.com/resource/1',
    });
    expect(result.url).toBe('https://example.com/resource/1');
  });

  it('download_file schema should validate', () => {
    const result = downloadFileSchema.parameters.parse({
      url: 'https://example.com/file.pdf',
    });
    expect(result.url).toBe('https://example.com/file.pdf');
  });

  it('download_file schema should accept destination', () => {
    const result = downloadFileSchema.parameters.parse({
      url: 'https://example.com/file.pdf',
      destination: '/tmp/file.pdf',
    });
    expect(result.destination).toBe('/tmp/file.pdf');
  });

  it('check_status schema should validate', () => {
    const result = checkStatusSchema.parameters.parse({
      url: 'https://example.com',
    });
    expect(result.url).toBe('https://example.com');
  });

  it('all schemas should reject empty url', () => {
    const schemas = [
      httpGetSchema,
      httpPostSchema,
      httpPutSchema,
      httpPatchSchema,
      httpDeleteSchema,
      downloadFileSchema,
      checkStatusSchema,
    ];
    for (const schema of schemas) {
      expect(() => schema.parameters.parse({ url: '' })).toThrow();
    }
  });
});

describe('HttpClient', () => {
  let client: HttpClient;

  beforeEach(() => {
    client = new HttpClient({ timeout: 5000, retryCount: 0, maxResponseSize: 1000000 });
  });

  it('should create instance with custom config', () => {
    const customClient = new HttpClient({ timeout: 10000 });
    expect(customClient).toBeInstanceOf(HttpClient);
  });

  it('should throw on invalid URL', async () => {
    await expect(
      client.get({ url: 'https://nonexistent-domain-12345.com' }),
    ).rejects.toThrow();
  });
});

describe('Error handling', () => {
  it('should wrap errors with descriptive messages', async () => {
    const client = new HttpClient({ timeout: 100, retryCount: 0, maxResponseSize: 1000 });
    await expect(
      client.get({ url: 'https://192.0.2.1:9999' }),
    ).rejects.toThrow();
  });
});
