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
import { useState, useRef } from 'react';
import { Wand2, Loader2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar } from '../ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import ReactCrop, { type Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';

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
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

interface ProfileFormProps {
  profile: Profile;
  onSave: (data: Profile) => void;
}

// Function to get cropped image data
function getCroppedImg(image: HTMLImageElement, crop: PixelCrop, fileName: string): Promise<string> {
  const canvas = document.createElement('canvas');
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return Promise.reject(new Error('Failed to get canvas context.'));
  }

  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = crop.width * pixelRatio;
  canvas.height = crop.height * pixelRatio;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    crop.width,
    crop.height
  );

  return new Promise((resolve) => {
    resolve(canvas.toDataURL('image/jpeg'));
  });
}


export function ProfileForm({ profile, onSave }: ProfileFormProps) {
  const { toast } = useToast();
  const [isGenerating, setGenerating] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>(profile.avatar);

  // Cropping state
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [isCropDialogOpen, setCropDialogOpen] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      ...profile,
      availability: {
        ...daysOfWeek.reduce((acc, day) => ({ ...acc, [day]: false }), {}),
        ...(profile.availability || {}),
      },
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
      setCrop(undefined); // Makes crop preview update between images.
      const reader = new FileReader();
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
      reader.readAsDataURL(e.target.files[0]);
      setCropDialogOpen(true);
    }
  };

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    imgRef.current = e.currentTarget;
    const { width, height } = e.currentTarget;
    const crop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1,
        width,
        height
      ),
      width,
      height
    );
    setCrop(crop);
  }

  const handleCropSave = async () => {
    if (completedCrop && imgRef.current) {
        const croppedImageUrl = await getCroppedImg(imgRef.current, completedCrop, 'newAvatar.jpeg');
        setAvatarPreview(croppedImageUrl);
        form.setValue('avatar', croppedImageUrl, { shouldDirty: true });
        setCropDialogOpen(false);
    }
  }

  const onSubmit = (data: ProfileFormValues) => {
    onSave({ ...profile, ...data });
  };

  return (
    <>
    <Dialog open={isCropDialogOpen} onOpenChange={setCropDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Crop your new photo</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center items-center">
            {imgSrc && (
              <ReactCrop
                crop={crop}
                onChange={(_, percentCrop) => setCrop(percentCrop)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={1}
                circularCrop
              >
                <img
                    ref={imgRef}
                    alt="Crop me"
                    src={imgSrc}
                    onLoad={onImageLoad}
                    style={{ maxHeight: '70vh' }}
                />
              </ReactCrop>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleCropSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
            <CardContent className="space-y-4">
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

        <Button type="submit" size="lg" disabled={!form.formState.isDirty}>Save Changes</Button>
      </form>
    </Form>
    </>
  );
}
