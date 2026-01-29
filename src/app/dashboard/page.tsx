
'use client';

import { SubjectProgressCard } from '@/components/subject-progress-card';
import { useUserProfile } from '@/contexts/user-profile-context';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const { profile, loading } = useUserProfile();

  if (loading || !profile) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  const exam = profile.exam;

  const neetSubjects: ('physics' | 'physical-chemistry' | 'organic-chemistry' | 'inorganic-chemistry' | 'biology')[] = [
    'physics', 'physical-chemistry', 'organic-chemistry', 'inorganic-chemistry', 'biology'
  ];
  
  const jeeSubjects: ('physics' | 'chemistry' | 'mathematics')[] = ['physics', 'chemistry', 'mathematics'];

  const subjects = exam === 'JEE' ? jeeSubjects : neetSubjects;
  const gridCols = exam === 'JEE' ? 'lg:grid-cols-3' : 'lg:grid-cols-3 xl:grid-cols-5';

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Welcome, {profile.displayName}!</h1>
        <p className="text-muted-foreground mt-2">Here&apos;s a snapshot of your {exam} preparation.</p>
      </div>
      <div className={`grid gap-6 md:grid-cols-2 ${gridCols}`}>
        {subjects.map(subject => <SubjectProgressCard key={subject} subject={subject} />)}
      </div>
      <div className="mt-4">
        <h2 className="text-2xl font-bold tracking-tight">Stay Focused, Stay Consistent.</h2>
        <p className="text-muted-foreground">
          Your dedication today is your success tomorrow. Keep tracking to see your progress soar.
        </p>
      </div>
    </div>
  );
}
