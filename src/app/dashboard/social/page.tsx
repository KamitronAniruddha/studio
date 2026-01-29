
'use client';

import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase/provider';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import type { UserProfile } from '@/contexts/user-profile-context';
import { useUserProfile } from '@/contexts/user-profile-context';
import { Loader2, AlertTriangle, Users } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { UserDirectoryCard } from '@/components/user-directory-card';
import { Input } from '@/components/ui/input';
import { useFollows } from '@/hooks/use-follows';

export default function SocialPage() {
  const firestore = useFirestore();
  const { profile: currentUserProfile } = useUserProfile();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { following, followers, loading: followsLoading } = useFollows();


  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        const usersRef = collection(firestore, 'users');
        const q = query(usersRef, orderBy('displayName'));
        const querySnapshot = await getDocs(q);
        const userList = querySnapshot.docs.map(doc => ({
          uid: doc.id,
          ...doc.data(),
        } as UserProfile)).filter(user => user.uid !== currentUserProfile?.uid); // Filter out current user
        setUsers(userList);
      } catch (err: any) {
        console.error("Error fetching users:", err);
        setError("Could not load users. Check Firestore security rules to ensure users can be listed.");
      } finally {
        setLoading(false);
      }
    };

    if (currentUserProfile) {
        fetchUsers();
    }
  }, [firestore, currentUserProfile]);

  const filteredUsers = users.filter(user =>
    user.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pageLoading = loading || followsLoading;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">User Directory</h1>
        <p className="text-muted-foreground">
          Find and connect with other students on the platform.
        </p>
      </div>

      <div className="relative">
          <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
      </div>

      {pageLoading && (
        <div className="flex justify-center items-center py-16">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      )}
      
      {error && (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!pageLoading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredUsers.map(user => (
                <UserDirectoryCard 
                    key={user.uid} 
                    user={user} 
                    currentUserFollowing={following}
                    currentUserFollowers={followers}
                />
            ))}
        </div>
      )}

      {!pageLoading && !error && filteredUsers.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
              <p>No users found matching your search.</p>
          </div>
      )}
    </div>
  );
}
