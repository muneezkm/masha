
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Profile } from '@/lib/types';
import { initialProfiles } from '@/lib/data';
import { ProfileForm } from '@/components/profile/profile-form';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditProfilePage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [profiles, setProfiles] = useLocalStorage<Profile[]>('profiles', initialProfiles);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const profileId = parseInt(params.id as string, 10);
    if (user && profiles) {
      const currentProfile = profiles.find(p => p.id === profileId);
      if (currentProfile) {
        if (user.id === currentProfile.id) {
          setProfile(currentProfile);
        } else {
          toast({ variant: 'destructive', title: 'Unauthorized', description: "You can only edit your own profile."});
          router.push('/');
        }
      } else {
         toast({ variant: 'destructive', title: 'Not Found', description: "Profile not found."});
         router.push('/');
      }
      setLoading(false);
    }
  }, [params.id, profiles, user, router, toast]);

  const handleSave = (updatedProfileData: Partial<Profile>) => {
    setProfiles(prevProfiles =>
      prevProfiles.map(p => (p.id === updatedProfileData.id ? { ...p, ...updatedProfileData } : p))
    );
    toast({ title: 'Profile Updated', description: 'Your changes have been saved.' });
    if(updatedProfileData.password) {
        // If password was changed, redirect to login to be safe
        router.push(`/login`);
    } else {
        router.push(`/profile/${profile!.id}`);
    }
  };

  if (loading || !profile) {
    return (
        <div className="space-y-8">
            <Skeleton className="h-12 w-1/2" />
            <div className="space-y-4">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
        </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-4xl font-headline text-primary">Edit Your Profile</h1>
        <p className="text-lg text-muted-foreground mt-2">Keep your info up to date for the crew.</p>
      </header>
      <ProfileForm profile={profile} onSave={handleSave} />
    </div>
  );
}
