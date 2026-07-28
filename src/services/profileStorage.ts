import AsyncStorage from '@react-native-async-storage/async-storage';

import { AITone, UserProfile } from '../types/profile';

const STORAGE_KEY = '@diary_user_profile_v1';

const TONES: AITone[] = ['friendly', 'strict', 'philosophical'];

function isAITone(value: unknown): value is AITone {
  return typeof value === 'string' && TONES.includes(value as AITone);
}

function isUserProfile(value: unknown): value is UserProfile {
  if (!value || typeof value !== 'object') return false;

  const profile = value as Record<string, unknown>;
  return (
    typeof profile.name === 'string' &&
    profile.name.trim().length > 0 &&
    typeof profile.mainMotivator === 'string' &&
    isAITone(profile.aiTone) &&
    (profile.hobbies === undefined || typeof profile.hobbies === 'string')
  );
}

export async function getProfile(): Promise<UserProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    return isUserProfile(parsed) ? parsed : null;
  } catch (error) {
    console.warn('Failed to load user profile', error);
    return null;
  }
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.warn('Failed to save user profile', error);
  }
}
