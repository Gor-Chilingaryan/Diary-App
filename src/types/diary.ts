import { Category } from './category';

export type MoodType = 'great' | 'good' | 'neutral' | 'bad' | 'terrible';

export interface MoodConfig {
  type: MoodType;
  emoji: string;
  label: string;
  color: string;
}

export interface DiaryEntry {
  id: string;
  text: string;
  mood: MoodType;
  createdAt: number;
  category?: Category;
  audioUri?: string;
  audioDurationMs?: number;
}
