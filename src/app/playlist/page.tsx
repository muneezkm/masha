'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Song } from '@/lib/types';
import { initialPlaylist } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Music, PlusCircle, Trash2, Mic2 } from 'lucide-react';

export default function PlaylistPage() {
  const [playlist, setPlaylist] = useLocalStorage<Song[]>('playlist', initialPlaylist);
  const [newSong, setNewSong] = useState({ title: '', artist: '' });
  const { toast } = useToast();

  const handleAddSong = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSong.title || !newSong.artist) {
      toast({ variant: 'destructive', title: 'Missing Info', description: 'Please enter both song title and artist.' });
      return;
    }

    const song: Song = {
      id: Date.now(),
      ...newSong,
    };

    setPlaylist(prev => [song, ...prev]);
    setNewSong({ title: '', artist: '' });
    toast({ title: 'Song Added!', description: `"${song.title}" by ${song.artist} is now on the playlist.` });
  };

  const handleDelete = (id: number) => {
    const songToDelete = playlist.find(song => song.id === id);
    if(songToDelete) {
        setPlaylist(prev => prev.filter(song => song.id !== id));
        toast({ title: 'Song Removed', description: `"${songToDelete.title}" was removed.` });
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Add a Song</CardTitle>
            <CardDescription>Add your current jam to the group playlist.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddSong} className="space-y-4">
              <div>
                <label htmlFor="title" className="sr-only">Title</label>
                <Input
                  id="title"
                  value={newSong.title}
                  onChange={(e) => setNewSong(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Song Title"
                />
              </div>
              <div>
                <label htmlFor="artist" className="sr-only">Artist</label>
                <Input
                  id="artist"
                  value={newSong.artist}
                  onChange={(e) => setNewSong(prev => ({ ...prev, artist: e.target.value }))}
                  placeholder="Artist"
                />
              </div>
              <Button type="submit" className="w-full">
                <PlusCircle className="mr-2 h-4 w-4" /> Add to Playlist
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-2">
        <header className="mb-8">
          <h1 className="text-4xl font-headline text-primary">The Masha Playlist</h1>
          <p className="text-lg text-muted-foreground mt-2">Our collective soundtrack for good times.</p>
        </header>
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y">
              {playlist.length > 0 ? playlist.map((song, index) => (
                <li key={song.id} className="p-4 flex items-center gap-4 group">
                  <Music className="h-5 w-5 text-primary" />
                  <div className="flex-grow">
                    <p className="font-semibold">{song.title}</p>
                    <p className="text-sm text-muted-foreground">{song.artist}</p>
                  </div>
                  <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDelete(song.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                    <span className="sr-only">Delete song</span>
                  </Button>
                </li>
              )) : (
                <li className="p-8 text-center text-muted-foreground flex flex-col items-center gap-4">
                  <Mic2 className="h-10 w-10" />
                  The playlist is empty. Add the first song!
                </li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
