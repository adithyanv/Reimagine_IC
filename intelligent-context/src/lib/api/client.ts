/**
 * Frontend API client for Data Cloud Platform
 * Calls /api/cdp/* routes on the Next.js backend
 */

import { ApiError, ApiResponse } from '../types/api';

/**
 * Request options for cdpFetch
 */
interface FetchOptions extends RequestInit {
  query?: Record<string, string | number | boolean>;
  timeout?: number;
  retries?: number;
}

/**
 * Base API client configuration
 */
class ApiClient {
  private baseUrl: string;
  private defaultTimeout: number = 30000; // 30 seconds

  constructor(baseUrl: string = '/api/cdp') {
    this.baseUrl = baseUrl;
  }

  /**
   * Core fetch function with error handling and type safety
   */
  async fetch<T>(
    path: string,
    options: FetchOptions = {}
  ): Promise<T> {
    const {
      query,
      timeout = this.defaultTimeout,
      retries = 0,
      ...fetchOptions
    } = options;

    // Build URL with query parameters
    const url = this.buildUrl(path, query);

    // Set default headers
    const headers = new Headers(fetchOptions.headers || {});
    if (!headers.has('Content-Type') && fetchOptions.body) {
      headers.set('Content-Type', 'application/json');
    }

    // Merge with fetch options
    const finalOptions: RequestInit = {
      ...fetchOptions,
      headers,
    };

    let lastError: Error | null = null;

    // Retry logic
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
          ...finalOptions,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        // Handle response
        return await this.handleResponse<T>(response);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Don't retry on client errors or last attempt
        if (attempt === retries) {
          break;
        }

        // Exponential backoff for retries
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    // Throw the last error
    if (lastError) {
      if (lastError.name === 'AbortError') {
        throw new ApiError(0, 'Request timeout', { originalError: lastError });
      }
      throw new ApiError(0, lastError.message, { originalError: lastError });
    }

    throw new ApiError(0, 'Unknown error occurred');
  }

  /**
   * Handle API response with type parsing
   */
  private async handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');

    let body: any;
    if (isJson) {
      body = await response.json();
    } else {
      body = await response.text();
    }

    // Handle error responses
    if (!response.ok) {
      const error = isJson ? body?.error : { message: body };
      throw new ApiError(
        response.status,
        error?.message || `HTTP ${response.status}`,
        error?.details || { body }
      );
    }

    // Handle success responses
    if (isJson && body?.success === false) {
      throw new ApiError(
        response.status,
        body?.error?.message || 'Request failed',
        body?.error?.details
      );
    }

    // Return data from ApiResponse wrapper or raw data
    if (isJson && body?.data !== undefined) {
      return body.data as T;
    }

    return body as T;
  }

  /**
   * Build URL with query parameters
   */
  private buildUrl(path: string, query?: Record<string, string | number | boolean>): string {
    let url = path.startsWith('/') ? this.baseUrl + path : this.baseUrl + '/' + path;

    if (query) {
      const params = new URLSearchParams();
      Object.entries(query).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          params.append(key, String(value));
        }
      });

      const queryString = params.toString();
      if (queryString) {
        url += '?' + queryString;
      }
    }

    return url;
  }

  /**
   * GET request
   */
  async get<T>(path: string, options?: FetchOptions): Promise<T> {
    return this.fetch<T>(path, {
      ...options,
      method: 'GET',
    });
  }

  /**
   * POST request
   */
  async post<T>(path: string, body?: any, options?: FetchOptions): Promise<T> {
    return this.fetch<T>(path, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  /**
   * PUT request
   */
  async put<T>(path: string, body?: any, options?: FetchOptions): Promise<T> {
    return this.fetch<T>(path, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  /**
   * PATCH request
   */
  async patch<T>(path: string, body?: any, options?: FetchOptions): Promise<T> {
    return this.fetch<T>(path, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  /**
   * DELETE request
   */
  async delete<T>(path: string, options?: FetchOptions): Promise<T> {
    return this.fetch<T>(path, {
      ...options,
      method: 'DELETE',
    });
  }
}

/**
 * Singleton API client instance
 */
const apiClient = new ApiClient();

/**
 * Main cdpFetch function exported for use throughout the app
 */
export async function cdpFetch<T>(
  path: string,
  options?: FetchOptions
): Promise<T> {
  return apiClient.fetch<T>(path, options);
}

/**
 * Convenience methods
 */
export const cdpApi = {
  get: <T,>(path: string, options?: FetchOptions) =>
    apiClient.get<T>(path, options),

  post: <T,>(path: string, body?: any, options?: FetchOptions) =>
    apiClient.post<T>(path, body, options),

  put: <T,>(path: string, body?: any, options?: FetchOptions) =>
    apiClient.put<T>(path, body, options),

  patch: <T,>(path: string, body?: any, options?: FetchOptions) =>
    apiClient.patch<T>(path, body, options),

  delete: <T,>(path: string, options?: FetchOptions) =>
    apiClient.delete<T>(path, options),
};

/**
 * Export ApiError for use in error handling
 */
export { ApiError };

/**
 * Type-safe response parsing utility
 */
export function parseApiResponse<T>(
  response: any
): T | null {
  if (response?.success === false) {
    return null;
  }
  return response?.data ?? response ?? null;
}

/**
 * Check if error is API error
 */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * Get error message from any error type
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unknown error occurred';
}
