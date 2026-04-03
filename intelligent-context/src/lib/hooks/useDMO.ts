/**
 * React Query hooks for Data Model Object (DMO) operations
 */

import { useQuery, useMutation, UseQueryOptions } from '@tanstack/react-query';
import { cdpApi } from '../api/client';
import { DMO, DMODetail, PaginatedResponse } from '../types/api';

/**
 * Fetch list of all DMOs
 */
export function useDMOList(
  dataspace?: string,
  category?: string,
  options?: UseQueryOptions<PaginatedResponse<DMO>>
) {
  return useQuery({
    queryKey: ['dmo-list', dataspace, category],
    queryFn: async () => {
      return cdpApi.get<PaginatedResponse<DMO>>('/dmo/list', {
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
 * Fetch single DMO details
 */
export function useDMO(
  dmoName?: string,
  dataspace?: string,
  options?: UseQueryOptions<DMODetail>
) {
  return useQuery({
    queryKey: ['dmo', dmoName, dataspace],
    queryFn: async () => {
      return cdpApi.get<DMODetail>(`/dmo/${dmoName}`, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    enabled: !!dmoName && !!dataspace,
    ...options,
  });
}

/**
 * Create new DMO
 */
export function useCreateDMO(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      name: string;
      label: string;
      description?: string;
      objectType?: string;
      objectCategory?: string;
      dataspace?: string;
    }) => {
      return cdpApi.post<DMO>('/dmo/create', data, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Update existing DMO
 */
export function useUpdateDMO(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      dmoName: string;
      label?: string;
      description?: string;
      dataspace?: string;
    }) => {
      const { dmoName, dataspace, ...body } = data;
      return cdpApi.patch<DMO>(`/dmo/${dmoName}`, body, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Delete DMO
 */
export function useDeleteDMO(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      dmoName: string;
      dataspace?: string;
    }) => {
      return cdpApi.delete(`/dmo/${data.dmoName}`, {
        query: data.dataspace ? { dataspace: data.dataspace } : undefined,
      });
    },
    ...options,
  });
}

/**
 * Fetch DMO field details
 */
export function useDMOFields(
  dmoName?: string,
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['dmo-fields', dmoName, dataspace],
    queryFn: async () => {
      return cdpApi.get(`/dmo/${dmoName}/fields`, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    enabled: !!dmoName && !!dataspace,
    ...options,
  });
}

/**
 * Fetch DMO mapping
 */
export function useDMOMapping(
  mappingName?: string,
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['dmo-mapping', mappingName, dataspace],
    queryFn: async () => {
      return cdpApi.get(`/dmo/mapping/${mappingName}`, {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    enabled: !!mappingName && !!dataspace,
    ...options,
  });
}
