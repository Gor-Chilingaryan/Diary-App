import React, { useEffect, useRef } from 'react';
import {
  Alert,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { COLORS } from '../constants/colors';
import { getMoodConfig } from '../constants/moods';
import { getCategoryConfig } from '../constants/categories';
import { DiaryEntry } from '../types/diary';
import { formatEntryDate } from '../utils/date';
import { VoiceNotePlayer } from './VoiceNotePlayer';

interface DiaryEntryCardProps {
  entry: DiaryEntry;
  index: number;
  onDelete: (id: string) => void;
}

export function DiaryEntryCard({ entry, index, onDelete }: DiaryEntryCardProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        delay: Math.min(index * 60, 400),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 350,
        delay: Math.min(index * 60, 400),
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, opacity, translateY]);

  const mood = getMoodConfig(entry.mood);
  const categoryConfig = getCategoryConfig(entry.category);

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 40 }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40 }).start();
  };

  const handleDeletePress = () => {
    Alert.alert('Удалить запись?', 'Это действие нельзя отменить.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => {
          Animated.timing(opacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start(() => onDelete(entry.id));
        },
      },
    ]);
  };

  return (
    <Animated.View
      style={{
        opacity,
        transform: [{ translateY }, { scale }],
      }}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.card}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.emojiWrap, { backgroundColor: `${mood.color}22` }]}>
            <Text style={styles.emoji}>{mood.emoji}</Text>
          </View>

          <View style={styles.cardHeaderText}>
            <Text style={styles.cardDate}>{formatEntryDate(entry.createdAt)}</Text>
            <Text style={[styles.moodLabel, { color: mood.color }]}>{mood.label}</Text>
          </View>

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

        <Text style={styles.cardText} numberOfLines={5}>
          {entry.text}
        </Text>

        {entry.audioUri && (
          <VoiceNotePlayer uri={entry.audioUri} durationMs={entry.audioDurationMs} />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  emojiWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  emoji: {
    fontSize: 22,
  },
  cardHeaderText: {
    flex: 1,
  },
  cardDate: {
    color: COLORS.textTertiary,
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  moodLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  deleteBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.dangerSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtnText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '700',
  },
  tagBadge: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 4,
    paddingHorizontal: 9,
    marginBottom: 10,
  },
  tagBadgeText: { fontSize: 11, fontWeight: '700' },
  cardText: {
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 21,
  },
});
