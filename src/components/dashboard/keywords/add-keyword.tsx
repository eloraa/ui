'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Spinner } from '@/components/ui/spinner';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { PlusIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useCreateKeyword } from '@/api/admin/keywords';

const formSchema = z.object({
  value: z.string().min(1, 'Keyword is required').max(255, 'Keyword is too long'),
});

type FormValues = z.infer<typeof formSchema>;

export const AddKeyword = () => {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useCreateKeyword();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { value: '' },
  });

  const onSubmit = (data: FormValues) => {
    mutate(
      { value: data.value.trim() },
      {
        onSuccess: () => {
          toast.success('Keyword created');
          form.reset();
          setOpen(false);
        },
      }
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button className="rounded-full cursor-pointer" size="icon-lg" variant="secondary">
          <PlusIcon />
          <span className="sr-only">Add a new keyword</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[240px] rounded-[24px]" collisionPadding={8}>
        <div>Add new keyword</div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-3">
            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Enter keyword" disabled={isPending} autoFocus {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button size="lg" type="submit" disabled={isPending} className="rounded-full h-9">
              {isPending ? <Spinner className="size-4" /> : 'Add'}
            </Button>
          </form>
        </Form>
      </PopoverContent>
    </Popover>
  );
};
