'use client';

import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { UserProfile } from '@/contexts/user-profile-context';
import { Button } from '@/components/ui/button';
import { Loader2, UserPlus, UserCheck, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { useUserProfile } from '@/contexts/user-profile-context';
import { useFirestore } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { doc, writeBatch, serverTimestamp, deleteDoc, setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { getChatId } from '@/lib/chat';

interface UserDirectoryCardProps {
    user: UserProfile;
    currentUserFollowing: string[];
    currentUserFollowers: string[];
}

export function UserDirectoryCard({ user, currentUserFollowing, currentUserFollowers }: UserDirectoryCardProps) {
    const { profile: currentUserProfile } = useUserProfile();
    const firestore = useFirestore();
    const { toast } = useToast();
    const router = useRouter();
    const [isUpdating, setIsUpdating] = useState(false);

    const amIFollowing = currentUserFollowing.includes(user.uid);
    const areTheyFollowing = currentUserFollowers.includes(user.uid);
    const isMutual = amIFollowing && areTheyFollowing;

    const handleFollow = async () => {
        if (!currentUserProfile) {
            toast({ variant: 'destructive', title: 'You must be logged in.' });
            return;
        }
        setIsUpdating(true);
        try {
            const batch = writeBatch(firestore);
            const timestamp = serverTimestamp();

            // 1. Add target user to my 'following' list
            const followingRef = doc(firestore, 'users', currentUserProfile.uid, 'following', user.uid);
            batch.set(followingRef, { createdAt: timestamp });

            // 2. Add me to target user's 'followers' list
            const followerRef = doc(firestore, 'users', user.uid, 'followers', currentUserProfile.uid);
            batch.set(followerRef, { createdAt: timestamp });

            await batch.commit();
            toast({ title: `You are now following ${user.displayName}.` });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: `Could not follow user: ${error.message}` });
        } finally {
            setIsUpdating(false);
        }
    };
    
    const handleUnfollow = async () => {
        if (!currentUserProfile) {
            toast({ variant: 'destructive', title: 'You must be logged in.' });
            return;
        }
        setIsUpdating(true);
        try {
            const batch = writeBatch(firestore);

            // 1. Remove target user from my 'following' list
            const followingRef = doc(firestore, 'users', currentUserProfile.uid, 'following', user.uid);
            batch.delete(followingRef);

            // 2. Remove me from target user's 'followers' list
            const followerRef = doc(firestore, 'users', user.uid, 'followers', currentUserProfile.uid);
            batch.delete(followerRef);

            await batch.commit();
            toast({ title: `You have unfollowed ${user.displayName}.`, variant: 'default' });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: `Could not unfollow user: ${error.message}` });
        } finally {
            setIsUpdating(false);
        }
    };
    
    const handleChat = async () => {
        if (!currentUserProfile) return;
        setIsUpdating(true);
        const chatId = getChatId(currentUserProfile.uid, user.uid);
        const chatDocRef = doc(firestore, 'chats', chatId);

        try {
            // Use setDoc with merge to create the doc if it doesn't exist,
            // or do nothing if it already does. This ensures the security rule for reading messages will pass.
            await setDoc(chatDocRef, {
                userIds: [currentUserProfile.uid, user.uid].sort()
            }, { merge: true });
            
            router.push(`/dashboard/chat/${chatId}`);
        } catch (error: any) {
            console.error("Error starting chat: ", error);
            toast({
                variant: 'destructive',
                title: 'Could not start chat',
                description: 'An unexpected error occurred. Please check your connection and try again.'
            });
        } finally {
            // No need to set isUpdating to false if navigating away
        }
    };
    
    const renderButton = () => {
        if (isUpdating) {
            return <Button className="w-full" disabled><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait</Button>;
        }
        if (isMutual) {
            return <Button className="w-full" onClick={handleChat}><MessageSquare className="mr-2 h-4 w-4" /> Message</Button>;
        }
        if (amIFollowing) {
            return <Button className="w-full" variant="secondary" onClick={handleUnfollow}><UserCheck className="mr-2 h-4 w-4" /> Following</Button>;
        }
        if (areTheyFollowing) {
            return <Button className="w-full" onClick={handleFollow}><UserPlus className="mr-2 h-4 w-4" /> Follow Back</Button>;
        }
        return <Button className="w-full" variant="outline" onClick={handleFollow}><UserPlus className="mr-2 h-4 w-4" /> Follow</Button>;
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
            
            <div className="w-full mt-auto">
                {renderButton()}
                 {amIFollowing && !isMutual && (
                     <Button className="w-full mt-2" variant="ghost" size="sm" onClick={handleUnfollow}>Unfollow</Button>
                 )}
            </div>
        </Card>
    );
}
