import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { CreateBrandPayload, CreateBrandResponse } from '@/services/brands/types';

export type { Brand, CreateBrandPayload, CreateBrandResponse } from '@/services/brands/types';

export async function createBrand(payload: CreateBrandPayload): Promise<CreateBrandResponse> {
  const formData = new FormData();
  formData.append('name', payload.name);
  if (payload.website) formData.append('website', payload.website);
  formData.append('image', payload.image);

  // Append array items individually so Hono can parse them as arrays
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
