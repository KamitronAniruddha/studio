
'use client';

import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase/provider';
import { useUserProfile, type UserProfile } from '@/contexts/user-profile-context';
import { collection, query, onSnapshot, doc, getDoc, setDoc, deleteDoc, writeBatch, serverTimestamp, where } from 'firebase/firestore';
import { useFollowing } from '@/hooks/use-following';
import { useFollowers } from '@/hooks/use-followers';
import { Skeleton } from './ui/skeleton';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Button } from './ui/button';
import { Loader2, MessageCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from './ui/badge';
import { Input } from './ui/input';

type UserWithId = UserProfile & { id: string };

function UserCard({ user, currentUser, following, followers }: { user: UserWithId; currentUser: UserProfile; following: string[]; followers: string[]; }) {
    const firestore = useFirestore();
    const router = useRouter();
    const [isProcessing, setIsProcessing] = useState(false);

    const isFollowing = following.includes(user.id);
    const isFollower = followers.includes(user.id);
    const isMutual = isFollowing && isFollower;

    const handleFollow = async () => {
        setIsProcessing(true);
        try {
            const batch = writeBatch(firestore);
            // Add user.id to currentUser's following list
            const followingRef = doc(firestore, `users/${currentUser.uid}/following/${user.id}`);
            batch.set(followingRef, { createdAt: serverTimestamp() });
            // Add currentUser.id to user's followers list
            const followerRef = doc(firestore, `users/${user.id}/followers/${currentUser.uid}`);
            batch.set(followerRef, { createdAt: serverTimestamp() });
            await batch.commit();
        } catch (error) {
            console.error("Failed to follow user:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleUnfollow = async () => {
        setIsProcessing(true);
        try {
            const batch = writeBatch(firestore);
            // Remove user.id from currentUser's following list
            const followingRef = doc(firestore, `users/${currentUser.uid}/following/${user.id}`);
            batch.delete(followingRef);
            // Remove currentUser.id from user's followers list
            const followerRef = doc(firestore, `users/${user.id}/followers/${currentUser.uid}`);
            batch.delete(followerRef);
            await batch.commit();
        } catch (error) {
            console.error("Failed to unfollow user:", error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleMessage = async () => {
        // Logic to start a chat.
        // It will navigate to the private chat page.
        // The chat page itself will handle creating the chat document if it doesn't exist.
        router.push(`/dashboard/messages/private/${user.id}`);
    };

    const renderButton = () => {
        if (isProcessing) {
            return <Button disabled className="w-28"><Loader2 className="animate-spin" /></Button>;
        }
        if (isMutual) {
            return <Button onClick={handleMessage} className="w-28"><MessageCircle className="mr-2 h-4 w-4"/>Message</Button>;
        }
        if (isFollowing) {
            return <Button variant="secondary" onClick={handleUnfollow} className="w-28">Following</Button>;
        }
        if (isFollower) {
            return <Button onClick={handleFollow} className="w-28">Follow Back</Button>;
        }
        return <Button variant="outline" onClick={handleFollow} className="w-28">Follow</Button>;
    };

    return (
        <div className="flex items-center justify-between p-4 border rounded-lg bg-card/50">
            <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12">
                    <AvatarImage src={user.photoURL ?? undefined} />
                    <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-semibold">{user.displayName}</p>
                    <p className="text-sm text-muted-foreground">{user.exam} • {user.classLevel}</p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                 {user.isBanned && <Badge variant="destructive">Banned</Badge>}
                {renderButton()}
            </div>
        </div>
    );
}


export function UserDirectory() {
    const firestore = useFirestore();
    const { profile: currentUser, loading: currentUserLoading } = useUserProfile();
    const [users, setUsers] = useState<UserWithId[]>([]);
    const [loading, setLoading] = useState(true);
    const { following, loading: followingLoading } = useFollowing(currentUser?.uid);
    const { followers, loading: followersLoading } = useFollowers(currentUser?.uid);
    const [searchTerm, setSearchTerm] = useState('');
    
    useEffect(() => {
        const q = query(collection(firestore, 'users'), where("isDeleted", "!=", true));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const userList = snapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() } as UserWithId))
                .filter(user => user.id !== currentUser?.uid); // Exclude current user
            setUsers(userList);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching users:", error);
            setLoading(false);
        });
        return () => unsubscribe();
    }, [firestore, currentUser]);

    const filteredUsers = users.filter(user => 
        user.displayName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const isDataLoading = loading || currentUserLoading || followingLoading || followersLoading;

    if (isDataLoading || !currentUser) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
            </div>
        );
    }
    
    return (
        <div className="space-y-4">
            <Input 
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {filteredUsers.length > 0 ? (
                     filteredUsers.map(user => (
                        <UserCard key={user.id} user={user} currentUser={currentUser} following={following} followers={followers} />
                    ))
                ) : (
                    <p className="text-center text-muted-foreground pt-10">No users found.</p>
                )}
            </div>
        </div>
    );
}
