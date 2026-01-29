
'use client';
import { use } from 'react';
import { notFound } from 'next/navigation';
import { ChapterTracker } from '@/components/chapter-tracker';
import type { Subject } from '@/lib/types';
import { ALL_NEET_SUBJECTS } from '@/lib/neet-syllabus';
import { ALL_JEE_SUBJECTS } from '@/lib/jee-syllabus';
import { useUserProfile } from '@/contexts/user-profile-context';
import { Loader2 } from 'lucide-react';

interface SubjectPageProps {
  params: {
    subject: string;
  };
}

export default function SubjectPage({ params }: SubjectPageProps) {
  const { subject } = use(params);
  const { profile, loading } = useUserProfile();

  if (loading || !profile) {
    return (
        <div className="flex h-96 items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  const validSubjects = profile.exam === 'JEE' ? Object.keys(ALL_JEE_SUBJECTS) : Object.keys(ALL_NEET_SUBJECTS);

  if (!validSubjects.includes(subject)) {
    notFound();
  }

  const subjectTitle = subject
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Syllabus Tracker - {subjectTitle}</h1>
        <p className="text-muted-foreground">
          Update your progress for each chapter to get accurate AI recommendations.
        </p>
      </div>
      <ChapterTracker subject={subject as Subject} />
    </div>
  );
}
