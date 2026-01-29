'use client';

import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { UserProfile } from '@/contexts/user-profile-context';
import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';

interface UserDirectoryCardProps {
    user: UserProfile;
}

export function UserDirectoryCard({ user }: UserDirectoryCardProps) {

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
            
            <Button className="w-full" disabled>
                <UserPlus className="mr-2 h-4 w-4" />
                Add Friend
            </Button>
        </Card>
    );
}
