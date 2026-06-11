import { db } from '@/lib/server/db';
import { brand } from '@/lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { uploadImage } from '@/services/upload/image';
import { setKeywordsForEntity } from '@/services/keywords/entity-keywords';
import type { Brand } from './types';

export type { Brand };

interface UpdateBrandPayload {
  name?: string;
  website?: string | null;
  image?: File;
  category?: number[];
  keywords?: number[];
}

export async function updateBrand(id: number, payload: UpdateBrandPayload): Promise<Brand> {
  const updateData: Record<string, unknown> = {};

  if (payload.name !== undefined) updateData.name = payload.name;
  if (payload.website !== undefined) updateData.website = payload.website;
  if (payload.category !== undefined) updateData.category = payload.category;

  if (payload.image) {
    const uploadResult = await uploadImage(payload.image, `brand-${Date.now()}.${payload.image.type.split('/')[1]}`);
    updateData.image = uploadResult.url;
  }

  const [result] = await db
    .update(brand)
    .set(updateData)
    .where(eq(brand.id, id))
    .returning({
      id: brand.id,
      name: brand.name,
      website: brand.website,
      image: brand.image,
      category: brand.category,
    });

  if (payload.keywords !== undefined) {
    await setKeywordsForEntity('brand', id, payload.keywords);
  }

  return result;
}
