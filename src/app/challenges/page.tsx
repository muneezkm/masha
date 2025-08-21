'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { suggestChallenge } from '@/ai/flows/suggest-challenge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2, Lightbulb } from 'lucide-react';

const challengeFormSchema = z.object({
  groupDescription: z.string().min(10, 'Please describe your group in a bit more detail.'),
  pastChallenges: z.string().optional(),
});

type ChallengeFormValues = z.infer<typeof challengeFormSchema>;

export default function ChallengesPage() {
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<ChallengeFormValues>({
    resolver: zodResolver(challengeFormSchema),
    defaultValues: {
      groupDescription: 'A group of 8 friends in their late 20s who enjoy a mix of outdoor activities, board games, and trying new food.',
      pastChallenges: 'Escape room, cooking competition, 24-hour video game marathon.'
    }
  });

  const onSubmit = async (data: ChallengeFormValues) => {
    setIsLoading(true);
    setSuggestion(null);
    try {
      const result = await suggestChallenge(data);
      if(result.challengeSuggestion) {
        setSuggestion(result.challengeSuggestion);
      } else {
         throw new Error("AI did not return a suggestion.");
      }
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to get a challenge suggestion. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-4xl font-headline text-primary">AI Challenge Suggester</h1>
        <p className="text-lg text-muted-foreground mt-2">Let our AI chef up a new, fun challenge for the group!</p>
      </header>
      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Tell us about your group</CardTitle>
            <CardDescription>The more details, the better the suggestion.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="groupDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Group Description</FormLabel>
                      <FormControl>
                        <Textarea rows={4} placeholder="e.g., We're a mix of artists and techies who love hiking..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="pastChallenges"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Past Challenges (Optional)</FormLabel>
                      <FormControl>
                        <Textarea rows={3} placeholder="e.g., chili cook-off, built a website in a weekend..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                  Suggest a Challenge
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        <div className="flex items-center justify-center">
            {isLoading && (
                 <Card className="w-full h-full flex flex-col items-center justify-center bg-muted/50">
                    <Loader2 className="h-16 w-16 text-primary animate-spin" />
                    <p className="mt-4 text-muted-foreground">Thinking of something fun...</p>
                </Card>
            )}
            {!isLoading && suggestion && (
                <Card className="w-full h-full flex flex-col items-center justify-center bg-primary/10 border-primary/20 shadow-lg">
                    <CardHeader className="items-center text-center">
                        <Lightbulb className="h-12 w-12 text-accent" />
                        <CardTitle className="text-2xl font-headline text-primary">New Challenge Idea!</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-lg text-center text-foreground/80">{suggestion}</p>
                    </CardContent>
                </Card>
            )}
             {!isLoading && !suggestion && (
                <Card className="w-full h-full flex flex-col items-center justify-center bg-muted/50">
                    <p className="text-muted-foreground">Your suggestion will appear here.</p>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
