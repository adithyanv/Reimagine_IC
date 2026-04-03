/**
 * Query service for executing Data Cloud SQL queries
 */

import { SalesforceClient } from '../salesforce/client';
import { CDPApiResponse, QueryResponse, QueryRowsResponse } from '../salesforce/types';

const API_VERSION = '62.0';

export interface ExecuteQueryOptions {
  adaptiveTimeout?: number;
  rowLimit?: number;
  querySettings?: Record<string, any>;
  workloadName?: string;
}

export interface QueryStatus {
  queryId: string;
  state: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  rowCount?: number;
  error?: string;
  metadata?: {
    fields: Array<{
      name: string;
      type: string;
    }>;
  };
}

export class QueryService {
  constructor(private sf: SalesforceClient) {}

  async executeSql(sql: string, options?: ExecuteQueryOptions): Promise<QueryResponse> {
    let url = `/services/data/v${API_VERSION}/ssot/query`;

    const payload: any = {
      sql,
    };

    if (options?.rowLimit) {
      payload.rowLimit = options.rowLimit;
    }

    if (options?.adaptiveTimeout) {
      payload.adaptiveTimeout = options.adaptiveTimeout;
    }

    if (options?.querySettings) {
      payload.querySettings = options.querySettings;
    }

    if (options?.workloadName) {
      payload.workloadName = options.workloadName;
    }

    const response = await this.sf.request<QueryResponse>(
      'POST',
      url,
      payload
    );

    if (response.statusCode && response.statusCode >= 400) {
      throw new Error(
        `Query execution failed: ${response.errorMsg || response.statusCode}`
      );
    }

    return response.body || { id: '', state: 'FAILED' };
  }

  async getStatus(queryId: string, workloadName?: string): Promise<QueryStatus> {
    let url = `/services/data/v${API_VERSION}/ssot/query/${encodeURIComponent(queryId)}`;

    if (workloadName) {
      url += `?workloadName=${encodeURIComponent(workloadName)}`;
    }

    const response = await this.sf.request<QueryResponse>('GET', url);

    return {
      queryId: response.body?.id || queryId,
      state: response.body?.state || 'FAILED',
      rowCount: response.body?.rowCount,
      error: response.body?.error,
      metadata: response.body?.metadata,
    };
  }

  async getRows(
    queryId: string,
    offset: number = 0,
    limit?: number,
    workloadName?: string
  ): Promise<QueryRowsResponse> {
    let url = `/services/data/v${API_VERSION}/ssot/query/${encodeURIComponent(
      queryId
    )}/rows`;

    const params = new URLSearchParams();
    params.append('offset', offset.toString());

    if (limit) {
      params.append('limit', limit.toString());
    }

    if (workloadName) {
      params.append('workloadName', workloadName);
    }

    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }

    const response = await this.sf.request<QueryRowsResponse>('GET', url);

    return {
      records: response.body?.records || [],
      offset: response.body?.offset || offset,
      rowCount: response.body?.rowCount || 0,
    };
  }

  async cancelQuery(queryId: string, workloadName?: string): Promise<void> {
    let url = `/services/data/v${API_VERSION}/ssot/query/${encodeURIComponent(queryId)}`;

    if (workloadName) {
      url += `?workloadName=${encodeURIComponent(workloadName)}`;
    }

    await this.sf.request('DELETE', url);
  }

  async executeAndFetchAll(
    sql: string,
    options?: ExecuteQueryOptions
  ): Promise<Record<string, unknown>[]> {
    const queryResponse = await this.executeSql(sql, options);
    let allRows: Record<string, unknown>[] = [];
    let offset = 0;
    const pageSize = 10000;

    // Poll for completion
    let completed = false;
    let attempts = 0;
    const maxAttempts = 120; // 10 minutes with 5s delays

    while (!completed && attempts < maxAttempts) {
      const status = await this.getStatus(queryResponse.id, options?.workloadName);

      if (status.state === 'COMPLETED') {
        completed = true;
      } else if (status.state === 'FAILED') {
        throw new Error(`Query failed: ${status.error || 'Unknown error'}`);
      } else {
        attempts++;
        await new Promise((resolve) => setTimeout(resolve, 5000)); // Wait 5 seconds
      }
    }

    if (!completed) {
      throw new Error('Query execution timeout');
    }

    // Fetch all rows
    let hasMore = true;
    while (hasMore) {
      const rowResponse = await this.getRows(
        queryResponse.id,
        offset,
        pageSize,
        options?.workloadName
      );

      allRows = allRows.concat(rowResponse.records || []);
      offset += pageSize;

      if (!rowResponse.records || rowResponse.records.length < pageSize) {
        hasMore = false;
      }
    }

    return allRows;
  }
}
