import { UTApi, UTFile } from 'uploadthing/server';

const utapi = new UTApi();

export async function uploadImage(image: File, fileName: string) {
  const arrayBuffer = await image.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length === 0) {
    throw new Error('Invalid image file');
  }

  const blob = new Blob([buffer], { type: image.type });
  const file = new UTFile([blob], fileName);
  const uploadResult = await utapi.uploadFiles(file);

  if (uploadResult.error) {
    throw new Error('Failed to upload image');
  }

  return {
    url: uploadResult.data.ufsUrl,
    key: uploadResult.data.key,
    name: uploadResult.data.name,
    size: uploadResult.data.size,
  };
}

export async function deleteImage(key: string) {
  await utapi.deleteFiles(key);
}
