import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLORS } from '../constants/colors';
import { DiaryEntry } from '../types/diary';
import { Goal } from '../types/goal';
import { UserProfile } from '../types/profile';
import { generateMotivation } from '../services/aiMotivationService';

interface MotivationBannerProps {
  goals: Goal[];
  profile?: UserProfile | null;
  latestEntry?: DiaryEntry | null;
}

export function MotivationBanner({ goals, profile, latestEntry }: MotivationBannerProps) {
  const [message, setMessage] = useState('Загружаю мотивацию...');
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const isRefreshingRef = useRef(false);

  const refresh = async () => {
    if (isRefreshingRef.current) return;
    isRefreshingRef.current = true;
    setLoading(true);
    try {
      const text = await generateMotivation(goals, profile, latestEntry);
      setMessage(text);
    } finally {
      isRefreshingRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <TouchableOpacity style={styles.banner} onPress={() => setModalVisible(true)} activeOpacity={0.85}>
        <Text style={styles.bannerIcon}>✨</Text>
        <Text style={styles.bannerText} numberOfLines={2}>{message}</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalIcon}>✨</Text>
            <Text style={styles.modalTitle}>AI-мотиватор</Text>

            {loading ? (
              <ActivityIndicator color={COLORS.accent} style={styles.loader} />
            ) : (
              <Text style={styles.modalMessage}>{message}</Text>
            )}

            <TouchableOpacity style={styles.refreshBtn} onPress={refresh} activeOpacity={0.85} disabled={loading}>
              <Text style={styles.refreshBtnText}>Новое сообщение</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)} activeOpacity={0.85}>
              <Text style={styles.closeBtnText}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accentSoft,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  bannerIcon: { fontSize: 20, marginRight: 10 },
  bannerText: { flex: 1, color: COLORS.text, fontSize: 13, lineHeight: 18, fontWeight: '500' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 24 },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalIcon: { fontSize: 36, marginBottom: 12 },
  modalTitle: { color: COLORS.text, fontSize: 18, fontWeight: '700', marginBottom: 14 },
  modalMessage: { color: COLORS.text, fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: 20 },
  loader: { marginVertical: 20 },
  refreshBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginBottom: 10,
    width: '100%',
    alignItems: 'center',
  },
  refreshBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  closeBtn: { paddingVertical: 8 },
  closeBtnText: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '600' },
});
