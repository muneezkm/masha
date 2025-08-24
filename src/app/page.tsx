'use client';

import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Profile } from '@/lib/types';
import { initialProfiles } from '@/lib/data';
import { ProfileCard } from '@/components/profile/profile-card';
import { MashaLogo } from '@/components/logo';

export default function Home() {
  const [profiles] = useLocalStorage<Profile[]>('profiles', initialProfiles);

  return (
    <div>
      <header className="mb-12 text-center">
        <MashaLogo className="w-48 h-48 mx-auto text-foreground" />
      </header>

      <div className="my-12 text-center">
        <h2 className="text-3xl font-headline text-foreground mb-6">EIGHT MINDS . ONE VISION</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {profiles.map((profile) => (
            <ProfileCard key={profile.id} profile={profile} />
            ))}
        </div>
      </div>

    </div>
  );
}
