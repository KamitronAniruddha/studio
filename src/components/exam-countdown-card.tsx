
'use client';

import { useState, useEffect } from 'react';
import { useUserProfile } from '@/contexts/user-profile-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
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
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        weeks: 0,
    };

    if (difference > 0) {
        timeLeft = {
            total: difference,
            days: Math.floor(difference / (1000 * 60 * 60 * 24)),
            hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
            minutes: Math.floor((difference / 1000 / 60) % 60),
            seconds: Math.floor((difference / 1000) % 60),
            weeks: Math.floor(difference / (1000 * 60 * 60 * 24 * 7)),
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
                                    {timeLeft.days}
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
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-8">
                        <div className="text-center bg-secondary/50 p-4 rounded-lg">
                            <p className="text-4xl font-bold text-primary">{timeLeft.weeks}</p>
                            <p className="text-muted-foreground">Weeks</p>
                        </div>
                        <div className="text-center bg-secondary/50 p-4 rounded-lg">
                            <p className="text-4xl font-bold text-primary">{timeLeft.days % 7}</p>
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
                )}
            </DialogContent>
        </Dialog>
    );
}
