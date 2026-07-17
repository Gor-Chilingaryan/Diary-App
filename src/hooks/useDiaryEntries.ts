import { useCallback, useEffect, useState } from 'react';

import { DiaryEntry, MoodType } from '../types/diary';
import { generateId } from '../utils/id';
import { loadDiaryEntries, saveDiaryEntries } from '../services/diaryStorage';

function sortEntries(entries: DiaryEntry[]): DiaryEntry[] {
  return [...entries].sort((left, right) => right.createdAt - left.createdAt);
}

export function useDiaryEntries() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isActive = true;

    const bootstrap = async () => {
      const loadedEntries = await loadDiaryEntries();

      if (!isActive) return;

      setEntries(sortEntries(loadedEntries));
      setIsLoaded(true);
    };

    void bootstrap();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    void saveDiaryEntries(entries);
  }, [entries, isLoaded]);

  const addEntry = useCallback((text: string, mood: MoodType) => {
    const newEntry: DiaryEntry = {
      id: generateId(),
      text,
      mood,
      createdAt: Date.now(),
    };

    setEntries((current) => [newEntry, ...current]);
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries((current) => current.filter((entry) => entry.id !== id));
  }, []);

  return {
    entries,
    isLoaded,
    addEntry,
    deleteEntry,
  };
}
