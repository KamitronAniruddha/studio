'use client';

import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { UserProfileProvider, useUserProfile } from '@/contexts/user-profile-context';
import { useEffect } from 'react';
import { BanChecker } from '@/components/ban-checker';

function ThemeApplicator({ children }: { children: React.ReactNode }) {
  const { profile } = useUserProfile();

  useEffect(() => {
    const root = document.documentElement;
    if (profile?.exam === 'JEE') {
      root.classList.add('jee-theme');
    } else {
      root.classList.remove('jee-theme');
    }
  }, [profile]);

  return <>{children}</>;
}


export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseClientProvider>
        <UserProfileProvider>
          <ThemeApplicator>
            <BanChecker>
              {children}
            </BanChecker>
          </ThemeApplicator>
          <Toaster />
        </UserProfileProvider>
    </FirebaseClientProvider>
  );
}
