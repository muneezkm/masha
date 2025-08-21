'use client';

import { useAuth } from '@/hooks/use-auth';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Profile } from '@/lib/types';
import { initialProfiles } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Flame } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const [profiles] = useLocalStorage<Profile[]>('profiles', initialProfiles);
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading || user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Flame className="w-12 h-12 text-primary animate-pulse" />
          <h1 className="text-2xl font-headline text-primary">Loading Masha...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg mx-auto shadow-xl">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Flame className="w-10 h-10 text-primary" />
            <h1 className="font-headline text-5xl font-bold text-primary">Masha</h1>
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
                onClick={() => login(profile.id)}
              >
                <Avatar className="h-20 w-20 border-2 border-muted group-hover:border-primary transition-colors">
                  <AvatarImage src={profile.avatar} alt={profile.name} data-ai-hint="profile picture"/>
                  <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="font-headline text-lg">{profile.name}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
