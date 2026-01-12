import sharp from 'sharp';
import { UTApi, UTFile } from 'uploadthing/server';
import { auth } from '@/lib/server/auth';

const utapi = new UTApi();

interface ProcessImageOptions {
  width?: number;
  height?: number;
  quality?: number;
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
  position?: string | 'center';
}

interface ProcessedImageResult {
  buffer: Buffer;
  blob: Blob;
}

export async function processImageForUpload(image: File, options: ProcessImageOptions = {}): Promise<ProcessedImageResult> {
  const { width = 110, height = 110, quality = 80, fit = 'cover', position = 'center' } = options;

  const arrayBuffer = await image.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length === 0) {
    throw new Error('Invalid image file');
  }

  const resizedBuffer = await sharp(buffer)
    .resize(width, height, {
      fit,
      position,
    })
    .webp({ quality })
    .toBuffer();

  const uint8Array = new Uint8Array(resizedBuffer);
  const blob = new Blob([uint8Array], { type: 'image/webp' });

  return {
    buffer: resizedBuffer,
    blob,
  };
}

export async function uploadImageToUT(blob: Blob, fileName: string) {
  const file = new UTFile([blob], fileName);
  const uploadResult = await utapi.uploadFiles(file);

  if (uploadResult.error) {
    throw new Error('Failed to upload image');
  }

  return {
    url: uploadResult.data.ufsUrl,
    key: uploadResult.data.key,
  };
}

export async function processAndUploadUserImage(image: File, userId: string, headers: Headers, options?: ProcessImageOptions) {
  const session = await auth.api.getSession({ headers });
  const oldImageUrl = session?.user?.image;

  const { blob } = await processImageForUpload(image, options);
  const uploadResult = await uploadImageToUT(blob, `${userId}.webp`);

  await auth.api.updateUser({
    headers,
    body: {
      image: uploadResult.url,
    },
  });

  // Delete old image (fire-and-forget)
  if (oldImageUrl && oldImageUrl.includes('/f/')) {
    const [, key] = oldImageUrl.split('/f/');
    utapi.deleteFiles(key).catch(() => {
      // Silently fail - not critical
    });
  }

  return uploadResult;
}
