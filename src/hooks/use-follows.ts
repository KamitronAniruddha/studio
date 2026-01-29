
'use client';

import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase/provider';
import { useUserProfile } from '@/contexts/user-profile-context';
import { collection, onSnapshot, query } from 'firebase/firestore';

export const useFollows = () => {
    const { profile } = useUserProfile();
    const firestore = useFirestore();
    const [following, setFollowing] = useState<string[]>([]);
    const [followers, setFollowers] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!profile?.uid) {
            if (profile === null) {
                 setLoading(false);
            }
            return;
        }

        setLoading(true);

        const followingRef = collection(firestore, 'users', profile.uid, 'following');
        const followersRef = collection(firestore, 'users', profile.uid, 'followers');

        const unsubFollowing = onSnapshot(followingRef, (snapshot) => {
            const followingUids = snapshot.docs.map(doc => doc.id);
            setFollowing(followingUids);
        }, (error) => {
            console.error("Error fetching following list:", error);
        });

        const unsubFollowers = onSnapshot(followersRef, (snapshot) => {
            const followerUids = snapshot.docs.map(doc => doc.id);
            setFollowers(followerUids);
        }, (error) => {
            console.error("Error fetching followers list:", error);
        });

        // Determine loading state
        Promise.all([
            new Promise(resolve => onSnapshot(followingRef, resolve)),
            new Promise(resolve => onSnapshot(followersRef, resolve))
        ]).then(() => setLoading(false));


        return () => {
            unsubFollowing();
            unsubFollowers();
        };
    }, [profile?.uid, firestore, profile]);

    return { following, followers, loading };
};
