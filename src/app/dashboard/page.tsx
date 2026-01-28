import { SubjectProgressCard } from '@/components/subject-progress-card';

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Here&apos;s your progress at a glance.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <SubjectProgressCard subject="physics" />
        <SubjectProgressCard subject="chemistry" />
        <SubjectProgressCard subject="biology" />
      </div>
      <div className="mt-4">
        <h2 className="text-2xl font-bold tracking-tight">Keep Going!</h2>
        <p className="text-muted-foreground">
          Consistency is key. Track your progress daily to stay on top of your preparation.
        </p>
      </div>
    </div>
  );
}
