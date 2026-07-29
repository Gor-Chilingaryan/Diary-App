import { Category, CategoryConfig } from '../types/category';

export const CATEGORIES: CategoryConfig[] = [
  { value: 'work', label: 'Работа', emoji: '💼', color: '#60A5FA' },
  { value: 'personal', label: 'Личное', emoji: '🌿', color: '#8B5CF6' },
  { value: 'health', label: 'Здоровье', emoji: '❤️', color: '#4ADE80' },
  { value: 'study', label: 'Учёба', emoji: '📚', color: '#FBBF24' },
];

export function getCategoryConfig(category?: Category | null): CategoryConfig | null {
  if (!category) return null;
  return CATEGORIES.find((item) => item.value === category) ?? null;
}
