'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Profile } from '@/lib/types';
import { initialProfiles } from '@/lib/data';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AtSign, Home, Link as LinkIcon, Edit, User, CalendarCheck2, Phone } from 'lucide-react';

const isEmail = (contact: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [profiles] = useLocalStorage<Profile[]>('profiles', initialProfiles);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (params.id) {
      const profileId = parseInt(params.id as string, 10);
      const foundProfile = profiles.find(p => p.id === profileId);
      setProfile(foundProfile || null);
    }
  }, [params.id, profiles]);

  if (!profile) {
    return (
      <div className="flex h-full items-center justify-center">
        <h1 className="text-2xl font-headline">Loading Profile...</h1>
      </div>
    );
  }

  const isOwnProfile = user?.id === profile.id;
  const isContactEmail = isEmail(profile.contactInformation);

  return (
    <div className="space-y-8">
      <Card className="overflow-hidden">
        <div className="bg-muted h-32 md:h-48" />
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:gap-6 -mt-16 sm:-mt-24">
            <div className="relative h-32 w-32 sm:h-40 sm:w-40 rounded-full border-4 border-background bg-background shrink-0">
               {/* Using img tag directly to bypass Next.js image optimization issues with Google Drive */}
              <img src={profile.avatar} alt={profile.name} className="rounded-full w-full h-full object-cover" />
            </div>
            <div className="mt-4 sm:mt-0 sm:pb-4 flex-grow">
              <h1 className="text-4xl font-headline text-primary">{profile.name}</h1>
              <p className="text-muted-foreground">Age: {profile.age}</p>
            </div>
            {isOwnProfile && (
              <div className="mt-4 sm:mt-0 sm:pb-4">
                <Button asChild>
                  <Link href={`/profile/${profile.id}/edit`}>
                    <Edit className="mr-2 h-4 w-4" /> Edit Profile
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card>
            <CardHeader><CardTitle>About Me</CardTitle></CardHeader>
            <CardContent><p className="text-foreground/80 whitespace-pre-wrap">{profile.aboutMe}</p></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Interests</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {profile.interests.split(',').map(interest => (
                <Badge key={interest} variant="outline" className="text-lg py-1 px-3">{interest.trim()}</Badge>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader><CardTitle>Contact</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
               <div className="flex items-center gap-3">
                {isContactEmail ? <AtSign className="w-5 h-5 text-primary"/> : <Phone className="w-5 h-5 text-primary"/>}
                {isContactEmail ? (
                  <a href={`mailto:${profile.contactInformation}`} className="hover:underline">{profile.contactInformation}</a>
                ) : (
                  <span>{profile.contactInformation}</span>
                )}
              </div>
              <div className="flex items-center gap-3"><Home className="w-5 h-5 text-primary"/><span>{profile.address}</span></div>
              {profile.socialMediaLinks && (
                <div className="flex items-center gap-3">
                  <LinkIcon className="w-5 h-5 text-primary"/>
                  <a href={profile.socialMediaLinks} target="_blank" rel="noopener noreferrer" className="hover:underline truncate">{profile.socialMediaLinks}</a>
                </div>
              )}
            </CardContent>
          </Card>
           <Card>
            <CardHeader><CardTitle>Availability</CardTitle></CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-2 text-sm">
                    {Object.entries(profile.availability || {}).map(([day, available]) => (
                        <div key={day} className={`flex items-center gap-2 p-2 rounded-md ${available ? 'bg-primary/10 text-primary-foreground' : 'bg-muted/50 text-muted-foreground'}`}>
                           {available ? <CalendarCheck2 className="w-4 h-4 text-primary" /> : <div className="w-4 h-4"/>}
                           <span className={available ? 'font-semibold text-primary' : ''}>{day}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
