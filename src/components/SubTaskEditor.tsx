import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { COLORS } from '../constants/colors';
import { SubTask } from '../types/goal';
import { generateId } from '../utils/id';

interface SubTaskEditorProps {
  subTasks: SubTask[];
  onChange: (subTasks: SubTask[]) => void;
}

export function SubTaskEditor({ subTasks, onChange }: SubTaskEditorProps) {
  const [draft, setDraft] = useState('');

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;

    onChange([...subTasks, { id: generateId(), title: trimmed, completed: false }]);
    setDraft('');
  };

  const handleRemove = (id: string) => {
    onChange(subTasks.filter((task) => task.id !== id));
  };

  return (
    <View>
      {subTasks.map((task) => (
        <View key={task.id} style={styles.row}>
          <Text style={styles.rowText} numberOfLines={2}>{task.title}</Text>
          <TouchableOpacity onPress={() => handleRemove(task.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.removeText}>✕</Text>
          </TouchableOpacity>
        </View>
      ))}

      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          placeholder="Добавить подзадачу..."
          placeholderTextColor={COLORS.textTertiary}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd} activeOpacity={0.85}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  rowText: { flex: 1, color: COLORS.text, fontSize: 14 },
  removeText: { color: COLORS.danger, fontSize: 13, fontWeight: '700', marginLeft: 10 },
  addRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    fontSize: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700', marginTop: -1 },
});
