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
import { MOODS } from '../constants/moods';
import { MoodType } from '../types/diary';
import { Category } from '../types/category';
import { CategoryPicker } from './CategoryPicker';
import { VoiceRecorder, VoiceNoteDraft } from './VoiceRecorder';
import { deleteVoiceNote } from '../services/audioService';

interface AddEntryModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (
    text: string,
    mood: MoodType,
    options: { category?: Category; audioUri?: string; audioDurationMs?: number },
  ) => void;
}

export function AddEntryModal({ visible, onClose, onSave }: AddEntryModalProps) {
  const [text, setText] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodType>('neutral');
  const [category, setCategory] = useState<Category | undefined>(undefined);
  const [voiceNote, setVoiceNote] = useState<VoiceNoteDraft | null>(null);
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
    setText('');
    setSelectedMood('neutral');
    setCategory(undefined);
    setVoiceNote(null);
  }, [slideAnim, visible]);

  const handleSave = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      Alert.alert('Пустая запись', 'Напишите что-нибудь перед сохранением.');
      return;
    }

    onSave(trimmed, selectedMood, {
      category,
      audioUri: voiceNote?.uri,
      audioDurationMs: voiceNote?.durationMs,
    });
    setText('');
    setSelectedMood('neutral');
    setCategory(undefined);
    setVoiceNote(null);
  };

  const handleClose = () => {
    // discard an unsaved recording so it doesn't linger on disk
    if (voiceNote) void deleteVoiceNote(voiceNote.uri);
    setVoiceNote(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoiding}
        >
          <Animated.View
            style={[
              styles.modalContent,
              { transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.modalHandle} />

            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Новая запись</Text>
              <TouchableOpacity
                onPress={handleClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.modalClose}>Отмена</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionLabel}>Как настроение?</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.moodRow}
              >
                {MOODS.map((mood) => {
                  const isSelected = mood.type === selectedMood;

                  return (
                    <TouchableOpacity
                      key={mood.type}
                      onPress={() => setSelectedMood(mood.type)}
                      style={[
                        styles.moodOption,
                        {
                          backgroundColor: isSelected ? `${mood.color}25` : COLORS.surfaceElevated,
                          borderColor: isSelected ? mood.color : COLORS.border,
                        },
                      ]}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.moodOptionEmoji}>{mood.emoji}</Text>
                      <Text
                        style={[
                          styles.moodOptionLabel,
                          { color: isSelected ? mood.color : COLORS.textSecondary },
                        ]}
                      >
                        {mood.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={styles.sectionLabel}>Тег</Text>
              <CategoryPicker value={category} onChange={setCategory} />

              <Text style={styles.sectionLabel}>Что произошло?</Text>
              <TextInput
                style={styles.textInput}
                multiline
                placeholder="Опишите свой день, мысли, эмоции..."
                placeholderTextColor={COLORS.textTertiary}
                value={text}
                onChangeText={setText}
                textAlignVertical="top"
              />

              <Text style={styles.sectionLabel}>Голосовая заметка (необязательно)</Text>
              <VoiceRecorder value={voiceNote} onChange={setVoiceNote} />
            </ScrollView>

            <TouchableOpacity
              style={[styles.saveBtn, !text.trim() && styles.saveBtnDisabled]}
              onPress={handleSave}
              activeOpacity={0.85}
              disabled={!text.trim()}
            >
              <Text style={styles.saveBtnText}>Сохранить запись</Text>
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  keyboardAvoiding: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    maxHeight: '88%',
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
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '700',
  },
  modalClose: {
    color: COLORS.accent,
    fontSize: 15,
    fontWeight: '600',
  },
  sectionLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  moodRow: {
    paddingBottom: 20,
    gap: 10,
  },
  moodOption: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    marginRight: 10,
    minWidth: 74,
  },
  moodOptionEmoji: {
    fontSize: 26,
    marginBottom: 6,
  },
  moodOptionLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 21,
    padding: 16,
    minHeight: 140,
    maxHeight: 220,
    marginBottom: 18,
  },
  saveBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveBtnDisabled: {
    backgroundColor: COLORS.surfaceElevated,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
