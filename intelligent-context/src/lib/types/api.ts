/**
 * Shared API TypeScript types for Data Cloud Platform integration
 */

/**
 * Data Model Object (DMO) field definition
 */
export interface DMOField {
  id: string;
  apiName: string;
  label: string;
  dataType: 'Text' | 'Number' | 'DateTime' | 'Boolean' | 'Percent' | 'Currency';
  required: boolean;
  description?: string;
  isLookup?: boolean;
  lookupTo?: string;
}

/**
 * Data Model Object (DMO) - core data structure
 */
export interface DMO {
  id: string;
  apiName: string;
  label: string;
  description?: string;
  recordCount: number;
  fields: DMOField[];
  category: 'Individual' | 'Account' | 'Interaction' | 'Custom';
  createdDate: string;
  lastModified: string;
}

/**
 * Detailed DMO information with relationships
 */
export interface DMODetail extends DMO {
  relationships: Array<{
    id: string;
    label: string;
    targetDMO: string;
    cardinality: 'OneToOne' | 'OneToMany' | 'ManyToMany';
  }>;
  relatedSegments: string[];
  relatedCalculatedInsights: string[];
}

/**
 * Data Stream ingestion pipeline
 */
export type DataStreamStatus = 'ACTIVE' | 'INACTIVE' | 'ERROR' | 'PAUSED';

export interface DataStream {
  id: string;
  name: string;
  description?: string;
  category: 'File' | 'API' | 'Database' | 'Cloud' | 'Event';
  status: DataStreamStatus;
  sourceType: string;
  targetDMO: string;
  lastRunAt?: string;
  nextRunAt?: string;
  createdDate: string;
  isScheduled: boolean;
  scheduleFrequency?: 'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
}

/**
 * Search Index configuration and metadata
 */
export interface SearchIndexConfig {
  modelName: string;
  dimensions: string[];
  measures: string[];
  filters?: string[];
}

export interface SearchIndex {
  id: string;
  name: string;
  description?: string;
  modelName: string;
  status: 'ACTIVE' | 'INACTIVE' | 'BUILDING';
  recordCount: number;
  config: SearchIndexConfig;
  createdDate: string;
  lastIndexedAt?: string;
}

/**
 * Calculated Insight - computed metric
 */
export interface CalculatedInsight {
  id: string;
  apiName: string;
  displayName: string;
  description?: string;
  definitionType: 'CALCULATED_METRIC' | 'CUSTOM_FORMULA';
  expression: string;
  status: 'ACTIVE' | 'INACTIVE' | 'BUILDING' | 'ERROR';
  dimensions: string[];
  measures: string[];
  createdDate: string;
  lastModified: string;
}

/**
 * Segment - audience definition
 */
export interface Segment {
  id: string;
  apiName: string;
  displayName: string;
  description?: string;
  segmentType: 'Ui' | 'Sql';
  status: 'ACTIVE' | 'DRAFT' | 'INACTIVE' | 'BUILDING';
  memberCount: number;
  segmentOnApiName: string;
  publishSchedule?: 'NoRefresh' | 'One' | 'Two' | 'Four' | 'Six' | 'Twelve' | 'TwentyFour';
  createdDate: string;
  lastModified: string;
}

/**
 * Profile - unified customer record
 */
export interface Profile {
  id: string;
  modelName: string;
  fields: Record<string, any>;
  lookups?: Record<string, Profile>;
  calculatedInsights?: Record<string, number>;
}

export interface ProfileMetadata {
  modelName: string;
  totalRecords: number;
  lastUpdated: string;
  fields: DMOField[];
}

/**
 * SQL Query result
 */
export interface QueryRow {
  [key: string]: any;
}

export interface QueryResult {
  queryId: string;
  rows: QueryRow[];
  columns: Array<{
    name: string;
    dataType: string;
  }>;
  rowCount: number;
  executionTimeMs: number;
  status: 'COMPLETED' | 'RUNNING' | 'FAILED';
}

/**
 * Generic paginated response wrapper
 */
export interface PaginatedResponse<T> {
  data: T[];
  totalCount: number;
  pageSize: number;
  pageNumber: number;
  hasNextPage: boolean;
  cursor?: string;
}

/**
 * API Error response
 */
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'ApiError';
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  isClientError(): boolean {
    return this.statusCode >= 400 && this.statusCode < 500;
  }

  isServerError(): boolean {
    return this.statusCode >= 500;
  }

  isNetworkError(): boolean {
    return this.statusCode === 0;
  }
}

/**
 * Generic API response envelope
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  timestamp: string;
}
