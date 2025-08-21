'use client';

import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Profile } from '@/lib/types';
import { initialProfiles } from '@/lib/data';
import { ProfileCard } from '@/components/profile/profile-card';

export default function Home() {
  const [profiles] = useLocalStorage<Profile[]>('profiles', initialProfiles);

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-4xl font-headline text-primary">The Masha Crew</h1>
        <p className="text-lg text-muted-foreground mt-2">Meet the legendary members of our group.</p>
      </header>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {profiles.map((profile) => (
          <ProfileCard key={profile.id} profile={profile} />
        ))}
      </div>
    </div>
  );
}
