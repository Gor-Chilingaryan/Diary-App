import AsyncStorage from '@react-native-async-storage/async-storage';

import { Goal, GoalStatus } from '../types/goal';

const STORAGE_KEY = '@diary_goals_v1';

const STATUSES: GoalStatus[] = ['active', 'completed', 'failed'];

function isGoalStatus(value: unknown): value is GoalStatus {
  return typeof value === 'string' && STATUSES.includes(value as GoalStatus);
}

function isGoal(value: unknown): value is Goal {
  if (!value || typeof value !== 'object') return false;

  const goal = value as Record<string, unknown>;
  return (
    typeof goal.id === 'string' &&
    typeof goal.title === 'string' &&
    goal.title.trim().length > 0 &&
    (goal.description === undefined || typeof goal.description === 'string') &&
    typeof goal.deadline === 'number' &&
    Number.isFinite(goal.deadline) &&
    isGoalStatus(goal.status) &&
    typeof goal.createdAt === 'number' &&
    Number.isFinite(goal.createdAt)
  );
}

export async function loadGoals(): Promise<Goal[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isGoal);
  } catch (error) {
    console.warn('Failed to load goals', error);
    return [];
  }
}

export async function saveGoals(goals: Goal[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  } catch (error) {
    console.warn('Failed to save goals', error);
  }
}
