import { useCallback, useEffect, useState } from 'react';

import { UserProfile } from '../types/profile';
import { getProfile, saveProfile } from '../services/profileStorage';

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isActive = true;

    const bootstrap = async () => {
      const loaded = await getProfile();
      if (!isActive) return;

      setProfile(loaded);
      setIsLoaded(true);
    };

    void bootstrap();

    return () => {
      isActive = false;
    };
  }, []);

  const updateProfile = useCallback(async (next: UserProfile) => {
    setProfile(next);
    await saveProfile(next);
  }, []);

  return { profile, isLoaded, updateProfile };
}
