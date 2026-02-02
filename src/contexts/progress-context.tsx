
'use client';

import { createContext, useState, useCallback, useMemo, useEffect } from 'react';
import { useSyllabus, type SyllabusData } from '@/contexts/syllabus-context';
import type { Subject } from '@/lib/types';
import { useUserProfile } from '@/contexts/user-profile-context';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';

export interface ChapterProgress {
  completed: boolean;
  questions: number;
  confidence: number;
  revisions: number[]; // Array of timestamps
}

export type ProgressState = Record<Subject, Record<string, ChapterProgress>>;

const getInitialState = (exam: 'NEET' | 'JEE', syllabusData: SyllabusData | null): ProgressState => {
  const initialState = {} as ProgressState;
  if (!syllabusData) return initialState;

  const examSyllabus = syllabusData[exam];
  if (!examSyllabus) return initialState;
  
  for (const subjectKey of Object.keys(examSyllabus)) {
    const subject = subjectKey as Subject;
    const subjectData = examSyllabus[subject];
    if(subjectData) {
        initialState[subject] = {};
        for (const chapter of subjectData.chapters) {
          initialState[subject][chapter] = {
            completed: false,
            questions: 0,
            confidence: 50,
            revisions: [],
          };
        }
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
  const { syllabuses, loading: syllabusLoading } = useSyllabus();
  const firestore = useFirestore();
  const [progress, setProgress] = useState<ProgressState>({} as ProgressState);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load progress from Firestore on mount
  useEffect(() => {
    if (profileLoading || syllabusLoading || !profile || !profile.onboardingCompleted || !syllabuses) {
      if (!profileLoading && !syllabusLoading) setIsLoaded(true);
      return;
    };

    const docRef = doc(firestore, 'userProgress', profile.uid);
    let isMounted = true;

    const fetchProgress = async () => {
      try {
        const docSnap = await getDoc(docRef);
        if (isMounted) {
          const initialState = getInitialState(profile.exam!, syllabuses);
          if (docSnap.exists()) {
            const storedProgress = docSnap.data().progress;
            // Merge with initial state to handle syllabus changes
            for (const subject of Object.keys(initialState) as Subject[]) {
              if (storedProgress[subject]) {
                 for (const chapter of Object.keys(initialState[subject])) {
                    if (storedProgress[subject][chapter]) {
                        initialState[subject][chapter] = {
                            ...initialState[subject][chapter],
                            ...storedProgress[subject][chapter],
                        }
                    }
                 }
              }
            }
            setProgress(initialState);
          } else {
            // No progress doc, create one
            await setDoc(docRef, { progress: initialState });
            setProgress(initialState);
          }
        }
      } catch (error) {
        console.error("Failed to load progress from Firestore", error);
        if (isMounted && profile.exam) setProgress(getInitialState(profile.exam, syllabuses));
      } finally {
        if (isMounted) setIsLoaded(true);
      }
    };
    
    fetchProgress();
    
    return () => { isMounted = false; };
  }, [profile, profileLoading, firestore, syllabuses, syllabusLoading]);

  const updateProgress = useCallback((subject: Subject, chapter: string, values: Partial<ChapterProgress>) => {
    if (!profile) return;

    setProgress(prev => {
      const newProgressState = { ...prev };
      const currentChapterProgress = newProgressState[subject]?.[chapter] || { completed: false, questions: 0, confidence: 50, revisions: [] };
      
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
