
'use client';

import React, { useState } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';
import type { Profile } from '@/lib/types';
import { initialProfiles } from '@/lib/data';
import { smartDatePlanner } from '@/ai/flows/date-planner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Wand2, CalendarDays, CheckCircle2, XCircle, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function PlannerPage() {
  const [profiles] = useLocalStorage<Profile[]>('profiles', initialProfiles);
  const [constraints, setConstraints] = useState('');
  const [numSuggestions, setNumSuggestions] = useState(3);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<{ suggestedDates: string[], reasoning: string } | null>(null);
  const { toast } = useToast();

  const handleSuggestDates = async () => {
    setIsLoading(true);
    setSuggestion(null);

    const availabilityData = profiles.map(p => {
      const availableDays = Object.entries(p.availability || {})
        .filter(([, available]) => available)
        .map(([day]) => day)
        .join(', ');
      return `${p.name}: ${availableDays || 'Unavailable'}`;
    }).join('; ');

    try {
      const result = await smartDatePlanner({
        availabilityData,
        numSuggestions,
        additionalConstraints: constraints,
      });

      if (result && result.suggestedDates.length > 0) {
        setSuggestion(result);
      } else {
        toast({ variant: 'destructive', title: 'No Dates Found', description: 'Could not find any suitable dates based on the provided availability.' });
      }
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to get suggestions. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-4xl font-headline text-primary">Smart Date Planner</h1>
        <p className="text-lg text-muted-foreground mt-2">Find the perfect time for our next hangout.</p>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Group Availability</CardTitle>
              <CardDescription>Here's a look at everyone's weekly availability. To update, edit your profile.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <div className="grid grid-cols-8 gap-px bg-border border rounded-lg" style={{minWidth: '600px'}}>
                  {/* Header */}
                  <div className="p-2 font-semibold"></div>
                  {daysOfWeek.map(day => <div key={day} className="p-2 font-semibold bg-card text-center">{day.substring(0,3)}</div>)}
                  {/* Rows */}
                  {profiles.map(profile => (
                    <React.Fragment key={profile.id}>
                      <div className="p-2 font-semibold bg-card flex items-center">{profile.name}</div>
                      {daysOfWeek.map(day => (
                        <div key={`${profile.id}-${day}`} className="p-2 bg-card flex items-center justify-center">
                          {profile.availability?.[day] ? 
                            <CheckCircle2 className="h-5 w-5 text-primary" /> : 
                            <XCircle className="h-5 w-5 text-muted-foreground/50" />}
                        </div>
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Get Suggestions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="constraints">Additional Constraints (Optional)</Label>
                <Textarea 
                  id="constraints"
                  value={constraints}
                  onChange={e => setConstraints(e.target.value)}
                  placeholder="e.g., Evenings only, must be a weekend."
                />
              </div>
              <Button onClick={handleSuggestDates} disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                Find Best Dates
              </Button>
            </CardContent>
          </Card>
          
          {suggestion && (
            <Card className="bg-primary/10 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><CalendarDays className="h-6 w-6 text-accent"/> Suggested Dates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {suggestion.suggestedDates.map((date, index) => (
                    <li key={index} className="font-semibold text-lg text-primary p-2 bg-background rounded-md">{date}</li>
                  ))}
                </ul>
                <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle className="font-headline">AI Reasoning</AlertTitle>
                    <AlertDescription>{suggestion.reasoning}</AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
