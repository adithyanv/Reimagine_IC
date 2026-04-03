/**
 * Salesforce API and configuration types
 */

export interface SalesforceConfig {
  loginUrl: string;
  clientId: string;
  clientSecret: string;
  username: string;
  password: string;
  securityToken?: string;
}

export interface SalesforceError extends Error {
  code?: string;
  statusCode?: number;
  response?: {
    body?: string;
    statusCode?: number;
  };
}

export interface CDPApiResponse<T = unknown> {
  statusCode?: number;
  body?: T;
  headers?: Record<string, string>;
  errorCode?: string;
  errorMsg?: string;
  error?: {
    code: string;
    message: string;
    fields?: string[];
    type?: string;
  };
}

export interface PaginatedResponse<T> {
  records?: T[];
  totalSize?: number;
  done?: boolean;
  nextRecordsUrl?: string;
}

export interface DataModelObject {
  id?: string;
  apiName?: string;
  label?: string;
  description?: string;
  category?: string;
  fields?: DataModelField[];
  createdDate?: string;
  lastModifiedDate?: string;
}

export interface DataModelField {
  apiName?: string;
  label?: string;
  type?: string;
  description?: string;
  required?: boolean;
  isLookup?: boolean;
}

export interface QueryResponse {
  id: string;
  state: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  statusCode?: number;
  error?: string;
  rowCount?: number;
  metadata?: {
    fields: Array<{
      name: string;
      type: string;
    }>;
  };
}

export interface QueryRowsResponse {
  records?: Record<string, unknown>[];
  offset?: number;
  rowCount?: number;
}

export interface DataStreamConfig {
  id?: string;
  name?: string;
  description?: string;
  connectionId?: string;
  sourceObject?: string;
  targetObject?: string;
  fields?: Array<{
    source: string;
    target: string;
  }>;
  schedule?: string;
  enabled?: boolean;
}

export interface CalculatedInsight {
  id?: string;
  apiName?: string;
  displayName?: string;
  description?: string;
  definitionType?: string;
  expression?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'ERROR';
  dimensions?: Array<{
    name: string;
    apiName: string;
    type: string;
  }>;
  measures?: Array<{
    name: string;
    apiName: string;
    type: string;
  }>;
}

export interface SegmentConfig {
  id?: string;
  displayName?: string;
  description?: string;
  segmentOnApiName?: string;
  segmentType?: 'Ui' | 'Dbt' | 'Sql';
  memberCount?: number;
  status?: 'ACTIVE' | 'INACTIVE' | 'ERROR';
  publishSchedule?: string;
}

export interface ConnectorMetadata {
  name?: string;
  displayName?: string;
  description?: string;
  authType?: string;
  requiredFields?: string[];
  supportedObjects?: string[];
}

export interface DataActionConfig {
  id?: string;
  name?: string;
  description?: string;
  targetId?: string;
  sourceSegmentId?: string;
  mappings?: Array<{
    source: string;
    target: string;
  }>;
  enabled?: boolean;
}

export interface IdentityResolutionConfig {
  id?: string;
  name?: string;
  description?: string;
  rules?: Array<{
    name: string;
    priority: number;
    entityTypes?: string[];
    attributes?: string[];
  }>;
  status?: 'ACTIVE' | 'INACTIVE' | 'ERROR';
}
