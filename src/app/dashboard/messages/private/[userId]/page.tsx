
'use client';

import { PrivateChatInterface } from '@/components/private-chat-interface';
import { useParams } from 'next/navigation';

export default function PrivateChatPage() {
    const params = useParams();
    const otherUserId = params.userId as string;

    if (!otherUserId) {
        return <div className="flex justify-center items-center h-full">Invalid User ID</div>;
    }

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
            <PrivateChatInterface otherUserId={otherUserId} />
        </div>
    );
}
