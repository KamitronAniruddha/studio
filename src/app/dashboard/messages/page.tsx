
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GroupList } from "@/components/group-list";
import { PrivateChatList } from "@/components/private-chat-list";

export default function MessagesPage() {
    return (
        <div className="flex flex-col gap-6">
             <div>
                <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
                <p className="text-muted-foreground">Your group and private conversations.</p>
            </div>
            <Tabs defaultValue="groups" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="groups">Groups</TabsTrigger>
                    <TabsTrigger value="private">Private</TabsTrigger>
                </TabsList>
                <TabsContent value="groups">
                    <GroupList />
                </TabsContent>
                <TabsContent value="private">
                    <PrivateChatList />
                </TabsContent>
            </Tabs>
        </div>
    );
}
