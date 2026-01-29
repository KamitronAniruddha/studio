
'use client';

import { useState, useEffect } from 'react';
import { useUserProfile } from '@/contexts/user-profile-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Timer } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

const getExamDate = (exam: 'NEET' | 'JEE', year: number) => {
    if (exam === 'NEET') {
        const mayFirst = new Date(year, 4, 1);
        const dayOfWeek = mayFirst.getDay();
        const firstSunday = 1 + (7 - dayOfWeek) % 7;
        return new Date(year, 4, firstSunday);
    }
    if (exam === 'JEE') {
        const aprilFirst = new Date(year, 3, 1);
        const dayOfWeek = aprilFirst.getDay();
        const firstSaturday = 1 + (6 - dayOfWeek + 7) % 7;
        return new Date(year, 3, firstSaturday, 9); // 9 AM
    }
    return new Date();
};


const calculateTimeLeft = (targetDate: Date) => {
    const difference = +targetDate - +new Date();
    let timeLeft = {
        total: difference,
        totalWeeks: 0,
        totalDays: 0,
        totalHours: 0,
        totalMinutes: 0,
        totalSeconds: 0,
        weeks: 0,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    };

    if (difference > 0) {
        const totalSeconds = Math.floor(difference / 1000);
        const totalMinutes = Math.floor(totalSeconds / 60);
        const totalHours = Math.floor(totalMinutes / 60);
        const totalDays = Math.floor(totalHours / 24);

        timeLeft = {
            total: difference,
            totalWeeks: Math.floor(totalDays / 7),
            totalDays: totalDays,
            totalHours: totalHours,
            totalMinutes: totalMinutes,
            totalSeconds: totalSeconds,
            weeks: Math.floor(totalDays / 7),
            days: totalDays % 7,
            hours: totalHours % 24,
            minutes: totalMinutes % 60,
            seconds: totalSeconds % 60,
        };
    }

    return timeLeft;
};

export function ExamCountdownCard() {
    const { profile, loading } = useUserProfile();
    const [examDate, setExamDate] = useState<Date | null>(null);
    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(new Date()));

    useEffect(() => {
        if (profile?.exam && profile.targetYear) {
            setExamDate(getExamDate(profile.exam, profile.targetYear));
        }
    }, [profile]);

    useEffect(() => {
        if (!examDate) return;

        setTimeLeft(calculateTimeLeft(examDate));
        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft(examDate));
        }, 1000);

        return () => clearInterval(timer);
    }, [examDate]);
    
    if (loading) {
        return <Skeleton className="h-[150px] w-full" />;
    }

    if (!profile || !examDate) {
        return null;
    }
    
    const hasExamPassed = timeLeft.total <= 0;

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Card className="cursor-pointer group bg-card/50 backdrop-blur-sm border-primary/10 hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xl font-medium">Time Left</CardTitle>
                        <Timer className="h-7 w-7 text-muted-foreground text-primary transition-transform group-hover:scale-110" />
                    </CardHeader>
                    <CardContent className="flex items-center justify-center pt-2">
                        {hasExamPassed ? (
                             <div className="text-center py-4">
                                <p className="text-2xl font-bold">The exam has passed!</p>
                                <p className="text-muted-foreground">Hope you did great!</p>
                            </div>
                        ) : (
                             <div className="text-center">
                                <div className="text-6xl font-bold tracking-tighter text-primary">
                                    {timeLeft.totalDays}
                                </div>
                                <p className="text-lg text-muted-foreground -mt-1">Days to Go</p>
                            </div>
                        )}
                       
                    </CardContent>
                </Card>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px]">
                <DialogHeader>
                    <DialogTitle className="text-2xl text-center">Countdown to {profile.exam} {profile.targetYear}</DialogTitle>
                    <DialogDescription className="text-center">
                        Estimated Exam Date: {examDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </DialogDescription>
                </DialogHeader>
                {hasExamPassed ? (
                     <div className="text-center py-8">
                        <p className="text-2xl font-bold">The exam has passed!</p>
                        <p className="text-muted-foreground">Congratulations on completing your exam!</p>
                    </div>
                ) : (
                    <Tabs defaultValue="breakdown" className="w-full pt-4">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
                            <TabsTrigger value="totals">Totals</TabsTrigger>
                        </TabsList>
                        <TabsContent value="breakdown" className="pt-4">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <div className="text-center bg-secondary/50 p-4 rounded-lg">
                                    <p className="text-4xl font-bold text-primary">{timeLeft.weeks}</p>
                                    <p className="text-muted-foreground">Weeks</p>
                                </div>
                                <div className="text-center bg-secondary/50 p-4 rounded-lg">
                                    <p className="text-4xl font-bold text-primary">{timeLeft.days}</p>
                                    <p className="text-muted-foreground">Days</p>
                                </div>
                                <div className="text-center bg-secondary/50 p-4 rounded-lg">
                                    <p className="text-4xl font-bold text-primary">{timeLeft.hours}</p>
                                    <p className="text-muted-foreground">Hours</p>
                                </div>
                                <div className="text-center bg-secondary/50 p-4 rounded-lg">
                                    <p className="text-4xl font-bold text-primary">{timeLeft.minutes}</p>
                                    <p className="text-muted-foreground">Minutes</p>
                                </div>
                            </div>
                        </TabsContent>
                        <TabsContent value="totals" className="pt-4">
                            <div className="space-y-3">
                                <div className="flex justify-between items-center bg-secondary/50 p-3 rounded-lg">
                                    <span className="text-muted-foreground">Total Weeks</span>
                                    <span className="font-bold text-primary text-lg">{timeLeft.totalWeeks.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center bg-secondary/50 p-3 rounded-lg">
                                    <span className="text-muted-foreground">Total Days</span>
                                    <span className="font-bold text-primary text-lg">{timeLeft.totalDays.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center bg-secondary/50 p-3 rounded-lg">
                                    <span className="text-muted-foreground">Total Hours</span>
                                    <span className="font-bold text-primary text-lg">{timeLeft.totalHours.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center bg-secondary/50 p-3 rounded-lg">
                                    <span className="text-muted-foreground">Total Minutes</span>
                                    <span className="font-bold text-primary text-lg">{timeLeft.totalMinutes.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center bg-secondary/50 p-3 rounded-lg">
                                    <span className="text-muted-foreground">Total Seconds</span>
                                    <span className="font-bold text-primary text-lg">{timeLeft.totalSeconds.toLocaleString()}</span>
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                )}
            </DialogContent>
        </Dialog>
    );
}
