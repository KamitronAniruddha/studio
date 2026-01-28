'use client';

import { useState, useTransition, useEffect } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking, errorEmitter, FirestorePermissionError } from '@/firebase';
import { doc, getDoc, runTransaction } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, KeyRound, Copy, RefreshCw, Edit } from 'lucide-react';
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
    const [isGeneratingCode, startGeneratingCode] = useTransition();
    const [isSaving, startSaving] = useTransition();

    const userDocRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userDocRef);

    // State for edit mode
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState('');
    const [classLevel, setClassLevel] = useState('');
    const [targetYear, setTargetYear] = useState<number>(new Date().getFullYear() + 1);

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

    // Populate form state when profile data loads or editing is cancelled
    useEffect(() => {
        if (userProfile) {
            setName(userProfile.name);
            setClassLevel(userProfile.classLevel);
            setTargetYear(userProfile.targetYear);
        }
    }, [userProfile]);

    const handleEditClick = () => {
        if(userProfile){
            setName(userProfile.name);
            setClassLevel(userProfile.classLevel);
            setTargetYear(userProfile.targetYear);
            setIsEditing(true);
        }
    };
    
    const handleCancelClick = () => {
        setIsEditing(false);
        // Reset state to original values from userProfile
        if (userProfile) {
            setName(userProfile.name);
            setClassLevel(userProfile.classLevel);
            setTargetYear(userProfile.targetYear);
        }
    };
    
    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!userDocRef) return;

        startSaving(() => {
            const updatedProfile = {
                name,
                classLevel,
                targetYear: Number(targetYear),
            };
            setDocumentNonBlocking(userDocRef, updatedProfile, { merge: true });
            toast({ title: 'Profile Updated Successfully!' });
            setIsEditing(false);
        });
    };

    const handleGenerateCode = () => {
        if (!user || !firestore || !userDocRef) return;

        startGeneratingCode(() => {
            const findUniqueCodeAndRunTransaction = (attempts = 0) => {
                if (attempts >= 10) {
                    toast({
                        variant: 'destructive',
                        title: 'Error',
                        description: 'Could not generate a unique code. Please try again later.',
                    });
                    return;
                }

                const newCode = generateCode();
                const codeDocRef = doc(firestore, 'loginCodes', newCode);

                getDoc(codeDocRef)
                    .then(codeDoc => {
                        if (codeDoc.exists()) {
                            // Code not unique, try again
                            findUniqueCodeAndRunTransaction(attempts + 1);
                        } else {
                            // Code is unique, run the transaction
                            runTransaction(firestore, async (transaction) => {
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
                            })
                            .then(() => {
                                toast({
                                    title: 'New Login Code Generated!',
                                    description: 'You can now use this code for quick logins.',
                                });
                            })
                            .catch((error: any) => {
                                // This catch block handles failures from the transaction itself.
                                errorEmitter.emit(
                                    'permission-error',
                                    new FirestorePermissionError({
                                        path: userDocRef.path, // Assume failure is on user doc
                                        operation: 'write', // Generic operation for transaction
                                        requestResourceData: { loginCode: newCode },
                                    })
                                );
                            });
                        }
                    })
                    .catch(error => {
                        // This catch block handles failures from getDoc on the loginCodes collection
                        errorEmitter.emit(
                            'permission-error',
                            new FirestorePermissionError({
                                path: codeDocRef.path,
                                operation: 'get',
                            })
                        );
                    });
            };

            findUniqueCodeAndRunTransaction();
        });
    };

    const copyToClipboard = () => {
        if (userProfile?.loginCode) {
            navigator.clipboard.writeText(userProfile.loginCode);
            toast({ title: 'Copied to clipboard!' });
        }
    };

    const targetYears = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() + i);
    
    return (
        <div className="grid gap-8 md:grid-cols-2">
            <Card className="bg-card/50 backdrop-blur-sm flex flex-col">
                <CardHeader>
                    <CardTitle>User Details</CardTitle>
                    <CardDescription>Your personal information.</CardDescription>
                </CardHeader>
                 <form onSubmit={handleSave} className="flex flex-col flex-grow">
                    <CardContent className="space-y-4 flex-grow">
                        {isLoadingProfile || !userProfile ? (
                            <>
                                <Skeleton className="h-6 w-1/4 mb-2" />
                                <Skeleton className="h-8 w-3/4" />
                                <Skeleton className="h-6 w-1/4 mt-4 mb-2" />
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-6 w-1/4 mt-4 mb-2" />
                                <Skeleton className="h-8 w-1/2" />
                            </>
                        ) : isEditing ? (
                             <>
                                <div>
                                    <Label htmlFor="email" className="text-sm font-medium text-muted-foreground">Email</Label>
                                    <p className="text-lg">{userProfile.email}</p>
                                </div>
                                <div>
                                    <Label htmlFor="name">Name</Label>
                                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} disabled={isSaving} />
                                </div>
                                <div>
                                    <Label htmlFor="classLevel">Class Level</Label>
                                    <Select value={classLevel} onValueChange={setClassLevel} disabled={isSaving}>
                                        <SelectTrigger id="classLevel">
                                            <SelectValue placeholder="Select class level" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="11">Class 11</SelectItem>
                                            <SelectItem value="12">Class 12</SelectItem>
                                            <SelectItem value="Dropper">Dropper</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="targetYear">Target Year</Label>
                                    <Select value={String(targetYear)} onValueChange={(val) => setTargetYear(Number(val))} disabled={isSaving}>
                                        <SelectTrigger id="targetYear">
                                            <SelectValue placeholder="Select target year" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {targetYears.map(year => (
                                                <SelectItem key={year} value={String(year)}>{year}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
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
                    {!isLoadingProfile && userProfile && (
                        <CardFooter className="justify-end gap-2">
                           {isEditing ? (
                                <>
                                    <Button type="button" variant="ghost" onClick={handleCancelClick} disabled={isSaving}>Cancel</Button>
                                    <Button type="submit" disabled={isSaving}>
                                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Save Changes
                                    </Button>
                                </>
                           ) : (
                                <Button type="button" variant="outline" onClick={handleEditClick}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Profile
                                </Button>
                           )}
                        </CardFooter>
                    )}
                 </form>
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
                    <Button onClick={handleGenerateCode} disabled={isGeneratingCode || isLoadingProfile || !userProfile} className="w-full">
                        {isGeneratingCode ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <RefreshCw className="mr-2 h-5 w-5" />}
                        {isGeneratingCode ? 'Generating...' : (userProfile?.loginCode ? 'Generate New Code' : 'Generate Code')}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
    
