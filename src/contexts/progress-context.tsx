'use client';

import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { collection, doc, onSnapshot, FirestoreError } from 'firebase/firestore';
import { useFirestore, useUser, setDocumentNonBlocking, WithId, errorEmitter, FirestorePermissionError } from '@/firebase';
import { ALL_SUBJECTS } from '@/lib/neet-syllabus';
import type { Subject } from '@/lib/types';

export interface ChapterProgress {
  completed: boolean;
  questions: number;
  confidence: number;
}

export type UserChapterProgress = WithId<ChapterProgress>;

export interface ProgressState {
  physics: Record<string, ChapterProgress>;
  'physical-chemistry': Record<string, ChapterProgress>;
  'organic-chemistry': Record<string, ChapterProgress>;
  'inorganic-chemistry': Record<string, ChapterProgress>;
  biology: Record<string, ChapterProgress>;
}

export interface ProgressContextType {
  progress: ProgressState;
  updateProgress: (subject: Subject, chapterId: string, values: Partial<ChapterProgress>) => void;
  isLoaded: boolean;
}

export const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

const initialProgress = (): ProgressState => {
  const state: Partial<ProgressState> = {};
  for (const subject in ALL_SUBJECTS) {
    const chapters = ALL_SUBJECTS[subject as Subject];
    const subjectProgress: Record<string, ChapterProgress> = {};
    chapters.forEach((chapter) => {
      subjectProgress[chapter] = { completed: false, questions: 0, confidence: 50 };
    });
    state[subject as Subject] = subjectProgress;
  }
  return state as ProgressState;
};

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(initialProgress());
  const [isLoaded, setIsLoaded] = useState(false);
  const firestore = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    if (!user || !firestore) {
      setIsLoaded(false);
      return;
    }

    const progressCollectionRef = collection(firestore, 'users', user.uid, 'userChapterProgress');

    const unsubscribe = onSnapshot(
      progressCollectionRef,
      (snapshot) => {
        const newProgress = initialProgress();
        snapshot.forEach((doc) => {
          const data = doc.data();
          const [subject, chapterId] = doc.id.split('___'); // e.g. physics___Units and Measurements
          if (subject in newProgress && chapterId in newProgress[subject as Subject]) {
            newProgress[subject as Subject][chapterId] = {
              completed: data.completed ?? false,
              questions: data.questions ?? 0,
              confidence: data.confidence ?? 50,
            };
          }
        });
        setProgress(newProgress);
        setIsLoaded(true);
      },
      (error: FirestoreError) => {
        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path: progressCollectionRef.path,
        });
        errorEmitter.emit('permission-error', contextualError);
        setIsLoaded(true); // Still allow app to function while error is surfaced
      }
    );

    return () => unsubscribe();
  }, [user, firestore]);

  const updateProgress = useCallback(
    (subject: Subject, chapterId: string, values: Partial<ChapterProgress>) => {
      if (!user || !firestore) return;

      const chapterDocId = `${subject}___${chapterId}`;
      const docRef = doc(firestore, 'users', user.uid, 'userChapterProgress', chapterDocId);

      const currentChapterProgress = progress[subject]?.[chapterId] || { completed: false, questions: 0, confidence: 50 };
      const updatedData = { ...currentChapterProgress, ...values };

      // Optimistic update
      setProgress((prev) => ({
        ...prev,
        [subject]: {
          ...prev[subject],
          [chapterId]: updatedData,
        },
      }));

      // Non-blocking update to Firestore, now including the userId
      setDocumentNonBlocking(docRef, { ...updatedData, userId: user.uid }, { merge: true });
    },
    [user, firestore, progress]
  );

  const value = { progress, updateProgress, isLoaded };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}
