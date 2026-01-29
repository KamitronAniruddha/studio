
'use client';
import { useState, useEffect } from 'react';
import { useUserProfile } from '@/contexts/user-profile-context';
import { useFirestore } from '@/firebase/provider';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { generateQuoteAction } from '@/app/dashboard/motivation/actions';
import { Loader2, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Quote {
    id: string;
    text: string;
}

export function DashboardQuote() {
    const { profile, loading: profileLoading } = useUserProfile();
    const firestore = useFirestore();
    const [quote, setQuote] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (profileLoading || !profile) {
            if (!profileLoading) {
                setLoading(false);
                setQuote("Your dedication today is your success tomorrow. Keep tracking to see your progress soar.");
            }
            return;
        }

        const quotesColRef = collection(firestore, 'users', profile.uid, 'quotes');
        const q = query(quotesColRef);

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const quotes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Quote));

            if (quotes.length > 0) {
                const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
                setQuote(randomQuote.text);
                setLoading(false);
            } else {
                generateQuoteAction(profile.exam!)
                    .then(result => {
                        setQuote(result.quote || "Your dedication today is your success tomorrow. Keep tracking to see your progress soar.");
                    })
                    .catch(() => {
                        setQuote("Your dedication today is your success tomorrow. Keep tracking to see your progress soar.");
                    })
                    .finally(() => {
                        setLoading(false);
                    });
            }
        }, (error) => {
            console.error("Error fetching quotes for dashboard:", error);
            setQuote("Your dedication today is your success tomorrow. Keep tracking to see your progress soar.");
            setLoading(false);
        });

        return () => unsubscribe();
    }, [profile, profileLoading, firestore]);

    return (
        <Card className="h-full flex flex-col justify-center bg-card/50 backdrop-blur-sm border-primary/10">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <Zap className="h-6 w-6 text-primary" />
                    <span>Dose of Motivation</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="flex items-center justify-center gap-2 text-muted-foreground h-16">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Fetching...</span>
                    </div>
                ) : (
                    <blockquote className="text-lg italic text-muted-foreground border-l-4 border-primary pl-4">
                        &ldquo;{quote}&rdquo;
                    </blockquote>
                )}
            </CardContent>
        </Card>
    );
}
