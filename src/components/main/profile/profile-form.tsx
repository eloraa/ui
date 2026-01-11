'use client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { User } from '@/lib/server/auth';
import { FocusIcon } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { updateUserImage } from '@/api/user/update-image';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { ZodError } from 'zod';
import { useRouter } from 'next/navigation';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be less than 30 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens'),
});

type ProfileFormProps = {
  user: User;
  onClose?: () => unknown;
  onSubmit: (values: z.infer<typeof profileSchema>) => void;
};

export const ProfileForm = ({ user, onClose, onSubmit }: ProfileFormProps) => {
  const router = useRouter();
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      username: user.username ?? '',
    },
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    toast.promise(
      updateUserImage({ image: file }),
      {
        loading: 'Uploading image...',
        success: () => {
          setUploading(false);
          router.refresh();
          return 'Image updated successfully';
        },
        error: (error) => {
          setUploading(false);
          if (error instanceof ZodError) {
            const firstError = error.issues[0];
            return firstError?.message || 'Validation failed';
          }
          return error instanceof Error ? error.message : 'Failed to update image';
        },
      }
    );
  };

  return (
    <div className="flex items-center justify-center pb-2">
      <div className="space-y-6 w-full">
        <div className="flex items-center justify-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={handleImageChange}
          />
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant='ghost'
                  className="relative group overflow-hidden size-24 md:size-26 rounded-full [corner-shape:squircle] cursor-pointer p-0!"
                  onClick={handleImageClick}
                  disabled={uploading}
                  type="button"
                >
                  <Avatar className="size-full rounded-none bg-muted overflow-hidden mx-auto">
                    {user.image && <AvatarImage className="rounded-none" src={user.image} alt={user.name} />}
                    <AvatarFallback className="text-2xl md:text-4xl font-bold rounded-none">{user.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="inset-0 absolute size-full bg-popover/80 text-popover-foreground flex items-center justify-center transition-opacity backdrop-blur-2xl saturate-150 opacity-0 group-hover:opacity-100">
                    <div>
                      <FocusIcon className="size-6" />
                    </div>
                  </div>
                </Button>
              </TooltipTrigger>
              <TooltipContent sideOffset={4}>{uploading ? 'Uploading...' : 'Update image'}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex gap-3 max-md:flex-col">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input className="h-11 rounded-2xl px-4" type="text" placeholder="Your name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input className="h-11 rounded-2xl px-4" type="text" placeholder="Your username" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex items-center gap-3 w-full pt-2">
              <Button type="button" onClick={onClose} variant="outline" className="flex-1 h-11 min-w-0 text-base rounded-full">
                Cancel
              </Button>
              <Button type="submit" className="flex-1 h-11 min-w-0 text-base rounded-full">
                Update
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};
