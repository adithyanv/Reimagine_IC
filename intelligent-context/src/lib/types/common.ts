/**
 * Common utility types used throughout the application
 */

/**
 * Theme type
 */
export type Theme = 'light' | 'dark';

/**
 * Generic success/error response type
 */
export interface Result<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Navigation item type
 */
export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  activePattern?: RegExp;
}

/**
 * User context type
 */
export interface UserContext {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'ADMIN' | 'USER' | 'VIEWER';
}

/**
 * Dataspace type
 */
export interface Dataspace {
  id: string;
  name: string;
  description?: string;
  owner: string;
  createdDate: string;
  recordCount: number;
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
}

/**
 * Notification type
 */
export interface Notification {
  id: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  title: string;
  message: string;
  timestamp: string;
  dismissed?: boolean;
}

/**
 * Filter condition type
 */
export interface FilterCondition {
  field: string;
  operator: 'EQUALS' | 'NOT_EQUALS' | 'CONTAINS' | 'NOT_CONTAINS' | 'GREATER_THAN' | 'LESS_THAN' | 'IN' | 'NOT_IN' | 'IS_NULL' | 'IS_NOT_NULL';
  value?: any;
  caseSensitive?: boolean;
}

/**
 * Sort order type
 */
export interface SortOrder {
  field: string;
  direction: 'ASC' | 'DESC';
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  pageSize: number;
  pageNumber: number;
  cursor?: string;
}

/**
 * Table column definition
 */
export interface TableColumn<T = any> {
  id: string;
  label: string;
  accessor: keyof T | ((row: T) => any);
  width?: string | number;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

/**
 * Request state type
 */
export type RequestState = 'idle' | 'loading' | 'success' | 'error';

/**
 * Async operation state
 */
export interface AsyncState<T> {
  state: RequestState;
  data: T | null;
  error: string | null;
  isLoading: boolean;
}

/**
 * Feature flag type
 */
export interface FeatureFlag {
  name: string;
  enabled: boolean;
  config?: Record<string, any>;
}

/**
 * Breadcrumb type
 */
export interface Breadcrumb {
  label: string;
  href?: string;
}
