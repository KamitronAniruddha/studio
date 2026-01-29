
'use client';

import { ChatInterface } from '@/components/chat-interface';
import { useParams } from 'next/navigation';

export default function ChatPage() {
    const params = useParams();
    const chatId = params.chatId as string;

    if (!chatId) {
        return <div className="flex justify-center items-center h-full">Invalid Chat ID</div>;
    }

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
            <ChatInterface chatId={chatId} />
        </div>
    );
}
