'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Memory } from '@/lib/types';
import { initialMemories } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, CalendarIcon, Film, Image as ImageIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';

type NewMemoryState = {
  mediaUrl: string;
  mediaType: 'image' | 'video' | null;
  caption: string;
};

export default function MemoriesPage() {
  const [memories, setMemories] = useLocalStorage<Memory[]>('memories', initialMemories);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [newMemory, setNewMemory] = useState<NewMemoryState>({ mediaUrl: '', mediaType: null, caption: '' });
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
      
      reader.onloadend = () => {
        setNewMemory(prev => ({ ...prev, mediaUrl: reader.result as string, mediaType }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemory.mediaUrl || !newMemory.caption || !newMemory.mediaType) {
      toast({ variant: 'destructive', title: 'Missing Information', description: 'Please provide both a file and a caption.' });
      return;
    }

    const memory: Memory = {
      id: Date.now(),
      mediaUrl: newMemory.mediaUrl,
      mediaType: newMemory.mediaType,
      caption: newMemory.caption,
      timestamp: new Date().toISOString(),
    };

    setMemories(prev => [memory, ...prev]);
    toast({ title: 'Memory Saved!', description: 'A new memory has been added to your collection.' });
    setDialogOpen(false);
    setNewMemory({ mediaUrl: '', mediaType: null, caption: '' });
  };

  const handleDelete = (id: number) => {
    setMemories(prev => prev.filter(memory => memory.id !== id));
    toast({ title: 'Memory Deleted', description: 'The memory has been removed.' });
  };

  return (
    <div>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-headline text-primary">Our Memories</h1>
          <p className="text-lg text-muted-foreground mt-2">A collection of shared moments.</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Memory
        </Button>
      </header>

      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a New Memory</DialogTitle>
            <DialogDescription>Upload a photo or video and write a caption to remember the moment.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveMemory} className="space-y-4 py-4">
            <div>
              <Label htmlFor="media-upload">Photo or Video</Label>
              <Input id="media-upload" type="file" accept="image/*,video/*" onChange={handleFileChange} required />
              {newMemory.mediaUrl && (
                <div className="mt-4 relative aspect-video w-full">
                  {newMemory.mediaType === 'image' && <Image src={newMemory.mediaUrl} alt="Preview" layout="fill" objectFit="contain" className="rounded-md" />}
                  {newMemory.mediaType === 'video' && <video src={newMemory.mediaUrl} controls className="w-full h-full rounded-md" />}
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="caption">Caption</Label>
              <Input id="caption" value={newMemory.caption} onChange={(e) => setNewMemory(prev => ({ ...prev, caption: e.target.value }))} required />
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button type="submit">Save Memory</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {memories.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-12">
          <CardContent>
            <p className="text-muted-foreground text-center">No memories uploaded yet. <br/> Click "Add Memory" to get started!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {memories.map((memory) => (
            <Card key={memory.id} className="group relative overflow-hidden">
              <CardContent className="p-0">
                <div className="aspect-video relative">
                  {memory.mediaType === 'image' ? (
                    <Image src={memory.mediaUrl} alt={memory.caption} layout="fill" objectFit="cover" className="w-full h-full" />
                  ) : (
                    <video src={memory.mediaUrl} controls className="w-full h-full object-cover" />
                  )}
                </div>
              </CardContent>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <CardFooter className="absolute bottom-0 left-0 right-0 p-4 flex flex-col items-start text-white">
                 <div className="flex items-center gap-2 text-white/90">
                  {memory.mediaType === 'image' ? <ImageIcon className="h-4 w-4" /> : <Film className="h-4 w-4" />}
                  <p className="font-semibold">{memory.caption}</p>
                 </div>
                <div className="flex items-center text-xs text-white/80 mt-1">
                  <CalendarIcon className="mr-1.5 h-3 w-3" />
                  <span>{format(parseISO(memory.timestamp), "MMMM d, yyyy")}</span>
                </div>
              </CardFooter>
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleDelete(memory.id)}
              >
                <Trash2 className="h-4 w-4" /><span className="sr-only">Delete</span>
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
