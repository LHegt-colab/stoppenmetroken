import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';
import useQuitStats from '../hooks/useQuitStats';
import useAchievements from '../hooks/useAchievements';
import { healthMilestones } from '../data/healthMilestones';
import { tips } from '../data/tips';

function getDailyTip() {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today - new Date(today.getFullYear(), 0, 0)) / 86400000
  );
  return tips[dayOfYear % tips.length];
}

function formatLifeRegained(totalMinutes) {
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  if (days > 0) {
    return `${days} dagen, ${hours} uren`;
  }
  if (hours > 0) {
    return `${hours} uren`;
  }
  return `${Math.floor(totalMinutes)} min`;
}

function getNextMilestone(elapsedMinutes) {
  const sorted = [...healthMilestones].sort(
    (a, b) => a.timeInMinutes - b.timeInMinutes
  );
  for (const milestone of sorted) {
    if (elapsedMinutes < milestone.timeInMinutes) {
      const progress = Math.min(
        100,
        (elapsedMinutes / milestone.timeInMinutes) * 100
      );
      return { milestone, progress };
    }
  }
  // All milestones completed
  const last = sorted[sorted.length - 1];
  return { milestone: last, progress: 100 };
}

export default function Dashboard() {
  const { profile } = useProfile();
  const stats = useQuitStats(profile);
  const { unlockedAchievements, allAchievements } = useAchievements(
    profile,
    stats
  );

  const dailyTip = useMemo(() => getDailyTip(), []);

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center text-slate-400">
          <div className="text-5xl mb-4">&#9203;</div>
          <p>Gegevens laden...</p>
        </div>
      </div>
    );
  }

  const { days, hours, minutes, seconds } = stats.formatDuration(
    stats.elapsedMs
  );
  const nextMilestoneData = getNextMilestone(stats.elapsedMinutes);
  const achievementCount = unlockedAchievements.length;
  const totalAchievements = allAchievements.length;
  const achievementProgress =
    totalAchievements > 0 ? (achievementCount / totalAchievements) * 100 : 0;

  return (
    <div className="pb-28 px-4 pt-6 max-w-lg mx-auto space-y-5 animate-fade-in">
      {/* Hero Timer Card */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-3xl p-6 text-white shadow-xl pulse-glow">
        <p className="text-emerald-100 text-lg font-medium mb-1">
          Hoi, {profile.user_name || 'Gebruiker'}!
        </p>
        <p className="text-emerald-200 text-sm mb-5">
          Je bent al rookvrij sinds{' '}
          {new Date(profile.quit_date).toLocaleDateString('nl-NL', {
            day: 'numeric',
            month: 'long',
          })}
        </p>
        <div className="grid grid-cols-4 gap-2 text-center">
          <div>
            <div className="text-4xl font-extrabold leading-tight">
              {days}
            </div>
            <div className="text-emerald-200 text-xs font-medium uppercase tracking-wider">
              dagen
            </div>
          </div>
          <div>
            <div className="text-4xl font-extrabold leading-tight">
              {String(hours).padStart(2, '0')}
            </div>
            <div className="text-emerald-200 text-xs font-medium uppercase tracking-wider">
              uren
            </div>
          </div>
          <div>
            <div className="text-4xl font-extrabold leading-tight">
              {String(minutes).padStart(2, '0')}
            </div>
            <div className="text-emerald-200 text-xs font-medium uppercase tracking-wider">
              minuten
            </div>
          </div>
          <div>
            <div className="text-4xl font-extrabold leading-tight">
              {String(seconds).padStart(2, '0')}
            </div>
            <div className="text-emerald-200 text-xs font-medium uppercase tracking-wider">
              seconden
            </div>
          </div>
        </div>
      </div>

      {/* Three stat cards */}
      <div className="grid grid-cols-3 gap-3">
        {/* Money Saved */}
        <div className="bg-white rounded-2xl p-4 shadow-md text-center">
          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <span className="text-emerald-600 font-bold text-lg">&euro;</span>
          </div>
          <div className="text-lg font-bold text-emerald-600">
            &euro;{stats.moneySaved.toFixed(2)}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">Bespaard</div>
        </div>

        {/* Cigarettes Not Smoked */}
        <div className="bg-white rounded-2xl p-4 shadow-md text-center">
          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <span className="text-lg">&#128684;</span>
          </div>
          <div className="text-lg font-bold text-amber-600">
            {stats.cigarettesNotSmoked}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">Niet gerookt</div>
        </div>

        {/* Life Regained */}
        <div className="bg-white rounded-2xl p-4 shadow-md text-center">
          <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <span className="text-lg">&#10084;&#65039;</span>
          </div>
          <div className="text-base font-bold text-rose-600 leading-tight">
            {formatLifeRegained(stats.lifeRegained)}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">Leven teruggewonnen</div>
        </div>
      </div>

      {/* Next Health Milestone */}
      <div className="bg-white rounded-2xl p-5 shadow-md">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">{nextMilestoneData.milestone.icon}</span>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">
              Volgende mijlpaal
            </h3>
            <p className="text-emerald-600 font-semibold text-sm">
              {nextMilestoneData.milestone.title}
            </p>
          </div>
          <span className="text-sm font-bold text-emerald-500">
            {Math.round(nextMilestoneData.progress)}%
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-3 rounded-full transition-all duration-1000"
            style={{ width: `${nextMilestoneData.progress}%` }}
          />
        </div>
        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
          {nextMilestoneData.milestone.description.length > 120
            ? nextMilestoneData.milestone.description.substring(0, 120) + '...'
            : nextMilestoneData.milestone.description}
        </p>
      </div>

      {/* Achievement Progress */}
      <div className="bg-white rounded-2xl p-5 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">&#127942;</span>
            <h3 className="font-bold text-slate-800 text-sm">Achievements</h3>
          </div>
          <span className="text-sm font-semibold text-slate-500">
            {achievementCount}/{totalAchievements}
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-amber-400 to-amber-500 h-3 rounded-full transition-all duration-1000"
            style={{ width: `${achievementProgress}%` }}
          />
        </div>
      </div>

      {/* Daily Tip */}
      <div className="bg-gradient-to-br from-sky-50 to-purple-50 rounded-2xl p-5 shadow-md border border-sky-100">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg">&#128161;</span>
          <h3 className="font-bold text-slate-700 text-sm">Tip van de dag</h3>
        </div>
        <p className="font-semibold text-slate-800 text-sm mb-1">
          {dailyTip.title}
        </p>
        <p className="text-slate-500 text-xs leading-relaxed">
          {dailyTip.description}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          to="/cravings"
          className="bg-white rounded-2xl p-4 shadow-md text-center hover:shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-95 group"
        >
          <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-rose-200 transition-colors">
            <span className="text-2xl">&#128293;</span>
          </div>
          <p className="font-bold text-slate-700 text-sm">Ik heb trek</p>
          <p className="text-xs text-slate-400 mt-0.5">Hulp bij cravings</p>
        </Link>
        <Link
          to="/games"
          className="bg-white rounded-2xl p-4 shadow-md text-center hover:shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-95 group"
        >
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-purple-200 transition-colors">
            <span className="text-2xl">&#127918;</span>
          </div>
          <p className="font-bold text-slate-700 text-sm">Spelletjes</p>
          <p className="text-xs text-slate-400 mt-0.5">Afleiding zoeken</p>
        </Link>
      </div>
    </div>
  );
}
