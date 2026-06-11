import { api } from '@/lib/api';
import type { ComponentListFilters, ComponentListResult } from '@/services/components/types';

export interface ComponentDetail extends Omit<import('@/services/components/types').Component, 'brand'> {
  brand: { id: number; name: string; image: string | null } | null;
  keywords: { id: number; name: string }[];
}

export async function fetchPublicComponentsList(filters: ComponentListFilters = {}): Promise<ComponentListResult> {
  const params = new URLSearchParams();
  if (filters.page) params.set('page', String(filters.page));
  if (filters.per_page) params.set('per_page', String(filters.per_page));
  if (filters.search) params.set('search', filters.search);
  if (filters.sort) params.set('sort', filters.sort);

  const response = await api.get(`/api/v1/components?${params.toString()}`);
  if (!response.ok) throw new Error('Failed to fetch components');

  const data = await response.json();
  return { data: data.data, meta: data.meta };
}

export async function fetchPublicComponentBySlug(slug: string): Promise<ComponentDetail> {
  const response = await api.get(`/api/v1/components/${slug}`);
  if (!response.ok) throw new Error('Component not found');

  const json = await response.json();
  return json.data;
}
