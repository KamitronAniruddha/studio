'use client';

import { useState, useTransition } from 'react';
import { useProgress } from '@/hooks/use-progress';
import { generateRecommendationsAction } from '@/app/dashboard/recommendations/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

export function RecommendationsClient() {
  const { progress, isLoaded } = useProgress();
  const [recommendations, setRecommendations] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleGenerate = () => {
    startTransition(async () => {
      const result = await generateRecommendationsAction(progress);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
      } else if (result.recommendations) {
        setRecommendations(result.recommendations);
      }
    });
  };

  return (
    <div className="space-y-6">
      <Button onClick={handleGenerate} disabled={isPending || !isLoaded} size="lg" className="w-full sm:w-auto">
        {isPending ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <Sparkles className="mr-2 h-5 w-5" />
        )}
        {isPending ? 'Analyzing Your Progress...' : 'Get AI-Powered Recommendations'}
      </Button>

      {isPending && (
        <Card className="shadow-lg">
          <CardHeader>
            <Skeleton className="h-8 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      )}

      {recommendations && !isPending && (
        <Card className="shadow-lg animate-in fade-in-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Sparkles className="h-6 w-6 text-accent" /> Your Personalized Study Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-blue max-w-none dark:prose-invert">
                <p className='whitespace-pre-wrap'>{recommendations}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
