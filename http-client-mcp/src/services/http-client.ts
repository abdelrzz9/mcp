import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from 'axios';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { config } from '../config/index.js';
import { logger } from './logger.js';
import type {
  HttpHeaders,
  HttpClientConfig,
  HttpResponse,
  StatusResult,
  DownloadResult,
} from '../types/index.js';

function createAxiosInstance(clientConfig: HttpClientConfig): AxiosInstance {
  const instance = axios.create({
    timeout: clientConfig.timeout,
    validateStatus: () => true,
  });

  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.code === 'ECONNABORTED') {
        throw new Error(`Request timed out after ${error.config?.timeout ?? clientConfig.timeout}ms`);
      }
      if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        throw new Error(`Network error: unable to reach ${error.config?.url} (${error.code})`);
      }
      if (error.code === 'ERR_NETWORK') {
        throw new Error(`Network error: connection failed to ${error.config?.url}`);
      }
      throw error;
    },
  );

  return instance;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldRetry(status: number | undefined): boolean {
  if (!status) return true;
  return status >= 500 || status === 429;
}

function isNetworkError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    return (
      !error.response ||
      error.code === 'ECONNABORTED' ||
      error.code === 'ENOTFOUND' ||
      error.code === 'ECONNREFUSED' ||
      error.code === 'ERR_NETWORK'
    );
  }
  return false;
}

function enforceResponseSize(contentLength: string | null, data: unknown): void {
  if (contentLength) {
    const size = parseInt(contentLength, 10);
    if (!isNaN(size) && size > config.MAX_RESPONSE_SIZE) {
      throw new Error(
        `Response size (${size} bytes) exceeds maximum allowed size (${config.MAX_RESPONSE_SIZE} bytes)`,
      );
    }
  }

  if (typeof data === 'string' && Buffer.byteLength(data, 'utf8') > config.MAX_RESPONSE_SIZE) {
    throw new Error(
      `Response body size exceeds maximum allowed size (${config.MAX_RESPONSE_SIZE} bytes)`,
    );
  }
}

function serializeData(data: unknown, headers: HttpHeaders): unknown {
  const contentType = (headers['content-type'] || headers['Content-Type'] || '').toLowerCase();

  if (contentType.includes('application/json') && typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }

  if (contentType.includes('application/json') && data && typeof data === 'object') {
    return data;
  }

  if (typeof data === 'string') {
    const isProbablyJson =
      data.trim().startsWith('{') || data.trim().startsWith('[');
    if (isProbablyJson) {
      try {
        return JSON.parse(data);
      } catch {
        return data;
      }
    }
    return data;
  }

  return data;
}

export class HttpClient {
  private config: HttpClientConfig;
  private client: AxiosInstance;

  constructor(clientConfig?: Partial<HttpClientConfig>) {
    this.config = {
      timeout: clientConfig?.timeout ?? config.REQUEST_TIMEOUT,
      maxResponseSize: clientConfig?.maxResponseSize ?? config.MAX_RESPONSE_SIZE,
      retryCount: clientConfig?.retryCount ?? config.RETRY_COUNT,
    };
    this.client = createAxiosInstance(this.config);
  }

  private async executeWithRetry(
    requestFn: () => Promise<AxiosResponse>,
    attempt = 0,
  ): Promise<AxiosResponse> {
    try {
      const response = await requestFn();
      if (shouldRetry(response.status) && attempt < this.config.retryCount) {
        const delay = 1000 * Math.pow(2, attempt);
        logger.warn(`Retrying request (attempt ${attempt + 1}/${this.config.retryCount})`, {
          status: response.status,
          delay,
        });
        await sleep(delay);
        return this.executeWithRetry(requestFn, attempt + 1);
      }
      return response;
    } catch (error) {
      if (isNetworkError(error) && attempt < this.config.retryCount) {
        const delay = 1000 * Math.pow(2, attempt);
        logger.warn(
          `Network error, retrying (attempt ${attempt + 1}/${this.config.retryCount})`,
          { delay, error: (error as Error).message },
        );
        await sleep(delay);
        return this.executeWithRetry(requestFn, attempt + 1);
      }
      throw error;
    }
  }

  private buildResponse(axiosResponse: AxiosResponse, startTime: number): HttpResponse {
    const headers = (axiosResponse.headers ?? {}) as HttpHeaders;
    const responseTime = Date.now() - startTime;

    const contentLength = axiosResponse.headers['content-length'];
    enforceResponseSize(
      typeof contentLength === 'string' ? contentLength : null,
      axiosResponse.data,
    );

    const data = serializeData(axiosResponse.data, headers);

    return {
      statusCode: axiosResponse.status,
      statusText: axiosResponse.statusText,
      headers,
      data,
      responseTime,
    };
  }

  async get(options: { url: string; headers?: HttpHeaders; timeout?: number }): Promise<HttpResponse> {
    const startTime = Date.now();
    const axiosConfig: AxiosRequestConfig = {
      method: 'GET',
      url: options.url,
      headers: options.headers,
      timeout: options.timeout ?? this.config.timeout,
    };

    try {
      const response = await this.executeWithRetry(() => this.client.request(axiosConfig));
      return this.buildResponse(response, startTime);
    } catch (error) {
      throw this.wrapError(error, 'GET', options.url);
    }
  }

