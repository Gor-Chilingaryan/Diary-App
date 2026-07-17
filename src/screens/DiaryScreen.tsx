import React, { useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  SafeAreaView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { AddEntryModal } from '../components/AddEntryModal';
import { DiaryEntryCard } from '../components/DiaryEntryCard';
import { EmptyState } from '../components/EmptyState';
import { COLORS } from '../constants/colors';
import { useDiaryEntries } from '../hooks/useDiaryEntries';
import { MoodType } from '../types/diary';
import { pluralizeEntries } from '../utils/pluralize';

export default function DiaryScreen() {
  const { entries, isLoaded, addEntry, deleteEntry } = useDiaryEntries();
  const [modalVisible, setModalVisible] = useState(false);
  const fabScale = useRef(new Animated.Value(1)).current;
  const handleSaveEntry = (text: string, mood: MoodType) => {
    addEntry(text, mood);
    setModalVisible(false);
  };

  const handleFabPress = () => {
    Animated.sequence([
      Animated.timing(fabScale, { toValue: 0.88, duration: 90, useNativeDriver: true }),
      Animated.spring(fabScale, { toValue: 1, useNativeDriver: true, speed: 30 }),
    ]).start();

    setModalVisible(true);
  };

  const subtitle = isLoaded
    ? entries.length === 0
      ? 'Начните свой путь'
      : `${entries.length} ${pluralizeEntries(entries.length)}`
    : 'Загрузка...';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Мой дневник</Text>
        <Text style={styles.headerSubtitle}>{subtitle}</Text>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <DiaryEntryCard entry={item} index={index} onDelete={deleteEntry} />
        )}
        contentContainerStyle={[styles.listContent, entries.length === 0 && styles.listEmpty]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={isLoaded ? <EmptyState /> : null}
      />

      <Animated.View style={[styles.fabWrap, { transform: [{ scale: fabScale }] }]}>
        <TouchableOpacity style={styles.fab} onPress={handleFabPress} activeOpacity={0.85}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </Animated.View>

      <AddEntryModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveEntry}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight ?? 0 : 0,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    flexGrow: 1,
  },
  listEmpty: {
    flexGrow: 1,
  },
  fabWrap: {
    position: 'absolute',
    right: 22,
    bottom: 34,
  },
  fab: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.accent,
    shadowOpacity: 0.5,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '400',
    marginTop: -2,
  },
});
