'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { FocusIcon } from 'lucide-react';
import { UploadSimpleIcon } from '@phosphor-icons/react/dist/ssr';
import { authClient } from '@/lib/client/auth';
import { updateUserImage } from '@/api/user/update-image';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { ZodError } from 'zod';
import type { User } from '@/lib/server/auth';

type GeneralSettingsProps = {
  user: User;
};

export const GeneralSettings = ({ user }: GeneralSettingsProps) => {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username ?? '');
  const [originalName] = useState(user.name);
  const [originalUsername] = useState(user.username ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasNameChanged = name.trim() !== originalName && name.trim().length > 0;
  const hasUsernameChanged = username.trim() !== originalUsername && username.trim().length >= 3;

  const handleImageClick = () => fileInputRef.current?.click();

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    toast.promise(updateUserImage({ image: file }), {
      loading: 'Uploading image...',
      success: () => {
        setUploading(false);
        router.refresh();
        return 'Image updated successfully';
      },
      error: error => {
        setUploading(false);
        if (error instanceof ZodError) return error.issues[0]?.message || 'Validation failed';
        return error instanceof Error ? error.message : 'Failed to update image';
      },
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await authClient.updateUser({ name: name.trim(), username: username.trim() });
      router.refresh();
      toast.success('Profile updated successfully');
    } catch {
      toast.error('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 py-6 px-5">
      <div className="sr-only">
        <h3 className="text-lg font-medium">Account</h3>
        <p className="text-sm text-muted-foreground">Manage your account details</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label className="mb-4 pb-3 border-b border-b-border flex">Profile Picture</Label>
          <div className="flex items-center gap-4">
            <div className="relative size-20">
              <Avatar className="size-full bg-muted overflow-hidden rounded-[14px]">
                {user.image && <AvatarImage src={user.image} alt={user.name} className="object-cover" />}
                <AvatarFallback className="text-2xl font-bold rounded-[14px]">{user.name[0]}</AvatarFallback>
              </Avatar>
              <TooltipProvider>
                <Tooltip delayDuration={0}>
                  <TooltipTrigger asChild>
                    <Button variant="outline" type="button" onClick={handleImageClick} className="absolute -bottom-1 -right-1 size-6 rounded-full bg-background" disabled={uploading}>
                      {uploading ? <Spinner className="size-3" /> : <UploadSimpleIcon weight="bold" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">1:1 Ratio, Max 5MB</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={handleImageChange} />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name" className="mb-4 pb-3 border-b border-b-border flex">
            Name
          </Label>
          <div className="relative w-full flex items-center">
            <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" disabled={isSaving} />
            <AnimatePresence>
              {hasNameChanged && (
                <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: 0.2 }} className="absolute right-1">
                  <Button onClick={handleSave} variant="ghost" disabled={isSaving}>
                    {isSaving ? <Spinner className="size-4" /> : 'Save'}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="username" className="mb-4 pb-3 border-b border-b-border flex">
            Username
          </Label>
          <div className="relative w-full flex items-center">
            <Input id="username" value={username} onChange={e => setUsername(e.target.value)} placeholder="Your username" disabled={isSaving} />
            <AnimatePresence>
              {hasUsernameChanged && (
                <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: 0.2 }} className="absolute right-1">
                  <Button onClick={handleSave} variant="ghost" disabled={isSaving}>
                    {isSaving ? <Spinner className="size-4" /> : 'Save'}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
