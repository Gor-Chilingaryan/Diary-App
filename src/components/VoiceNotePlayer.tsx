import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Audio, AVPlaybackStatus } from 'expo-av';

import { COLORS } from '../constants/colors';
import { createPlaybackSound, formatDurationLabel } from '../services/audioService';

interface VoiceNotePlayerProps {
  uri: string;
  durationMs?: number;
}

export function VoiceNotePlayer({ uri, durationMs }: VoiceNotePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    return () => {
      void soundRef.current?.unloadAsync().catch(() => undefined);
    };
  }, []);

  const handleStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    if (status.didJustFinish) {
      setIsPlaying(false);
      void soundRef.current?.unloadAsync();
      soundRef.current = null;
    }
  };

  const handleToggle = async () => {
    if (isPlaying && soundRef.current) {
      await soundRef.current.stopAsync();
      await soundRef.current.unloadAsync();
      soundRef.current = null;
      setIsPlaying(false);
      return;
    }

    try {
      setIsLoading(true);
      const sound = await createPlaybackSound(uri);
      soundRef.current = sound;
      sound.setOnPlaybackStatusUpdate(handleStatusUpdate);
      setIsLoading(false);
      setIsPlaying(true);
      await sound.playAsync();
    } catch (error) {
      console.warn('Failed to play voice note', error);
      setIsLoading(false);
      setIsPlaying(false);
    }
  };

  return (
    <TouchableOpacity style={styles.wrap} onPress={handleToggle} activeOpacity={0.85} disabled={isLoading}>
      <View style={styles.iconWrap}>
        <Text style={styles.icon}>{isPlaying ? '⏸' : '▸'}</Text>
      </View>
      <Text style={styles.label}>Голосовая заметка</Text>
      <Text style={styles.duration}>{formatDurationLabel(durationMs)}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 10,
  },
  iconWrap: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.accentSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  icon: { color: COLORS.accent, fontSize: 13 },
  label: { color: COLORS.textSecondary, fontSize: 12, flex: 1 },
  duration: { color: COLORS.textTertiary, fontSize: 12, fontWeight: '600' },
});
