
'use client';

import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase/provider';
import { useUserProfile } from '@/contexts/user-profile-context';
import { collection, onSnapshot, query } from 'firebase/firestore';

export const useConnections = () => {
    const { profile } = useUserProfile();
    const firestore = useFirestore();
    const [connections, setConnections] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!profile?.uid) {
            if (!profile) { // only set loading false if profile is truly null, not just loading
                 setLoading(false);
            }
            return;
        }

        setLoading(true);
        const connectionsRef = collection(firestore, 'users', profile.uid, 'connections');
        const q = query(connectionsRef);

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const connectionUids = snapshot.docs.map(doc => doc.id);
            setConnections(connectionUids);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching connections:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [profile?.uid, firestore, profile]);

    return { connections, loading };
};
