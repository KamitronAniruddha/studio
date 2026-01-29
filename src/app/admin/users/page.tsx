'use client';
import { UserList } from '@/components/admin/user-list';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from '@/components/ui/card';
  
export default function AdminUsersPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl">User Management</CardTitle>
                <CardDescription>
                    View and manage all users in the system.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <UserList />
            </CardContent>
        </Card>
    );
}
