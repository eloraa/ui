import { db } from '@/lib/server/db';
import { brand } from '@/lib/server/db/schema';
import { uploadImage } from '@/services/upload/image';
import { setKeywordsForEntity } from '@/services/keywords/entity-keywords';
import type { Brand, CreateBrandPayload } from './types';

export type { Brand, CreateBrandPayload };

export async function createBrand(payload: CreateBrandPayload): Promise<Brand> {
  // Upload image
  const uploadResult = await uploadImage(payload.image, `brand-${Date.now()}.${payload.image.type.split('/')[1]}`);

  // Create brand
  const [result] = await db
    .insert(brand)
    .values({
      name: payload.name,
      website: payload.website || null,
      image: uploadResult.url,
      category: payload.category,
    })
    .returning({
      id: brand.id,
      name: brand.name,
      website: brand.website,
      image: brand.image,
      category: brand.category,
    });

  // Set keywords using junction table
  if (payload.keywords && payload.keywords.length > 0) {
    await setKeywordsForEntity('brand', result.id, payload.keywords);
  }

  return result;
}
