'use client';
import { ProgressProvider } from '@/contexts/progress-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { UserProvider } from '@/contexts/user-context';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <ProgressProvider>
        <DashboardLayout>{children}</DashboardLayout>
      </ProgressProvider>
    </UserProvider>
  );
}
