/**
 * Data Stream service for managing data ingestion pipelines
 */

import { SalesforceClient } from '../salesforce/client';
import { CDPApiResponse, DataStreamConfig, PaginatedResponse } from '../salesforce/types';
import { withCache, invalidateCacheKey } from '../middleware/cache.middleware';

const API_VERSION = '62.0';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export interface CreateDataStreamRequest {
  name: string;
  description?: string;
  connectionId: string;
  sourceObject: string;
  targetObject: string;
  fields?: Array<{
    source: string;
    target: string;
  }>;
  schedule?: string;
  enabled?: boolean;
}

export interface UpdateDataStreamRequest {
  name?: string;
  description?: string;
  schedule?: string;
  enabled?: boolean;
  fields?: Array<{
    source: string;
    target: string;
  }>;
}

export interface DataStreamRunStatus {
  runId: string;
  streamId: string;
  status: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  startTime?: string;
  endTime?: string;
  rowsProcessed?: number;
  error?: string;
}

export class DataStreamService {
  constructor(private sf: SalesforceClient) {}

  async list(dataspace?: string): Promise<DataStreamConfig[]> {
    const cacheKey = `datastream:list:${dataspace || 'default'}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      let url = `/services/data/v${API_VERSION}/ssot/data-streams`;

      if (dataspace) {
        url += `?dataspace=${encodeURIComponent(dataspace)}`;
      }

      const response = await this.sf.request<PaginatedResponse<DataStreamConfig>>(
        'GET',
        url
      );

      return response.body?.records || [];
    });
  }

  async get(streamId: string): Promise<DataStreamConfig | null> {
    const cacheKey = `datastream:${streamId}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      const url = `/services/data/v${API_VERSION}/ssot/data-streams/${encodeURIComponent(
        streamId
      )}`;

      try {
        const response = await this.sf.request<DataStreamConfig>('GET', url);
        return response.body || null;
      } catch (error) {
        console.error(`Error fetching data stream ${streamId}:`, error);
        return null;
      }
    });
  }

  async create(request: CreateDataStreamRequest, dataspace?: string): Promise<DataStreamConfig> {
    let url = `/services/data/v${API_VERSION}/ssot/data-streams`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const payload = {
      name: request.name,
      description: request.description || '',
      connectionId: request.connectionId,
      sourceObject: request.sourceObject,
      targetObject: request.targetObject,
      fields: request.fields || [],
      schedule: request.schedule || 'OneTime',
      enabled: request.enabled !== undefined ? request.enabled : true,
    };

    const response = await this.sf.request<DataStreamConfig>('POST', url, payload);

    // Invalidate list cache
    invalidateCacheKey(`datastream:list:${dataspace || 'default'}`);

    return response.body || {};
  }

  async update(
    streamId: string,
    request: UpdateDataStreamRequest,
    dataspace?: string
  ): Promise<DataStreamConfig> {
    let url = `/services/data/v${API_VERSION}/ssot/data-streams/${encodeURIComponent(streamId)}`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const response = await this.sf.request<DataStreamConfig>('PATCH', url, request);

    // Invalidate caches
    invalidateCacheKey(`datastream:${streamId}`);
    invalidateCacheKey(`datastream:list:${dataspace || 'default'}`);

    return response.body || {};
  }

  async delete(streamId: string, dataspace?: string): Promise<void> {
    let url = `/services/data/v${API_VERSION}/ssot/data-streams/${encodeURIComponent(streamId)}`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    await this.sf.request('DELETE', url);

    // Invalidate caches
    invalidateCacheKey(`datastream:${streamId}`);
    invalidateCacheKey(`datastream:list:${dataspace || 'default'}`);
  }

  async run(streamId: string, dataspace?: string): Promise<DataStreamRunStatus> {
    let url = `/services/data/v${API_VERSION}/ssot/data-streams/${encodeURIComponent(
      streamId
    )}/runs`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const response = await this.sf.request<DataStreamRunStatus>('POST', url);

    return response.body || { runId: '', streamId, status: 'FAILED' };
  }

  async getRunStatus(streamId: string, runId: string): Promise<DataStreamRunStatus> {
    const url = `/services/data/v${API_VERSION}/ssot/data-streams/${encodeURIComponent(
      streamId
    )}/runs/${encodeURIComponent(runId)}`;

    const response = await this.sf.request<DataStreamRunStatus>('GET', url);

    return (
      response.body || {
        runId,
        streamId,
        status: 'FAILED',
      }
    );
  }

  async listRuns(streamId: string, limit?: number): Promise<DataStreamRunStatus[]> {
    let url = `/services/data/v${API_VERSION}/ssot/data-streams/${encodeURIComponent(
      streamId
    )}/runs`;

    if (limit) {
      url += `?limit=${limit}`;
    }

    const response = await this.sf.request<PaginatedResponse<DataStreamRunStatus>>(
      'GET',
      url
    );

    return response.body?.records || [];
  }

  async waitForRunCompletion(
    streamId: string,
    runId: string,
    maxWaitMs: number = 10 * 60 * 1000 // 10 minutes
  ): Promise<DataStreamRunStatus> {
    const startTime = Date.now();
    const pollInterval = 5000; // 5 seconds

    while (Date.now() - startTime < maxWaitMs) {
      const status = await this.getRunStatus(streamId, runId);

      if (
        status.status === 'COMPLETED' ||
        status.status === 'FAILED'
      ) {
        return status;
      }

      await new Promise((resolve) => setTimeout(resolve, pollInterval));
    }

    throw new Error(
      `Data stream run ${runId} did not complete within ${maxWaitMs}ms`
    );
  }
}
