import AsyncStorage from '@react-native-async-storage/async-storage';

import { Goal, GoalStatus, SubTask } from '../types/goal';
import { Category } from '../types/category';

const STORAGE_KEY = '@diary_goals_v1';

const STATUSES: GoalStatus[] = ['active', 'completed', 'failed'];
const CATEGORY_TYPES: Category[] = ['work', 'personal', 'health', 'study'];

function isGoalStatus(value: unknown): value is GoalStatus {
  return typeof value === 'string' && STATUSES.includes(value as GoalStatus);
}

function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && CATEGORY_TYPES.includes(value as Category);
}

function isSubTask(value: unknown): value is SubTask {
  if (!value || typeof value !== 'object') return false;
  const task = value as Record<string, unknown>;
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    task.title.trim().length > 0 &&
    typeof task.completed === 'boolean'
  );
}

function normalizeGoal(goal: Record<string, unknown>): Goal {
  const rawSubTasks = Array.isArray(goal.subTasks) ? goal.subTasks : [];

  return {
    id: goal.id as string,
    title: goal.title as string,
    description: typeof goal.description === 'string' ? goal.description : undefined,
    deadline: goal.deadline as number,
    status: goal.status as GoalStatus,
    createdAt: goal.createdAt as number,
    category: isCategory(goal.category) ? (goal.category as Category) : undefined,
    subTasks: rawSubTasks.filter(isSubTask),
  };
}

function isGoalShape(value: unknown): value is Record<string, unknown> {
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

    return parsed.filter(isGoalShape).map(normalizeGoal);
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
