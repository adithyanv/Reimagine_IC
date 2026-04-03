/**
 * Profile service for querying unified profile data in Salesforce Data Cloud
 */

import { SalesforceClient } from '../salesforce/client';
import { CDPApiResponse, DataModelObject, PaginatedResponse } from '../salesforce/types';
import { withCache } from '../middleware/cache.middleware';

const API_VERSION = '62.0';
const METADATA_CACHE_TTL = 10 * 60 * 1000; // 10 minutes
const QUERY_CACHE_TTL = 2 * 60 * 1000; // 2 minutes

export interface ProfileMetadata {
  profileModelName: string;
  label: string;
  fields: Array<{
    apiName: string;
    label: string;
    type: string;
  }>;
  childObjects?: Array<{
    apiName: string;
    label: string;
  }>;
}

export interface ProfileQueryOptions {
  fields?: string[];
  filters?: string;
  orderby?: string;
  limit?: number;
  offset?: number;
}

export interface ProfileQueryResult {
  records: Record<string, unknown>[];
  totalSize?: number;
  done?: boolean;
}

export class ProfileService {
  constructor(private sf: SalesforceClient) {}

  async getMetadata(modelName?: string): Promise<DataModelObject | DataModelObject[]> {
    const cacheKey = `profile:metadata:${modelName || 'all'}`;

    return withCache(cacheKey, METADATA_CACHE_TTL, async () => {
      let url = `/services/data/v${API_VERSION}/ssot/data-model-objects`;

      if (modelName) {
        url += `/${encodeURIComponent(modelName)}`;
      }

      const response = await this.sf.request<any>(
        'GET',
        url
      );

      if (!modelName) {
        return response.body?.records || [];
      }

      return response.body || null;
    });
  }

  async query(
    modelName: string,
    options?: ProfileQueryOptions
  ): Promise<ProfileQueryResult> {
    let url = `/services/data/v${API_VERSION}/ssot/data-graph-entities/${encodeURIComponent(
      modelName
    )}`;

    const params = new URLSearchParams();

    if (options?.fields && options.fields.length > 0) {
      params.append('fields', options.fields.join(','));
    }

    if (options?.filters) {
      params.append('where', options.filters);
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

    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }

    const response = await this.sf.request<PaginatedResponse<Record<string, unknown>>>(
      'GET',
      url
    );

    return {
      records: response.body?.records || [],
      totalSize: response.body?.totalSize,
      done: response.body?.done,
    };
  }

  async queryById(
    modelName: string,
    id: string,
    options?: { fields?: string[] }
  ): Promise<Record<string, unknown> | null> {
    let url = `/services/data/v${API_VERSION}/ssot/data-graph-entities/${encodeURIComponent(
      modelName
    )}/${encodeURIComponent(id)}`;

    if (options?.fields && options.fields.length > 0) {
      url += `?fields=${options.fields.join(',')}`;
    }

    try {
      const response = await this.sf.request<Record<string, unknown>>(
        'GET',
        url
      );
      return response.body || null;
    } catch (error) {
      console.error(`Error querying profile ${modelName}/${id}:`, error);
      return null;
    }
  }

  async queryByKey(
    modelName: string,
    lookupKey: string,
    options?: { fields?: string[] }
  ): Promise<Record<string, unknown>[]> {
    let url = `/services/data/v${API_VERSION}/ssot/data-graph-entities/${encodeURIComponent(
      modelName
    )}/lookup/${encodeURIComponent(lookupKey)}`;

    if (options?.fields && options.fields.length > 0) {
      url += `?fields=${options.fields.join(',')}`;
    }

    try {
      const response = await this.sf.request<PaginatedResponse<Record<string, unknown>>>(
        'GET',
        url
      );
      return response.body?.records || [];
    } catch (error) {
      console.error(`Error looking up profile ${modelName} by key ${lookupKey}:`, error);
      return [];
    }
  }

  async search(
    modelName: string,
    searchText: string,
    options?: ProfileQueryOptions
  ): Promise<ProfileQueryResult> {
    const filters = searchText ? `name LIKE '%${searchText}%'` : '';
    return this.query(modelName, {
      ...options,
      filters,
    });
  }

  async getChildRecords(
    modelName: string,
    parentId: string,
    childModelName: string,
    options?: ProfileQueryOptions
  ): Promise<ProfileQueryResult> {
    let url = `/services/data/v${API_VERSION}/ssot/data-graph-entities/${encodeURIComponent(
      modelName
    )}/${encodeURIComponent(parentId)}/${encodeURIComponent(childModelName)}`;

    const params = new URLSearchParams();

    if (options?.filters) {
      params.append('where', options.filters);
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

    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }

    try {
      const response = await this.sf.request<PaginatedResponse<Record<string, unknown>>>(
        'GET',
        url
      );
      return {
        records: response.body?.records || [],
        totalSize: response.body?.totalSize,
        done: response.body?.done,
      };
    } catch (error) {
      console.error(`Error fetching child records:`, error);
      return { records: [] };
    }
  }
}
