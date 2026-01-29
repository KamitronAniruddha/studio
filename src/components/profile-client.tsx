'use client';

import { KeySquare, Edit, Loader2, ShieldCheck, Camera } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useUser } from '@/firebase/auth/use-user';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState, useEffect, useRef } from 'react';
import { updateProfile } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore, useStorage } from '@/firebase/provider';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface UserProfile {
    displayName: string;
    email: string;
    classLevel: string;
    targetYear: number;
    photoURL: string | null;
}

const profileFormSchema = z.object({
  displayName: z.string().min(1, { message: 'Name is required.' }),
  classLevel: z.string({required_error: "Class level is required."}),
  targetYear: z.coerce.number().min(new Date().getFullYear(), {message: "Target year cannot be in the past."}),
});


export function ProfileClient() {
    const { toast } = useToast();
    const { user, loading: isUserLoading } = useUser();
    const auth = useAuth();
    const firestore = useFirestore();
    const storage = useStorage();
    const router = useRouter();

    const [profileData, setProfileData] = useState<UserProfile | null>(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 10 }, (_, i) => currentYear + i);

    const form = useForm<z.infer<typeof profileFormSchema>>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
          displayName: '',
          classLevel: '12',
          targetYear: new Date().getFullYear() + 1,
        },
      });

    useEffect(() => {
        if (!user) {
            if (!isUserLoading) {
                setIsLoadingProfile(false);
            }
            return;
        };

        const fetchProfile = async () => {
            setIsLoadingProfile(true);
            if (!user) return;
            const docRef = doc(firestore, 'users', user.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                const profile: UserProfile = {
                    displayName: user.displayName || 'Student',
                    email: user.email || '',
                    photoURL: user.photoURL || null,
                    classLevel: String(data.classLevel || '12'),
                    targetYear: data.targetYear || new Date().getFullYear() + 1
                };
                setProfileData(profile);
                form.reset({
                    displayName: profile.displayName,
                    classLevel: profile.classLevel,
                    targetYear: profile.targetYear,
                });
            } else {
                // Doc doesn't exist, create it with default values
                const defaultProfile: UserProfile = {
                    displayName: user.displayName || 'Student',
                    email: user.email || '',
                    photoURL: user.photoURL || null,
                    classLevel: '12',
                    targetYear: new Date().getFullYear() + 1,
                };
                await setDoc(docRef, { 
                    displayName: defaultProfile.displayName,
                    email: defaultProfile.email,
                    classLevel: defaultProfile.classLevel,
                    targetYear: defaultProfile.targetYear,
                    createdAt: serverTimestamp() 
                });
                setProfileData(defaultProfile);
                form.reset({
                    displayName: defaultProfile.displayName,
                    classLevel: defaultProfile.classLevel,
                    targetYear: defaultProfile.targetYear,
                });
            }
            setIsLoadingProfile(false);
        };

        fetchProfile();
    }, [user, isUserLoading, firestore, form]);
  
    async function onSubmit(values: z.infer<typeof profileFormSchema>) {
        if (!auth.currentUser) {
            toast({
                variant: "destructive",
                title: "Not Authenticated",
                description: "You must be logged in to update your profile.",
            });
            return;
        }

        const currentUser = auth.currentUser;
        setIsUpdating(true);
        try {
            // Update auth profile (for display name)
            if (currentUser.displayName !== values.displayName) {
                await updateProfile(currentUser, {
                    displayName: values.displayName,
                });
            }
            
            // Update firestore document
            const userDocRef = doc(firestore, 'users', currentUser.uid);
            await setDoc(userDocRef, { 
                displayName: values.displayName,
                classLevel: values.classLevel,
                targetYear: values.targetYear
             }, { merge: true });
            
            await currentUser.reload();
            
            // update local state
            setProfileData(prev => prev ? ({...prev, ...values}) : null);
            
            router.refresh();

            toast({
                title: "Profile Updated",
                description: "Your details have been successfully updated.",
            });
            setIsDialogOpen(false);
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Update Failed",
                description: error.message || "An unexpected error occurred.",
            });
        } finally {
            setIsUpdating(false);
        }
    }
    
    const handleFeatureDisabled = () => {
        toast({
            variant: 'destructive',
            title: 'Feature Not Implemented',
            description: 'This feature is not yet available.',
        });
    };
    
    const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!event.target.files || event.target.files.length === 0) {
            return;
        }
        if (!auth.currentUser) {
            toast({ variant: 'destructive', title: 'Not authenticated' });
            return;
        }
    
        const file = event.target.files[0];
        const currentUser = auth.currentUser;
        setIsUploading(true);
    
        try {
            const filePath = `profile-pictures/${currentUser.uid}/${file.name}`;
            const storageRef = ref(storage, filePath);
            const uploadResult = await uploadBytes(storageRef, file);
            const photoURL = await getDownloadURL(uploadResult.ref);
    
            await updateProfile(currentUser, { photoURL });
    
            const userDocRef = doc(firestore, 'users', currentUser.uid);
            await setDoc(userDocRef, { photoURL }, { merge: true });
    
            await currentUser.reload();
    
            setProfileData(prev => prev ? { ...prev, photoURL } : null);
            
            router.refresh();
    
            toast({ title: 'Profile picture updated!' });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Upload Failed',
                description: error.message || 'An error occurred during upload.',
            });
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const isLoading = isUserLoading || isLoadingProfile;
    
    return (
        <div className="grid gap-8 lg:grid-cols-2">
            <Card className="bg-card/50 backdrop-blur-sm flex flex-col">
                <CardHeader>
                    <CardTitle>User Details</CardTitle>
                    <CardDescription>Your personal information.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 flex-grow">
                   {isLoading ? (
                        <div className="space-y-6 pt-2">
                            <div className="flex justify-center py-4">
                                <Skeleton className="h-24 w-24 rounded-full" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-1/4" />
                                <Skeleton className="h-6 w-3/4" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-1/4" />
                                <Skeleton className="h-6 w-full" />
                            </div>
                             <div className="space-y-2">
                                <Skeleton className="h-4 w-1/4" />
                                <Skeleton className="h-6 w-1/2" />
                            </div>
                              <div className="space-y-2">
                                <Skeleton className="h-4 w-1/4" />
                                <Skeleton className="h-6 w-1/3" />
                            </div>
                        </div>
                    ) : profileData ? (
                        <>
                            <div className="flex justify-center py-4">
                                <div className="relative">
                                    <Avatar className="h-24 w-24 border-4 border-primary/20">
                                        <AvatarImage src={profileData.photoURL ?? undefined} alt={profileData.displayName} />
                                        <AvatarFallback className="text-3xl">
                                            {profileData.displayName?.charAt(0).toUpperCase() ?? 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handlePhotoUpload}
                                        className="hidden"
                                        accept="image/png, image/jpeg"
                                        disabled={isUploading}
                                    />
                                    <Button
                                        size="icon"
                                        variant="outline"
                                        className="absolute bottom-0 right-0 rounded-full bg-background"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploading}
                                        aria-label="Upload profile picture"
                                    >
                                        {isUploading ? <Loader2 className="animate-spin" /> : <Camera className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Name</p>
                                <p className="text-lg font-semibold">{profileData.displayName}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Email</p>
                                <p className="text-lg font-semibold">{profileData.email}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Class Level</p>
                                <p className="text-lg font-semibold">{profileData.classLevel}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Target Year</p>
                                <p className="text-lg font-semibold">{profileData.targetYear}</p>
                            </div>
                        </>
                    ) : (
                         <div className="text-center text-muted-foreground py-10">
                            Could not load user profile. Please try logging in again.
                        </div>
                    )
                   }
                </CardContent>
                 <CardContent className="flex justify-end">
                    <Dialog open={isDialogOpen} onOpenChange={(open) => {
                        if (open && profileData) {
                            form.reset({
                                displayName: profileData.displayName,
                                classLevel: profileData.classLevel,
                                targetYear: profileData.targetYear,
                            });
                        }
                        setIsDialogOpen(open);
                    }}>
                        <DialogTrigger asChild>
                            <Button type="button" variant="outline" disabled={!profileData}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Profile
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Edit profile</DialogTitle>
                                <DialogDescription>
                                    Make changes to your profile here. Click save when you're done.
                                </DialogDescription>
                            </DialogHeader>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
                                    <FormField
                                        control={form.control}
                                        name="displayName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Full Name</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Your Name" {...field} disabled={isUpdating} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={form.control}
                                        name="classLevel"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Class Level</FormLabel>
                                                <Select onValueChange={field.onChange} value={field.value} disabled={isUpdating}>
                                                    <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select a class" />
                                                    </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="11">11</SelectItem>
                                                        <SelectItem value="12">12</SelectItem>
                                                        <SelectItem value="Dropper">Dropper</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={form.control}
                                        name="targetYear"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Target Year</FormLabel>
                                                <Select onValueChange={(value) => field.onChange(Number(value))} value={String(field.value)} disabled={isUpdating}>
                                                    <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select a year" />
                                                    </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                    {years.map((year) => (
                                                        <SelectItem key={year} value={String(year)}>
                                                        {year}
                                                        </SelectItem>
                                                    ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <DialogFooter>
                                        <Button type="submit" disabled={isUpdating}>
                                            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            Save changes
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </Form>
                        </DialogContent>
                    </Dialog>
                 </CardContent>
            </Card>
            <div className="space-y-8">
                <Card className="bg-card/50 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <KeySquare />
                            Quick Login Code
                        </CardTitle>
                        <CardDescription>
                            Generate a temporary code to log in on another device. This feature is temporarily disabled.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-center">
                        <p className="text-muted-foreground pt-4">Click the button to generate a new code.</p>
                        <Button onClick={handleFeatureDisabled} className="w-full" disabled>
                            Generate Code
                        </Button>
                    </CardContent>
                </Card>
                <Card className="bg-card/50 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShieldCheck />
                            Permanent Login Code
                        </CardTitle>
                        <CardDescription>
                            Set a 6-digit code for password-less login anytime. This feature is temporarily disabled.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="permanent-code">Your 6-Digit Code</Label>
                                <Input
                                    id="permanent-code"
                                    type="text"
                                    maxLength={6}
                                    placeholder="123456"
                                    disabled
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled>
                                Save Permanent Code
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
