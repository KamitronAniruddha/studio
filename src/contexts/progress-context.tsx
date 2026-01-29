'use client';

import { createContext, useState, useCallback, useMemo, useEffect } from 'react';
import { ALL_SUBJECTS } from '@/lib/neet-syllabus';
import type { Subject } from '@/lib/types';
import { useUser } from '@/firebase/auth/use-user';

export interface ChapterProgress {
  completed: boolean;
  questions: number;
  confidence: number;
}

export type ProgressState = Record<Subject, Record<string, ChapterProgress>>;

const getInitialState = (): ProgressState => {
  const initialState = {} as ProgressState;
  for (const subject of Object.keys(ALL_SUBJECTS) as Subject[]) {
    initialState[subject] = {};
    for (const chapter of ALL_SUBJECTS[subject]) {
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
  const { user, loading: isUserLoading } = useUser();
  const [progress, setProgress] = useState<ProgressState>(getInitialState());
  const [isLoaded, setIsLoaded] = useState(false);

  const getStorageKey = useCallback(() => {
    if (!user) return null;
    return `neet-progress-data-${user.uid}`;
  }, [user]);

  // Load progress from localStorage on initial mount, but only after user is loaded
  useEffect(() => {
    if (isUserLoading) return; // Wait for user to be available

    const storageKey = getStorageKey();
    if (!storageKey) {
        setIsLoaded(true);
        setProgress(getInitialState()); // Reset to initial if user logs out
        return; 
    };

    try {
      const storedProgress = localStorage.getItem(storageKey);
      if (storedProgress) {
        const parsedProgress = JSON.parse(storedProgress);
        // It's good practice to merge with initial state to handle syllabus changes
        const initialState = getInitialState();
        for (const subject of Object.keys(initialState) as Subject[]) {
            if (parsedProgress[subject]) {
                initialState[subject] = { ...initialState[subject], ...parsedProgress[subject] };
            }
        }
        setProgress(initialState);
      } else {
        // If no data is stored for this user, start with a fresh state.
        setProgress(getInitialState());
      }
    } catch (error) {
      console.error("Failed to load progress from local storage", error);
      setProgress(getInitialState());
    } finally {
      setIsLoaded(true);
    }
  }, [isUserLoading, getStorageKey]);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    if (!isLoaded || isUserLoading) return;

    const storageKey = getStorageKey();
    if (!storageKey) return; // No user, nothing to save

    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch (error) {
      console.error("Failed to save progress to local storage", error);
    }
  }, [progress, isLoaded, isUserLoading, getStorageKey]);

  const updateProgress = useCallback((subject: Subject, chapter: string, values: Partial<ChapterProgress>) => {
    setProgress(prev => {
      const newProgress = { ...prev };
      const currentChapterProgress = newProgress[subject]?.[chapter] || { completed: false, questions: 0, confidence: 50 };
      
      newProgress[subject] = {
        ...newProgress[subject],
        [chapter]: {
          ...currentChapterProgress,
          ...values,
        },
      };
      return newProgress;
    });
  }, []);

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
