import React, { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Audio } from 'expo-av';

import { COLORS } from '../constants/colors';
import {
  createPlaybackSound,
  deleteVoiceNote,
  formatDurationLabel,
  requestAudioPermissions,
  startRecording,
  stopRecording,
} from '../services/audioService';

export interface VoiceNoteDraft {
  uri: string;
  durationMs: number;
}

interface VoiceRecorderProps {
  value: VoiceNoteDraft | null;
  onChange: (note: VoiceNoteDraft | null) => void;
}

export function VoiceRecorder({ value, onChange }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const startedAtRef = useRef(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
      void recordingRef.current?.stopAndUnloadAsync().catch(() => undefined);
      void soundRef.current?.unloadAsync().catch(() => undefined);
    };
  }, []);

  const handleStart = async () => {
    const granted = await requestAudioPermissions();
    if (!granted) {
      Alert.alert('Нет доступа к микрофону', 'Разрешите доступ в настройках устройства.');
      return;
    }

    try {
      const recording = await startRecording();
      recordingRef.current = recording;
      startedAtRef.current = Date.now();
      setElapsedMs(0);
      setIsRecording(true);

      tickRef.current = setInterval(() => {
        setElapsedMs(Date.now() - startedAtRef.current);
      }, 250);
    } catch (error) {
      console.warn('Failed to start recording', error);
      Alert.alert('Не удалось начать запись', 'Попробуйте ещё раз.');
    }
  };

  const handleStop = async () => {
    if (tickRef.current) clearInterval(tickRef.current);
    setIsRecording(false);

    const recording = recordingRef.current;
    recordingRef.current = null;
    if (!recording) return;

    const result = await stopRecording(recording);
    if (result) {
      onChange(result);
    } else {
      Alert.alert('Не удалось сохранить запись', 'Попробуйте ещё раз.');
    }
  };

  const handleRemove = async () => {
    if (value) await deleteVoiceNote(value.uri);
    onChange(null);
  };

  const handlePlayPreview = async () => {
    if (!value) return;
    try {
      setIsPlaying(true);
      const sound = await createPlaybackSound(value.uri);
      soundRef.current = sound;
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
          void sound.unloadAsync();
        }
      });
      await sound.playAsync();
    } catch (error) {
      console.warn('Failed to preview voice note', error);
      setIsPlaying(false);
    }
  };

  if (value) {
    return (
      <View style={styles.previewRow}>
        <TouchableOpacity style={styles.playBtn} onPress={handlePlayPreview} activeOpacity={0.85} disabled={isPlaying}>
          <Text style={styles.playBtnText}>{isPlaying ? '▸ ...' : '▸ Прослушать'}</Text>
        </TouchableOpacity>
        <Text style={styles.durationText}>{formatDurationLabel(value.durationMs)}</Text>
        <TouchableOpacity onPress={handleRemove} style={styles.removeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.removeBtnText}>Удалить</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.recordBtn, isRecording && styles.recordBtnActive]}
      onPress={isRecording ? handleStop : handleStart}
      activeOpacity={0.85}
    >
      <View style={[styles.recordDot, isRecording && styles.recordDotActive]} />
      <Text style={styles.recordBtnText}>
        {isRecording ? `Остановить · ${formatDurationLabel(elapsedMs)}` : 'Записать голосовую заметку'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  recordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 18,
  },
  recordBtnActive: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerSoft,
  },
  recordDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.danger,
    marginRight: 10,
  },
  recordDotActive: {
    borderRadius: 3,
  },
  recordBtnText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  playBtn: { marginRight: 10 },
  playBtnText: { color: COLORS.accent, fontSize: 14, fontWeight: '700' },
  durationText: { color: COLORS.textSecondary, fontSize: 13, flex: 1 },
  removeBtn: {},
  removeBtnText: { color: COLORS.danger, fontSize: 13, fontWeight: '600' },
});
