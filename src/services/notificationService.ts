import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { Goal } from '../types/goal';
import { getOfflineMotivationForGoal } from './aiMotivationService';
import { pluralizeGoals } from '../utils/pluralize';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function configureNotifications(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('goal-reminders', {
      name: 'Напоминания о целях',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#8B5CF6',
    });
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

function deadlineNotificationId(goalId: string): string {
  return `goal-deadline-${goalId}`;
}

export async function scheduleDeadlineNotification(goal: Goal): Promise<void> {
  await cancelGoalNotifications(goal.id);

  const triggerTime = goal.deadline - 24 * 3600000;
  if (triggerTime <= Date.now()) return;

  await Notifications.scheduleNotificationAsync({
    identifier: deadlineNotificationId(goal.id),
    content: {
      title: '⏰ Дедлайн уже завтра!',
      body: getOfflineMotivationForGoal(goal, triggerTime),
      sound: true,
    },
    trigger: {
      date: new Date(triggerTime),
      channelId: 'goal-reminders',
    },
  });
}

export async function cancelGoalNotifications(goalId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(deadlineNotificationId(goalId));
  } catch {
    // notification may not exist — safe to ignore
  }
}

const MORNING_CHECKIN_ID = 'morning-checkin';

export async function scheduleMorningCheckIn(activeGoalsCount: number): Promise<void> {
  await cancelMorningCheckIn();
  if (activeGoalsCount === 0) return;

  await Notifications.scheduleNotificationAsync({
    identifier: MORNING_CHECKIN_ID,
    content: {
      title: '☀️ Доброе утро!',
      body: `У тебя ${activeGoalsCount} ${pluralizeGoals(activeGoalsCount)}. Небольшой шаг сегодня приближает к результату!`,
      sound: true,
    },
    trigger: {
      hour: 9,
      minute: 0,
      repeats: true,
      channelId: 'goal-reminders',
    },
  });
}

export async function cancelMorningCheckIn(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(MORNING_CHECKIN_ID);
  } catch {
    // ignore
  }
}
