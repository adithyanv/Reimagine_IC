/**
 * React Query hooks for SQL query operations
 */

import {
  useMutation,
  useQuery,
  UseQueryOptions,
} from '@tanstack/react-query';
import { cdpApi } from '../api/client';
import { QueryResult } from '../types/api';

/**
 * Execute SQL query
 */
export function useSQLQuery(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      sql: string;
      dataspace?: string;
      rowLimit?: number;
      adaptiveTimeout?: number;
      workloadName?: string;
    }) => {
      return cdpApi.post<QueryResult>('/query/sql', data, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Fetch query results by query ID
 */
export function useQueryRows(
  queryId?: string,
  offset: number = 0,
  rowLimit: number = 100,
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['query-rows', queryId, offset, rowLimit, dataspace],
    queryFn: async () => {
      return cdpApi.get(`/query/${queryId}/rows`, {
        query: {
          offset,
          rowLimit,
          ...(dataspace && { dataspace }),
        },
      });
    },
    enabled: !!queryId,
    ...options,
  });
}

/**
 * Get query status
 */
export function useQueryStatus(
  queryId?: string,
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['query-status', queryId, dataspace],
    queryFn: async () => {
      return cdpApi.get(`/query/${queryId}/status`, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    enabled: !!queryId,
    refetchInterval: 2000, // Poll every 2 seconds
    ...options,
  });
}

/**
 * Cancel running query
 */
export function useCancelQuery(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      queryId: string;
      dataspace?: string;
      workloadName?: string;
    }) => {
      return cdpApi.post(`/query/${data.queryId}/cancel`, {}, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Execute legacy SQL query (V1 API)
 */
export function useLegacySQLQuery(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      sql: string;
      dataspace?: string;
      batchSize?: number;
      offset?: number;
      orderby?: string;
    }) => {
      return cdpApi.post<QueryResult>('/query', data, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Execute V2 SQL query with pagination
 */
export function useSQLQueryV2(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      sql?: string;
      nextBatchId?: string;
      dataspace?: string;
    }) => {
      return cdpApi.post<QueryResult>('/query/v2', data, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}
