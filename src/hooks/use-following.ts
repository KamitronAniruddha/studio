
'use client';
import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';

export function useFollowing(userId: string | undefined) {
    const firestore = useFirestore();
    const [following, setFollowing] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) {
            setFollowing([]);
            setLoading(false);
            return;
        }

        const followingRef = collection(firestore, `users/${userId}/following`);
        const unsubscribe = onSnapshot(followingRef, (snapshot) => {
            const followingList = snapshot.docs.map(doc => doc.id);
            setFollowing(followingList);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching following list:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userId, firestore]);

    return { following, loading };
}
