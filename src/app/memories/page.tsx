
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Memory } from '@/lib/types';
import { initialMemories } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, CalendarIcon, Film, Image as ImageIcon, Edit, Eye, Download } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

type MemoryState = Partial<Memory> & {
  newMediaFile?: File | null;
};

export default function MemoriesPage() {
  const [memories, setMemories] = useLocalStorage<Memory[]>('memories', initialMemories);
  const [isFormDialogOpen, setFormDialogOpen] = useState(false);
  const [currentMemory, setCurrentMemory] = useState<MemoryState | null>(null);
  const [viewedMemory, setViewedMemory] = useState<Memory | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
      
      reader.onloadend = () => {
        setCurrentMemory(prev => ({ ...prev, mediaUrl: reader.result as string, mediaType }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMemory || !currentMemory.caption || (!currentMemory.id && !currentMemory.mediaUrl)) {
        toast({ variant: 'destructive', title: 'Missing Information', description: 'Please provide a file and a caption.' });
        return;
    }

    if (currentMemory.id) { // Editing existing memory
      setMemories(prev => prev.map(mem => mem.id === currentMemory.id ? {...mem, ...currentMemory} as Memory : mem));
      toast({ title: 'Memory Updated!', description: `The memory has been successfully updated.`});
    } else { // Adding new memory
        const memory: Memory = {
          id: Date.now(),
          mediaUrl: currentMemory.mediaUrl!,
          mediaType: currentMemory.mediaType!,
          caption: currentMemory.caption,
          timestamp: currentMemory.timestamp || new Date().toISOString(),
        };
        setMemories(prev => [memory, ...prev]);
        toast({ title: 'Memory Saved!', description: 'A new memory has been added to your collection.' });
    }

    setFormDialogOpen(false);
    setCurrentMemory(null);
  };
  
  const openFormDialog = (memory: Memory | null = null) => {
    if (memory) {
      setCurrentMemory({...memory});
    } else {
      setCurrentMemory({ caption: '', mediaUrl: '', mediaType: null, timestamp: new Date().toISOString() });
    }
    setFormDialogOpen(true);
  };
  
  const openViewDialog = (memory: Memory) => {
    setViewedMemory(memory);
  };

  const handleDelete = (id: number) => {
    setMemories(prev => prev.filter(memory => memory.id !== id));
    toast({ title: 'Memory Deleted', description: 'The memory has been removed.' });
  };
  
  const handleDownload = (memory: Memory) => {
    const link = document.createElement('a');
    link.href = memory.mediaUrl;
    link.download = `${memory.caption.replace(/\s+/g, '_')}-${memory.id}.${memory.mediaType === 'image' ? 'jpg' : 'mp4'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-headline text-primary">Our Memories</h1>
          <p className="text-lg text-muted-foreground mt-2">A collection of shared moments.</p>
        </div>
        <Button onClick={() => openFormDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Memory
        </Button>
      </header>

      {/* Form Dialog for Add/Edit */}
      <Dialog open={isFormDialogOpen} onOpenChange={setFormDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentMemory?.id ? 'Edit Memory' : 'Add a New Memory'}</DialogTitle>
            <DialogDescription>
                {currentMemory?.id ? 'Update the caption or date for this memory.' : 'Upload a photo or video and write a caption to remember the moment.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveMemory} className="space-y-4 py-4">
            {!currentMemory?.id && (
                <div>
                <Label htmlFor="media-upload">Photo or Video</Label>
                <Input id="media-upload" type="file" accept="image/*,video/*" onChange={handleFileChange} required />
                {currentMemory?.mediaUrl && (
                    <div className="mt-4 relative aspect-video w-full">
                    {currentMemory?.mediaType === 'image' && <Image src={currentMemory.mediaUrl} alt="Preview" layout="fill" objectFit="contain" className="rounded-md" />}
                    {currentMemory?.mediaType === 'video' && <video src={currentMemory.mediaUrl} controls className="w-full h-full rounded-md" />}
                    </div>
                )}
                </div>
            )}
            <div>
              <Label htmlFor="caption">Caption</Label>
              <Input id="caption" value={currentMemory?.caption || ''} onChange={(e) => setCurrentMemory(prev => ({ ...prev, caption: e.target.value }))} required />
            </div>
             <div>
                <Label htmlFor="date">Date</Label>
                 <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                        "w-full justify-start text-left font-normal",
                        !currentMemory?.timestamp && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {currentMemory?.timestamp ? format(parseISO(currentMemory.timestamp), "PPP") : <span>Pick a date</span>}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={currentMemory?.timestamp ? parseISO(currentMemory.timestamp) : undefined}
                        onSelect={(date) => setCurrentMemory(prev => ({...prev, timestamp: date?.toISOString()}))}
                        initialFocus
                    />
                    </PopoverContent>
                </Popover>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button type="submit">Save Memory</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* View Dialog for Memory */}
      <Dialog open={!!viewedMemory} onOpenChange={(open) => !open && setViewedMemory(null)}>
        {viewedMemory && (
            <DialogContent className="max-w-4xl h-[90vh]">
                <DialogHeader>
                    <DialogTitle>{viewedMemory.caption}</DialogTitle>
                    <DialogDescription>{format(parseISO(viewedMemory.timestamp), "MMMM d, yyyy")}</DialogDescription>
                </DialogHeader>
                <div className="flex-grow flex items-center justify-center h-[calc(100%-120px)]">
                    {viewedMemory.mediaType === 'image' ? (
                    <Image src={viewedMemory.mediaUrl} alt={viewedMemory.caption} layout="fill" objectFit="contain" className="rounded-md" />
                    ) : (
                    <video src={viewedMemory.mediaUrl} controls autoPlay className="max-w-full max-h-full rounded-md" />
                    )}
                </div>
                 <DialogFooter className="sm:justify-end">
                    <Button onClick={() => handleDownload(viewedMemory)}>
                        <Download className="mr-2 h-4 w-4" /> Download
                    </Button>
                </DialogFooter>
            </DialogContent>
        )}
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
                 <button onClick={() => openViewDialog(memory)} className="w-full h-full aspect-video relative block">
                    {memory.mediaType === 'image' ? (
                        <Image src={memory.mediaUrl} alt={memory.caption} layout="fill" objectFit="cover" className="w-full h-full" />
                    ) : (
                        <video src={memory.mediaUrl} className="w-full h-full object-cover" />
                    )}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Eye className="h-12 w-12 text-white" />
                    </div>
                </button>
              </CardContent>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pointer-events-none">
                <div className="flex items-center gap-2 text-white/90">
                    {memory.mediaType === 'image' ? <ImageIcon className="h-4 w-4" /> : <Film className="h-4 w-4" />}
                    <p className="font-semibold">{memory.caption}</p>
                </div>
                <div className="flex items-center text-xs text-white/80 mt-1">
                    <CalendarIcon className="mr-1.5 h-3 w-3" />
                    <span>{format(parseISO(memory.timestamp), "MMMM d, yyyy")}</span>
                </div>
              </div>
              <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => openFormDialog(memory)}
                >
                    <Edit className="h-4 w-4" /><span className="sr-only">Edit</span>
                </Button>
                <Button
                    variant="destructive"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleDelete(memory.id)}
                >
                    <Trash2 className="h-4 w-4" /><span className="sr-only">Delete</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

    