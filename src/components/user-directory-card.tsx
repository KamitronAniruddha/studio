
'use client';

import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { UserProfile } from '@/contexts/user-profile-context';
import { Button } from '@/components/ui/button';
import { Check, Loader2, UserPlus, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { useUserProfile } from '@/contexts/user-profile-context';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { doc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { getChatId } from '@/lib/chat';

interface UserDirectoryCardProps {
    user: UserProfile;
    currentUserConnections: string[];
}

export function UserDirectoryCard({ user, currentUserConnections }: UserDirectoryCardProps) {
    const { profile: currentUserProfile } = useUserProfile();
    const firestore = useFirestore();
    const { toast } = useToast();
    const router = useRouter();
    const [isUpdating, setIsUpdating] = useState(false);

    const isConnected = currentUserConnections.includes(user.uid);

    const handleConnect = async () => {
        if (!currentUserProfile) {
            toast({ variant: 'destructive', title: 'You must be logged in to add connections.' });
            return;
        }

        setIsUpdating(true);
        try {
            const batch = writeBatch(firestore);
            const timestamp = serverTimestamp();

            // Document in current user's subcollection
            const currentUserConnRef = doc(firestore, 'users', currentUserProfile.uid, 'connections', user.uid);
            batch.set(currentUserConnRef, { createdAt: timestamp });

            // Document in other user's subcollection
            const otherUserConnRef = doc(firestore, 'users', user.uid, 'connections', currentUserProfile.uid);
            batch.set(otherUserConnRef, { createdAt: timestamp });

            await batch.commit();

            toast({ title: 'Connection Added!', description: `You and ${user.displayName} are now connected.` });

        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: `Could not add connection: ${error.message}` });
        } finally {
            setIsUpdating(false);
        }
    };
    
    const handleChat = () => {
        if (!currentUserProfile) return;
        const chatId = getChatId(currentUserProfile.uid, user.uid);
        router.push(`/dashboard/chat/${chatId}`);
    };

    return (
        <Card className="flex flex-col items-center justify-center p-6 text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-card/50">
            <Avatar className="h-20 w-20 mb-4 border-4 border-primary/20">
                <AvatarImage src={user.photoURL ?? undefined} alt={user.displayName} />
                <AvatarFallback className="text-2xl">
                    {user.displayName?.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
            </Avatar>
            <h3 className="text-lg font-semibold truncate w-full">{user.displayName}</h3>
            <p className="text-sm text-muted-foreground mb-4">{user.exam} &bull; {user.targetYear}</p>
            
            <div className="w-full flex flex-col space-y-2">
                {isConnected ? (
                    <>
                        <Button className="w-full" disabled variant="secondary">
                            <Check className="mr-2 h-4 w-4" />
                            Connected
                        </Button>
                        <Button className="w-full" variant="outline" onClick={handleChat}>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Chat
                        </Button>
                    </>
                ) : (
                    <Button className="w-full" onClick={handleConnect} disabled={isUpdating}>
                        {isUpdating ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <UserPlus className="mr-2 h-4 w-4" />
                        )}
                        Add Connection
                    </Button>
                )}
            </div>
        </Card>
    );
}
