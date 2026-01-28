'use client';
import { ProgressProvider } from '@/contexts/progress-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { useUser, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  // Ensure user profile document exists. This is the definitive fix.
  // It runs for every authenticated user in the dashboard, guaranteeing
  // the parent document exists before any subcollection queries are made.
  useEffect(() => {
    if (user && firestore) {
      const userDocRef = doc(firestore, 'users', user.uid);
      getDoc(userDocRef).then(docSnap => {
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
          setDocumentNonBlocking(userDocRef, newUserProfile, { merge: false });
        }
      });
    }
  }, [user, firestore]);

  if (isUserLoading || !user) {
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
