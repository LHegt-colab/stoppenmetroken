import { useState, useEffect, useCallback, useRef } from 'react';
import { achievements as allAchievementsData } from '../data/achievements';
import { supabase } from '../lib/supabase';

function checkCondition(condition, quitStats) {
  if (!condition || !quitStats) return false;
  switch (condition.type) {
    case 'time':
      return quitStats.elapsedHours >= condition.value;
    case 'money':
      return quitStats.moneySaved >= condition.value;
    case 'cigarettes':
      return quitStats.cigarettesNotSmoked >= condition.value;
    case 'cravings_resisted':
      return (quitStats.cravingsResisted || 0) >= condition.value;
    default:
      return false;
  }
}

export default function useAchievements(profile, quitStats) {
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [newlyUnlocked, setNewlyUnlocked] = useState([]);
  const [loading, setLoading] = useState(true);
  const hasLoadedRef = useRef(false);

  const allAchievements = allAchievementsData;

  useEffect(() => {
    if (!profile || !profile.id) {
      setUnlockedAchievements([]);
      setLoading(false);
      return;
    }

    async function loadUnlocked() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('achievements')
          .select('*')
          .eq('profile_id', profile.id);

        if (error) {
          console.error('Error loading achievements:', error);
        }

        if (data) {
          setUnlockedAchievements(data);
        }
        hasLoadedRef.current = true;
      } catch (err) {
        console.error('Unexpected error loading achievements:', err);
      } finally {
        setLoading(false);
      }
    }

    loadUnlocked();
  }, [profile?.id]);

  const checkAndUnlock = useCallback(async () => {
    if (!profile || !profile.id || !quitStats || !hasLoadedRef.current) {
      return;
    }

    const newUnlocks = [];

    for (const achievement of allAchievements) {
      const alreadyUnlocked = unlockedAchievements.some(
        (u) => u.achievement_key === achievement.id
      );
      if (alreadyUnlocked) continue;

      const conditionMet = checkCondition(achievement.condition, quitStats);

      if (conditionMet) {
        const { data, error } = await supabase
          .from('achievements')
          .insert({
            profile_id: profile.id,
            achievement_key: achievement.id,
            unlocked_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) {
          if (error.code === '23505') {
            // Already exists (unique constraint), just skip
            continue;
          }
          console.error('Error unlocking achievement:', error);
          continue;
        }

        if (data) {
          newUnlocks.push({
            ...data,
            ...achievement,
          });
        }
      }
    }

    if (newUnlocks.length > 0) {
      setUnlockedAchievements((prev) => [...prev, ...newUnlocks]);
      setNewlyUnlocked((prev) => [...prev, ...newUnlocks]);
    }
  }, [profile?.id, quitStats, allAchievements, unlockedAchievements]);

  useEffect(() => {
    if (quitStats && hasLoadedRef.current) {
      checkAndUnlock();
    }
  }, [
    quitStats?.elapsedDays,
    quitStats?.cigarettesNotSmoked,
    quitStats?.moneySaved,
    checkAndUnlock,
  ]);

  const clearNewlyUnlocked = useCallback(() => {
    setNewlyUnlocked([]);
  }, []);

  const progress =
    allAchievements.length > 0
      ? (unlockedAchievements.length / allAchievements.length) * 100
      : 0;

  return {
    unlockedAchievements,
    allAchievements,
    newlyUnlocked,
    clearNewlyUnlocked,
    progress,
    loading,
  };
}
