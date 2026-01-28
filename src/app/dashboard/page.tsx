import { SubjectProgressCard } from '@/components/subject-progress-card';

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Welcome, Student!</h1>
        <p className="text-muted-foreground mt-2">Here&apos;s a snapshot of your NEET preparation.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <SubjectProgressCard subject="physics" />
        <SubjectProgressCard subject="physical-chemistry" />
        <SubjectProgressCard subject="organic-chemistry" />
        <SubjectProgressCard subject="inorganic-chemistry" />
        <SubjectProgressCard subject="biology" />
      </div>
      <div className="mt-4">
        <h2 className="text-2xl font-bold tracking-tight">Stay Focused, Stay Consistent.</h2>
        <p className="text-muted-foreground">
          Your dedication today is your success tomorrow. Keep tracking to see your progress soar.
        </p>
      </div>
    </div>
  );
}
