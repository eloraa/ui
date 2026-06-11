import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Component, ComponentListFilters, ComponentListResponse, CreateComponentResponse } from '@/services/components/types';

export type { Component, CreateComponentResponse, ComponentListFilters, ComponentListResponse } from '@/services/components/types';

export async function fetchComponentsList(filters: ComponentListFilters = {}): Promise<ComponentListResponse> {
  const params: Record<string, unknown> = {};
  if (filters.page) params.page = filters.page;
  if (filters.per_page) params.per_page = filters.per_page;
  if (filters.search) params.search = filters.search;
  if (filters.sort) params.sort = filters.sort;

  const response = await api.get('/api/v1/admin/components', { params });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch components');
  }

  return response.json();
}

export function useComponentsList(filters: ComponentListFilters = {}) {
  return useQuery({
    queryKey: ['admin-components-list', filters],
    queryFn: () => fetchComponentsList(filters),
    refetchOnMount: true,
  });
}

interface ComponentDetail {
  id: number;
  title: string;
  slug: string;
  brandId: number | null;
  images: string[];
  createdAt: string;
  updatedAt: string;
  keywords: number[];
}

interface ComponentDetailResponse {
  success: boolean;
  data: ComponentDetail;
}

export async function fetchComponent(id: number): Promise<ComponentDetailResponse> {
  const response = await api.get(`/api/v1/admin/components/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch component');
  }

  return response.json();
}

export function useComponent(id: number | null) {
  return useQuery({
    queryKey: ['admin-component', id],
    queryFn: () => fetchComponent(id!),
    enabled: id !== null,
  });
}

interface CreateComponentFormData {
  title: string;
  slug: string;
  brandId?: number;
  images?: File[];
  keywords?: number[];
}

export async function createComponent(payload: CreateComponentFormData): Promise<CreateComponentResponse> {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('slug', payload.slug);
  if (payload.brandId) formData.append('brandId', payload.brandId.toString());
  if (payload.images && payload.images.length > 0) {
    payload.images.forEach(file => formData.append('images', file));
  }
  if (payload.keywords && payload.keywords.length > 0) {
    payload.keywords.forEach(kw => formData.append('keywords', kw.toString()));
  }

  const response = await api.post('/api/v1/admin/components', {
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create component');
  }

  return response.json();
}

export function useCreateComponent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createComponent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-components-list'] });
    },
  });
}

interface UpdateComponentFormData {
  title?: string;
  slug?: string;
  brandId?: number | null;
  images?: File[];
  existingImages?: string[];
  keywords?: number[];
}

interface UpdateComponentResponse {
  success: boolean;
  data: Component;
}

export async function updateComponent(id: number, payload: UpdateComponentFormData): Promise<UpdateComponentResponse> {
  const formData = new FormData();
  if (payload.title !== undefined) formData.append('title', payload.title);
  if (payload.slug !== undefined) formData.append('slug', payload.slug);
  if (payload.brandId !== undefined) formData.append('brandId', String(payload.brandId));
  if (payload.images && payload.images.length > 0) {
    payload.images.forEach(file => formData.append('images', file));
  }
  if (payload.existingImages && payload.existingImages.length > 0) {
    payload.existingImages.forEach(url => formData.append('existingImages', url));
  }
  if (payload.keywords !== undefined) {
    payload.keywords.forEach(kw => formData.append('keywords', kw.toString()));
  }

  const response = await api.put(`/api/v1/admin/components/${id}`, {
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update component');
  }

  return response.json();
}

export function useUpdateComponent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateComponentFormData }) => updateComponent(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-components-list'] });
    },
  });
}

interface DeleteComponentResponse {
  success: boolean;
}

export async function deleteComponent(id: number): Promise<DeleteComponentResponse> {
  const response = await api.delete(`/api/v1/admin/components/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete component');
  }

  return response.json();
}

export function useDeleteComponent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteComponent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-components-list'] });
    },
  });
}
