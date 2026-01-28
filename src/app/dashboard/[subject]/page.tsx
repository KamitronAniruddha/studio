import { notFound } from 'next/navigation';
import { ChapterTracker } from '@/components/chapter-tracker';
import type { Subject } from '@/lib/types';
import { ALL_SUBJECTS } from '@/lib/neet-syllabus';

interface SubjectPageProps {
  params: {
    subject: string;
  };
}

const isValidSubject = (subject: string): subject is Subject => {
  return (
    subject === 'physics' ||
    subject === 'physical-chemistry' ||
    subject === 'organic-chemistry' ||
    subject === 'inorganic-chemistry' ||
    subject === 'biology'
  );
};

export async function generateStaticParams() {
  return Object.keys(ALL_SUBJECTS).map((subject) => ({
    subject: subject,
  }));
}

export default function SubjectPage({ params }: SubjectPageProps) {
  const { subject } = params;

  if (!isValidSubject(subject)) {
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
      <ChapterTracker subject={subject} />
    </div>
  );
}
