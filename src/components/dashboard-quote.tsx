
'use client';
import { useState, useEffect } from 'react';
import { useUserProfile } from '@/contexts/user-profile-context';
import { useFirestore } from '@/firebase/provider';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { generateQuoteAction } from '@/app/dashboard/motivation/actions';
import { Loader2 } from 'lucide-react';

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

    if (loading) {
        return (
            <div className="flex items-center justify-center gap-2 text-muted-foreground mt-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Fetching a dose of motivation...</span>
            </div>
        );
    }
    
    return (
        <blockquote className="mt-4 text-lg italic text-muted-foreground">
            &ldquo;{quote}&rdquo;
        </blockquote>
    );
}
