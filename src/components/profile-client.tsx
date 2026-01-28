'use client';

import { useState, useTransition, useEffect } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc, getDoc, runTransaction } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, KeyRound, Copy, RefreshCw } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

type UserProfile = {
    name: string;
    email: string;
    loginCode?: string;
    classLevel: string;
    targetYear: number;
    dailyStudyGoal: string;
};

// Function to generate a random alphanumeric code
const generateCode = (length = 7) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

export function ProfileClient() {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isGenerating, startGenerating] = useTransition();

    const userDocRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userDocRef);

    // If profile doesn't exist for a logged-in user, create it.
    useEffect(() => {
        if (!isLoadingProfile && user && !userProfile && firestore && userDocRef) {
            const newProfileData = {
                id: user.uid,
                name: user.displayName || user.email?.split('@')[0] || 'NEET Aspirant',
                email: user.email,
                classLevel: '12',
                targetYear: new Date().getFullYear() + 1,
                dailyStudyGoal: '2 hours',
            };
            setDocumentNonBlocking(userDocRef, newProfileData, { merge: false });
            toast({
                title: 'Profile Initialized',
                description: "We've created your profile to get you started.",
            });
        }
    }, [isLoadingProfile, user, userProfile, firestore, userDocRef, toast]);


    const handleGenerateCode = () => {
        if (!user || !firestore || !userDocRef) return;

        startGenerating(async () => {
            let newCode = '';
            let isCodeUnique = false;
            let attempts = 0;

            // Loop to ensure the generated code is unique
            while (!isCodeUnique && attempts < 10) {
                newCode = generateCode();
                const codeDocRef = doc(firestore, 'loginCodes', newCode);
                const codeDoc = await getDoc(codeDocRef);
                if (!codeDoc.exists()) {
                    isCodeUnique = true;
                }
                attempts++;
            }

            if (!isCodeUnique) {
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Could not generate a unique code. Please try again later.',
                });
                return;
            }

            try {
                await runTransaction(firestore, async (transaction) => {
                    const userDoc = await transaction.get(userDocRef);
                     if (!userDoc.exists()) {
                        throw new Error("User profile does not exist yet. Please wait a moment and try again.");
                    }
                    const existingCode = userDoc.data()?.loginCode;

                    // 1. Delete the old code document if it exists
                    if (existingCode) {
                        const oldCodeDocRef = doc(firestore, 'loginCodes', existingCode);
                        transaction.delete(oldCodeDocRef);
                    }
                    
                    // 2. Create the new code document
                    const newCodeDocRef = doc(firestore, 'loginCodes', newCode);
                    transaction.set(newCodeDocRef, { userId: user.uid });

                    // 3. Update the user's profile with the new code
                    transaction.update(userDocRef, { loginCode: newCode });
                });

                toast({
                    title: 'New Login Code Generated!',
                    description: 'You can now use this code for quick logins.',
                });
            } catch (error: any) {
                console.error("Error in transaction for login code generation:", error);
                toast({
                    variant: 'destructive',
                    title: 'Transaction Error',
                    description: error.message || 'Could not update login code atomically. Please try again.',
                });
            }
        });
    };

    const copyToClipboard = () => {
        if (userProfile?.loginCode) {
            navigator.clipboard.writeText(userProfile.loginCode);
            toast({ title: 'Copied to clipboard!' });
        }
    };
    
    return (
        <div className="grid gap-8 md:grid-cols-2">
            <Card className="bg-card/50 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle>User Details</CardTitle>
                    <CardDescription>Your personal information.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isLoadingProfile || !userProfile ? (
                        <>
                            <Skeleton className="h-6 w-1/4 mb-2" />
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-6 w-1/4 mt-4 mb-2" />
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-6 w-1/4 mt-4 mb-2" />
                            <Skeleton className="h-8 w-1/2" />
                        </>
                    ) : (
                        <>
                            <div>
                                <Label className="text-sm font-medium">Name</Label>
                                <p className="text-lg font-semibold">{userProfile.name}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Email</Label>
                                <p className="text-lg font-semibold">{userProfile.email}</p>
                            </div>
                             <div>
                                <Label className="text-sm font-medium">Class Level</Label>
                                <p className="text-lg font-semibold">{userProfile.classLevel}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Target Year</Label>
                                <p className="text-lg font-semibold">{userProfile.targetYear}</p>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
            <Card className="bg-card/50 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <KeyRound />
                        Quick Login Code
                    </CardTitle>
                    <CardDescription>
                        Generate a unique code to log in without a password.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isLoadingProfile ? (
                        <Skeleton className="h-20 w-full" />
                    ) : userProfile?.loginCode ? (
                        <div className="space-y-2">
                            <Label htmlFor="login-code-display">Your unique login code is:</Label>
                            <div className="flex items-center gap-2">
                                <Input
                                    id="login-code-display"
                                    readOnly
                                    value={userProfile.loginCode}
                                    className="text-2xl font-mono tracking-widest text-center h-14 bg-background/50"
                                />
                                <Button variant="outline" size="icon" onClick={copyToClipboard} aria-label="Copy code">
                                    <Copy className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-center text-muted-foreground pt-4">You have not generated a login code yet.</p>
                    )}
                    <Button onClick={handleGenerateCode} disabled={isGenerating || isLoadingProfile || !userProfile} className="w-full">
                        {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <RefreshCw className="mr-2 h-5 w-5" />}
                        {isGenerating ? 'Generating...' : (userProfile?.loginCode ? 'Generate New Code' : 'Generate Code')}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
