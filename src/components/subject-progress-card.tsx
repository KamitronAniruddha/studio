
'use client';

import Link from 'next/link';
import { useProgress } from '@/hooks/use-progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Subject } from '@/lib/types';
import { BookOpen, Dna, FlaskConical, Atom, Hexagon, Calculator } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const subjectDetails: Record<Subject, { name: string; icon: React.ElementType; color: string; href?: string }> = {
  physics: { name: 'Physics', icon: BookOpen, color: 'text-chart-1' },
  'physical-chemistry': { name: 'Physical', icon: FlaskConical, color: 'text-chart-2', href: '/dashboard/chemistry' },
  'organic-chemistry': { name: 'Organic', icon: Hexagon, color: 'text-chart-4', href: '/dashboard/chemistry' },
  'inorganic-chemistry': { name: 'Inorganic', icon: Atom, color: 'text-chart-5', href: '/dashboard/chemistry' },
  biology: { name: 'Biology', icon: Dna, color: 'text-chart-3' },
  chemistry: { name: 'Chemistry', icon: FlaskConical, color: 'text-chart-2' },
  mathematics: { name: 'Mathematics', icon: Calculator, color: 'text-chart-4' },
};

interface SubjectProgressCardProps {
  subject: Subject;
}

export function SubjectProgressCard({ subject }: SubjectProgressCardProps) {
  const { progress, isLoaded } = useProgress();

  if (!isLoaded || !progress[subject]) {
    return <Skeleton className="h-[200px] w-full" />;
  }
  
  const subjectProgress = progress[subject];
  const chapters = Object.keys(subjectProgress);
  const totalChapters = chapters.length;
  const completedChapters = chapters.filter((chapter) => subjectProgress[chapter].completed).length;
  const progressPercentage = totalChapters > 0 ? (completedChapters / totalChapters) * 100 : 0;
  
  const { name, icon: Icon, color, href } = subjectDetails[subject];
  const linkHref = href || `/dashboard/${subject}`;

  return (
    <Link href={linkHref} className="block group">
      <Card className="h-full bg-card/50 backdrop-blur-sm border-primary/10 hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-medium">{name}</CardTitle>
          <Icon className={`h-7 w-7 text-muted-foreground ${color} transition-transform group-hover:scale-110`} />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">
            {completedChapters}<span className="text-xl text-muted-foreground">/{totalChapters}</span>
          </div>
          <p className="text-xs text-muted-foreground">Chapters completed</p>
          <Progress value={progressPercentage} className="mt-4 h-2" />
        </CardContent>
      </Card>
    </Link>
  );
}
