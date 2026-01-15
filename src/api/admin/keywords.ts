import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-keywords-list-infinite'] });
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-keywords-list-infinite'] });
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-keywords-list-infinite'] });
    },
  });
}
