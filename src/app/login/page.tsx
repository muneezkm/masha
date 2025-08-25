'use client';

import { useAuth } from '@/hooks/use-auth';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Profile } from '@/lib/types';
import { initialProfiles } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MashaLogo } from '@/components/logo';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const [profiles] = useLocalStorage<Profile[]>('profiles', initialProfiles);
  const router = useRouter();
  const { toast } = useToast();

  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [isPasswordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);


  useEffect(() => {
    if (!loading && user) {
      router.push('/');
    }
  }, [user, loading, router]);

  const handleProfileClick = (profile: Profile) => {
    if (profile.password) {
      setSelectedProfile(profile);
      setPasswordDialogOpen(true);
    } else {
      // Fallback for profiles without passwords (legacy)
      login(profile.id);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProfile) return;
    setIsLoggingIn(true);
    const success = await login(selectedProfile.id, password);
    if (!success) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'The password you entered is incorrect.',
      });
    } else {
      setPasswordDialogOpen(false);
    }
    setIsLoggingIn(false);
    setPassword('');
  };
  
  const closeDialog = () => {
    setPasswordDialogOpen(false);
    setPassword('');
    setSelectedProfile(null);
  }

  if (loading || user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <MashaLogo className="w-24 h-24 text-primary animate-pulse" />
          <h1 className="text-2xl font-headline text-primary">Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg mx-auto shadow-xl">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <MashaLogo className="w-24 h-24" />
          </div>
          <CardTitle className="font-headline text-3xl">Welcome Back!</CardTitle>
          <CardDescription>Who is logging in today?</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {profiles.map((profile) => (
              <button
                key={profile.id}
                className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-accent/20 transition-colors group"
                onClick={() => handleProfileClick(profile)}
              >
                <Avatar className="h-20 w-20 border-2 border-muted group-hover:border-primary transition-colors">
                   {/* Using img tag directly to bypass Next.js image optimization issues with Google Drive */}
                  <img src={profile.avatar} alt={profile.name} className="aspect-square h-full w-full rounded-full object-cover" />
                  <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="font-headline text-lg">{profile.name}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isPasswordDialogOpen} onOpenChange={closeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter Password for {selectedProfile?.name}</DialogTitle>
            <DialogDescription>Please enter your password to continue.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePasswordSubmit}>
            <div className="py-4">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                <Button type="submit" disabled={isLoggingIn}>
                  {isLoggingIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Log In
                </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
