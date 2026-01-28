'use client';

import { KeyRound, Edit } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useUser } from '@/contexts/user-context';

export function ProfileClient() {
    const { toast } = useToast();
    const { user, isLoading } = useUser();

    const handleFeatureDisabled = () => {
        toast({
            variant: 'destructive',
            title: 'Feature Not Implemented',
            description: 'This feature is not yet available.',
        });
    };
    
    return (
        <div className="grid gap-8 md:grid-cols-2">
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
                                <p className="text-lg font-semibold">{user.name}</p>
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
                    <Button type="button" variant="outline" onClick={handleFeatureDisabled}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Profile
                    </Button>
                 </CardContent>
            </Card>
            <Card className="bg-card/50 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <KeyRound />
                        Quick Login Code
                    </CardTitle>
                    <CardDescription>
                        This feature has been disabled.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <p className="text-center text-muted-foreground pt-4">Login codes are not supported.</p>
                     <Button onClick={handleFeatureDisabled} className="w-full" variant="secondary">
                        Generate Code
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
