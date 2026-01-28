'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { KeyRound, Edit } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';

export function ProfileClient() {
    const { toast } = useToast();

    const handleFeatureDisabled = () => {
        toast({
            variant: 'destructive',
            title: 'Feature Not Implemented',
            description: 'Profile editing requires a backend which is not available.',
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
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Name</p>
                        <p className="text-lg font-semibold">NEET Aspirant</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Email</p>
                        <p className="text-lg font-semibold">user@example.com</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Class Level</p>
                        <p className="text-lg font-semibold">12</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Target Year</p>
                        <p className="text-lg font-semibold">{new Date().getFullYear() + 1}</p>
                    </div>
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
                     <p className="text-center text-muted-foreground pt-4">Login codes are not supported without a Firebase backend.</p>
                     <Button onClick={handleFeatureDisabled} className="w-full" variant="secondary">
                        Generate Code
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
