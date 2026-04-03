/**
 * Salesforce metadata service for data model objects and entities
 */

import { SalesforceClient } from '../salesforce/client';
import { CDPApiResponse, DataModelObject, PaginatedResponse } from '../salesforce/types';
import { withCache } from '../middleware/cache.middleware';

const API_VERSION = '62.0';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export class MetadataService {
  constructor(private sf: SalesforceClient) {}

  async listEntities(dataspace?: string): Promise<DataModelObject[]> {
    const cacheKey = `entities:${dataspace || 'default'}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      let url = `/services/data/v${API_VERSION}/ssot/data-model-objects`;

      if (dataspace) {
        url += `?dataspace=${encodeURIComponent(dataspace)}`;
      }

      const response = await this.sf.request<PaginatedResponse<DataModelObject>>(
        'GET',
        url
      );

      if (!response.body?.records) {
        return [];
      }

      return response.body.records;
    });
  }

  async getEntity(name: string): Promise<DataModelObject | null> {
    const cacheKey = `entity:${name}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      const url = `/services/data/v${API_VERSION}/ssot/data-model-objects/${encodeURIComponent(
        name
      )}`;

      try {
        const response = await this.sf.request<DataModelObject>('GET', url);
        return response.body || null;
      } catch (error) {
        console.error(`Error fetching entity ${name}:`, error);
        return null;
      }
    });
  }

  async listEntitiesByCategory(category: string): Promise<DataModelObject[]> {
    const cacheKey = `entities:category:${category}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      const url = `/services/data/v${API_VERSION}/ssot/data-model-objects?category=${encodeURIComponent(
        category
      )}`;

      const response = await this.sf.request<PaginatedResponse<DataModelObject>>(
        'GET',
        url
      );

      if (!response.body?.records) {
        return [];
      }

      return response.body.records;
    });
  }

  async searchEntities(query: string): Promise<DataModelObject[]> {
    const url = `/services/data/v${API_VERSION}/ssot/data-model-objects?q=${encodeURIComponent(
      query
    )}`;

    const response = await this.sf.request<PaginatedResponse<DataModelObject>>(
      'GET',
      url
    );

    if (!response.body?.records) {
      return [];
    }

    return response.body.records;
  }

  async getEntityFields(entityName: string): Promise<any[]> {
    const entity = await this.getEntity(entityName);
    return entity?.fields || [];
  }
}
