'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverAnchor } from '@/components/ui/popover';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { FocusIcon, CopyIcon, PencilIcon, TrashIcon, PlusIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useComponentsList, useComponent, useUpdateComponent, useDeleteComponent, type Component } from '@/api/admin/components';
import { KeywordSelector } from '@/components/dashboard/keywords/keyword-selector';
import { BrandSelector } from '@/components/dashboard/brands/brand-selector';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGES = 10;

const editFormSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title is too long'),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .max(255, 'Slug is too long')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase alphanumeric with hyphens only'),
  brandId: z.number().nullable().optional(),
  keywords: z.array(z.number()),
});

type EditFormValues = z.infer<typeof editFormSchema>;
type PopoverType = 'edit' | 'delete' | null;

const ComponentItem = ({ component }: { component: Component }) => {
  const [openPopover, setOpenPopover] = useState<PopoverType>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate: updateComponent, isPending: isUpdating } = useUpdateComponent();
  const { mutate: deleteComponent, isPending: isDeleting } = useDeleteComponent();
  const { data: componentDetail } = useComponent(openPopover === 'edit' ? component.id : null);

  const form = useForm<EditFormValues>({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      title: component.title,
      slug: component.slug,
      brandId: null,
      keywords: [],
    },
  });

  const handleCopyId = () => {
    navigator.clipboard.writeText(String(component.id));
    toast.success('ID copied to clipboard');
  };

  const handleEdit = () => {
    form.reset({
      title: component.title,
      slug: component.slug,
      brandId: component.brandId,
      keywords: componentDetail?.data.keywords ?? [],
    });
    setImagePreview(null);
    setImageFiles([]);
    setImagePreviews([]);
    requestAnimationFrame(() => setOpenPopover('edit'));
  };

  const handleDeleteClick = () => {
    requestAnimationFrame(() => setOpenPopover('delete'));
  };

  const handleDeleteConfirm = () => {
    deleteComponent(component.id, {
      onSuccess: () => {
        toast.success('Component deleted');
        setOpenPopover(null);
      },
    });
  };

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

  const onSubmit = (data: EditFormValues) => {
    const payload: Record<string, unknown> = {};
    let hasChanges = false;

    if (data.title.trim() !== component.title) {
      payload.title = data.title.trim();
      hasChanges = true;
    }
    if (data.slug.trim() !== component.slug) {
      payload.slug = data.slug.trim();
      hasChanges = true;
    }
    if (data.brandId !== component.brandId) {
      payload.brandId = data.brandId ?? null;
      hasChanges = true;
    }

    const currentKeywords = componentDetail?.data.keywords ?? [];
    const kwChanged = JSON.stringify([...data.keywords].sort()) !== JSON.stringify([...currentKeywords].sort());
    if (kwChanged) {
      payload.keywords = data.keywords;
      hasChanges = true;
    }

    if (imageFiles.length > 0) {
      payload.images = imageFiles;
      hasChanges = true;
    }

    if (!hasChanges) {
      setOpenPopover(null);
      return;
    }

    updateComponent(
      { id: component.id, payload: payload as never },
      {
        onSuccess: () => {
          toast.success('Component updated');
          setOpenPopover(null);
        },
      }
    );
  };

  return (
    <Popover open={openPopover !== null}>
      <div className="relative">
        <DropdownMenu>
          <PopoverAnchor asChild>
            <DropdownMenuTrigger asChild>
              <Button size="lg" className="h-auto py-2 w-full justify-start text-start" variant="ghost" disabled={isDeleting}>
                <div className="flex items-center gap-3 min-w-0 w-full">
                  <div className="aspect-square bg-muted size-12 rounded-[14px] min-w-12 overflow-hidden">
                    {component.images[0] && (
                      <img src={component.images[0]} alt={component.title} className="size-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{component.title}</div>
                    <div className="text-xs text-muted-foreground truncate">/{component.slug}</div>
                  </div>
                </div>
              </Button>
            </DropdownMenuTrigger>
          </PopoverAnchor>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={handleCopyId}>
              <CopyIcon /> Copy ID
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleEdit}>
              <PencilIcon /> Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" variant="destructive" onSelect={handleDeleteClick}>
              <TrashIcon /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <PopoverContent className="w-[280px] rounded-[24px]" align="start" collisionPadding={8} onPointerDownOutside={() => setOpenPopover(null)}>
          {openPopover === 'edit' && (
            <>
              <div>Edit component</div>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-3">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Component title" disabled={isUpdating} autoFocus {...field} />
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
                          <Input placeholder="my-component" disabled={isUpdating} {...field} />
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
                          <BrandSelector value={field.value ?? null} onChange={field.onChange} disabled={isUpdating} />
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
                      {component.images.map((url, i) => (
                        <div key={`existing-${i}`} className="relative group">
                          <Avatar className="size-16 rounded-[10px]">
                            <AvatarImage src={url} alt={`Image ${i + 1}`} className="object-cover" />
                            <AvatarFallback className="rounded-[10px]">
                              <FocusIcon className="size-4" />
                            </AvatarFallback>
                          </Avatar>
                        </div>
                      ))}
                      {imagePreviews.map((preview, i) => (
                        <div key={`new-${i}`} className="relative group">
                          <Avatar className="size-16 rounded-[10px]">
                            <AvatarImage src={preview} alt={`New ${i + 1}`} className="object-cover" />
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
                      {imagePreviews.length + component.images.length < MAX_IMAGES && (
                        <Button
                          type="button"
                          variant="secondary"
                          className="size-16 rounded-[10px]"
                          onClick={handleImageClick}
                          disabled={isUpdating}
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
                          <KeywordSelector value={field.value} onChange={field.onChange} disabled={isUpdating} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button size="lg" type="submit" disabled={isUpdating} className="rounded-full h-9">
                    {isUpdating ? <Spinner className="size-4" /> : 'Save'}
                  </Button>
                </form>
              </Form>
            </>
          )}

          {openPopover === 'delete' && (
            <div className="flex flex-col gap-3">
              <div className="text-base">Delete this component?</div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 rounded-full h-9" onClick={() => setOpenPopover(null)} disabled={isDeleting}>
                  Cancel
                </Button>
                <Button variant="destructive" className="flex-1 rounded-full h-9" onClick={handleDeleteConfirm} disabled={isDeleting}>
                  {isDeleting ? <Spinner className="size-4" /> : 'Delete'}
                </Button>
              </div>
            </div>
          )}
        </PopoverContent>
      </div>
    </Popover>
  );
};

export const ComponentList = () => {
  const { data, isLoading, isError } = useComponentsList({ per_page: 50 });

  if (isLoading) {
    return (
      <div className="h-full w-full">
        <div className="py-2 space-y-1 px-3 w-full">
          <Skeleton className="w-full h-14 rounded-[14px]" />
          <Skeleton className="w-full h-14 rounded-[14px]" />
          <Skeleton className="w-full h-14 rounded-[14px]" />
        </div>
      </div>
    );
  }

  if (isError) {
    return <div className="h-full w-full flex items-center justify-center">Failed to load components</div>;
  }

  const components = data?.data ?? [];

  if (components.length === 0) {
    return <div className="h-full w-full flex items-center justify-center">No components found</div>;
  }

  return (
    <div className="h-full min-h-0 overflow-y-auto">
      <div className="py-2 space-y-1 px-1.5">
        {components.map(component => (
          <ComponentItem key={component.id} component={component} />
        ))}
      </div>
    </div>
  );
};
