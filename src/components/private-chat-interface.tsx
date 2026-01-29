'use client';

import { useState, useEffect, useRef } from 'react';
import { useFirestore } from '@/firebase/provider';
import { useUserProfile, type UserProfile } from '@/contexts/user-profile-context';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc, writeBatch } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Send, ArrowLeft } from 'lucide-react';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

interface PrivateChatMessage {
    id: string;
    senderId: string;
    text: string;
    createdAt: { toDate: () => Date };
}

export function PrivateChatInterface({ otherUserId }: { otherUserId: string }) {
    const firestore = useFirestore();
    const { profile: currentUserProfile } = useUserProfile();
    const [messages, setMessages] = useState<PrivateChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
    const [chatId, setChatId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { toast } = useToast();

    // Determine Chat ID and fetch other user's profile
    useEffect(() => {
        if (!currentUserProfile) return;

        const calculatedChatId = [currentUserProfile.uid, otherUserId].sort().join('_');
        setChatId(calculatedChatId);

        const userDocRef = doc(firestore, 'users', otherUserId);
        getDoc(userDocRef).then(docSnap => {
            if (docSnap.exists()) {
                setOtherUser({ uid: docSnap.id, ...docSnap.data() } as UserProfile);
            }
        });
    }, [currentUserProfile, otherUserId, firestore]);

    // Fetch messages once chat ID is known
    useEffect(() => {
        if (!chatId) return;

        const messagesRef = collection(firestore, 'privateChats', chatId, 'messages');
        const q = query(messagesRef, orderBy('createdAt', 'asc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PrivateChatMessage));
            setMessages(msgs);
            setLoading(false);
        }, () => setLoading(false)); // Also stop loading on error

        return () => unsubscribe();
    }, [chatId, firestore]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !currentUserProfile || !chatId) return;

        setIsSending(true);
        const text = newMessage.trim();
        setNewMessage('');
        
        const chatDocRef = doc(firestore, 'privateChats', chatId);
        const messagesRef = collection(chatDocRef, 'messages');
        
        try {
            const chatDoc = await getDoc(chatDocRef);

            // If chat doesn't exist, create it first before adding a message.
            // This ensures the security rules for message creation can verify the parent doc.
            if (!chatDoc.exists()) {
                // Create the chat document with the first message details
                await setDoc(chatDocRef, {
                    members: [currentUserProfile.uid, otherUserId],
                    lastMessage: text,
                    lastMessageAt: serverTimestamp(),
                });

                // Add the first message to the subcollection
                await addDoc(messagesRef, {
                    text,
                    senderId: currentUserProfile.uid,
                    createdAt: serverTimestamp(),
                });
            } else {
                // If chat exists, use a batch write for efficiency
                const batch = writeBatch(firestore);

                // 1. Add new message to the messages subcollection
                const newMessageRef = doc(messagesRef);
                batch.set(newMessageRef, {
                    text,
                    senderId: currentUserProfile.uid,
                    createdAt: serverTimestamp(),
                });

                // 2. Update the last message on the parent chat document
                batch.update(chatDocRef, {
                    lastMessage: text,
                    lastMessageAt: serverTimestamp(),
                });
                
                await batch.commit();
            }
        } catch (error) {
            console.error("Error sending message:", error);
            toast({ 
                variant: 'destructive', 
                title: 'Error Sending Message', 
                description: 'Could not send message. Please ensure you both follow each other.'
            });
            setNewMessage(text);
        } finally {
            setIsSending(false);
        }
    };
    
    if (loading || !otherUser) {
        return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <Card className="w-full h-full flex flex-col bg-card/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between border-b p-4">
                <div className='flex items-center gap-2'>
                    <Button variant="ghost" size="icon" className="mr-2" asChild>
                        <Link href="/dashboard/messages">
                            <ArrowLeft />
                            <span className="sr-only">Back to Messages</span>
                        </Link>
                    </Button>
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={otherUser.photoURL ?? undefined} />
                        <AvatarFallback>{otherUser.displayName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="ml-2">
                        <h2 className="font-semibold text-lg">{otherUser.displayName}</h2>
                        <p className="text-sm text-muted-foreground">Private Chat</p>
                    </div>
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
                                <AvatarFallback>{otherUser.displayName?.charAt(0) ?? 'U'}</AvatarFallback>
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
                        disabled={isSending}
                    />
                    <Button type="submit" size="icon" disabled={!newMessage.trim() || isSending}>
                        {isSending ? <Loader2 className="animate-spin"/> : <Send />}
                        <span className="sr-only">Send message</span>
                    </Button>
                </form>
            </CardFooter>
        </Card>
    );
}
