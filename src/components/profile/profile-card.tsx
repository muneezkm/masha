'use client';

import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link as LinkIcon } from 'lucide-react';

interface ProfileCardProps {
  profile: Profile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  
  const handleSocialClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if(profile.socialMediaLinks) {
      window.open(profile.socialMediaLinks, '_blank', 'noopener,noreferrer');
    }
  };
  
  return (
    <Link href={`/profile/${profile.id}`} className="block h-full group">
      <Card className="hover:shadow-accent/20 hover:shadow-lg transition-shadow duration-300 h-full flex flex-col">
        <CardHeader className="flex-row items-center gap-4 p-4">
          <Avatar className="h-16 w-16 border-2 border-transparent group-hover:border-accent transition-colors">
            {/* Using img tag directly to bypass Next.js image optimization issues with Google Drive */}
            <img src={profile.avatar} alt={profile.name} className="aspect-square h-full w-full rounded-full object-cover" />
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
        {profile.socialMediaLinks && (
          <CardFooter className="p-4 pt-0">
            <Button variant="outline" size="sm" className="w-full" onClick={handleSocialClick}>
              <LinkIcon className="mr-2 h-4 w-4"/>
              Social Media
            </Button>
          </CardFooter>
        )}
      </Card>
    </Link>
  );
}
