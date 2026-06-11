'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { authClient } from '@/lib/client/auth';
import { useQuery } from '@tanstack/react-query';
import { LockKeyIcon, PlusIcon, DotsThreeVerticalIcon, XIcon, PlanetIcon } from '@phosphor-icons/react/dist/ssr';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import type { User } from '@/lib/server/auth';

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`;
  return `${years} year${years === 1 ? '' : 's'} ago`;
}

const SecuritySettingsSkeleton = () => (
  <div className="space-y-6 py-6 px-5">
    <div className="sr-only">
      <h3 className="text-lg font-medium">Security Settings</h3>
      <p className="text-sm text-muted-foreground">Manage your account security</p>
    </div>
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="mb-3 pb-3 border-b border-b-border text-sm font-medium">Passkey</div>
        <div className="space-y-2">
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-9 w-full rounded-full mt-3" />
        </div>
      </div>
      <div className="space-y-4">
        <div className="mb-3 pb-3 border-b border-b-border text-sm font-medium">Sessions</div>
        <div className="space-y-1">
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      </div>
    </div>
  </div>
);

type SecuritySettingsProps = {
  user: User;
};

export const SecuritySettings = ({ user }: SecuritySettingsProps) => {
  const router = useRouter();
  const [sessionToRevoke, setSessionToRevoke] = useState<string | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);
  const [passkeyToDelete, setPasskeyToDelete] = useState<string | null>(null);
  const [isAddingPasskey, setIsAddingPasskey] = useState(false);
  const [isDeletingPasskey, setIsDeletingPasskey] = useState(false);
  const [isAddPasskeyDialogOpen, setIsAddPasskeyDialogOpen] = useState(false);
  const [newPasskeyName, setNewPasskeyName] = useState('');
  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false);
  const [passkeyToRename, setPasskeyToRename] = useState<{ id: string; name: string } | null>(null);
  const [renamePasskeyName, setRenamePasskeyName] = useState('');

  const { data: sessionsData, isLoading: isLoadingSessions, refetch: refetchSessions } = useQuery({
    queryKey: ['sessions-list'],
    queryFn: async () => {
      const data = await authClient.listSessions();
      return data;
    },
  });

  const { data: passkeysData, isLoading: isLoadingPasskeys, refetch: refetchPasskeys } = useQuery({
    queryKey: ['passkeys-list'],
    queryFn: async () => {
      const data = await authClient.passkey.listUserPasskeys();
      return data;
    },
  });

  const handleAddPasskey = async (name: string) => {
    setIsAddingPasskey(true);
    try {
      const { error } = await authClient.passkey.addPasskey({ name });
      if (error) {
        toast.error(error.message || 'Failed to add passkey');
        return;
      }
      toast.success('Passkey added successfully');
      refetchPasskeys();
      setIsAddPasskeyDialogOpen(false);
      setNewPasskeyName('');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to add passkey');
    } finally {
      setIsAddingPasskey(false);
    }
  };

  const handleRenamePasskey = async () => {
    if (!passkeyToRename || !renamePasskeyName.trim()) return;
    try {
      await authClient.passkey.updatePasskey({ id: passkeyToRename.id, name: renamePasskeyName.trim() });
      toast.success('Passkey renamed successfully');
      refetchPasskeys();
      setIsRenameDialogOpen(false);
      setPasskeyToRename(null);
      setRenamePasskeyName('');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to rename passkey');
    }
  };

  const handleDeletePasskey = async () => {
    if (!passkeyToDelete) return;
    setIsDeletingPasskey(true);
    try {
      const { error } = await authClient.passkey.deletePasskey({ id: passkeyToDelete });
      if (error) {
        toast.error(error.message || 'Failed to delete passkey');
        return;
      }
      toast.success('Passkey deleted successfully');
      refetchPasskeys();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete passkey');
    } finally {
      setIsDeletingPasskey(false);
      setPasskeyToDelete(null);
    }
  };

  const handleRevoke = async () => {
    if (!sessionToRevoke) return;
    setIsRevoking(true);
    try {
      await authClient.revokeSession({ token: sessionToRevoke });
      toast.success('Session revoked successfully');
      refetchSessions();
    } catch {
      toast.error('Failed to revoke session');
    } finally {
      setIsRevoking(false);
      setSessionToRevoke(null);
    }
  };

  if (isLoadingSessions) return <SecuritySettingsSkeleton />;

  return (
    <>
      <div className="space-y-6 py-6 px-5">
        <div className="sr-only">
          <h3 className="text-lg font-medium">Security Settings</h3>
          <p className="text-sm text-muted-foreground">Manage your account security</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <div className="mb-3 pb-3 border-b border-b-border text-sm font-medium">Passkey</div>
              <div className="space-y-2">
                {isLoadingPasskeys ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full rounded-md" />
                    <Skeleton className="h-10 w-full rounded-md" />
                  </div>
                ) : (
                  <>
                    {passkeysData?.data
                      ?.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .map(passkey => (
                        <div key={passkey.id} className="flex items-center justify-between gap-3 px-2 py-1.5 transition-colors hover:bg-muted-active rounded-lg -mx-2">
                          <div className="flex items-center gap-2">
                            <LockKeyIcon weight="bold" className="size-5" />
                            <div>
                              <span className="text-sm">{passkey.name || 'Unnamed Passkey'}</span>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground truncate flex-wrap">
                                <span className="capitalize">{passkey.deviceType || 'Unknown device'}</span>
                                {passkey.createdAt && <span>· {formatRelativeTime(passkey.createdAt)} ago</span>}
                              </div>
                            </div>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon-sm" className="text-muted-foreground">
                                <DotsThreeVerticalIcon weight="bold" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  setPasskeyToRename({ id: passkey.id, name: passkey.name || '' });
                                  setRenamePasskeyName(passkey.name || '');
                                  setIsRenameDialogOpen(true);
                                }}
                              >
                                Rename
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setPasskeyToDelete(passkey.id)} className="text-destructive">
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      ))}
                    <Button variant="outline" className="rounded-full px-3 mt-3 h-9 text-sm" onClick={() => setIsAddPasskeyDialogOpen(true)} disabled={isAddingPasskey}>
                      <PlusIcon weight="bold" className="size-4" />
                      <span>Add Passkey</span>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="mb-3 pb-3 border-b border-b-border text-sm font-medium">Sessions</div>
              <div className="space-y-0.5 -mx-2">
                {sessionsData?.data
                  ?.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map(session => (
                    <div key={session.id} className="flex items-center justify-between gap-3 px-2 py-1.5 transition-colors hover:bg-muted-active rounded-lg">
                      <div className="flex items-center gap-2">
                        <PlanetIcon weight="bold" className="size-5" />
                        <div>
                          <span className="text-sm">{session.userAgent?.split('/')[0] || 'Unknown'}</span>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <span>{formatRelativeTime(session.createdAt)} ago</span>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground"
                        onClick={() => setSessionToRevoke(session.token)}
                      >
                        <XIcon weight="bold" />
                      </Button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={!!sessionToRevoke} onOpenChange={() => setSessionToRevoke(null)}>
        <DialogContent className="text-center max-w-xs! rounded-3xl!">
          <DialogHeader>
            <div className="w-full flex h-10 items-center justify-center">
              <PlanetIcon className="size-6" weight="bold" />
            </div>
            <DialogTitle className="font-medium text-base">Remove Device</DialogTitle>
            <DialogDescription>The device will need to authenticate again next time they login.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row!">
            <Button variant="outline" onClick={() => setSessionToRevoke(null)} className="flex-1/2 h-11">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRevoke} disabled={isRevoking} className="flex-1/2 bg-destructive text-primary-foreground h-11 hover:bg-destructive/90">
              {isRevoking ? <Spinner className="size-4" /> : 'Revoke'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!passkeyToDelete} onOpenChange={() => setPasskeyToDelete(null)}>
        <DialogContent className="text-center max-w-xs! rounded-3xl!">
          <DialogHeader>
            <div className="w-full flex h-10 items-center justify-center">
              <LockKeyIcon className="size-6" weight="bold" />
            </div>
            <DialogTitle className="font-medium text-base">Delete Passkey</DialogTitle>
            <DialogDescription>This passkey will no longer be able to sign in to your account.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row!">
            <Button variant="outline" onClick={() => setPasskeyToDelete(null)} className="flex-1/2 h-11">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeletePasskey} disabled={isDeletingPasskey} className="flex-1/2 bg-destructive text-primary-foreground h-11 hover:bg-destructive/90">
              {isDeletingPasskey ? <Spinner className="size-4" /> : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isAddPasskeyDialogOpen}
        onOpenChange={open => {
          setIsAddPasskeyDialogOpen(open);
          if (!open) setNewPasskeyName('');
        }}
      >
        <DialogContent className="max-w-xs! rounded-3xl! text-center">
          <DialogHeader>
            <div className="w-full flex h-10 items-center justify-center">
              <LockKeyIcon className="size-8" weight="bold" />
            </div>
            <DialogTitle className="font-medium text-base">Add Passkey</DialogTitle>
            <DialogDescription>Give your passkey a name to help you identify it later.</DialogDescription>
          </DialogHeader>
          <div className="pb-2">
            <Input
              placeholder="e.g., My Laptop"
              value={newPasskeyName}
              onChange={e => setNewPasskeyName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && newPasskeyName.trim()) handleAddPasskey(newPasskeyName.trim());
              }}
              autoFocus
            />
          </div>
          <DialogFooter className="flex-row!">
            <Button
              variant="outline"
              onClick={() => {
                setIsAddPasskeyDialogOpen(false);
                setNewPasskeyName('');
              }}
              className="flex-1/2 h-11"
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleAddPasskey(newPasskeyName.trim())}
              disabled={isAddingPasskey || !newPasskeyName.trim()}
              className="flex-1/2 bg-primary text-primary-foreground h-11 hover:bg-primary/90"
            >
              {isAddingPasskey ? <Spinner className="size-4" /> : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isRenameDialogOpen}
        onOpenChange={open => {
          setIsRenameDialogOpen(open);
          if (!open) {
            setPasskeyToRename(null);
            setRenamePasskeyName('');
          }
        }}
      >
        <DialogContent className="max-w-xs! rounded-3xl! text-center">
          <DialogHeader>
            <div className="w-full flex h-10 items-center justify-center">
              <LockKeyIcon className="size-6" weight="bold" />
            </div>
            <DialogTitle className="font-medium text-base">Rename Passkey</DialogTitle>
            <DialogDescription>Enter a new name for this passkey.</DialogDescription>
          </DialogHeader>
          <div className="pb-2">
            <Input
              placeholder="e.g., My Laptop"
              value={renamePasskeyName}
              onChange={e => setRenamePasskeyName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && renamePasskeyName.trim()) handleRenamePasskey();
              }}
              autoFocus
            />
          </div>
          <DialogFooter className="flex-row!">
            <Button
              variant="outline"
              onClick={() => {
                setIsRenameDialogOpen(false);
                setPasskeyToRename(null);
                setRenamePasskeyName('');
              }}
              className="flex-1/2 h-11"
            >
              Cancel
            </Button>
            <Button onClick={handleRenamePasskey} disabled={!renamePasskeyName.trim()} className="flex-1/2 bg-primary text-primary-foreground h-11 hover:bg-primary/90">
              Rename
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
