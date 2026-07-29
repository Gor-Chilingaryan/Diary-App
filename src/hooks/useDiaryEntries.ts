import { useCallback, useEffect, useState } from 'react';

import { DiaryEntry, MoodType } from '../types/diary';
import { Category } from '../types/category';
import { generateId } from '../utils/id';
import { loadDiaryEntries, saveDiaryEntries } from '../services/diaryStorage';
import { deleteVoiceNote } from '../services/audioService';

function sortEntries(entries: DiaryEntry[]): DiaryEntry[] {
  return [...entries].sort((left, right) => right.createdAt - left.createdAt);
}

interface AddEntryOptions {
  category?: Category;
  audioUri?: string;
  audioDurationMs?: number;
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

  const addEntry = useCallback((text: string, mood: MoodType, options: AddEntryOptions = {}) => {
    const newEntry: DiaryEntry = {
      id: generateId(),
      text,
      mood,
      createdAt: Date.now(),
      category: options.category,
      audioUri: options.audioUri,
      audioDurationMs: options.audioDurationMs,
    };

    setEntries((current) => [newEntry, ...current]);
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries((current) => {
      const target = current.find((entry) => entry.id === id);
      if (target?.audioUri) void deleteVoiceNote(target.audioUri);
      return current.filter((entry) => entry.id !== id);
    });
  }, []);

  return {
    entries,
    isLoaded,
    addEntry,
    deleteEntry,
  };
}
