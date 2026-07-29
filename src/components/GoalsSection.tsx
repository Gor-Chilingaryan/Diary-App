import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLORS } from '../constants/colors';
import { DiaryEntry } from '../types/diary';
import { Goal } from '../types/goal';
import { UserProfile } from '../types/profile';
import { GoalCard } from './GoalCard';
import { MotivationBanner } from './MotivationBanner';
import { pluralizeGoals } from '../utils/pluralize';

interface GoalsSectionProps {
  goals: Goal[];
  activeGoals: Goal[];
  completedGoals: Goal[];
  failedGoals: Goal[];
  profile?: UserProfile | null;
  latestEntry?: DiaryEntry | null;
  onAddGoal: () => void;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleSubTask: (goalId: string, subTaskId: string) => void;
}

export function GoalsSection({
  goals,
  activeGoals,
  completedGoals,
  failedGoals,
  profile,
  latestEntry,
  onAddGoal,
  onComplete,
  onDelete,
  onToggleSubTask,
}: GoalsSectionProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [showArchive, setShowArchive] = useState(false);

  const archived = [...completedGoals, ...failedGoals].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.headerRow} onPress={() => setCollapsed((v) => !v)} activeOpacity={0.7}>
        <View>
          <Text style={styles.title}>Цели</Text>
          <Text style={styles.subtitle}>{activeGoals.length} {pluralizeGoals(activeGoals.length)}</Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={onAddGoal} style={styles.addBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
          <Text style={styles.collapseIcon}>{collapsed ? '▸' : '▾'}</Text>
        </View>
      </TouchableOpacity>

      {!collapsed && (
        <View style={styles.body}>
          <MotivationBanner goals={goals} profile={profile} latestEntry={latestEntry} />

          {activeGoals.length === 0 ? (
            <Text style={styles.emptyText}>Пока нет активных целей. Добавьте первую!</Text>
          ) : (
            activeGoals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onComplete={onComplete}
                onDelete={onDelete}
                onToggleSubTask={onToggleSubTask}
              />
            ))
          )}

          {archived.length > 0 && (
            <TouchableOpacity onPress={() => setShowArchive((v) => !v)} style={styles.archiveToggle}>
              <Text style={styles.archiveToggleText}>
                {showArchive ? 'Скрыть архив' : `Показать архив (${archived.length})`}
              </Text>
            </TouchableOpacity>
          )}

          {showArchive && archived.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onComplete={onComplete}
              onDelete={onDelete}
              onToggleSubTask={onToggleSubTask}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: COLORS.text, fontSize: 18, fontWeight: '700' },
  subtitle: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  addBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600', marginTop: -1 },
  collapseIcon: { color: COLORS.textTertiary, fontSize: 14 },
  body: { marginTop: 16 },
  emptyText: { color: COLORS.textTertiary, fontSize: 13, textAlign: 'center', paddingVertical: 16 },
  archiveToggle: { paddingVertical: 10, alignItems: 'center' },
  archiveToggleText: { color: COLORS.accent, fontSize: 13, fontWeight: '600' },
});
