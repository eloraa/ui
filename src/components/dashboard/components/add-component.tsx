'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Spinner } from '@/components/ui/spinner';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { FocusIcon, PlusIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useCreateComponent } from '@/api/admin/components';
import { KeywordSelector } from '@/components/dashboard/keywords/keyword-selector';
import { BrandSelector } from '@/components/dashboard/brands/brand-selector';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGES = 10;

const formSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title is too long'),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .max(255, 'Slug is too long')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase alphanumeric with hyphens only'),
  brandId: z.number().nullable().optional(),
  keywords: z.array(z.number()),
});

type FormValues = z.infer<typeof formSchema>;

export const AddComponent = () => {
  const [open, setOpen] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate, isPending } = useCreateComponent();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      slug: '',
      keywords: [],
      brandId: null,
    },
  });

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles: File[] = [];
    const newPreviews: string[] = [];

    for (const file of files) {
      if (file.size > MAX_IMAGE_SIZE) {
        toast.error(`${file.name} exceeds 5MB limit`);
        continue;
      }
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name} has unsupported format`);
        continue;
      }
      validFiles.push(file);
    }

    const total = imageFiles.length + validFiles.length;
    if (total > MAX_IMAGES) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result as string);
        if (newPreviews.length === validFiles.length) {
          setImagePreviews(prev => [...prev, ...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });

    setImageFiles(prev => [...prev, ...validFiles]);
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = (data: FormValues) => {
    mutate(
      {
        title: data.title,
        slug: data.slug,
        brandId: data.brandId ?? undefined,
        images: imageFiles,
        keywords: data.keywords,
      },
      {
        onSuccess: () => {
          toast.success('Component created');
          form.reset();
          setImageFiles([]);
          setImagePreviews([]);
          setOpen(false);
        },
        onError: error => {
          toast.error(error.message || 'Failed to create component');
        },
      }
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button className="rounded-full cursor-pointer" size="icon-lg" variant="secondary">
          <PlusIcon />
          <span className="sr-only">Add a new component</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] rounded-[24px]" collisionPadding={8}>
        <div className="mb-3">Add new component</div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-3">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Component title" disabled={isPending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slug</FormLabel>
                  <FormControl>
                    <Input placeholder="my-component" disabled={isPending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="brandId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Brand (optional)</FormLabel>
                  <FormControl>
                    <BrandSelector value={field.value ?? null} onChange={field.onChange} disabled={isPending} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel>Images (optional, max {MAX_IMAGES})</FormLabel>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden"
                onChange={handleImagesChange}
              />
              <div className="flex flex-wrap gap-2 mt-2">
                {imagePreviews.map((preview, i) => (
                  <div key={i} className="relative group">
                    <Avatar className="size-16 rounded-[10px]">
                      <AvatarImage src={preview} alt={`Image ${i + 1}`} className="object-cover" />
                      <AvatarFallback className="rounded-[10px]">
                        <FocusIcon className="size-4" />
                      </AvatarFallback>
                    </Avatar>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute -top-1 -right-1 size-5 rounded-full bg-background border shadow-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeImage(i)}
                    >
                      <XIcon className="size-3" />
                    </Button>
                  </div>
                ))}
                {imagePreviews.length < MAX_IMAGES && (
                  <Button
                    type="button"
                    variant="secondary"
                    className="size-16 rounded-[10px]"
                    onClick={handleImageClick}
                    disabled={isPending}
                  >
                    <PlusIcon className="size-5" />
                  </Button>
                )}
              </div>
            </div>

            <FormField
              control={form.control}
              name="keywords"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Keywords (optional)</FormLabel>
                  <FormControl>
                    <KeywordSelector value={field.value} onChange={field.onChange} disabled={isPending} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button size="lg" type="submit" disabled={isPending} className="rounded-full h-9">
              {isPending ? <Spinner className="size-4" /> : 'Create'}
            </Button>
          </form>
        </Form>
      </PopoverContent>
    </Popover>
  );
};
