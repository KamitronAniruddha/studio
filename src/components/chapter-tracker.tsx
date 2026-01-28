'use client';

import { useProgress, type ChapterProgress } from '@/hooks/use-progress';
import { ALL_SUBJECTS } from '@/lib/neet-syllabus';
import type { Subject } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';

interface ChapterTrackerProps {
  subject: Subject;
}

export function ChapterTracker({ subject }: ChapterTrackerProps) {
  const { progress, updateProgress, isLoaded } = useProgress();
  const chapters = ALL_SUBJECTS[subject] || [];
  const subjectProgress = progress[subject];

  const handleUpdate = (chapter: string, values: Partial<ChapterProgress>) => {
    updateProgress(subject, chapter, values);
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl capitalize">{subject}</CardTitle>
        <CardDescription>Mark chapters as complete and log your practice questions.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {!isLoaded ? (
            Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border p-4">
                    <Skeleton className="h-6 w-3/5" />
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-10 w-20" />
                        <Skeleton className="h-6 w-12" />
                    </div>
                </div>
            ))
          ) : chapters.map((chapter) => (
            <div
              key={chapter}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-lg border p-4 gap-4"
            >
              <Label htmlFor={`switch-${chapter}`} className="flex-1 cursor-pointer text-base">
                {chapter}
              </Label>
              <div className="flex items-center gap-4 ml-auto">
                <Input
                  type="number"
                  min="0"
                  className="w-24 h-9"
                  placeholder="Count"
                  value={subjectProgress[chapter]?.questions ?? 0}
                  onChange={(e) => handleUpdate(chapter, { questions: parseInt(e.target.value, 10) || 0 })}
                  aria-label={`Questions for ${chapter}`}
                />
                <Switch
                  id={`switch-${chapter}`}
                  checked={subjectProgress[chapter]?.completed ?? false}
                  onCheckedChange={(checked) => handleUpdate(chapter, { completed: checked })}
                  aria-label={`Mark ${chapter} as completed`}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
