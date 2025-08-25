
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Profile } from '@/lib/types';
import { generateAboutMe } from '@/ai/flows/profile-generator';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Wand2, Loader2, KeyRound } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar } from '../ui/avatar';
import { useAuth } from '@/hooks/use-auth';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

const profileFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  age: z.coerce.number().min(1, 'Age is required'),
  address: z.string().min(1, 'Address is required'),
  contactInformation: z.string().min(1, 'Contact information is required'),
  socialMediaLinks: z.string().url('Please enter a valid URL').or(z.literal('')),
  interests: z.string().min(1, 'Interests are required. Please provide a comma-separated list.'),
  aboutMe: z.string().min(1, 'About Me is required'),
  avatar: z.string().optional(),
  availability: z.object(
    daysOfWeek.reduce((acc, day) => {
      acc[day] = z.boolean().default(false);
      return acc;
    }, {} as Record<typeof daysOfWeek[number], z.ZodBoolean>)
  ).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
  confirmPassword: z.string().optional(),
})
.refine(data => {
    // If one password field is filled, all must be filled
    if (data.newPassword || data.currentPassword || data.confirmPassword) {
        return !!data.newPassword && !!data.currentPassword && !!data.confirmPassword;
    }
    return true;
}, {
    message: "Please fill out all password fields.",
    path: ["currentPassword"], 
})
.refine(data => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
});


type ProfileFormValues = z.infer<typeof profileFormSchema>;

interface ProfileFormProps {
  profile: Profile;
  onSave: (data: Partial<Profile>) => void;
}

export function ProfileForm({ profile, onSave }: ProfileFormProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isGenerating, setGenerating] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>(profile.avatar);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      ...profile,
      availability: {
        ...daysOfWeek.reduce((acc, day) => ({ ...acc, [day]: false }), {}),
        ...(profile.availability || {}),
      },
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });
  
  const handleGenerateAboutMe = async () => {
    setGenerating(true);
    const formData = form.getValues();
    try {
      const result = await generateAboutMe({
        name: formData.name,
        age: formData.age,
        address: formData.address,
        contactInformation: formData.contactInformation,
        socialMediaLinks: formData.socialMediaLinks || '',
        interests: formData.interests,
        additionalInformation: '',
      });
      if (result.aboutMe) {
        form.setValue('aboutMe', result.aboutMe);
        toast({ title: "Success", description: "Generated 'About Me' text." });
      } else {
        throw new Error("AI did not return a blurb.");
      }
    } catch (error) {
      toast({ variant: 'destructive', title: "Error", description: "Could not generate text. Please try again." });
    } finally {
      setGenerating(false);
    }
  };

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        const result = reader.result?.toString() || '';
        setAvatarPreview(result);
        form.setValue('avatar', result, { shouldDirty: true });
      });
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const onSubmit = (data: ProfileFormValues) => {
    const { currentPassword, newPassword, ...profileData } = data;
    const updatedData: Partial<Profile> = { ...profile, ...profileData };

    if (newPassword && currentPassword) {
      if(user?.password !== currentPassword) {
        form.setError("currentPassword", { type: "manual", message: "Current password is not correct." });
        return;
      }
      updatedData.password = newPassword;
    }

    onSave(updatedData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-6">
                <div className="flex flex-col items-center gap-2">
                    <Avatar className="h-24 w-24 border-2 border-primary/20">
                      <img src={avatarPreview} alt="Avatar Preview" className="aspect-square h-full w-full rounded-full object-cover"/>
                    </Avatar>
                     <FormField
                      control={form.control}
                      name="avatar"
                      render={() => (
                        <FormItem>
                          <FormControl>
                            <Input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              id="avatar-upload"
                              onChange={onSelectFile}
                            />
                          </FormControl>
                          <FormLabel htmlFor="avatar-upload" className="cursor-pointer text-sm text-primary hover:underline">
                            Change Photo
                          </FormLabel>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
                    <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField control={form.control} name="age" render={({ field }) => ( <FormItem><FormLabel>Age</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField control={form.control} name="contactInformation" render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel>Email or Phone</FormLabel><FormControl><Input type="text" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField control={form.control} name="address" render={({ field }) => ( <FormItem className="md:col-span-2"><FormLabel>Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>About & Interests</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <FormField control={form.control} name="interests" render={({ field }) => ( <FormItem><FormLabel>Interests</FormLabel><FormControl><Input {...field} placeholder="e.g. Hiking, photography, coding" /></FormControl><FormDescription>Provide a comma-separated list of your interests.</FormDescription><FormMessage /></FormItem> )} />
            <FormField control={form.control} name="aboutMe" render={({ field }) => ( <FormItem>
              <div className="flex justify-between items-center"><FormLabel>About Me</FormLabel>
                <Button type="button" variant="ghost" size="sm" onClick={handleGenerateAboutMe} disabled={isGenerating}>
                  {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />} Generate with AI
                </Button>
              </div>
              <FormControl><Textarea rows={5} {...field} /></FormControl><FormMessage /></FormItem> )}
            />
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Online Presence & Availability</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <FormField
                    control={form.control}
                    name="socialMediaLinks"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Social Media</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="https://twitter.com/username" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormItem>
                    <div className="mb-4">
                        <FormLabel>Weekly Availability</FormLabel>
                        <FormDescription>Select the days you are generally free.</FormDescription>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4">
                        {daysOfWeek.map((day) => (
                            <FormField
                                key={day}
                                control={form.control}
                                name={`availability.${day}`}
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 justify-center">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                        <FormLabel className="font-normal cursor-pointer">
                                            {day}
                                        </FormLabel>
                                    </FormItem>
                                )}
                            />
                        ))}
                    </div>
                    <FormMessage />
                </FormItem>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>To change your password, fill out all three fields below. Otherwise, leave them blank.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField control={form.control} name="currentPassword" render={({ field }) => ( <FormItem><FormLabel>Current Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="newPassword" render={({ field }) => ( <FormItem><FormLabel>New Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="confirmPassword" render={({ field }) => ( <FormItem><FormLabel>Confirm New Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem> )} />
            </CardContent>
        </Card>

        <Button type="submit" size="lg" disabled={!form.formState.isDirty}>Save Changes</Button>
      </form>
    </Form>
  );
}
