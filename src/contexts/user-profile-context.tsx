
'use client';

import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { doc, onSnapshot, type Timestamp } from 'firebase/firestore';
import { useAuth } from '@/firebase/provider';
import { useUser } from '@/firebase/auth/use-user';
import { getFirestore } from 'firebase/firestore';
import { useFirebaseApp } from '@/firebase/provider';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  classLevel: string;
  targetYear: number;
  exam: 'NEET' | 'JEE' | null;
  onboardingCompleted: boolean;
  role?: 'admin' | 'user';
  isBanned?: boolean;
  banExpiresAt?: Timestamp | null;
  hasPendingUnbanRequest?: boolean;
  isDeleted?: boolean;
}

interface UserProfileContextType {
  profile: UserProfile | null;
  loading: boolean;
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

export function UserProfileProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useUser();
  const app = useFirebaseApp();
  const firestore = getFirestore(app);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
      setLoading(true);
      return;
    }

    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    const docRef = doc(firestore, 'users', user.uid);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setProfile({
          uid: user.uid,
          displayName: user.displayName || data.displayName || 'Student',
          email: user.email || data.email || '',
          photoURL: user.photoURL || data.photoURL || null,
          classLevel: data.classLevel,
          targetYear: data.targetYear,
          exam: data.exam,
          onboardingCompleted: data.onboardingCompleted,
          role: data.role || 'user',
          isBanned: data.isBanned ?? false,
          banExpiresAt: data.banExpiresAt ?? null,
          hasPendingUnbanRequest: data.hasPendingUnbanRequest ?? false,
          isDeleted: data.isDeleted ?? false,
        });
      } else {
        setProfile(null);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching user profile:", error);
      setProfile(null);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, authLoading, firestore]);

  const value = useMemo(() => ({ profile, loading }), [profile, loading]);

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
}

export const useUserProfile = () => {
  const context = useContext(UserProfileContext);
  if (context === undefined) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return context;
};
