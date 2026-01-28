'use client';

import { createContext, useState, useCallback, useMemo, useEffect } from 'react';
import { ALL_SUBJECTS } from '@/lib/neet-syllabus';
import type { Subject } from '@/lib/types';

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

const PROGRESS_STORAGE_KEY = 'neet-progress-data';

interface ProgressContextType {
  progress: ProgressState;
  updateProgress: (subject: Subject, chapter: string, values: Partial<ChapterProgress>) => void;
  isLoaded: boolean;
}

export const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(getInitialState());
  const [isLoaded, setIsLoaded] = useState(false);

  // Load progress from localStorage on initial mount
  useEffect(() => {
    try {
      const storedProgress = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (storedProgress) {
        setProgress(JSON.parse(storedProgress));
      }
    } catch (error) {
      console.error("Failed to load progress from local storage", error);
      // If loading fails, we'll just use the initial state
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    // We only save to localStorage if the data has been loaded first
    if (isLoaded) {
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
      } catch (error) {
        console.error("Failed to save progress to local storage", error);
      }
    }
  }, [progress, isLoaded]);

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
