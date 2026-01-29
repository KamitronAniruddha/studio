'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function SocialPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Social Hub</h1>
        <p className="text-muted-foreground">
          Connect with friends, form study groups, and conquer your exams together.
        </p>
      </div>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Coming Soon!</CardTitle>
          <CardDescription>
            We're building an exciting new social space for you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-16">
            <Users className="h-16 w-16 mb-4" />
            <p className="text-lg font-semibold">Great things are on the way.</p>
            <p className="max-w-md">Soon you'll be able to find study partners, join groups, chat with friends, and share your progress. Stay tuned!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
