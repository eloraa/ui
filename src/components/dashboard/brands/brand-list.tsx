'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverAnchor } from '@/components/ui/popover';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { FocusIcon, CopyIcon, PencilIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useBrandsList, useBrand, useUpdateBrand, useDeleteBrand, type Brand } from '@/api/admin/brands';
import { KeywordSelector } from '@/components/dashboard/keywords/keyword-selector';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const editFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name is too long'),
  image: z
    .instanceof(File)
    .refine(file => file.size <= MAX_IMAGE_SIZE, 'Max file size is 5MB')
    .refine(file => ACCEPTED_IMAGE_TYPES.includes(file.type), 'Only .jpg, .jpeg, .png and .webp formats are supported')
    .optional(),
  category: z.array(z.number()),
  keywords: z.array(z.number()),
});

type EditFormValues = z.infer<typeof editFormSchema>;
type PopoverType = 'edit' | 'delete' | null;

const CategoryBadges = ({ categories }: { categories: number[] }) => {
  const displayCategories = categories.slice(0, 2);
  const remaining = categories.length - 2;

  return (
    <div className="flex items-center overflow-hidden text-xs md:text-sm text-muted-foreground gap-2">
      <div className="min-w-0 truncate">{displayCategories.join(', ')}</div>
      {remaining > 0 && (
        <Popover>
          <PopoverAnchor asChild>
            <div className="hover:underline cursor-pointer whitespace-nowrap">{remaining}+ more</div>
          </PopoverAnchor>
          <PopoverContent className="rounded-[10px] max-w-[520px] overflow-x-auto w-auto">
            <div className="flex items-center gap-2">
              {categories.map((cat, i) => (
                <Badge key={i} variant="secondary">{cat}</Badge>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
};

const BrandItem = ({ brand }: { brand: Brand }) => {
  const [openPopover, setOpenPopover] = useState<PopoverType>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate: updateBrand, isPending: isUpdating } = useUpdateBrand();
  const { mutate: deleteBrand, isPending: isDeleting } = useDeleteBrand();
  const { data: brandDetail } = useBrand(openPopover === 'edit' ? brand.id : null);

  const form = useForm<EditFormValues>({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      name: brand.name,
      category: [],
      keywords: [],
    },
  });

  const handleCopyId = () => {
    navigator.clipboard.writeText(String(brand.id));
    toast.success('ID copied to clipboard');
  };

  const handleEdit = () => {
    form.reset({ name: brand.name, category: brand.category, keywords: brandDetail?.data.keywords ?? [] });
    setImagePreview(null);
    requestAnimationFrame(() => setOpenPopover('edit'));
  };

  const handleDeleteClick = () => {
    requestAnimationFrame(() => setOpenPopover('delete'));
  };

  const handleDeleteConfirm = () => {
    deleteBrand(brand.id, {
      onSuccess: () => {
        toast.success('Brand deleted');
        setOpenPopover(null);
      },
    });
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE) {
      form.setError('image', { message: 'Max file size is 5MB' });
      return;
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      form.setError('image', { message: 'Only .jpg, .jpeg, .png and .webp formats are supported' });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    form.setValue('image', file);
    form.clearErrors('image');
  };

  const onSubmit = (data: EditFormValues) => {
    const payload: Record<string, unknown> = {};
    let hasChanges = false;

    if (data.name.trim() !== brand.name) {
      payload.name = data.name.trim();
      hasChanges = true;
    }

    if (data.image) {
      payload.image = data.image;
      hasChanges = true;
    }

    const catChanged = JSON.stringify([...data.category].sort()) !== JSON.stringify([...brand.category].sort());
    if (catChanged) {
      payload.category = data.category;
      hasChanges = true;
    }

    const currentKeywords = brandDetail?.data.keywords ?? [];
    const kwChanged = JSON.stringify([...data.keywords].sort()) !== JSON.stringify([...currentKeywords].sort());
    if (kwChanged) {
      payload.keywords = data.keywords;
      hasChanges = true;
    }

    if (!hasChanges) {
      setOpenPopover(null);
      return;
    }

    updateBrand(
      { id: brand.id, payload: payload as never },
      {
        onSuccess: () => {
          toast.success('Brand updated');
          setOpenPopover(null);
        },
      }
    );
  };

  const currentImage = imagePreview || brand.image;

  return (
    <Popover open={openPopover !== null}>
      <div className="relative">
        <DropdownMenu>
          <PopoverAnchor asChild>
            <DropdownMenuTrigger asChild>
              <Button size="lg" className="h-auto py-2 w-full justify-start text-start" variant="ghost" disabled={isDeleting}>
                <div className="flex items-center gap-3 min-w-0 w-full">
                  <Avatar className="aspect-square size-12 rounded-[14px] min-w-12">
                    {brand.image && <AvatarImage src={brand.image} alt={brand.name} />}
                    <AvatarFallback className="rounded-[14px]">
                      <FocusIcon className="size-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-start">{brand.name}</div>
                    <div>
                      <CategoryBadges categories={brand.category} />
                    </div>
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
              <div>Edit brand</div>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-3">
                  <FormField
                    control={form.control}
                    name="image"
                    render={() => (
                      <FormItem>
                        <input ref={fileInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={handleImageChange} />
                        <div className="flex justify-center">
                          <Button type="button" variant="ghost" className="relative group overflow-hidden size-24 rounded-[14px] cursor-pointer p-0" onClick={handleImageClick}>
                            <Avatar className="size-full rounded-none bg-muted overflow-hidden">
                              {currentImage && <AvatarImage className="rounded-none" src={currentImage} alt="Brand" />}
                              <AvatarFallback className="text-2xl font-bold rounded-none">
                                <FocusIcon className="size-8" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="inset-0 absolute size-full bg-popover/80 text-popover-foreground flex items-center justify-center transition-opacity backdrop-blur-2xl saturate-150 opacity-0 group-hover:opacity-100">
                              <FocusIcon className="size-6" />
                            </div>
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Brand name" disabled={isUpdating} autoFocus {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Categories</FormLabel>
                        <FormControl>
                          <KeywordSelector value={field.value} onChange={field.onChange} disabled={isUpdating} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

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
              <div className="text-base">Delete this brand?</div>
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

export const BrandList = () => {
  const { data, isLoading, isError } = useBrandsList({ per_page: 50 });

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
    return <div className="h-full w-full flex items-center justify-center">Failed to load brands</div>;
  }

  const brands = data?.data ?? [];

  if (brands.length === 0) {
    return <div className="h-full w-full flex items-center justify-center">No brands found</div>;
  }

  return (
    <div className="h-full min-h-0 overflow-y-auto">
      <div className="py-2 space-y-1 px-1.5">
        {brands.map(brand => (
          <BrandItem key={brand.id} brand={brand} />
        ))}
      </div>
    </div>
  );
};