  async post(options: {
    url: string;
    body?: unknown;
    headers?: HttpHeaders;
    timeout?: number;
  }): Promise<HttpResponse> {
    const startTime = Date.now();

    try {
      const response = await this.executeWithRetry(() =>
        this.client.post(options.url, options.body, {
          headers: options.headers as Record<string, string>,
          timeout: options.timeout ?? this.config.timeout,
        }),
      );
      return this.buildResponse(response, startTime);
    } catch (error) {
      throw this.wrapError(error, 'POST', options.url);
    }
  }

  async put(options: {
    url: string;
    body?: unknown;
    headers?: HttpHeaders;
    timeout?: number;
  }): Promise<HttpResponse> {
    const startTime = Date.now();

    try {
      const response = await this.executeWithRetry(() =>
        this.client.put(options.url, options.body, {
          headers: options.headers as Record<string, string>,
          timeout: options.timeout ?? this.config.timeout,
        }),
      );
      return this.buildResponse(response, startTime);
    } catch (error) {
      throw this.wrapError(error, 'PUT', options.url);
    }
  }

  async patch(options: {
    url: string;
    body?: unknown;
    headers?: HttpHeaders;
    timeout?: number;
  }): Promise<HttpResponse> {
    const startTime = Date.now();

    try {
      const response = await this.executeWithRetry(() =>
        this.client.patch(options.url, options.body, {
          headers: options.headers as Record<string, string>,
          timeout: options.timeout ?? this.config.timeout,
        }),
      );
      return this.buildResponse(response, startTime);
    } catch (error) {
      throw this.wrapError(error, 'PATCH', options.url);
    }
  }

  async delete(options: {
    url: string;
    headers?: HttpHeaders;
    timeout?: number;
  }): Promise<HttpResponse> {
    const startTime = Date.now();

    try {
      const response = await this.executeWithRetry(() =>
        this.client.delete(options.url, {
          headers: options.headers as Record<string, string>,
          timeout: options.timeout ?? this.config.timeout,
        }),
      );
      return this.buildResponse(response, startTime);
    } catch (error) {
      throw this.wrapError(error, 'DELETE', options.url);
    }
  }

  async download(options: {
    url: string;
    destination?: string;
    headers?: HttpHeaders;
  }): Promise<DownloadResult> {
    const startTime = Date.now();

    try {
      const response = await this.executeWithRetry(() =>
        this.client.get(options.url, {
          responseType: 'arraybuffer',
          headers: options.headers as Record<string, string>,
          timeout: this.config.timeout,
        }),
      );

      const responseTime = Date.now() - startTime;
      const buffer = Buffer.from(response.data as ArrayBuffer);
      const contentLength = response.headers['content-length'];
      const size = contentLength ? parseInt(contentLength as string, 10) : buffer.length;

      if (size > this.config.maxResponseSize) {
        throw new Error(
          `Download size (${size} bytes) exceeds maximum allowed size (${this.config.maxResponseSize} bytes)`,
        );
      }

      const contentType = (response.headers['content-type'] as string) || 'application/octet-stream';
      const disposition = response.headers['content-disposition'] as string;
      let fileName = 'download';

      if (disposition) {
        const match = disposition.match(/filename="?(.+?)"?$/);
        if (match) fileName = match[1];
      } else if (options.url) {
        const urlPath = new URL(options.url).pathname;
        const base = path.basename(urlPath);
        if (base) fileName = base;
      }

      if (options.destination) {
        const destPath = path.resolve(options.destination);
        const dir = path.dirname(destPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(destPath, buffer);
        logger.info(`File downloaded to ${destPath}`, { size, fileName, responseTime });

        return {
          path: destPath,
          fileName,
          mimeType: contentType,
          size,
        };
      }

      const base64 = buffer.toString('base64');
      return {
        data: base64,
        fileName,
        mimeType: contentType,
        size,
      };
    } catch (error) {
      throw this.wrapError(error, 'DOWNLOAD', options.url);
    }
  }

  async checkStatus(options: {
    url: string;
    timeout?: number;
  }): Promise<StatusResult> {
    const startTime = Date.now();

    try {
      const response = await this.executeWithRetry(() =>
        this.client.head(options.url, {
          timeout: options.timeout ?? this.config.timeout,
        }),
      );

      const responseTime = Date.now() - startTime;

      return {
        url: options.url,
        statusCode: response.status,
        statusText: response.statusText,
        headers: response.headers as HttpHeaders,
        responseTime,
      };
    } catch (error) {
      if (error instanceof AxiosError && error.response) {
        const responseTime = Date.now() - startTime;
        return {
          url: options.url,
          statusCode: error.response.status,
          statusText: error.response.statusText,
          headers: error.response.headers as HttpHeaders,
          responseTime,
        };
      }
      throw this.wrapError(error, 'CHECK_STATUS', options.url);
    }
  }

  private wrapError(error: unknown, method: string, url: string): Error {
    if (error instanceof Error && !(error.message.startsWith('Network') || error.message.startsWith('Request timed'))) {
      if (error.message.includes('exceeds maximum allowed size')) {
        return error;
      }
      return new Error(`HTTP ${method} request to ${url} failed: ${error.message}`);
    }
    if (error instanceof Error) {
      return error;
    }
    return new Error(`HTTP ${method} request to ${url} failed with unknown error`);
  }
}

export const httpClient = new HttpClient();
