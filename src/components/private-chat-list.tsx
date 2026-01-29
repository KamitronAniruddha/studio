
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUserProfile, type UserProfile } from '@/contexts/user-profile-context';
import { useFollowers } from '@/hooks/use-followers';
import { useFollowing } from '@/hooks/use-following';
import { useFirestore } from '@/firebase/provider';
import { collection, query, where, documentId, onSnapshot } from 'firebase/firestore';
import { Card, CardContent } from './ui/card';
import { Loader2, MessageCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';

type MutualConnection = UserProfile & { id: string };

export function PrivateChatList() {
    const { profile: currentUser, loading: currentUserLoading } = useUserProfile();
    const firestore = useFirestore();
    const { followers, loading: followersLoading } = useFollowers(currentUser?.uid);
    const { following, loading: followingLoading } = useFollowing(currentUser?.uid);
    const [mutuals, setMutuals] = useState<MutualConnection[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (currentUserLoading || followersLoading || followingLoading) return;

        const mutualIds = following.filter(id => followers.includes(id));
        
        if (mutualIds.length === 0) {
            setMutuals([]);
            setLoading(false);
            return;
        }
        
        const usersRef = collection(firestore, 'users');
        const q = query(usersRef, where(documentId(), 'in', mutualIds), where("isDeleted", "!=", true));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const mutualsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MutualConnection));
            setMutuals(mutualsList);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching mutual connections:", error);
            setLoading(false);
        });

        return () => unsubscribe();

    }, [currentUser, firestore, followers, following, currentUserLoading, followersLoading, followingLoading]);

    const isDataLoading = loading || currentUserLoading || followersLoading || followingLoading;

    return (
        <>
            <div className="flex justify-end mb-4">
                 <Button asChild>
                    <Link href="/dashboard/social">
                        Find Connections
                    </Link>
                 </Button>
            </div>
            <Card>
                <CardContent className="p-2 md:p-4">
                    {isDataLoading && <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>}
                    
                    {!isDataLoading && mutuals.length === 0 && (
                        <div className="text-center py-16 text-muted-foreground">
                            <MessageCircle className="mx-auto h-12 w-12 mb-4" />
                            <h3 className="text-lg font-semibold">No private chats</h3>
                            <p className="text-sm mt-2">Find and follow users. If they follow you back, you can chat.</p>
                        </div>
                    )}

                    {!isDataLoading && mutuals.length > 0 && (
                        <div className="space-y-2">
                            {mutuals.map(user => (
                                <Link href={`/dashboard/messages/private/${user.id}`} key={user.id} className="block">
                                    <div className="flex items-center gap-4 p-3 rounded-lg transition-colors hover:bg-muted">
                                        <Avatar className="h-12 w-12 border">
                                            <AvatarImage src={user.photoURL ?? undefined} />
                                            <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 truncate">
                                            <h3 className="font-semibold">{user.displayName}</h3>
                                            <p className="text-sm text-muted-foreground">Chat with {user.displayName}</p>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </>
    );
}
