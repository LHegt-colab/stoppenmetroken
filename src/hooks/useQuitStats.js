import { useState, useEffect } from 'react';

function formatDuration(ms) {
  if (ms <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

function calculateStats(profile) {
  if (!profile || !profile.quit_date) {
    return null;
  }

  const quitTime = new Date(profile.quit_date).getTime();
  const now = Date.now();
  const elapsedMs = Math.max(0, now - quitTime);

  const elapsedSeconds = elapsedMs / 1000;
  const elapsedMinutes = elapsedSeconds / 60;
  const elapsedHours = elapsedMinutes / 60;
  const elapsedDays = elapsedHours / 24;

  const cigarettesPerDay = profile.cigarettes_per_day || 0;
  const pricePerPack = profile.price_per_pack || 0;
  const cigarettesPerPack = profile.cigarettes_per_pack || 20;

  // Cigarettes not smoked based on daily rate and elapsed time
  const cigarettesNotSmoked = Math.floor(cigarettesPerDay * (elapsedMs / 86400000));

  // Money saved: cost per cigarette * cigarettes not smoked
  const costPerCigarette = cigarettesPerPack > 0 ? pricePerPack / cigarettesPerPack : 0;
  const moneySaved = cigarettesNotSmoked * costPerCigarette;

  // Life regained: each cigarette costs approximately 11 minutes of life
  const lifeRegained = cigarettesNotSmoked * 11;

  return {
    elapsedMs,
    elapsedSeconds,
    elapsedMinutes,
    elapsedHours,
    elapsedDays,
    cigarettesNotSmoked,
    moneySaved,
    lifeRegained,
    formatDuration,
  };
}

export default function useQuitStats(profile) {
  const [stats, setStats] = useState(() => calculateStats(profile));

  useEffect(() => {
    if (!profile || !profile.quit_date) {
      setStats(null);
      return;
    }

    // Calculate immediately
    setStats(calculateStats(profile));

    // Update every second
    const interval = setInterval(() => {
      setStats(calculateStats(profile));
    }, 1000);

    return () => clearInterval(interval);
  }, [profile]);

  return stats;
}
