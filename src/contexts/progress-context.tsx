'use client';

import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { ALL_SUBJECTS } from '@/lib/neet-syllabus';
import type { Subject } from '@/lib/types';

export interface ChapterProgress {
  completed: boolean;
  questions: number;
}

export interface ProgressState {
  physics: Record<string, ChapterProgress>;
  chemistry: Record<string, ChapterProgress>;
  biology: Record<string, ChapterProgress>;
}

export interface ProgressContextType {
  progress: ProgressState;
  updateProgress: (subject: Subject, chapter: string, values: Partial<ChapterProgress>) => void;
  isLoaded: boolean;
}

export const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

const initialProgress = (): ProgressState => {
  const state: Partial<ProgressState> = {};
  for (const subject in ALL_SUBJECTS) {
    const chapters = ALL_SUBJECTS[subject as Subject];
    const subjectProgress: Record<string, ChapterProgress> = {};
    chapters.forEach((chapter) => {
      subjectProgress[chapter] = { completed: false, questions: 0 };
    });
    state[subject as Subject] = subjectProgress;
  }
  return state as ProgressState;
};

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(initialProgress());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedProgress = localStorage.getItem('neetProgress');
      if (storedProgress) {
        const parsedProgress = JSON.parse(storedProgress);
        // Basic validation to merge stored data with initial structure
        const mergedProgress = initialProgress();
        Object.keys(mergedProgress).forEach(subjectKey => {
            const subject = subjectKey as Subject;
            if (parsedProgress[subject]) {
                Object.keys(mergedProgress[subject]).forEach(chapter => {
                    if(parsedProgress[subject][chapter]) {
                        mergedProgress[subject][chapter] = parsedProgress[subject][chapter];
                    }
                });
            }
        });
        setProgress(mergedProgress);
      }
    } catch (error) {
      console.error('Failed to load progress from localStorage', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem('neetProgress', JSON.stringify(progress));
      } catch (error) {
        console.error('Failed to save progress to localStorage', error);
      }
    }
  }, [progress, isLoaded]);

  const updateProgress = useCallback(
    (subject: Subject, chapter: string, values: Partial<ChapterProgress>) => {
      setProgress((prev) => {
        const newProgress = { ...prev };
        newProgress[subject] = {
          ...newProgress[subject],
          [chapter]: {
            ...newProgress[subject][chapter],
            ...values,
          },
        };
        return newProgress;
      });
    },
    []
  );

  const value = { progress, updateProgress, isLoaded };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}
