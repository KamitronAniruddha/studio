
'use client';
import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { UserProfileProvider, useUserProfile } from '@/contexts/user-profile-context';
import { useEffect } from 'react';
import { BanChecker } from '@/components/ban-checker';

// export const metadata: Metadata = {
//   title: 'NeetProgress',
//   description: 'Track your NEET syllabus progress and get AI-powered recommendations.',
// };

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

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


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark ${poppins.variable}`}>
      <head>
        <title>Exam Progress Tracker</title>
        <meta name="description" content="Track your exam syllabus progress and get AI-powered recommendations." />
      </head>
      <body className="font-body antialiased">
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
      </body>
    </html>
  );
}
