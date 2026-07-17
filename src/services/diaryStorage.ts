import AsyncStorage from '@react-native-async-storage/async-storage';

import { DiaryEntry, MoodType } from '../types/diary';

const STORAGE_KEY = '@diary_entries_v1';

const MOOD_TYPES: MoodType[] = ['great', 'good', 'neutral', 'bad', 'terrible'];

function isMoodType(value: unknown): value is MoodType {
  return typeof value === 'string' && MOOD_TYPES.includes(value as MoodType);
}

function isDiaryEntry(value: unknown): value is DiaryEntry {
  if (!value || typeof value !== 'object') return false;

  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.text === 'string' &&
    entry.text.trim().length > 0 &&
    isMoodType(entry.mood) &&
    typeof entry.createdAt === 'number' &&
    Number.isFinite(entry.createdAt)
  );
}

export async function loadDiaryEntries(): Promise<DiaryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isDiaryEntry);
  } catch (error) {
    console.warn('Failed to load diary entries', error);
    return [];
  }
}

export async function saveDiaryEntries(entries: DiaryEntry[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {
    console.warn('Failed to save diary entries', error);
  }
}
