import { api } from '@/lib/api';
import type { ComponentListResult, Component } from '@/services/components/types';

export interface LibraryComponent extends Component {
  savedAt: string;
}

export async function fetchLibraryComponents(filters: { page?: number; per_page?: number } = {}): Promise<ComponentListResult & { data: LibraryComponent[] }> {
  const params = new URLSearchParams();
  if (filters.page) params.set('page', String(filters.page));
  if (filters.per_page) params.set('per_page', String(filters.per_page));

  const response = await api.get(`/api/v1/library/components?${params.toString()}`);
  if (!response.ok) throw new Error('Failed to fetch library components');

  const data = await response.json();
  return { data: data.data, meta: data.meta };
}

export async function checkLibraryStatus(slug: string): Promise<boolean> {
  const response = await api.get(`/api/v1/library/components/${slug}/check`);
  if (!response.ok) throw new Error('Failed to check library status');

  const data = await response.json();
  return data.data.saved;
}

export async function addToLibrary(slug: string): Promise<void> {
  const response = await api.post(`/api/v1/library/components/${slug}`);
  if (!response.ok) throw new Error('Failed to add to library');
}

export async function removeFromLibrary(slug: string): Promise<void> {
  const response = await api.delete(`/api/v1/library/components/${slug}`);
  if (!response.ok) throw new Error('Failed to remove from library');
}
