import { api } from '@/lib/api';
import { updateImageSchema } from '@/backend/schema/user/update-image';
import type { z } from 'zod';

type UpdateImageInput = z.infer<typeof updateImageSchema>;

type UpdateImageResponse = {
  success: boolean;
  data: {
    url: string;
    key: string;
  };
};

export async function updateUserImage(input: UpdateImageInput): Promise<UpdateImageResponse> {
  // Validate input on client side
  const validatedInput = updateImageSchema.parse(input);

  const formData = new FormData();
  formData.append('image', validatedInput.image);

  const response = await api.put('/api/v1/user/update-image', {
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update image');
  }

  return response.json();
}
