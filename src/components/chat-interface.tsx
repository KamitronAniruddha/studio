
'use client';

import { useState, useEffect, useRef } from 'react';
import { useFirestore } from '@/firebase/provider';
import { useUserProfile, type UserProfile } from '@/contexts/user-profile-context';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc, setDoc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Send, ArrowLeft } from 'lucide-react';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface ChatMessage {
    id: string;
    senderId: string;
    text: string;
    createdAt: { toDate: () => Date };
}

export function ChatInterface({ chatId }: { chatId: string }) {
    const firestore = useFirestore();
    const { profile: currentUserProfile } = useUserProfile();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!chatId || !currentUserProfile) return;

        const uids = chatId.split('_');
        const otherUserId = uids.find(uid => uid !== currentUserProfile.uid);

        if (!otherUserId) {
            setLoading(false);
            return;
        }

        const fetchOtherUser = async () => {
            const userDocRef = doc(firestore, 'users', otherUserId);
            const userDocSnap = await getDoc(userDocRef);
            if (userDocSnap.exists()) {
                setOtherUser({ uid: userDocSnap.id, ...userDocSnap.data() } as UserProfile);
            }
        };

        fetchOtherUser();

        const messagesRef = collection(firestore, 'chats', chatId, 'messages');
        const q = query(messagesRef, orderBy('createdAt', 'asc'));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const msgs = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            } as ChatMessage));
            setMessages(msgs);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching messages:", error);
            setLoading(false);
        });

        return () => unsubscribe();

    }, [chatId, currentUserProfile, firestore]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !currentUserProfile) return;

        const text = newMessage.trim();
        setNewMessage('');

        const messagesRef = collection(firestore, 'chats', chatId, 'messages');
        const chatDocRef = doc(firestore, 'chats', chatId);

        try {
            await addDoc(messagesRef, {
                text,
                senderId: currentUserProfile.uid,
                createdAt: serverTimestamp(),
            });
            
            await setDoc(chatDocRef, {
                userIds: chatId.split('_'),
                lastMessage: text,
                lastMessageAt: serverTimestamp(),
            }, { merge: true });
        } catch (error) {
            console.error("Error sending message:", error);
            setNewMessage(text); // Re-set the input if sending failed
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
    if (!otherUser) {
        return <div className="flex justify-center items-center h-full">Could not load chat partner's data.</div>;
    }

    return (
        <Card className="w-full h-full flex flex-col bg-card/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center border-b p-4">
                <Button variant="ghost" size="icon" className="mr-2 md:mr-4" asChild>
                    <Link href="/dashboard/chat">
                        <ArrowLeft />
                        <span className="sr-only">Back to chats</span>
                    </Link>
                </Button>
                <Avatar className="h-10 w-10">
                    <AvatarImage src={otherUser.photoURL ?? undefined} />
                    <AvatarFallback>{otherUser.displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="ml-4">
                    <h2 className="font-semibold text-lg">{otherUser.displayName}</h2>
                    <p className="text-sm text-muted-foreground">{otherUser.exam}</p>
                </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={cn('flex items-end gap-2', msg.senderId === currentUserProfile?.uid ? 'justify-end' : 'justify-start')}
                    >
                        {msg.senderId !== currentUserProfile?.uid && (
                            <Avatar className="h-8 w-8 self-end">
                                <AvatarImage src={otherUser.photoURL ?? undefined} />
                                <AvatarFallback>{otherUser.displayName.charAt(0)}</AvatarFallback>
                            </Avatar>
                        )}
                        <div className={cn(
                            'max-w-xs md:max-w-md lg:max-w-lg rounded-xl px-4 py-2 break-words',
                            msg.senderId === currentUserProfile?.uid
                                ? 'bg-primary text-primary-foreground rounded-br-none'
                                : 'bg-muted rounded-bl-none'
                        )}>
                            <p>{msg.text}</p>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </CardContent>
            <CardFooter className="p-4 border-t bg-background/50">
                <form onSubmit={handleSendMessage} className="w-full flex items-center gap-2">
                    <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        autoComplete="off"
                    />
                    <Button type="submit" size="icon" disabled={!newMessage.trim()}>
                        <Send />
                        <span className="sr-only">Send message</span>
                    </Button>
                </form>
            </CardFooter>
        </Card>
    );
}
