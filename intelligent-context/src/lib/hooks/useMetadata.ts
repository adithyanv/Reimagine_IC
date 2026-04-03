/**
 * React Query hook for metadata operations
 */

import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { cdpApi } from '../api/client';
import { DMODetail, PaginatedResponse } from '../types/api';

/**
 * Fetch metadata for all Data Cloud entities
 */
export function useMetadata(
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['metadata', dataspace],
    queryFn: async () => {
      return cdpApi.get('/metadata', {
        query: dataspace ? { dataspace } : undefined,
      });
    },
    enabled: !!dataspace,
    ...options,
  });
}

/**
 * Fetch metadata for specific entity type
 */
export function useEntityMetadata(
  entityType: string,
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['metadata', 'entities', entityType, dataspace],
    queryFn: async () => {
      return cdpApi.get('/metadata/entities', {
        query: {
          entityType,
          ...(dataspace && { dataspace }),
        },
      });
    },
    enabled: !!entityType && !!dataspace,
    ...options,
  });
}

/**
 * Fetch profile/data model metadata
 */
export function useProfileMetadata(
  modelName?: string,
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['profile-metadata', modelName, dataspace],
    queryFn: async () => {
      return cdpApi.get('/profile/metadata', {
        query: {
          ...(modelName && { dataModelName: modelName }),
          ...(dataspace && { dataspace }),
        },
      });
    },
    enabled: !!dataspace,
    ...options,
  });
}

/**
 * Fetch calculated insights metadata
 */
export function useInsightsMetadata(
  ciName?: string,
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['insights-metadata', ciName, dataspace],
    queryFn: async () => {
      return cdpApi.get('/insights/metadata', {
        query: {
          ...(ciName && { ciName }),
          ...(dataspace && { dataspace }),
        },
      });
    },
    enabled: !!dataspace,
    ...options,
  });
}

/**
 * Fetch SDM (Semantic Data Model) metadata
 */
export function useSdmMetadata(
  modelName?: string,
  dataspace?: string,
  options?: UseQueryOptions<any>
) {
  return useQuery({
    queryKey: ['sdm-metadata', modelName, dataspace],
    queryFn: async () => {
      return cdpApi.get('/sdm/metadata', {
        query: {
          ...(modelName && { modelName }),
          ...(dataspace && { dataspace }),
        },
      });
    },
    enabled: !!dataspace,
    ...options,
  });
}
