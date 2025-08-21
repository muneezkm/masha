'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { BucketListItem } from '@/lib/types';
import { initialBucketList } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';

export default function BucketListPage() {
  const [bucketList, setBucketList] = useLocalStorage<BucketListItem[]>('bucketList', initialBucketList);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<Partial<BucketListItem> | null>(null);
  const { toast } = useToast();

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem || !currentItem.title) return;

    if (currentItem.id) {
      setBucketList(prev => prev.map(item => item.id === currentItem.id ? { ...item, ...currentItem } as BucketListItem : item));
      toast({ title: 'Item Updated', description: `"${currentItem.title}" has been updated.` });
    } else {
      const newItem: BucketListItem = {
        id: Date.now(),
        title: currentItem.title,
        description: currentItem.description || '',
        progress: currentItem.progress || 0,
      };
      setBucketList(prev => [...prev, newItem]);
      toast({ title: 'Item Added', description: `"${newItem.title}" was added to the list.` });
    }
    setDialogOpen(false);
    setCurrentItem(null);
  };

  const openDialog = (item: Partial<BucketListItem> | null = null) => {
    setCurrentItem(item || { title: '', description: '', progress: 0 });
    setDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    const itemToDelete = bucketList.find(item => item.id === id);
    if(itemToDelete) {
        setBucketList(prev => prev.filter(item => item.id !== id));
        toast({ title: 'Item Removed', description: `"${itemToDelete.title}" was removed.` });
    }
  };
  
  return (
    <div>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-headline text-primary">Group Bucket List</h1>
          <p className="text-lg text-muted-foreground mt-2">Adventures we want to have together.</p>
        </div>
        <Button onClick={() => openDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Item
        </Button>
      </header>

      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentItem?.id ? 'Edit Item' : 'Add New Item'}</DialogTitle>
            <DialogDescription>Fill in the details for your new group goal.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveItem} className="space-y-4 py-4">
            <div>
              <Label htmlFor="title" className="text-right">Title</Label>
              <Input id="title" value={currentItem?.title || ''} onChange={(e) => setCurrentItem(prev => ({...prev, title: e.target.value}))} required className="col-span-3" />
            </div>
            <div>
              <Label htmlFor="description" className="text-right">Description</Label>
              <Textarea id="description" value={currentItem?.description || ''} onChange={(e) => setCurrentItem(prev => ({...prev, description: e.target.value}))} className="col-span-3" />
            </div>
            <div>
              <Label htmlFor="progress">Progress ({currentItem?.progress || 0}%)</Label>
              <Slider id="progress" defaultValue={[currentItem?.progress || 0]} max={100} step={1} onValueChange={(value) => setCurrentItem(prev => ({...prev, progress: value[0]}))} />
            </div>
            <DialogFooter>
                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {bucketList.map((item) => (
          <Card key={item.id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <Progress value={item.progress} className="w-full" />
              <p className="text-sm text-muted-foreground mt-2">{item.progress}% complete</p>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
              <Button variant="ghost" size="icon" onClick={() => openDialog(item)}>
                <Edit className="h-4 w-4" /><span className="sr-only">Edit</span>
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                <Trash2 className="h-4 w-4 text-destructive" /><span className="sr-only">Delete</span>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
