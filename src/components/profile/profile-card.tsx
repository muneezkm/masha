'use client';

import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface ProfileCardProps {
  profile: Profile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  return (
    <Link href={`/profile/${profile.id}`} className="block h-full">
      <Card className="hover:shadow-accent/20 hover:shadow-lg transition-shadow duration-300 h-full flex flex-col group">
        <CardHeader className="flex-row items-center gap-4 p-4">
          <Avatar className="h-16 w-16 border-2 border-transparent group-hover:border-accent transition-colors">
            <AvatarImage src={profile.avatar} alt={profile.name} data-ai-hint="profile photo" />
            <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="font-headline text-2xl group-hover:text-primary transition-colors">{profile.name}</CardTitle>
            <CardDescription className="text-xs">Age: {profile.age}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex-grow p-4 pt-0">
          <p className="text-muted-foreground mb-4 text-sm line-clamp-3">{profile.aboutMe}</p>
          <div className="flex flex-wrap gap-1">
            {profile.interests.split(',').slice(0, 3).map((interest) => (
              <Badge key={interest.trim()} variant="secondary" className="font-normal">{interest.trim()}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
