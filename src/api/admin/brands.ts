import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { CreateBrandPayload, CreateBrandResponse } from '@/services/brands/types';

export type { Brand, CreateBrandPayload, CreateBrandResponse } from '@/services/brands/types';

export async function createBrand(payload: CreateBrandPayload): Promise<CreateBrandResponse> {
  const formData = new FormData();
  formData.append('name', payload.name);
  if (payload.website) formData.append('website', payload.website);
  formData.append('image', payload.image);
  formData.append('category', JSON.stringify(payload.category));
  if (payload.keywords) formData.append('keywords', JSON.stringify(payload.keywords));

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
