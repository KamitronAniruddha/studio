'use client';

import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase/provider';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import type { UserProfile } from '@/contexts/user-profile-context';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

type UserWithId = UserProfile & { id: string };

export function UserList() {
    const firestore = useFirestore();
    const [users, setUsers] = useState<UserWithId[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            setError(null);
            try {
                const usersRef = collection(firestore, 'users');
                const q = query(usersRef, orderBy('displayName'));
                const querySnapshot = await getDocs(q);
                const userList = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                } as UserWithId));
                setUsers(userList);
            } catch (err: any) {
                console.error("Error fetching users:", err);
                setError("You don't have permission to view users. Check Firestore security rules.");
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [firestore]);

    if (loading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
        );
    }
    
    if (error) {
        return (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        );
    }
    
    if(users.length === 0) {
        return <p className="text-muted-foreground text-center">No users found.</p>
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Exam</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Role</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map(user => (
                        <TableRow key={user.id}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={user.photoURL ?? undefined} />
                                        <AvatarFallback>
                                            {user.displayName?.charAt(0).toUpperCase() || 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="font-medium">{user.displayName}</span>
                                </div>
                            </TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                                <Badge variant="outline">{user.exam || 'N/A'}</Badge>
                            </TableCell>
                            <TableCell>
                                <Badge variant={user.onboardingCompleted ? 'secondary' : 'outline'}>
                                    {user.onboardingCompleted ? 'Active' : 'Onboarding'}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                {user.role === 'admin' ? (
                                    <Badge>Admin</Badge>
                                ) : (
                                    <span className="text-sm text-muted-foreground">User</span>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
