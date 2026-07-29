import { Category } from './category';

export type GoalStatus = 'active' | 'completed' | 'failed';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  deadline: number; // timestamp (ms)
  status: GoalStatus;
  createdAt: number;
  category?: Category;
  subTasks: SubTask[];
}
