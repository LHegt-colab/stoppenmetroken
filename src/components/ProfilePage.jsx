import { useState, useMemo } from 'react';
import { useProfile } from '../context/ProfileContext';
import useQuitStats from '../hooks/useQuitStats';
import useAchievements from '../hooks/useAchievements';
import { achievements as achievementsData } from '../data/achievements';

function StatCard({ icon, value, label, color }) {
  const colorClasses = {
    green: 'from-green-900/40 to-green-800/20 border-green-800/40',
    blue: 'from-blue-900/40 to-blue-800/20 border-blue-800/40',
    amber: 'from-amber-900/40 to-amber-800/20 border-amber-800/40',
    purple: 'from-purple-900/40 to-purple-800/20 border-purple-800/40',
  };

  const textClasses = {
    green: 'text-green-400',
    blue: 'text-blue-400',
    amber: 'text-amber-400',
    purple: 'text-purple-400',
  };

  const labelClasses = {
    green: 'text-green-300/70',
    blue: 'text-blue-300/70',
    amber: 'text-amber-300/70',
    purple: 'text-purple-300/70',
  };

  return (
    <div
      className={`bg-gradient-to-br ${colorClasses[color]} border rounded-2xl p-4 text-center`}
    >
      <div className="text-2xl mb-1">{icon}</div>
      <div className={`text-xl font-bold ${textClasses[color]}`}>{value}</div>
      <div className={`text-xs mt-1 ${labelClasses[color]}`}>{label}</div>
    </div>
  );
}

