
'use client';

import { createContext, useState, useCallback, useMemo, useEffect } from 'react';
import { getSyllabus } from '@/lib/neet-syllabus';
import type { Subject } from '@/lib/types';
import { useUserProfile } from '@/contexts/user-profile-context';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';

export interface ChapterProgress {
  completed: boolean;
  questions: number;
  confidence: number;
}

export type ProgressState = Record<Subject, Record<string, ChapterProgress>>;

const getInitialState = (exam: 'NEET' | 'JEE'): ProgressState => {
  const initialState = {} as ProgressState;
  const syllabus = getSyllabus(exam);
  for (const subject of Object.keys(syllabus) as Subject[]) {
    initialState[subject] = {};
    for (const chapter of syllabus[subject]) {
      initialState[subject][chapter] = {
        completed: false,
        questions: 0,
        confidence: 50,
      };
    }
  }
  return initialState;
};

interface ProgressContextType {
  progress: ProgressState;
  updateProgress: (subject: Subject, chapter: string, values: Partial<ChapterProgress>) => void;
  isLoaded: boolean;
}

export const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { profile, loading: profileLoading } = useUserProfile();
  const firestore = useFirestore();
  const [progress, setProgress] = useState<ProgressState>({} as ProgressState);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load progress from Firestore on mount
  useEffect(() => {
    if (profileLoading || !profile || !profile.onboardingCompleted) {
      if (!profileLoading) setIsLoaded(true);
      return;
    };

    const docRef = doc(firestore, 'userProgress', profile.uid);
    let isMounted = true;

    const fetchProgress = async () => {
      try {
        const docSnap = await getDoc(docRef);
        if (isMounted) {
          if (docSnap.exists()) {
            const storedProgress = docSnap.data().progress;
            const initialState = getInitialState(profile.exam!);
            // Merge with initial state to handle syllabus changes
            for (const subject of Object.keys(initialState) as Subject[]) {
              if (storedProgress[subject]) {
                initialState[subject] = { ...initialState[subject], ...storedProgress[subject] };
              }
            }
            setProgress(initialState);
          } else {
            // No progress doc, create one
            const newProgress = getInitialState(profile.exam!);
            await setDoc(docRef, { progress: newProgress });
            setProgress(newProgress);
          }
        }
      } catch (error) {
        console.error("Failed to load progress from Firestore", error);
        if (isMounted) setProgress(getInitialState(profile.exam!));
      } finally {
        if (isMounted) setIsLoaded(true);
      }
    };
    
    fetchProgress();
    
    return () => { isMounted = false; };
  }, [profile, profileLoading, firestore]);

  const updateProgress = useCallback((subject: Subject, chapter: string, values: Partial<ChapterProgress>) => {
    if (!profile) return;

    setProgress(prev => {
      const newProgressState = { ...prev };
      const currentChapterProgress = newProgressState[subject]?.[chapter] || { completed: false, questions: 0, confidence: 50 };
      
      newProgressState[subject] = {
        ...newProgressState[subject],
        [chapter]: {
          ...currentChapterProgress,
          ...values,
        },
      };

      // Save to Firestore
      const docRef = doc(firestore, 'userProgress', profile.uid);
      setDoc(docRef, { progress: newProgressState }).catch(error => {
        console.error("Failed to save progress to Firestore", error);
      });

      return newProgressState;
    });
  }, [profile, firestore]);

  const value = useMemo(() => ({
    progress,
    updateProgress,
    isLoaded,
  }), [progress, updateProgress, isLoaded]);

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}
