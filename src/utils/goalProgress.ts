import { SubTask } from '../types/goal';

export function calculateGoalProgress(subTasks: SubTask[]): number {
  if (!subTasks || subTasks.length === 0) return 0;

  const completed = subTasks.filter((task) => task.completed).length;
  return Math.round((completed / subTasks.length) * 100);
}
