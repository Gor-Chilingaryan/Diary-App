import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';

import { COLORS } from '../constants/colors';
import { Category } from '../types/category';
import { SubTask } from '../types/goal';
import { CategoryPicker } from './CategoryPicker';
import { SubTaskEditor } from './SubTaskEditor';

interface AddGoalModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (
    title: string,
    description: string,
    deadline: number,
    category: Category | undefined,
    subTasks: SubTask[],
  ) => void;
}

function getDefaultDeadline(): Date {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(20, 0, 0, 0);
  return date;
}

export function AddGoalModal({ visible, onClose, onSave }: AddGoalModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState<Date>(getDefaultDeadline());
  const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);
  const [category, setCategory] = useState<Category | undefined>(undefined);
  const [subTasks, setSubTasks] = useState<SubTask[]>([]);
  const slideAnim = useRef(new Animated.Value(Dimensions.get('window').height)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        damping: 20,
        stiffness: 150,
        mass: 0.8,
      }).start();
      return;
    }

    slideAnim.setValue(Dimensions.get('window').height);
    setTitle('');
    setDescription('');
    setDeadline(getDefaultDeadline());
    setPickerMode(null);
    setCategory(undefined);
    setSubTasks([]);
  }, [slideAnim, visible]);

  const handleSave = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert('Укажите название', 'Напишите, чего вы хотите достичь.');
      return;
    }

    if (deadline.getTime() <= Date.now()) {
      Alert.alert('Некорректный срок', 'Выберите дату и время в будущем.');
      return;
    }

    onSave(trimmedTitle, description, deadline.getTime(), category, subTasks);
  };

  const handlePickerChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setPickerMode(null);
    if (event.type === 'dismissed' || !selected) return;

    const next = new Date(deadline);
    if (pickerMode === 'date') {
      next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    } else {
      next.setHours(selected.getHours(), selected.getMinutes());
    }
    setDeadline(next);
  };

  const dateLabel = deadline.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  const timeLabel = deadline.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoiding}
        >
          <Animated.View style={[styles.modalContent, { transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Новая цель</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Text style={styles.modalClose}>Отмена</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionLabel}>Название</Text>
              <TextInput
                style={styles.input}
                placeholder="Например, пробежать 5 км"
                placeholderTextColor={COLORS.textTertiary}
                value={title}
                onChangeText={setTitle}
                autoFocus
              />

              <Text style={styles.sectionLabel}>Описание (необязательно)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Детали, шаги, мотивация..."
                placeholderTextColor={COLORS.textTertiary}
                value={description}
                onChangeText={setDescription}
                multiline
                textAlignVertical="top"
              />

              <Text style={styles.sectionLabel}>Тег</Text>
              <CategoryPicker value={category} onChange={setCategory} />

              <Text style={styles.sectionLabel}>Срок</Text>
              <View style={styles.deadlineRow}>
                <TouchableOpacity style={styles.deadlineBtn} onPress={() => setPickerMode('date')} activeOpacity={0.8}>
                  <Text style={styles.deadlineBtnText}>{dateLabel}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deadlineBtn} onPress={() => setPickerMode('time')} activeOpacity={0.8}>
                  <Text style={styles.deadlineBtnText}>{timeLabel}</Text>
                </TouchableOpacity>
              </View>

              {pickerMode && (
                <DateTimePicker
                  value={deadline}
                  mode={pickerMode}
                  is24Hour
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={handlePickerChange}
                  themeVariant="dark"
                />
              )}

              {Platform.OS === 'ios' && pickerMode && (
                <TouchableOpacity style={styles.pickerDoneBtn} onPress={() => setPickerMode(null)} activeOpacity={0.85}>
                  <Text style={styles.pickerDoneBtnText}>Готово</Text>
                </TouchableOpacity>
              )}

              <Text style={[styles.sectionLabel, { marginTop: 4 }]}>Подзадачи (необязательно)</Text>
              <SubTaskEditor subTasks={subTasks} onChange={setSubTasks} />
            </ScrollView>

            <TouchableOpacity
              style={[styles.saveBtn, !title.trim() && styles.saveBtnDisabled]}
              onPress={handleSave}
              activeOpacity={0.85}
              disabled={!title.trim()}
            >
              <Text style={styles.saveBtnText}>Создать цель</Text>
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  keyboardAvoiding: { flex: 1, justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    maxHeight: '90%',
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { color: COLORS.text, fontSize: 21, fontWeight: '700' },
  modalClose: { color: COLORS.accent, fontSize: 15, fontWeight: '600' },
  sectionLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    fontSize: 15,
    padding: 14,
    marginBottom: 18,
  },
  textArea: { minHeight: 90, maxHeight: 160 },
  deadlineRow: { flexDirection: 'row', gap: 10, marginBottom: 6 },
  deadlineBtn: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deadlineBtnText: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  pickerDoneBtn: {
    backgroundColor: COLORS.accentSoft,
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  pickerDoneBtnText: { color: COLORS.accent, fontSize: 14, fontWeight: '700' },
  saveBtn: { backgroundColor: COLORS.accent, borderRadius: 18, paddingVertical: 16, alignItems: 'center', marginTop: 16 },
  saveBtnDisabled: { backgroundColor: COLORS.surfaceElevated },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
