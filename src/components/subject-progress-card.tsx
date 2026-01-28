'use client';

import Link from 'next/link';
import { useProgress } from '@/hooks/use-progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Subject } from '@/lib/types';
import { BookOpen, Dna, FlaskConical } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const subjectDetails: Record<Subject, { name: string; icon: React.ElementType }> = {
  physics: { name: 'Physics', icon: BookOpen },
  chemistry: { name: 'Chemistry', icon: FlaskConical },
  biology: { name: 'Biology', icon: Dna },
};

interface SubjectProgressCardProps {
  subject: Subject;
}

export function SubjectProgressCard({ subject }: SubjectProgressCardProps) {
  const { progress, isLoaded } = useProgress();

  if (!isLoaded) {
    return <Skeleton className="h-[180px] w-full" />;
  }
  
  const subjectProgress = progress[subject];
  const chapters = Object.keys(subjectProgress);
  const totalChapters = chapters.length;
  const completedChapters = chapters.filter((chapter) => subjectProgress[chapter].completed).length;
  const progressPercentage = totalChapters > 0 ? (completedChapters / totalChapters) * 100 : 0;
  
  const { name, icon: Icon } = subjectDetails[subject];

  return (
    <Link href={`/dashboard/${subject}`} className="block transition-all hover:-translate-y-1 hover:shadow-2xl rounded-lg">
      <Card className="h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-medium">{name}</CardTitle>
          <Icon className="h-6 w-6 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {completedChapters}/{totalChapters}
          </div>
          <p className="text-xs text-muted-foreground">Chapters completed</p>
          <Progress value={progressPercentage} className="mt-4" />
        </CardContent>
      </Card>
    </Link>
  );
}
