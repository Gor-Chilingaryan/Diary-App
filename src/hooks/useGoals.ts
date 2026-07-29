import { useCallback, useEffect, useState } from 'react';

import { Goal, GoalStatus, SubTask } from '../types/goal';
import { Category } from '../types/category';
import { generateId } from '../utils/id';
import { loadGoals, saveGoals } from '../services/goalStorage';
import {
  cancelGoalNotifications,
  cancelMorningCheckIn,
  requestNotificationPermissions,
  scheduleDeadlineNotification,
  scheduleMorningCheckIn,
} from '../services/notificationService';

function sortGoals(goals: Goal[]): Goal[] {
  return [...goals].sort((a, b) => a.deadline - b.deadline);
}

export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isActive = true;

    const bootstrap = async () => {
      await requestNotificationPermissions();
      const loadedGoals = await loadGoals();

      if (!isActive) return;

      setGoals(sortGoals(loadedGoals));
      setIsLoaded(true);
    };

    void bootstrap();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    void saveGoals(goals);
  }, [goals, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;

    const checkExpired = () => {
      const now = Date.now();
      setGoals((current) => {
        let changed = false;
        const next = current.map((goal) => {
          if (goal.status === 'active' && goal.deadline < now) {
            changed = true;
            return { ...goal, status: 'failed' as GoalStatus };
          }
          return goal;
        });
        return changed ? next : current;
      });
    };

    checkExpired();
    const interval = setInterval(checkExpired, 60000);
    return () => clearInterval(interval);
  }, [isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;

    const activeCount = goals.filter((g) => g.status === 'active').length;
    if (activeCount === 0) {
      void cancelMorningCheckIn();
    } else {
      void scheduleMorningCheckIn(activeCount);
    }
  }, [goals, isLoaded]);

  const addGoal = useCallback(
    (
      title: string,
      description: string,
      deadline: number,
      category?: Category,
      subTasks: SubTask[] = [],
    ) => {
      const newGoal: Goal = {
        id: generateId(),
        title,
        description: description.trim().length > 0 ? description.trim() : undefined,
        deadline,
        status: 'active',
        createdAt: Date.now(),
        category,
        subTasks,
      };

      setGoals((current) => sortGoals([newGoal, ...current]));
      void scheduleDeadlineNotification(newGoal);
    },
    [],
  );

  const completeGoal = useCallback((id: string) => {
    setGoals((current) =>
      current.map((goal) => (goal.id === id ? { ...goal, status: 'completed' as GoalStatus } : goal))
    );
    void cancelGoalNotifications(id);
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setGoals((current) => current.filter((goal) => goal.id !== id));
    void cancelGoalNotifications(id);
  }, []);

  const toggleSubTask = useCallback((goalId: string, subTaskId: string) => {
    setGoals((current) =>
      current.map((goal) => {
        if (goal.id !== goalId) return goal;
        return {
          ...goal,
          subTasks: goal.subTasks.map((task) =>
            task.id === subTaskId ? { ...task, completed: !task.completed } : task,
          ),
        };
      }),
    );
  }, []);

  return {
    goals,
    activeGoals: goals.filter((g) => g.status === 'active'),
    completedGoals: goals.filter((g) => g.status === 'completed'),
    failedGoals: goals.filter((g) => g.status === 'failed'),
    isLoaded,
    addGoal,
    completeGoal,
    deleteGoal,
    toggleSubTask,
  };
}
