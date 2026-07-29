export type Category = 'work' | 'personal' | 'health' | 'study';

export interface CategoryConfig {
  value: Category;
  label: string;
  emoji: string;
  color: string;
}
