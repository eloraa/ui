'use client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { User } from '@/lib/server/auth';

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
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      username: user.username ?? '',
    },
  });

  return (
    <div className="flex items-center justify-center pb-2">
      <div className="space-y-6 w-full">
        <div className="relative">
          <Avatar className="size-24 md:size-26 rounded-full [corner-shape:squircle] bg-muted overflow-hidden mx-auto">
            {user.image && <AvatarImage className="rounded-none" src={user.image} alt={user.name} />}
            <AvatarFallback className="text-2xl md:text-4xl font-bold rounded-none">{user.name[0]}</AvatarFallback>
          </Avatar>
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
