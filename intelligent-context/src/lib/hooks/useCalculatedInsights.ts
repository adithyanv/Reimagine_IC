/**
 * React Query hooks for calculated insight operations
 */

import {
  useQuery,
  useMutation,
  UseQueryOptions,
} from '@tanstack/react-query';
import { cdpApi } from '../api/client';
import { CalculatedInsight, PaginatedResponse } from '../types/api';

/**
 * Fetch list of all calculated insights
 */
export function useCalculatedInsightList(
  dataspace?: string,
  options?: UseQueryOptions<PaginatedResponse<CalculatedInsight>>
) {
  return useQuery({
    queryKey: ['calculated-insights', dataspace],
    queryFn: async () => {
      return cdpApi.get<PaginatedResponse<CalculatedInsight>>('/ci/list', {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    enabled: !!dataspace,
    ...options,
  });
}

/**
 * Fetch single calculated insight
 */
export function useCalculatedInsight(
  ciName?: string,
  dataspace?: string,
  options?: UseQueryOptions<CalculatedInsight>
) {
  return useQuery({
    queryKey: ['calculated-insight', ciName, dataspace],
    queryFn: async () => {
      return cdpApi.get<CalculatedInsight>(`/ci/${ciName}`, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    enabled: !!ciName && !!dataspace,
    ...options,
  });
}

/**
 * Create calculated insight
 */
export function useCreateCalculatedInsight(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      apiName: string;
      displayName: string;
      expression: string;
      description?: string;
      definitionType?: string;
      dataspace?: string;
    }) => {
      return cdpApi.post<CalculatedInsight>('/ci/create', data, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Update calculated insight
 */
export function useUpdateCalculatedInsight(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      ciName: string;
      displayName?: string;
      expression?: string;
      description?: string;
      dataspace?: string;
    }) => {
      const { ciName, dataspace, ...body } = data;
      return cdpApi.patch<CalculatedInsight>(`/ci/${ciName}`, body, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Delete calculated insight
 */
export function useDeleteCalculatedInsight(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      ciName: string;
      dataspace?: string;
    }) => {
      return cdpApi.delete(`/ci/${data.ciName}`, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Enable calculated insight
 */
export function useEnableCalculatedInsight(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      ciName: string;
      dataspace?: string;
    }) => {
      return cdpApi.post(`/ci/${data.ciName}/enable`, {}, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Disable calculated insight
 */
export function useDisableCalculatedInsight(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      ciName: string;
      dataspace?: string;
    }) => {
      return cdpApi.post(`/ci/${data.ciName}/disable`, {}, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Validate calculated insight
 */
export function useValidateCalculatedInsight(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      ciName: string;
      dataspace?: string;
    }) => {
      return cdpApi.post(`/ci/${data.ciName}/validate`, {}, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Run calculated insight
 */
export function useRunCalculatedInsight(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      ciName: string;
      dataspace?: string;
    }) => {
      return cdpApi.post(`/ci/${data.ciName}/run`, {}, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Get calculated insight run status
 */
export function useCalculatedInsightRunStatus(
  ciName?: string,
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['ci-run-status', ciName, dataspace],
    queryFn: async () => {
      return cdpApi.get(`/ci/${ciName}/run/status`, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    enabled: !!ciName && !!dataspace,
    refetchInterval: 2000,
    ...options,
  });
}

/**
 * Query calculated insight data
 */
export function useInsightsQuery(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      ciName: string;
      dimensions?: string;
      measures?: string;
      filters?: string;
      orderby?: string;
      timeGranularity?: string;
      batchSize?: number;
      offset?: number;
      dataspace?: string;
    }) => {
      return cdpApi.get(`/insights/query/${data.ciName}`, {
        query: {
          dimensions: data.dimensions,
          measures: data.measures,
          filters: data.filters,
          orderby: data.orderby,
          timeGranularity: data.timeGranularity,
          batchSize: data.batchSize,
          offset: data.offset,
          ...(data.dataspace && { dataspace: data.dataspace }),
        },
      });
    },
    ...options,
  });
}
