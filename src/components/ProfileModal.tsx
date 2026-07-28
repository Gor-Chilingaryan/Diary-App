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

import { COLORS } from '../constants/colors';
import { AITone, UserProfile } from '../types/profile';

interface ProfileModalProps {
  visible: boolean;
  profile: UserProfile | null;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
}

const TONE_OPTIONS: { value: AITone; label: string; hint: string }[] = [
  { value: 'friendly', label: 'Дружелюбный', hint: 'Тёплая поддержка' },
  { value: 'strict', label: 'Тренер', hint: 'Строго и по делу' },
  { value: 'philosophical', label: 'Философ', hint: 'Вдумчиво и глубоко' },
];

function getDefaultProfile(): UserProfile {
  return { name: '', mainMotivator: '', aiTone: 'friendly', hobbies: '' };
}

export function ProfileModal({ visible, profile, onClose, onSave }: ProfileModalProps) {
  const [name, setName] = useState('');
  const [mainMotivator, setMainMotivator] = useState('');
  const [aiTone, setAiTone] = useState<AITone>('friendly');
  const [hobbies, setHobbies] = useState('');
  const slideAnim = useRef(new Animated.Value(Dimensions.get('window').height)).current;

  useEffect(() => {
    if (visible) {
      const current = profile ?? getDefaultProfile();
      setName(current.name);
      setMainMotivator(current.mainMotivator);
      setAiTone(current.aiTone);
      setHobbies(current.hobbies ?? '');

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
  }, [profile, slideAnim, visible]);

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Укажите имя', 'Как к вам обращаться?');
      return;
    }

    const trimmedMotivator = mainMotivator.trim();
    if (!trimmedMotivator) {
      Alert.alert('Укажите главную цель', 'Что для вас сейчас важнее всего?');
      return;
    }

    onSave({
      name: trimmedName,
      mainMotivator: trimmedMotivator,
      aiTone,
      hobbies: hobbies.trim().length > 0 ? hobbies.trim() : undefined,
    });
  };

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
              <Text style={styles.modalTitle}>Профиль</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Text style={styles.modalClose}>Отмена</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionLabel}>Имя</Text>
              <TextInput
                style={styles.input}
                placeholder="Как вас зовут?"
                placeholderTextColor={COLORS.textTertiary}
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.sectionLabel}>Главная цель / мотивация</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Что для вас сейчас важнее всего?"
                placeholderTextColor={COLORS.textTertiary}
                value={mainMotivator}
                onChangeText={setMainMotivator}
                multiline
                textAlignVertical="top"
              />

              <Text style={styles.sectionLabel}>Тон ИИ-мотиватора</Text>
              <View style={styles.toneRow}>
                {TONE_OPTIONS.map((option) => {
                  const selected = aiTone === option.value;
                  return (
                    <TouchableOpacity
                      key={option.value}
                      style={[styles.toneCard, selected && styles.toneCardSelected]}
                      onPress={() => setAiTone(option.value)}
                      activeOpacity={0.85}
                    >
                      <Text style={[styles.toneLabel, selected && styles.toneLabelSelected]}>{option.label}</Text>
                      <Text style={styles.toneHint}>{option.hint}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.sectionLabel}>Увлечения (необязательно)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Например, бег, гитара, рисование..."
                placeholderTextColor={COLORS.textTertiary}
                value={hobbies}
                onChangeText={setHobbies}
                multiline
                textAlignVertical="top"
              />
            </ScrollView>

            <TouchableOpacity
              style={[styles.saveBtn, !name.trim() || !mainMotivator.trim() ? styles.saveBtnDisabled : null]}
              onPress={handleSave}
              activeOpacity={0.85}
              disabled={!name.trim() || !mainMotivator.trim()}
            >
              <Text style={styles.saveBtnText}>Сохранить</Text>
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
  textArea: { minHeight: 70, maxHeight: 140 },
  toneRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  toneCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  toneCardSelected: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accent,
  },
  toneLabel: { color: COLORS.text, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  toneLabelSelected: { color: COLORS.accent },
  toneHint: { color: COLORS.textTertiary, fontSize: 10, marginTop: 4, textAlign: 'center' },
  saveBtn: { backgroundColor: COLORS.accent, borderRadius: 18, paddingVertical: 16, alignItems: 'center', marginTop: 16 },
  saveBtnDisabled: { backgroundColor: COLORS.surfaceElevated },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
