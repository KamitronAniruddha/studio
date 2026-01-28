'use client';

import { useContext } from 'react';
import { ProgressContext, type ProgressContextType } from '@/contexts/progress-context';

export function useProgress(): ProgressContextType {
  const context = useContext(ProgressContext);
  if (context === undefined) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}
