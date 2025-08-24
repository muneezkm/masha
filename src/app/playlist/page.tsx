'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Music } from 'lucide-react';

export default function PlaylistPage() {
  const spotifyPlaylistUri1 = "https://open.spotify.com/embed/playlist/21nGn5qnyAGiCtM3CEeI9Y";
  const spotifyPlaylistUri2 = "https://open.spotify.com/embed/playlist/5Gwts9iHtM9duzlp0WX5HM";

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-4xl font-headline text-primary">The Masha Playlists</h1>
        <p className="text-lg text-muted-foreground mt-2">Our collective soundtracks for good times, powered by Spotify.</p>
      </header>

      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Music className="h-6 w-6" />
              HINDI PLAYLIST
            </CardTitle>
            <CardDescription>
              Listen to the group's favorite tracks directly from Spotify.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <iframe
              style={{ borderRadius: '12px' }}
              src={spotifyPlaylistUri1}
              width="100%"
              height="380"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            ></iframe>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Music className="h-6 w-6" />
              ARABIC PLAYLIST
            </CardTitle>
            <CardDescription>
              Another playlist for when the mood is right.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <iframe
              style={{ borderRadius: '12px' }}
              src={spotifyPlaylistUri2}
              width="100%"
              height="380"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            ></iframe>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
