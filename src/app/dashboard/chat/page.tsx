
'use client';
import { useFirestore } from "@/firebase/provider";
import { useUserProfile } from "@/contexts/user-profile-context";
import { collection, query, where, onSnapshot, orderBy, doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Loader2, MessageSquare } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Chat {
    id: string;
    userIds: string[];
    lastMessage?: string;
    lastMessageAt?: { toDate: () => Date };
}

interface ChatWithUser extends Chat {
    otherUser: {
        uid: string;
        displayName: string;
        photoURL: string | null;
    } | null;
}

export default function ChatsPage() {
    const firestore = useFirestore();
    const { profile: currentUserProfile } = useUserProfile();
    const [chats, setChats] = useState<ChatWithUser[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!currentUserProfile) {
            setLoading(false);
            return;
        }

        const chatsRef = collection(firestore, 'chats');
        const q = query(
            chatsRef,
            where('userIds', 'array-contains', currentUserProfile.uid),
            orderBy('lastMessageAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, async (querySnapshot) => {
            const chatList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Chat));
            
            const chatsWithUsers: ChatWithUser[] = await Promise.all(
                chatList.map(async (chat) => {
                    const otherUserId = chat.userIds.find(uid => uid !== currentUserProfile.uid);
                    if (!otherUserId) {
                        return { ...chat, otherUser: null };
                    }
                    const userDocRef = doc(firestore, 'users', otherUserId);
                    const docSnap = await getDoc(userDocRef);
                    const otherUser = docSnap.exists() ? { uid: docSnap.id, ...docSnap.data() } : null;
                    return { ...chat, otherUser: otherUser as any };
                })
            );

            setChats(chatsWithUsers);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching chats: ", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [currentUserProfile, firestore]);

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Chats</h1>
                <p className="text-muted-foreground">
                    Your recent conversations.
                </p>
            </div>
            <Card>
                <CardContent className="p-2 md:p-4">
                    {loading && <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>}
                    
                    {!loading && chats.length === 0 && (
                        <div className="text-center py-16 text-muted-foreground">
                             <MessageSquare className="mx-auto h-12 w-12 mb-4" />
                            <h3 className="text-lg font-semibold">No active chats</h3>
                            <p className="text-sm mt-2">Find friends in the Social tab to start a conversation.</p>
                             <Button asChild variant="link" className="mt-4">
                                <Link href="/dashboard/social">Find Friends</Link>
                            </Button>
                        </div>
                    )}

                    {!loading && chats.length > 0 && (
                        <div className="space-y-2">
                            {chats.map(chat => (
                                chat.otherUser && (
                                    <Link href={`/dashboard/chat/${chat.id}`} key={chat.id} className="block">
                                        <div className="flex items-center gap-4 p-3 rounded-lg transition-colors hover:bg-muted">
                                            <Avatar className="h-12 w-12 border">
                                                <AvatarImage src={chat.otherUser.photoURL ?? undefined} />
                                                <AvatarFallback>{chat.otherUser.displayName.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 truncate">
                                                <div className="flex justify-between items-center">
                                                    <h3 className="font-semibold">{chat.otherUser.displayName}</h3>
                                                    {chat.lastMessageAt && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {formatDistanceToNow(chat.lastMessageAt.toDate(), { addSuffix: true })}
                                                        </p>
                                                    )}
                                                </div>
                                                <p className="text-sm text-muted-foreground truncate">{chat.lastMessage}</p>
                                            </div>
                                        </div>
                                    </Link>
                                )
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
