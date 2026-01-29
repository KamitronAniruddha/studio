
'use client';

import { SubjectProgressCard } from '@/components/subject-progress-card';
import { useUserProfile } from '@/contexts/user-profile-context';
import { Loader2 } from 'lucide-react';
import { ChapterTracker } from '@/components/chapter-tracker';
import type { Subject } from '@/lib/types';

export default function ChemistryPage() {
  const { profile, loading } = useUserProfile();

  if (loading || !profile) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (profile.exam === 'JEE') {
    const subject: Subject = 'chemistry';
    const subjectTitle = 'Chemistry';
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Syllabus Tracker - {subjectTitle}</h1>
          <p className="text-muted-foreground">
            Update your progress for each chapter to get accurate AI recommendations.
          </p>
        </div>
        <ChapterTracker subject={subject} />
      </div>
    );
  }

  // For NEET, this page shows cards for the three chemistry sub-disciplines
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Chemistry</h1>
        <p className="text-muted-foreground mt-2">
          Track your progress in Physical, Organic, and Inorganic Chemistry.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        <SubjectProgressCard subject="physical-chemistry" />
        <SubjectProgressCard subject="organic-chemistry" />
        <SubjectProgressCard subject="inorganic-chemistry" />
      </div>
    </div>
  );
}
