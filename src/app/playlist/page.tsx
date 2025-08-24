
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Music } from 'lucide-react';

export default function PlaylistPage() {
  // Replace this with the user's Spotify playlist URI
  const spotifyPlaylistUri = "https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M";

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-4xl font-headline text-primary">The Masha Playlist</h1>
        <p className="text-lg text-muted-foreground mt-2">Our collective soundtrack for good times, powered by Spotify.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Music className="h-6 w-6" />
            Embedded Playlist
          </CardTitle>
          <CardDescription>
            Listen to the group's favorite tracks directly from Spotify.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <iframe
            style={{ borderRadius: '12px' }}
            src={spotifyPlaylistUri}
            width="100%"
            height="380"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          ></iframe>
        </CardContent>
      </Card>
    </div>
  );
}
