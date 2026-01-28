import { MotivationClient } from '@/components/motivation-client';

export default function MotivationPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Daily Motivation</h1>
        <p className="text-muted-foreground">
          Fuel your preparation with a dose of inspiration. Generate new quotes or add your own.
        </p>
      </div>
      <MotivationClient />
    </div>
  );
}
