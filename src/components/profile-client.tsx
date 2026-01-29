'use client';

import { KeySquare, Edit, Loader2, ShieldCheck } from 'lucide-react';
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
import { useState, useEffect } from 'react';
import { updateProfile } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/firebase/provider';


const profileFormSchema = z.object({
  displayName: z.string().min(1, { message: 'Name is required.' }),
});


export function ProfileClient() {
    const { toast } = useToast();
    const { user, loading: isLoading } = useUser();
    const auth = useAuth();
    const router = useRouter();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const form = useForm<z.infer<typeof profileFormSchema>>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
          displayName: '',
        },
      });
  
    // Reset form when user data is available
    useEffect(() => {
        if (user) {
            form.reset({
                displayName: user.displayName || '',
            });
        }
    }, [user, form]);
  
    async function onSubmit(values: z.infer<typeof profileFormSchema>) {
        if (!auth.currentUser) {
            toast({
                variant: "destructive",
                title: "Not Authenticated",
                description: "You must be logged in to update your profile.",
            });
            return;
        }

        setIsUpdating(true);
        try {
            await updateProfile(auth.currentUser, {
                displayName: values.displayName,
            });
            toast({
                title: "Profile Updated",
                description: "Your name has been successfully updated.",
            });
            setIsDialogOpen(false);
            router.refresh(); // Soft refresh to update UI with new user data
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
                    ) : user ? (
                        <>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Name</p>
                                <p className="text-lg font-semibold">{user.displayName}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Email</p>
                                <p className="text-lg font-semibold">{user.email}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Class Level</p>
                                <p className="text-lg font-semibold">12</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Target Year</p>
                                <p className="text-lg font-semibold">{new Date().getFullYear() + 1}</p>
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
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button type="button" variant="outline">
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
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 pt-4">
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
