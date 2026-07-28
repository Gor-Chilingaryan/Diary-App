export type GoalStatus = 'active' | 'completed' | 'failed';

export interface Goal {
  id: string;
  title: string;
  description?: string;
  deadline: number; // timestamp (ms)
  status: GoalStatus;
  createdAt: number;
}
