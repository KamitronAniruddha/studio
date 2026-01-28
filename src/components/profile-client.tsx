'use client';

import { KeySquare, Edit, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useUser } from '@/contexts/user-context';
import { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

export function ProfileClient() {
    const { toast } = useToast();
    const { user, isLoading } = useUser();
    const [loginCode, setLoginCode] = useState<{ code: string; expires: string } | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [expiresIn, setExpiresIn] = useState('');
    const [permanentCode, setPermanentCode] = useState('');
    const [isSavingCode, setIsSavingCode] = useState(false);

    useEffect(() => {
        if (!loginCode) return;

        const interval = setInterval(() => {
            const now = new Date().getTime();
            const expiry = new Date(loginCode.expires).getTime();
            const distance = expiry - now;

            if (distance < 0) {
                clearInterval(interval);
                setExpiresIn('Expired');
                setLoginCode(null); // Clear the expired code
                return;
            }

            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            setExpiresIn(`${minutes}m ${seconds}s`);
        }, 1000);

        return () => clearInterval(interval);
    }, [loginCode]);


    const handleGenerateCode = async () => {
        setIsGenerating(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/auth/generate-code', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Failed to generate code');
            }
            setLoginCode({ code: data.code, expires: data.expires });
            toast({
                title: 'Code Generated!',
                description: 'This code will expire in 5 minutes.',
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: error.message || 'Could not generate a login code.',
            });
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleSetPermanentCode = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!/^\d{6}$/.test(permanentCode)) {
            toast({
                variant: 'destructive',
                title: 'Invalid Code',
                description: 'Your permanent code must be exactly 6 digits.',
            });
            return;
        }
        setIsSavingCode(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/user/set-permanent-code', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ code: permanentCode }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Failed to set permanent code.');
            }
            toast({
                title: 'Code Saved!',
                description: 'Your new permanent login code is active.',
            });
            setPermanentCode('');
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: error.message || 'Could not save your permanent code.',
            });
        } finally {
            setIsSavingCode(false);
        }
    };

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
            <div className="space-y-8">
                <Card className="bg-card/50 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <KeySquare />
                            Quick Login Code
                        </CardTitle>
                        <CardDescription>
                            Generate a temporary code to log in on another device.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-center">
                        {loginCode ? (
                            <div className="flex flex-col items-center gap-2 pt-4">
                                <p className="text-4xl font-bold tracking-widest font-mono text-primary">{loginCode.code}</p>
                                <p className="text-sm text-muted-foreground">Expires in: {expiresIn}</p>
                            </div>
                        ) : (
                            <p className="text-muted-foreground pt-4">Click the button to generate a new code.</p>
                        )}
                        <Button onClick={handleGenerateCode} className="w-full" disabled={isGenerating}>
                            {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
                            Set a 6-digit code for password-less login anytime.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSetPermanentCode} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="permanent-code">Your 6-Digit Code</Label>
                                <Input
                                    id="permanent-code"
                                    type="text"
                                    maxLength={6}
                                    placeholder="123456"
                                    value={permanentCode}
                                    onChange={(e) => setPermanentCode(e.target.value.replace(/\D/g, ''))}
                                    disabled={isSavingCode}
                                    className="text-center text-lg tracking-widest font-mono h-12"
                                    autoComplete="off"
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={isSavingCode || permanentCode.length !== 6}>
                                {isSavingCode && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Permanent Code
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
