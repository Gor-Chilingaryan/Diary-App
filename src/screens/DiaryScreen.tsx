import React, { useEffect, useRef, useState } from 'react';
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
import { AddGoalModal } from '../components/AddGoalModal';
import { GoalsSection } from '../components/GoalsSection';
import { ProfileModal } from '../components/ProfileModal';
import { COLORS } from '../constants/colors';
import { useDiaryEntries } from '../hooks/useDiaryEntries';
import { useGoals } from '../hooks/useGoals';
import { useProfile } from '../hooks/useProfile';
import { MoodType } from '../types/diary';
import { UserProfile } from '../types/profile';
import { pluralizeEntries } from '../utils/pluralize';
import { configureNotifications } from '../services/notificationService';

export default function DiaryScreen() {
  const { entries, isLoaded, addEntry, deleteEntry } = useDiaryEntries();
  const { goals, activeGoals, completedGoals, failedGoals, addGoal, completeGoal, deleteGoal } = useGoals();
  const { profile, updateProfile } = useProfile();

  const [modalVisible, setModalVisible] = useState(false);
  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const fabScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    void configureNotifications();
  }, []);

  const handleSaveEntry = (text: string, mood: MoodType) => {
    addEntry(text, mood);
    setModalVisible(false);
  };

  const handleSaveGoal = (title: string, description: string, deadline: number) => {
    addGoal(title, description, deadline);
    setGoalModalVisible(false);
  };

  const handleSaveProfile = (nextProfile: UserProfile) => {
    void updateProfile(nextProfile);
    setProfileModalVisible(false);
  };

  const handleFabPress = () => {
    Animated.sequence([
      Animated.timing(fabScale, { toValue: 0.88, duration: 90, useNativeDriver: true }),
      Animated.spring(fabScale, { toValue: 1, useNativeDriver: true, speed: 30 }),
    ]).start();

    setModalVisible(true);
  };

  const latestEntry = entries.length > 0 ? entries[0] : null;

  const subtitle = isLoaded
    ? entries.length === 0
      ? 'Начните свой путь'
      : `${entries.length} ${pluralizeEntries(entries.length)}`
    : 'Загрузка...';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>Мой дневник</Text>
          <Text style={styles.headerSubtitle}>{subtitle}</Text>
        </View>

        <TouchableOpacity
          style={styles.profileBtn}
          onPress={() => setProfileModalVisible(true)}
          activeOpacity={0.85}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.profileBtnText}>{(profile?.name?.trim()?.[0] ?? '👤').toUpperCase()}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <DiaryEntryCard entry={item} index={index} onDelete={deleteEntry} />
        )}
        ListHeaderComponent={
          <GoalsSection
            goals={goals}
            activeGoals={activeGoals}
            completedGoals={completedGoals}
            failedGoals={failedGoals}
            profile={profile}
            latestEntry={latestEntry}
            onAddGoal={() => setGoalModalVisible(true)}
            onComplete={completeGoal}
            onDelete={deleteGoal}
          />
        }
        contentContainerStyle={[styles.listContent, entries.length === 0 && styles.listEmpty]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={isLoaded ? <EmptyState /> : null}
      />

      <Animated.View style={[styles.fabWrap, { transform: [{ scale: fabScale }] }]}>
        <TouchableOpacity style={styles.fab} onPress={handleFabPress} activeOpacity={0.85}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </Animated.View>

      <AddEntryModal visible={modalVisible} onClose={() => setModalVisible(false)} onSave={handleSaveEntry} />
      <AddGoalModal visible={goalModalVisible} onClose={() => setGoalModalVisible(false)} onSave={handleSaveGoal} />
      <ProfileModal
        visible={profileModalVisible}
        profile={profile}
        onClose={() => setProfileModalVisible(false)}
        onSave={handleSaveProfile}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTextWrap: { flex: 1 },
  headerTitle: { color: COLORS.text, fontSize: 30, fontWeight: '700', letterSpacing: -0.5 },
  headerSubtitle: { color: COLORS.textSecondary, fontSize: 14, marginTop: 4 },
  profileBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  profileBtnText: { color: COLORS.accent, fontSize: 16, fontWeight: '700' },
  listContent: { paddingHorizontal: 20, paddingBottom: 120, flexGrow: 1 },
  listEmpty: { flexGrow: 1 },
  fabWrap: { position: 'absolute', right: 22, bottom: 34 },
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
  fabText: { color: '#FFFFFF', fontSize: 30, fontWeight: '400', marginTop: -2 },
});
