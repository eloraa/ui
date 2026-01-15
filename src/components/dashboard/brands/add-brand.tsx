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
import { FocusIcon, PlusIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useCreateBrand } from '@/api/admin/brands';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const formSchema = z.object({
  name: z.string().min(1, 'Brand name is required').max(255, 'Brand name is too long'),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  image: z
    .instanceof(File)
    .refine(file => file.size <= MAX_IMAGE_SIZE, 'Max file size is 5MB')
    .refine(file => ACCEPTED_IMAGE_TYPES.includes(file.type), 'Only .jpg, .jpeg, .png and .webp formats are supported'),
  category: z.string().min(1, 'Category is required'), // Temporary as string, will need multi-select later
  keywords: z.string().optional(), // Temporary as string, will need multi-select later
});

type FormValues = z.infer<typeof formSchema>;

export const AddBrand = () => {
  const [open, setOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate, isPending } = useCreateBrand();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      website: '',
      category: '',
      keywords: '',
    },
  });

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (file.size > MAX_IMAGE_SIZE) {
      form.setError('image', { message: 'Max file size is 5MB' });
      return;
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      form.setError('image', { message: 'Only .jpg, .jpeg, .png and .webp formats are supported' });
      return;
    }

    // Set preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Set form value
    form.setValue('image', file);
    form.clearErrors('image');
  };

  const onSubmit = (data: FormValues) => {
    // Parse category and keywords (temporary, will need proper multi-select)
    const categoryIds = data.category
      .split(',')
      .map(id => parseInt(id.trim()))
      .filter(id => !isNaN(id));
    const keywordIds = data.keywords
      ? data.keywords
          .split(',')
          .map(id => parseInt(id.trim()))
          .filter(id => !isNaN(id))
      : [];

    mutate(
      {
        name: data.name,
        website: data.website || undefined,
        image: data.image,
        category: categoryIds,
        keywords: keywordIds,
      },
      {
        onSuccess: () => {
          toast.success('Brand created');
          form.reset();
          setImagePreview(null);
          setOpen(false);
        },
        onError: error => {
          toast.error(error.message || 'Failed to create brand');
        },
      }
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button className="rounded-full cursor-pointer" size="icon-lg" variant="secondary">
          <PlusIcon />
          <span className="sr-only">Add a new brand</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] rounded-[24px]" collisionPadding={8}>
        <div className="mb-3">Add new brand</div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-3">
            {/* Image picker */}
            <FormField
              control={form.control}
              name="image"
              render={() => (
                <FormItem>
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={handleImageChange} />
                  <div className="flex justify-center">
                    <Button type="button" variant="ghost" className="relative group overflow-hidden size-24 rounded-[14px] cursor-pointer p-0" onClick={handleImageClick}>
                      <Avatar className="size-full rounded-none bg-muted overflow-hidden">
                        {imagePreview && <AvatarImage className="rounded-none" src={imagePreview} alt="Brand" />}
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
                    <Input placeholder="Brand name" disabled={isPending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Website (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="https://example.com" disabled={isPending} {...field} />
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
                  <FormLabel>Category IDs (comma-separated)</FormLabel>
                  <FormControl>
                    <Input placeholder="1,2,3" disabled={isPending} {...field} />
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
                  <FormLabel>Keyword IDs (optional, comma-separated)</FormLabel>
                  <FormControl>
                    <Input placeholder="1,2,3" disabled={isPending} {...field} />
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
