
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Ban } from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';
import { Button } from './ui/button';

interface BannedScreenProps {
    banExpiresAt: Date | null;
}

export function BannedScreen({ banExpiresAt }: BannedScreenProps) {
    const { signOut } = useUser();
    
    const expiryMessage = banExpiresAt 
        ? `Your access will be restored on ${banExpiresAt.toLocaleString()}.`
        : "This is a permanent ban.";

    return (
        <main className="flex min-h-screen w-full items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md text-center border-destructive shadow-2xl shadow-destructive/10">
                <CardHeader>
                    <div className="mx-auto bg-destructive/10 text-destructive p-4 rounded-full w-fit">
                        <Ban className="h-12 w-12" />
                    </div>
                    <CardTitle className="text-3xl mt-4">Account Suspended</CardTitle>
                    <CardDescription className="text-base">
                        Your account has been suspended by an administrator.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="bg-muted/50 p-4 rounded-md">
                        <p className="font-semibold">{expiryMessage}</p>
                    </div>
                    <p className="text-sm text-muted-foreground px-4">If you believe this is a mistake, please contact our support team.</p>
                    <Button onClick={() => signOut()} variant="outline" className="w-full text-lg py-6">
                        Log Out
                    </Button>
                </CardContent>
            </Card>
        </main>
    );
}
