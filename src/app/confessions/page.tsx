'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Confession } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { Send, MessageSquare } from 'lucide-react';

export default function ConfessionsPage() {
  const [confessions, setConfessions] = useLocalStorage<Confession[]>('confessions', []);
  const [newConfession, setNewConfession] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newConfession.trim().length < 10) {
      toast({ variant: 'destructive', title: 'Too short!', description: 'Your confession must be at least 10 characters long.' });
      return;
    }

    const confession: Confession = {
      id: Date.now(),
      text: newConfession.trim(),
      timestamp: new Date().toISOString(),
    };

    setConfessions(prev => [confession, ...prev]);
    setNewConfession('');
    toast({ title: 'Confession Submitted', description: 'Your secret is safe with us... for now.' });
  };

  return (
    <div className="max-w-3xl mx-auto">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-headline text-primary">Anonymous Confession Box</h1>
        <p className="text-lg text-muted-foreground mt-2">Get it off your chest. No names, no judgment.</p>
      </header>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Spill the beans...</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              value={newConfession}
              onChange={(e) => setNewConfession(e.target.value)}
              placeholder="I confess that I'm the one who finished the ice cream..."
              rows={4}
            />
            <Button type="submit" disabled={!newConfession.trim()}>
              <Send className="mr-2 h-4 w-4" /> Submit Anonymously
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <div className="space-y-4">
        <h2 className="text-2xl font-headline text-center">The Wall of Secrets</h2>
        {confessions.length === 0 ? (
          <p className="text-center text-muted-foreground">The wall is clean... for now.</p>
        ) : (
          confessions.map(confession => (
            <Card key={confession.id} className="bg-card/80">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <MessageSquare className="h-5 w-5 mt-1 text-muted-foreground shrink-0"/>
                  <div className="flex-grow">
                    <p className="text-foreground/90">{confession.text}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Confessed on {format(parseISO(confession.timestamp), "MMMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
