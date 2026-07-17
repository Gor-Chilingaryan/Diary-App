import { MoodConfig, MoodType } from '../types/diary';

export const MOODS: MoodConfig[] = [
  { type: 'great', emoji: '🤩', label: 'Отлично', color: '#4ADE80' },
  { type: 'good', emoji: '🙂', label: 'Хорошо', color: '#60A5FA' },
  { type: 'neutral', emoji: '😐', label: 'Нормально', color: '#FBBF24' },
  { type: 'bad', emoji: '😔', label: 'Плохо', color: '#FB923C' },
  { type: 'terrible', emoji: '😢', label: 'Ужасно', color: '#F87171' },
];

export function getMoodConfig(mood: MoodType): MoodConfig {
  return MOODS.find((item) => item.type === mood) ?? MOODS[2];
}