function AchievementCard({ achievement, isUnlocked }) {
  return (
    <div
      className={`rounded-2xl p-3 border text-center transition-all duration-300 ${
        isUnlocked
          ? 'bg-gradient-to-br from-amber-900/30 to-yellow-900/20 border-amber-700/50 hover:border-amber-600/60'
          : 'bg-gray-800/40 border-gray-700/40 opacity-50'
      }`}
    >
      <div
        className={`text-2xl mb-1.5 ${
          isUnlocked ? '' : 'grayscale'
        }`}
      >
        {isUnlocked ? (
          achievement.icon
        ) : (
          <svg
            className="w-7 h-7 mx-auto text-gray-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        )}
      </div>
      <h4
        className={`text-xs font-semibold leading-tight ${
          isUnlocked ? 'text-amber-200' : 'text-gray-500'
        }`}
      >
        {achievement.title}
      </h4>
    </div>
  );
}

function ConfirmDialog({ title, message, onConfirm, onCancel, confirmLabel, confirmColor }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm mx-4 bg-gray-900 rounded-2xl border border-gray-700/50 p-6">
        <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
        <p className="text-sm text-gray-400 mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 bg-gray-800 text-gray-300 font-medium py-3 rounded-xl hover:bg-gray-700 transition-colors"
          >
            Annuleren
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 font-semibold py-3 rounded-xl transition-all duration-200 active:scale-[0.98] ${
              confirmColor === 'red'
                ? 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white'
                : 'bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { profile, saveProfile, resetProfile, loading: profileLoading } = useProfile();
  const quitStats = useQuitStats(profile);
  const { unlockedAchievements, allAchievements, progress } = useAchievements(
    profile,
    quitStats
  );

  // Form state
  const [formData, setFormData] = useState({
    user_name: '',
    quit_date: '',
    cigarettes_per_day: '',
    price_per_pack: '',
    cigarettes_per_pack: '',
  });
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Initialize form data when profile loads
  useState(() => {
    if (profile) {
      setFormData({
        user_name: profile.user_name || '',
        quit_date: profile.quit_date
          ? new Date(profile.quit_date).toISOString().slice(0, 16)
          : '',
        cigarettes_per_day: profile.cigarettes_per_day || '',
        price_per_pack: profile.price_per_pack || '',
        cigarettes_per_pack: profile.cigarettes_per_pack || 20,
      });
    }
  });

  // Sync form when profile updates
  useMemo(() => {
    if (profile && !profileLoading) {
      setFormData({
        user_name: profile.user_name || '',
        quit_date: profile.quit_date
          ? new Date(profile.quit_date).toISOString().slice(0, 16)
          : '',
        cigarettes_per_day: profile.cigarettes_per_day || '',
        price_per_pack: profile.price_per_pack || '',
        cigarettes_per_pack: profile.cigarettes_per_pack || 20,
      });
    }
  }, [profile, profileLoading]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSaveSuccess(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const result = await saveProfile({
        user_name: formData.user_name,
        quit_date: formData.quit_date
          ? new Date(formData.quit_date).toISOString()
          : null,
        cigarettes_per_day: Number(formData.cigarettes_per_day) || 0,
        price_per_pack: Number(formData.price_per_pack) || 0,
        cigarettes_per_pack: Number(formData.cigarettes_per_pack) || 20,
      });

      if (!result.error) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetProfile();
      setShowResetConfirm(false);
    } catch (err) {
      console.error('Error resetting profile:', err);
    } finally {
      setResetting(false);
    }
  };

  // Unlocked achievement IDs for easy lookup
  const unlockedIds = useMemo(() => {
    const ids = new Set();
    unlockedAchievements.forEach((u) => {
      ids.add(u.achievement_key || u.id);
    });
    return ids;
  }, [unlockedAchievements]);

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-24">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-2">Mijn Profiel</h1>
        <p className="text-gray-400 text-sm">
          Beheer je instellingen en bekijk je prestaties
        </p>
      </div>

      {/* Statistics summary */}
      {quitStats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <StatCard
            icon="📅"
            value={Math.floor(quitStats.elapsedDays)}
            label="Dagen rookvrij"
            color="green"
          />
          <StatCard
            icon="💰"
            value={`€${quitStats.moneySaved.toFixed(2)}`}
            label="Bespaard"
            color="amber"
          />
          <StatCard
            icon="🚭"
            value={quitStats.cigarettesNotSmoked}
            label="Niet gerookt"
            color="blue"
          />
          <StatCard
            icon="❤️"
            value={`${Math.floor(quitStats.lifeRegained / 60)}u`}
            label="Leven gewonnen"
            color="purple"
          />
        </div>
      )}

      {/* Profile form */}
      <div className="bg-gray-800/50 rounded-2xl p-5 border border-gray-700/50 mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Instellingen</h2>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Je naam
            </label>
            <input
              type="text"
              value={formData.user_name}
              onChange={(e) => handleChange('user_name', e.target.value)}
              placeholder="Hoe mogen we je noemen?"
              className="w-full bg-gray-900 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-all"
            />
          </div>

          {/* Quit date */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Stop datum en tijd
            </label>
            <input
              type="datetime-local"
              value={formData.quit_date}
              onChange={(e) => handleChange('quit_date', e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-all"
            />
          </div>

          {/* Cigarettes per day */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Sigaretten per dag
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={formData.cigarettes_per_day}
              onChange={(e) =>
                handleChange('cigarettes_per_day', e.target.value)
              }
              placeholder="Hoeveel rookte je per dag?"
              className="w-full bg-gray-900 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-all"
            />
          </div>

          {/* Price per pack */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Prijs per pakje
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                €
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.price_per_pack}
                onChange={(e) =>
                  handleChange('price_per_pack', e.target.value)
                }
                placeholder="0.00"
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-xl pl-8 pr-4 py-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-all"
              />
            </div>
          </div>

          {/* Cigarettes per pack */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Sigaretten per pakje
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={formData.cigarettes_per_pack}
              onChange={(e) =>
                handleChange('cigarettes_per_pack', e.target.value)
              }
              placeholder="20"
              className="w-full bg-gray-900 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-all"
            />
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className={`w-full mt-5 font-semibold py-3.5 rounded-xl transition-all duration-300 active:scale-[0.98] disabled:cursor-not-allowed ${
            saveSuccess
              ? 'bg-green-600 text-white'
              : 'bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 text-white hover:shadow-lg hover:shadow-green-600/30'
          }`}
        >
          {saving ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Opslaan...
            </span>
          ) : saveSuccess ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Opgeslagen!
            </span>
          ) : (
            'Opslaan'
          )}
        </button>
      </div>

      {/* Achievement showcase */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Prestaties</h2>
          <span className="text-sm text-amber-400 font-medium">
            {unlockedAchievements.length} / {allAchievements.length}
          </span>
        </div>

        {/* Achievement progress bar */}
        <div className="mb-4 bg-gray-800/50 rounded-full h-2.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Achievement grid */}
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
          {achievementsData.map((achievement) => {
            const isUnlocked =
              unlockedIds.has(achievement.id) ||
              unlockedIds.has(achievement.key);

            return (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                isUnlocked={isUnlocked}
              />
            );
          })}
        </div>
      </div>

      {/* Danger zone */}
      <div className="bg-red-950/30 rounded-2xl p-5 border border-red-900/40">
        <h2 className="text-lg font-semibold text-red-300 mb-2">
          Gevarenzone
        </h2>
        <p className="text-sm text-red-400/70 mb-4">
          Hiermee verwijder je al je gegevens en begin je helemaal opnieuw. Dit
          kan niet ongedaan worden gemaakt.
        </p>
        <button
          onClick={() => setShowResetConfirm(true)}
          className="bg-red-900/50 hover:bg-red-800/60 text-red-300 font-medium px-5 py-2.5 rounded-xl border border-red-800/50 transition-all duration-200 hover:border-red-700/60 active:scale-[0.98]"
        >
          Profiel resetten
        </button>
      </div>

      {/* Reset confirmation dialog */}
      {showResetConfirm && (
        <ConfirmDialog
          title="Profiel resetten?"
          message="Weet je zeker dat je opnieuw wilt beginnen? Al je voortgang, prestaties en gegevens worden permanent verwijderd."
          confirmLabel={resetting ? 'Bezig...' : 'Ja, reset alles'}
          confirmColor="red"
          onConfirm={handleReset}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}
    </div>
  );
}
