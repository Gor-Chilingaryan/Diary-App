import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLORS } from '../constants/colors';
import { getCategoryConfig } from '../constants/categories';
import { Goal } from '../types/goal';
import { formatDeadline, getCountdownLabel } from '../utils/date';
import { SubTaskChecklist } from './SubTaskChecklist';

interface GoalCardProps {
  goal: Goal;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleSubTask: (goalId: string, subTaskId: string) => void;
}

const STATUS_META: Record<Goal['status'], { label: string; color: string }> = {
  active: { label: 'Активна', color: COLORS.accent },
  completed: { label: 'Завершена', color: '#4ADE80' },
  failed: { label: 'Просрочена', color: COLORS.danger },
};

export function GoalCard({ goal, onComplete, onDelete, onToggleSubTask }: GoalCardProps) {
  const meta = STATUS_META[goal.status];
  const categoryConfig = getCategoryConfig(goal.category);

  const handleDeletePress = () => {
    Alert.alert('Удалить цель?', 'Это действие нельзя отменить.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => onDelete(goal.id) },
    ]);
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={[styles.statusDot, { backgroundColor: meta.color }]} />
        <Text style={styles.title} numberOfLines={2}>{goal.title}</Text>
        <TouchableOpacity
          onPress={handleDeletePress}
          style={styles.deleteBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      </View>

      {categoryConfig && (
        <View style={[styles.tagBadge, { backgroundColor: `${categoryConfig.color}22`, borderColor: categoryConfig.color }]}>
          <Text style={[styles.tagBadgeText, { color: categoryConfig.color }]}>
            {categoryConfig.emoji} {categoryConfig.label}
          </Text>
        </View>
      )}

      {goal.description ? (
        <Text style={styles.description} numberOfLines={3}>{goal.description}</Text>
      ) : null}

      <SubTaskChecklist
        subTasks={goal.subTasks}
        onToggle={(subTaskId) => onToggleSubTask(goal.id, subTaskId)}
        interactive={goal.status === 'active'}
      />

      <View style={styles.footerRow}>
        <View>
          <Text style={styles.deadline}>{formatDeadline(goal.deadline)}</Text>
          <Text style={[styles.countdown, { color: meta.color }]}>
            {goal.status === 'active' ? getCountdownLabel(goal.deadline) : meta.label}
          </Text>
        </View>

        {goal.status === 'active' && (
          <TouchableOpacity style={styles.completeBtn} onPress={() => onComplete(goal.id)} activeOpacity={0.85}>
            <Text style={styles.completeBtnText}>Готово</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  title: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  deleteBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.dangerSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  deleteBtnText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  tagBadge: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 4,
    paddingHorizontal: 9,
    marginBottom: 8,
  },
  tagBadgeText: { fontSize: 11, fontWeight: '700' },
  description: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 8,
  },
  deadline: {
    color: COLORS.textTertiary,
    fontSize: 11,
  },
  countdown: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  completeBtn: {
    backgroundColor: COLORS.accentSoft,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  completeBtnText: {
    color: COLORS.accent,
    fontSize: 13,
    fontWeight: '700',
  },
});
