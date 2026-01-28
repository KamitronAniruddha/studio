import { SubjectProgressCard } from '@/components/subject-progress-card';

export default function ChemistryPage() {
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
