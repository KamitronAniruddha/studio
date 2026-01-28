import { RecommendationsClient } from '@/components/recommendations-client';

export default function RecommendationsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Coach</h1>
        <p className="text-muted-foreground">
          Analyze your progress and get personalized recommendations to supercharge your study plan.
        </p>
      </div>
      <RecommendationsClient />
    </div>
  );
}
