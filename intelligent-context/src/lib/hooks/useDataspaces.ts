/**
 * React Query hooks for dataspace operations
 */

import {
  useQuery,
  useMutation,
  UseQueryOptions,
} from '@tanstack/react-query';
import { cdpApi } from '../api/client';
import { Dataspace, PaginatedResponse } from '../types/common';

/**
 * Fetch list of all dataspaces
 */
export function useDataspaceList(
  options?: UseQueryOptions<PaginatedResponse<Dataspace>>
) {
  return useQuery({
    queryKey: ['dataspaces'],
    queryFn: async () => {
      return cdpApi.get<PaginatedResponse<Dataspace>>('/dataspace/list');
    },
    ...options,
  });
}

/**
 * Fetch single dataspace
 */
export function useDataspace(
  dataspaceName?: string,
  options?: UseQueryOptions<Dataspace>
) {
  return useQuery({
    queryKey: ['dataspace', dataspaceName],
    queryFn: async () => {
      return cdpApi.get<Dataspace>(`/dataspace/${dataspaceName}`);
    },
    enabled: !!dataspaceName,
    ...options,
  });
}

/**
 * Create new dataspace
 */
export function useCreateDataspace(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      name: string;
      description?: string;
    }) => {
      return cdpApi.post<Dataspace>('/dataspace/create', data);
    },
    ...options,
  });
}

/**
 * Update dataspace
 */
export function useUpdateDataspace(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      dataspaceName: string;
      name?: string;
      description?: string;
    }) => {
      const { dataspaceName, ...body } = data;
      return cdpApi.patch<Dataspace>(`/dataspace/${dataspaceName}`, body);
    },
    ...options,
  });
}

/**
 * Delete dataspace
 */
export function useDeleteDataspace(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (dataspaceName: string) => {
      return cdpApi.delete(`/dataspace/${dataspaceName}`);
    },
    ...options,
  });
}

/**
 * Fetch dataspace members
 */
export function useDataspaceMembers(
  dataspaceName?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['dataspace-members', dataspaceName],
    queryFn: async () => {
      return cdpApi.get(`/dataspace/${dataspaceName}/members`);
    },
    enabled: !!dataspaceName,
    ...options,
  });
}

/**
 * Add member to dataspace
 */
export function useAddDataspaceMember(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      dataspaceName: string;
      memberId: string;
      role: string;
    }) => {
      const { dataspaceName, ...body } = data;
      return cdpApi.post(`/dataspace/${dataspaceName}/members`, body);
    },
    ...options,
  });
}

/**
 * Remove member from dataspace
 */
export function useRemoveDataspaceMember(
  options?: Parameters<typeof useMutation>[1]
) {
  return useMutation({
    mutationFn: async (data: {
      dataspaceName: string;
      memberId: string;
    }) => {
      return cdpApi.delete(
        `/dataspace/${data.dataspaceName}/members/${data.memberId}`
      );
    },
    ...options,
  });
}
