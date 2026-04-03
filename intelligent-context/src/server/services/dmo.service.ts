/**
 * Data Model Object (DMO) service for managing DMOs in Salesforce Data Cloud
 */

import { SalesforceClient } from '../salesforce/client';
import { CDPApiResponse, DataModelObject, PaginatedResponse } from '../salesforce/types';
import { withCache, invalidateCacheKey } from '../middleware/cache.middleware';

const API_VERSION = '62.0';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export interface CreateDMORequest {
  name: string;
  label: string;
  description?: string;
  objectCategory?: string;
  fields?: Array<{
    name: string;
    label: string;
    type: string;
    required?: boolean;
  }>;
}

export interface UpdateDMORequest {
  label?: string;
  description?: string;
  fields?: Array<{
    name: string;
    label: string;
    type: string;
    required?: boolean;
  }>;
}

export class DMOService {
  constructor(private sf: SalesforceClient) {}

  async list(dataspace?: string): Promise<DataModelObject[]> {
    const cacheKey = `dmo:list:${dataspace || 'default'}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      let url = `/services/data/v${API_VERSION}/ssot/data-model-objects`;

      if (dataspace) {
        url += `?dataspace=${encodeURIComponent(dataspace)}`;
      }

      const response = await this.sf.request<PaginatedResponse<DataModelObject>>(
        'GET',
        url
      );

      return response.body?.records || [];
    });
  }

  async get(name: string): Promise<DataModelObject | null> {
    const cacheKey = `dmo:${name}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      const url = `/services/data/v${API_VERSION}/ssot/data-model-objects/${encodeURIComponent(
        name
      )}`;

      try {
        const response = await this.sf.request<DataModelObject>('GET', url);
        return response.body || null;
      } catch (error) {
        console.error(`Error fetching DMO ${name}:`, error);
        return null;
      }
    });
  }

  async create(request: CreateDMORequest, dataspace?: string): Promise<DataModelObject> {
    let url = `/services/data/v${API_VERSION}/ssot/data-model-objects`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const payload = {
      name: request.name,
      label: request.label,
      description: request.description || '',
      objectCategory: request.objectCategory || 'CUSTOM',
      fields: request.fields || [],
    };

    const response = await this.sf.request<DataModelObject>('POST', url, payload);

    // Invalidate list cache
    invalidateCacheKey(`dmo:list:${dataspace || 'default'}`);

    return response.body || {};
  }

  async update(
    name: string,
    request: UpdateDMORequest,
    dataspace?: string
  ): Promise<DataModelObject> {
    let url = `/services/data/v${API_VERSION}/ssot/data-model-objects/${encodeURIComponent(name)}`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const response = await this.sf.request<DataModelObject>('PATCH', url, request);

    // Invalidate caches
    invalidateCacheKey(`dmo:${name}`);
    invalidateCacheKey(`dmo:list:${dataspace || 'default'}`);

    return response.body || {};
  }

  async delete(name: string, dataspace?: string): Promise<void> {
    let url = `/services/data/v${API_VERSION}/ssot/data-model-objects/${encodeURIComponent(name)}`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    await this.sf.request('DELETE', url);

    // Invalidate caches
    invalidateCacheKey(`dmo:${name}`);
    invalidateCacheKey(`dmo:list:${dataspace || 'default'}`);
  }

  async addField(
    dmoName: string,
    field: {
      name: string;
      label: string;
      type: string;
      required?: boolean;
    },
    dataspace?: string
  ): Promise<DataModelObject> {
    const existing = await this.get(dmoName);
    if (!existing) {
      throw new Error(`DMO ${dmoName} not found`);
    }

    const fields = [...(existing.fields || []), field];
    return this.update(dmoName, { fields }, dataspace);
  }

  async removeField(dmoName: string, fieldName: string, dataspace?: string): Promise<DataModelObject> {
    const existing = await this.get(dmoName);
    if (!existing) {
      throw new Error(`DMO ${dmoName} not found`);
    }

    const fields = (existing.fields || []).filter(
      (f) => f.apiName !== fieldName
    );
    return this.update(dmoName, { fields }, dataspace);
  }
}
