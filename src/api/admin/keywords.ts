import { useQuery, useInfiniteQuery, useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type {
  KeywordListFilters,
  KeywordListResponse,
  CreateKeywordPayload,
  CreateKeywordResponse,
  UpdateKeywordPayload,
  UpdateKeywordResponse,
  DeleteKeywordResponse,
} from '@/services/keywords/types';

export type {
  Keyword,
  KeywordListFilters,
  KeywordListResponse,
  CreateKeywordPayload,
  CreateKeywordResponse,
  UpdateKeywordPayload,
  UpdateKeywordResponse,
  DeleteKeywordResponse,
} from '@/services/keywords/types';

export async function fetchKeywordsList(filters: KeywordListFilters = {}): Promise<KeywordListResponse> {
  const params: Record<string, unknown> = {};
  if (filters.page) params.page = filters.page;
  if (filters.per_page) params.per_page = filters.per_page;
  if (filters.search) params.search = filters.search;
  if (filters.sort) params.sort = filters.sort;

  const response = await api.get('/api/v1/admin/keywords', { params });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch keywords');
  }

  return response.json();
}

export function useKeywordsList(filters: KeywordListFilters = {}) {
  return useQuery({
    queryKey: ['admin-keywords-list', filters],
    queryFn: () => fetchKeywordsList(filters),
    refetchOnMount: true,
  });
}

export function useInfiniteKeywordsList(filters: Omit<KeywordListFilters, 'page'> = {}) {
  return useInfiniteQuery({
    queryKey: ['admin-keywords-list-infinite', filters],
    queryFn: ({ pageParam }) => fetchKeywordsList({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.current_page >= lastPage.meta.last_page) return undefined;
      return lastPage.meta.current_page + 1;
    },
  });
}

export async function createKeyword(payload: CreateKeywordPayload): Promise<CreateKeywordResponse> {
  const response = await api.post('/api/v1/admin/keywords', {
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create keyword');
  }

  return response.json();
}

export function useCreateKeyword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createKeyword,
    onSuccess: (response) => {
      // Optimistically add to the first page of cache
      queryClient.setQueryData<InfiniteData<KeywordListResponse>>(
        ['admin-keywords-list-infinite'],
        (oldData) => {
          if (!oldData) return oldData;

          const newKeyword = response.data;
          const updatedPages = [...oldData.pages];

          // Add to the first page
          if (updatedPages.length > 0) {
            updatedPages[0] = {
              ...updatedPages[0],
              data: [newKeyword, ...updatedPages[0].data],
              meta: {
                ...updatedPages[0].meta,
                total: updatedPages[0].meta.total + 1,
              },
            };
          }

          return {
            ...oldData,
            pages: updatedPages,
          };
        }
      );
    },
  });
}

export async function updateKeyword(id: number, payload: UpdateKeywordPayload): Promise<UpdateKeywordResponse> {
  const response = await api.put(`/api/v1/admin/keywords/${id}`, {
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update keyword');
  }

  return response.json();
}

export function useUpdateKeyword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateKeywordPayload }) => updateKeyword(id, payload),
    onSuccess: (data, variables) => {
      // Optimistically update the cache instead of invalidating
      queryClient.setQueryData<InfiniteData<KeywordListResponse>>(
        ['admin-keywords-list-infinite'],
        (oldData) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            pages: oldData.pages.map(page => ({
              ...page,
              data: page.data.map(keyword =>
                keyword.id === variables.id ? { ...keyword, value: variables.payload.value } : keyword
              ),
            })),
          };
        }
      );
    },
  });
}

export async function deleteKeyword(id: number): Promise<DeleteKeywordResponse> {
  const response = await api.delete(`/api/v1/admin/keywords/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete keyword');
  }

  return response.json();
}

export function useDeleteKeyword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteKeyword,
    onSuccess: (data, id) => {
      // Optimistically remove from cache instead of invalidating
      queryClient.setQueryData<InfiniteData<KeywordListResponse>>(
        ['admin-keywords-list-infinite'],
        (oldData) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            pages: oldData.pages.map(page => ({
              ...page,
              data: page.data.filter(keyword => keyword.id !== id),
              meta: {
                ...page.meta,
                total: page.meta.total - 1,
              },
            })),
          };
        }
      );
    },
  });
}
