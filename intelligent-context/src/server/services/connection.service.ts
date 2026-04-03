/**
 * Connection service for managing data connectors in Salesforce Data Cloud
 */

import { SalesforceClient } from '../salesforce/client';
import { CDPApiResponse, ConnectorMetadata, PaginatedResponse } from '../salesforce/types';
import { withCache } from '../middleware/cache.middleware';

const API_VERSION = '62.0';
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

export interface Connection {
  id: string;
  name: string;
  connectorType: string;
  description?: string;
  authStatus?: 'AUTHENTICATED' | 'NOT_AUTHENTICATED' | 'ERROR';
  config?: Record<string, unknown>;
  createdDate?: string;
  lastModifiedDate?: string;
}

export interface CreateConnectionRequest {
  name: string;
  connectorType: string;
  description?: string;
  config: Record<string, unknown>;
}

export interface UpdateConnectionRequest {
  name?: string;
  description?: string;
  config?: Record<string, unknown>;
}

export class ConnectionService {
  constructor(private sf: SalesforceClient) {}

  async list(dataspace?: string): Promise<Connection[]> {
    const cacheKey = `connection:list:${dataspace || 'default'}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      let url = `/services/data/v${API_VERSION}/ssot/connections`;

      if (dataspace) {
        url += `?dataspace=${encodeURIComponent(dataspace)}`;
      }

      const response = await this.sf.request<PaginatedResponse<Connection>>(
        'GET',
        url
      );

      return response.body?.records || [];
    });
  }

  async get(connectionId: string): Promise<Connection | null> {
    const url = `/services/data/v${API_VERSION}/ssot/connections/${encodeURIComponent(
      connectionId
    )}`;

    try {
      const response = await this.sf.request<Connection>('GET', url);
      return response.body || null;
    } catch (error) {
      console.error(`Error fetching connection ${connectionId}:`, error);
      return null;
    }
  }

  async create(request: CreateConnectionRequest, dataspace?: string): Promise<Connection> {
    let url = `/services/data/v${API_VERSION}/ssot/connections`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const payload = {
      name: request.name,
      connectorType: request.connectorType,
      description: request.description || '',
      config: request.config,
    };

    const response = await this.sf.request<Connection>('POST', url, payload);

    return response.body || ({} as Connection);
  }

  async update(
    connectionId: string,
    request: UpdateConnectionRequest,
    dataspace?: string
  ): Promise<Connection> {
    let url = `/services/data/v${API_VERSION}/ssot/connections/${encodeURIComponent(
      connectionId
    )}`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const response = await this.sf.request<Connection>('PATCH', url, request);

    return response.body || ({} as Connection);
  }

  async delete(connectionId: string, dataspace?: string): Promise<void> {
    let url = `/services/data/v${API_VERSION}/ssot/connections/${encodeURIComponent(
      connectionId
    )}`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    await this.sf.request('DELETE', url);
  }

  async test(request: CreateConnectionRequest, dataspace?: string): Promise<{
    success: boolean;
    message?: string;
    error?: string;
  }> {
    let url = `/services/data/v${API_VERSION}/ssot/connections/test`;

    if (dataspace) {
      url += `?dataspace=${encodeURIComponent(dataspace)}`;
    }

    const payload = {
      name: request.name,
      connectorType: request.connectorType,
      config: request.config,
    };

    try {
      const response = await this.sf.request<any>('POST', url, payload);
      return {
        success: response.statusCode === 200,
        message: response.body?.message || 'Connection test passed',
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Connection test failed',
      };
    }
  }

  async listConnectors(): Promise<ConnectorMetadata[]> {
    const cacheKey = 'connectors:list';

    return withCache(cacheKey, CACHE_TTL, async () => {
      const url = `/services/data/v${API_VERSION}/ssot/connectors`;

      const response = await this.sf.request<PaginatedResponse<ConnectorMetadata>>(
        'GET',
        url
      );

      return response.body?.records || [];
    });
  }

  async getConnectorMetadata(connectorType: string): Promise<ConnectorMetadata | null> {
    const cacheKey = `connector:${connectorType}`;

    return withCache(cacheKey, CACHE_TTL, async () => {
      const url = `/services/data/v${API_VERSION}/ssot/connectors/${encodeURIComponent(
        connectorType
      )}`;

      try {
        const response = await this.sf.request<ConnectorMetadata>('GET', url);
        return response.body || null;
      } catch (error) {
        console.error(`Error fetching connector metadata for ${connectorType}:`, error);
        return null;
      }
    });
  }

  async listConnectorEndpoints(): Promise<Array<{
    name: string;
    url: string;
    supportedConnectors: string[];
  }>> {
    const cacheKey = 'connector:endpoints';

    return withCache(cacheKey, CACHE_TTL, async () => {
      const url = `/services/data/v${API_VERSION}/ssot/connectors/endpoints`;

      const response = await this.sf.request<PaginatedResponse<any>>(
        'GET',
        url
      );

      return response.body?.records || [];
    });
  }

  async validateConnection(request: CreateConnectionRequest): Promise<{
    valid: boolean;
    errors: string[];
  }> {
    const errors: string[] = [];

    if (!request.name || request.name.trim() === '') {
      errors.push('Connection name is required');
    }

    if (!request.connectorType || request.connectorType.trim() === '') {
      errors.push('Connector type is required');
    }

    if (!request.config || Object.keys(request.config).length === 0) {
      errors.push('Connection configuration is required');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
