import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Brand, CreateBrandPayload, CreateBrandResponse, UpdateBrandPayload } from '@/services/brands/types';

export type { Brand, CreateBrandPayload, CreateBrandResponse, UpdateBrandPayload } from '@/services/brands/types';

interface BrandListFilters {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: 'asc' | 'desc';
}

interface BrandListResult {
  data: Brand[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

interface BrandListResponse extends BrandListResult {
  success: boolean;
}

interface BrandDetail {
  id: number;
  name: string;
  website: string | null;
  image: string | null;
  category: number[];
  keywords: number[];
}

interface BrandDetailResponse {
  success: boolean;
  data: BrandDetail;
}

export async function fetchBrandsList(filters: BrandListFilters = {}): Promise<BrandListResponse> {
  const params: Record<string, unknown> = {};
  if (filters.page) params.page = filters.page;
  if (filters.per_page) params.per_page = filters.per_page;
  if (filters.search) params.search = filters.search;
  if (filters.sort) params.sort = filters.sort;

  const response = await api.get('/api/v1/admin/brands', { params });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch brands');
  }

  return response.json();
}

export function useBrandsList(filters: BrandListFilters = {}) {
  return useQuery({
    queryKey: ['admin-brands-list', filters],
    queryFn: () => fetchBrandsList(filters),
    refetchOnMount: true,
  });
}

export async function fetchBrand(id: number): Promise<BrandDetailResponse> {
  const response = await api.get(`/api/v1/admin/brands/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch brand');
  }

  return response.json();
}

export function useBrand(id: number | null) {
  return useQuery({
    queryKey: ['admin-brand', id],
    queryFn: () => fetchBrand(id!),
    enabled: id !== null,
  });
}

export async function createBrand(payload: CreateBrandPayload): Promise<CreateBrandResponse> {
  const formData = new FormData();
  formData.append('name', payload.name);
  if (payload.website) formData.append('website', payload.website);
  formData.append('image', payload.image);

  payload.category.forEach(cat => formData.append('category', cat.toString()));
  if (payload.keywords && payload.keywords.length > 0) {
    payload.keywords.forEach(kw => formData.append('keywords', kw.toString()));
  }

  const response = await api.post('/api/v1/admin/brands', {
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create brand');
  }

  return response.json();
}

export function useCreateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBrand,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands-list'] });
    },
  });
}

interface UpdateBrandResponse {
  success: boolean;
  data: Brand;
}

export async function updateBrand(id: number, payload: UpdateBrandPayload): Promise<UpdateBrandResponse> {
  const formData = new FormData();
  if (payload.name !== undefined) formData.append('name', payload.name);
  if (payload.website) formData.append('website', payload.website);
  if (payload.image) formData.append('image', payload.image);
  if (payload.category !== undefined) {
    payload.category.forEach(cat => formData.append('category', cat.toString()));
  }
  if (payload.keywords !== undefined) {
    payload.keywords.forEach(kw => formData.append('keywords', kw.toString()));
  }

  const response = await api.put(`/api/v1/admin/brands/${id}`, {
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update brand');
  }

  return response.json();
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateBrandPayload }) => updateBrand(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands-list'] });
    },
  });
}

interface DeleteBrandResponse {
  success: boolean;
}

export async function deleteBrand(id: number): Promise<DeleteBrandResponse> {
  const response = await api.delete(`/api/v1/admin/brands/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete brand');
  }

  return response.json();
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBrand,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brands-list'] });
    },
  });
}
