
'use client';
import { use } from 'react';
import { notFound } from 'next/navigation';
import { ChapterTracker } from '@/components/chapter-tracker';
import type { Subject } from '@/lib/types';
import { useUserProfile } from '@/contexts/user-profile-context';
import { useSyllabus } from '@/contexts/syllabus-context';
import { Loader2 } from 'lucide-react';

interface SubjectPageProps {
  params: {
    subject: string;
  };
}

export default function SubjectPage({ params }: SubjectPageProps) {
  const { subject } = use(params);
  const { profile, loading: profileLoading } = useUserProfile();
  const { syllabuses, loading: syllabusLoading } = useSyllabus();

  const loading = profileLoading || syllabusLoading;

  if (loading || !profile || !syllabuses) {
    return (
        <div className="flex h-96 items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  const examSyllabus = syllabuses[profile.exam!];
  const validSubjects = examSyllabus ? Object.keys(examSyllabus) : [];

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
