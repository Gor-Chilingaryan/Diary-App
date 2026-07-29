import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLORS } from '../constants/colors';
import { SubTask } from '../types/goal';
import { calculateGoalProgress } from '../utils/goalProgress';

interface SubTaskChecklistProps {
  subTasks: SubTask[];
  onToggle: (subTaskId: string) => void;
  interactive?: boolean;
}

export function ProgressBar({ percent }: { percent: number }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${percent}%` }]} />
    </View>
  );
}

export function SubTaskChecklist({ subTasks, onToggle, interactive = true }: SubTaskChecklistProps) {
  if (subTasks.length === 0) return null;

  const percent = calculateGoalProgress(subTasks);

  return (
    <View style={styles.wrap}>
      <View style={styles.progressRow}>
        <ProgressBar percent={percent} />
        <Text style={styles.progressLabel}>{percent}%</Text>
      </View>

      {subTasks.map((task) => (
        <TouchableOpacity
          key={task.id}
          style={styles.taskRow}
          onPress={() => interactive && onToggle(task.id)}
          activeOpacity={interactive ? 0.7 : 1}
          disabled={!interactive}
        >
          <View style={[styles.checkbox, task.completed && styles.checkboxChecked]}>
            {task.completed && <Text style={styles.checkboxMark}>✓</Text>}
          </View>
          <Text style={[styles.taskText, task.completed && styles.taskTextDone]} numberOfLines={2}>
            {task.title}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 10, marginBottom: 4 },
  progressRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.surfaceElevated,
    overflow: 'hidden',
    marginRight: 8,
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  progressLabel: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700', minWidth: 32, textAlign: 'right' },
  taskRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  checkboxChecked: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  checkboxMark: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  taskText: { flex: 1, color: COLORS.textSecondary, fontSize: 13 },
  taskTextDone: { color: COLORS.textTertiary, textDecorationLine: 'line-through' },
});
