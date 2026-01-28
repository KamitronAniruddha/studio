'use client';
import { ProgressProvider } from '@/contexts/progress-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [isProfileReady, setIsProfileReady] = useState(false);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  // Ensure user profile document exists and wait until it's ready.
  // This prevents race conditions where subcollection queries run before
  // the parent document is created.
  useEffect(() => {
    if (user && firestore) {
      const userDocRef = doc(firestore, 'users', user.uid);
      
      setIsProfileReady(false);

      getDoc(userDocRef)
        .then(docSnap => {
          if (!docSnap.exists()) {
            // Document doesn't exist, create it with default values.
            const newUserProfile = {
              id: user.uid,
              name: user.displayName || user.email?.split('@')[0] || 'NEET Aspirant',
              email: user.email,
              classLevel: '12',
              targetYear: new Date().getFullYear() + 1,
              dailyStudyGoal: '2 hours',
            };
            // Use standard setDoc and wait for it to complete
            setDoc(userDocRef, newUserProfile, { merge: false })
              .then(() => {
                setIsProfileReady(true);
              })
              .catch(() => {
                const permissionError = new FirestorePermissionError({
                  path: userDocRef.path,
                  operation: 'create',
                  requestResourceData: newUserProfile,
                });
                errorEmitter.emit('permission-error', permissionError);
              });
          } else {
            // Document already exists, we can proceed.
            setIsProfileReady(true);
          }
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'get',
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    } else if (!isUserLoading && !user) {
      // If there's no user and we are not loading, redirect
      router.push('/login');
    }
  }, [user, firestore, isUserLoading, router]);

  if (isUserLoading || !user || !isProfileReady) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-dashed border-primary"></div>
      </div>
    );
  }

  return (
    <ProgressProvider>
      <DashboardLayout>{children}</DashboardLayout>
    </ProgressProvider>
  );
}
