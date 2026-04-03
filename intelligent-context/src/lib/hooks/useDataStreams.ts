/**
 * React Query hooks for data stream operations
 */

import {
  useQuery,
  useMutation,
  UseQueryOptions,
} from '@tanstack/react-query';
import { cdpApi } from '../api/client';
import { DataStream, PaginatedResponse } from '../types/api';

/**
 * Fetch list of all data streams
 */
export function useDataStreamList(
  dataspace?: string,
  category?: string,
  options?: UseQueryOptions<PaginatedResponse<DataStream>>
) {
  return useQuery({
    queryKey: ['data-streams', dataspace, category],
    queryFn: async () => {
      return cdpApi.get<PaginatedResponse<DataStream>>('/datastream/list', {
        query: {
          ...(dataspace && { dataspace }),
          ...(category && { category }),
        },
      });
    },
    enabled: !!dataspace,
    ...options,
  });
}

/**
 * Fetch single data stream details
 */
export function useDataStream(
  streamId?: string,
  dataspace?: string,
  options?: UseQueryOptions<DataStream>
) {
  return useQuery({
    queryKey: ['data-stream', streamId, dataspace],
    queryFn: async () => {
      return cdpApi.get<DataStream>(`/datastream/${streamId}`, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    enabled: !!streamId && !!dataspace,
    ...options,
  });
}

/**
 * Create new data stream
 */
export function useCreateDataStream(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      name: string;
      description?: string;
      category: string;
      sourceType: string;
      targetDMO: string;
      isScheduled?: boolean;
      scheduleFrequency?: string;
      dataspace?: string;
    }) => {
      return cdpApi.post<DataStream>('/datastream/create', data, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Update data stream
 */
export function useUpdateDataStream(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      streamId: string;
      name?: string;
      description?: string;
      isScheduled?: boolean;
      scheduleFrequency?: string;
      dataspace?: string;
    }) => {
      const { streamId, dataspace, ...body } = data;
      return cdpApi.patch<DataStream>(`/datastream/${streamId}`, body, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Delete data stream
 */
export function useDeleteDataStream(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      streamId: string;
      dataspace?: string;
    }) => {
      return cdpApi.delete(`/datastream/${data.streamId}`, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Trigger data stream ingestion run
 */
export function useRunDataStream(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      streamId: string;
      dataspace?: string;
    }) => {
      return cdpApi.post(`/datastream/${data.streamId}/run`, {}, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Get data stream run status
 */
export function useDataStreamRunStatus(
  streamId?: string,
  runId?: string,
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['datastream-run-status', streamId, runId, dataspace],
    queryFn: async () => {
      return cdpApi.get(`/datastream/${streamId}/run/${runId}/status`, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    enabled: !!streamId && !!runId && !!dataspace,
    refetchInterval: 2000,
    ...options,
  });
}
