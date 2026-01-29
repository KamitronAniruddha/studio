
'use client';
import { UserDirectory } from '@/components/user-directory';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function SocialPage() {
    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Social Directory</h1>
                <p className="text-muted-foreground">Connect with other aspirants.</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Find Study Partners</CardTitle>
                    <CardDescription>
                        Follow other users to connect. If they follow you back, you can start a private chat.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <UserDirectory />
                </CardContent>
            </Card>
        </div>
    );
}
