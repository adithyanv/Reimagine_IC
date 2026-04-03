/**
 * Calculated Insight (CI) service for managing calculated insights
 */

import { SalesforceClient } from '../salesforce/client';
import { CDPApiResponse, CalculatedInsight, PaginatedResponse } from '../salesforce/types';
import { withCache, invalidateCacheKey } from '../middleware/cache.middleware';

const API_VERSION = '62.0';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export interface CreateCIRequest {
  apiName: string;
  displayName: string;
  description?: string;
  definitionType: 'CALCULATED_METRIC' | 'CALCULATED_INSIGHT';
  expression: string;
  publishScheduleInterval?: string;
}

export interface UpdateCIRequest {
  displayName?: string;
  description?: string;
  expression?: string;
  publishScheduleInterval?: string;
}

export interface CIRunStatus {
  ciName: string;
  status: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  startTime?: string;
  endTime?: string;
  rowsProcessed?: number;
  error?: string;
}

export interface CIQueryOptions {
  dimensions?: string[];
  measures?: string[];
  filters?: string;
  orderby?: string;
  limit?: number;
  offset?: number;
  timeGranularity?: string;
}

export class CIService {
  constructor(private sf: SalesforceClient) {}

  async list(dataspace?: string): Promise<CalculatedInsight[]> {
    const cacheKey = `ci:list:${dataspace || 'default'}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      let url = `/services/data/v${API_VERSION}/ssot/calculated-insights`;

      if (dataspace) {
        url += `?dataspace=${encodeURIComponent(dataspace)}`;
      }

      const response = await this.sf.request<PaginatedResponse<CalculatedInsight>>(
        'GET',
        url
      );

      return response.body?.records || [];
    });
  }

  async get(ciName: string): Promise<CalculatedInsight | null> {
    const cacheKey = `ci:${ciName}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      const url = `/services/data/v${API_VERSION}/ssot/calculated-insights/${encodeURIComponent(
        ciName
      )}`;

      try {
        const response = await this.sf.request<CalculatedInsight>('GET', url);
        return response.body || null;
      } catch (error) {
        console.error(`Error fetching CI ${ciName}:`, error);
        return null;
      }
    });
  }

  async create(request: CreateCIRequest, dataspace?: string): Promise<CalculatedInsight> {
    let url = `/services/data/v${API_VERSION}/ssot/calculated-insights`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const payload = {
      apiName: request.apiName,
      displayName: request.displayName,
      description: request.description || '',
      definitionType: request.definitionType,
      expression: request.expression,
      publishScheduleInterval: request.publishScheduleInterval || 'SYSTEM_MANAGED',
    };

    const response = await this.sf.request<CalculatedInsight>('POST', url, payload);

    // Invalidate list cache
    invalidateCacheKey(`ci:list:${dataspace || 'default'}`);

    return response.body || {};
  }

  async update(
    ciName: string,
    request: UpdateCIRequest,
    dataspace?: string
  ): Promise<CalculatedInsight> {
    let url = `/services/data/v${API_VERSION}/ssot/calculated-insights/${encodeURIComponent(
      ciName
    )}`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const response = await this.sf.request<CalculatedInsight>('PATCH', url, request);

    // Invalidate caches
    invalidateCacheKey(`ci:${ciName}`);
    invalidateCacheKey(`ci:list:${dataspace || 'default'}`);

    return response.body || {};
  }

  async delete(ciName: string, dataspace?: string): Promise<void> {
    let url = `/services/data/v${API_VERSION}/ssot/calculated-insights/${encodeURIComponent(
      ciName
    )}`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    await this.sf.request('DELETE', url);

    // Invalidate caches
    invalidateCacheKey(`ci:${ciName}`);
    invalidateCacheKey(`ci:list:${dataspace || 'default'}`);
  }

  async validate(ciName: string): Promise<{ valid: boolean; errors: string[] }> {
    try {
      const url = `/services/data/v${API_VERSION}/ssot/calculated-insights/${encodeURIComponent(
        ciName
      )}/validate`;

      const response = await this.sf.request<any>('POST', url);

      if (response.statusCode === 200) {
        return { valid: true, errors: [] };
      }

      return {
        valid: false,
        errors: [response.errorMsg || 'Validation failed'],
      };
    } catch (error) {
      return {
        valid: false,
        errors: [error instanceof Error ? error.message : 'Validation error'],
      };
    }
  }

  async enable(ciName: string, dataspace?: string): Promise<CalculatedInsight> {
    let url = `/services/data/v${API_VERSION}/ssot/calculated-insights/${encodeURIComponent(
      ciName
    )}/enable`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const response = await this.sf.request<CalculatedInsight>('POST', url);

    // Invalidate caches
    invalidateCacheKey(`ci:${ciName}`);
    invalidateCacheKey(`ci:list:${dataspace || 'default'}`);

    return response.body || {};
  }

  async disable(ciName: string, dataspace?: string): Promise<CalculatedInsight> {
    let url = `/services/data/v${API_VERSION}/ssot/calculated-insights/${encodeURIComponent(
      ciName
    )}/disable`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const response = await this.sf.request<CalculatedInsight>('POST', url);

    // Invalidate caches
    invalidateCacheKey(`ci:${ciName}`);
    invalidateCacheKey(`ci:list:${dataspace || 'default'}`);

    return response.body || {};
  }

  async run(ciName: string, dataspace?: string): Promise<CIRunStatus> {
    let url = `/services/data/v${API_VERSION}/ssot/calculated-insights/${encodeURIComponent(
      ciName
    )}/run`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const response = await this.sf.request<CIRunStatus>('POST', url);

    return (
      response.body || {
        ciName,
        status: 'FAILED',
      }
    );
  }

  async getRunStatus(ciName: string): Promise<CIRunStatus> {
    const url = `/services/data/v${API_VERSION}/ssot/calculated-insights/${encodeURIComponent(
      ciName
    )}/run-status`;

    const response = await this.sf.request<CIRunStatus>('GET', url);

    return (
      response.body || {
        ciName,
        status: 'FAILED',
      }
    );
  }

  async query(
    ciName: string,
    options?: CIQueryOptions
  ): Promise<Record<string, unknown>[]> {
    let url = `/services/data/v${API_VERSION}/ssot/calculated-insights/${encodeURIComponent(
      ciName
    )}/query`;

    const params = new URLSearchParams();

    if (options?.dimensions && options.dimensions.length > 0) {
      params.append('dimensions', options.dimensions.join(','));
    }

    if (options?.measures && options.measures.length > 0) {
      params.append('measures', options.measures.join(','));
    }

    if (options?.filters) {
      params.append('filters', options.filters);
    }

    if (options?.orderby) {
      params.append('orderby', options.orderby);
    }

    if (options?.limit) {
      params.append('limit', options.limit.toString());
    }

    if (options?.offset) {
      params.append('offset', options.offset.toString());
    }

    if (options?.timeGranularity) {
      params.append('timeGranularity', options.timeGranularity);
    }

    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }

    try {
      const response = await this.sf.request<PaginatedResponse<Record<string, unknown>>>(
        'GET',
        url
      );

      return response.body?.records || [];
    } catch (error) {
      console.error(`Error querying CI ${ciName}:`, error);
      return [];
    }
  }

  async waitForReady(
    ciName: string,
    maxWaitMs: number = 5 * 60 * 1000 // 5 minutes
  ): Promise<CalculatedInsight> {
    const startTime = Date.now();
    const pollInterval = 15000; // 15 seconds

    while (Date.now() - startTime < maxWaitMs) {
      const ci = await this.get(ciName);

      if (ci?.status === 'ACTIVE') {
        return ci;
      }

      if (ci?.status === 'ERROR') {
        throw new Error(`Calculated Insight ${ciName} entered ERROR state`);
      }

      await new Promise((resolve) => setTimeout(resolve, pollInterval));
    }

    throw new Error(`Calculated Insight ${ciName} did not become ACTIVE within ${maxWaitMs}ms`);
  }
}
