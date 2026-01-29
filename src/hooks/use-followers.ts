
'use client';
import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';

export function useFollowers(userId: string | undefined) {
    const firestore = useFirestore();
    const [followers, setFollowers] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) {
            setFollowers([]);
            setLoading(false);
            return;
        }

        const followersRef = collection(firestore, `users/${userId}/followers`);
        const unsubscribe = onSnapshot(followersRef, (snapshot) => {
            const followersList = snapshot.docs.map(doc => doc.id);
            setFollowers(followersList);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching followers list:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userId, firestore]);

    return { followers, loading };
}
