import { useState, useEffect, useCallback, useMemo } from 'react';
import { useProfile } from '../context/ProfileContext';
import { supabase } from '../lib/supabase';
import { tips } from '../data/tips';

const TRIGGERS = [
  'Stress',
  'Verveling',
  'Sociaal',
  'Na het eten',
  'Koffie/thee',
  'Alcohol',
  'Gewoonte',
  'Anders',
];

function CravingLogger({ profileId, onClose, onSaved }) {
  const [intensity, setIntensity] = useState(5);
  const [trigger, setTrigger] = useState(TRIGGERS[0]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (resisted) => {
    setSaving(true);
    try {
      const { error } = await supabase.from('cravings').insert({
        profile_id: profileId,
        intensity,
        trigger,
        notes: notes.trim() || null,
        resisted,
        created_at: new Date().toISOString(),
      });

      if (error) {
        console.error('Error saving craving:', error);
        return;
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error('Unexpected error saving craving:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md bg-gray-900 rounded-t-3xl sm:rounded-3xl border border-gray-700/50 p-6 animate-in slide-in-from-bottom duration-300">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Craving Logboek</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Intensity slider */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Intensiteit: <span className="text-amber-400 font-bold">{intensity}/10</span>
          </label>
          <input
            type="range"
            min="1"
            max="10"
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-full appearance-none cursor-pointer accent-amber-500"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Mild</span>
            <span>Matig</span>
            <span>Sterk</span>
          </div>
        </div>

        {/* Trigger dropdown */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Wat veroorzaakte de trek?
          </label>
          <select
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
          >
            {TRIGGERS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Notities (optioneel)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Hoe voel je je? Wat gebeurde er?"
            rows={3}
            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all resize-none"
          />
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => handleSubmit(true)}
            disabled={saving}
            className="flex-1 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-green-600/30 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Opslaan...' : 'Ik heb weerstaan!'}
          </button>
          <button
            onClick={() => handleSubmit(false)}
            disabled={saving}
            className="flex-1 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-red-700/30 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Opslaan...' : 'Helaas gerookt'}
          </button>
        </div>
      </div>
    </div>
  );
}

function CravingHistoryItem({ craving }) {
  const date = new Date(craving.created_at);
  const timeStr = date.toLocaleTimeString('nl-NL', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateStr = date.toLocaleDateString('nl-NL', {
    day: 'numeric',
    month: 'short',
  });

  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
        craving.resisted
          ? 'bg-green-900/20 border-green-800/40'
          : 'bg-red-900/20 border-red-800/40'
      }`}
    >
      {/* Status icon */}
      <div
        className={`w-9 h-9 flex-shrink-0 rounded-full flex items-center justify-center ${
          craving.resisted ? 'bg-green-700/50' : 'bg-red-700/50'
        }`}
      >
        {craving.resisted ? (
          <svg className="w-4.5 h-4.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-4.5 h-4.5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`text-sm font-medium ${
              craving.resisted ? 'text-green-300' : 'text-red-300'
            }`}
          >
            {craving.resisted ? 'Weerstaan' : 'Gerookt'}
          </span>
          <span className="text-xs text-gray-500">
            Intensiteit: {craving.intensity}/10
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-gray-400">{craving.trigger}</span>
          {craving.notes && (
            <span className="text-xs text-gray-500 truncate">
              - {craving.notes}
            </span>
          )}
        </div>
      </div>

      {/* Time */}
      <div className="text-right flex-shrink-0">
        <div className="text-xs text-gray-400">{dateStr}</div>
        <div className="text-xs text-gray-500">{timeStr}</div>
      </div>
    </div>
  );
}

export default function CravingsPage() {
  const { profile } = useProfile();
  const [showLogger, setShowLogger] = useState(false);
  const [cravings, setCravings] = useState([]);
  const [loadingCravings, setLoadingCravings] = useState(true);

  const loadCravings = useCallback(async () => {
    if (!profile?.id) return;

    setLoadingCravings(true);
    try {
      const { data, error } = await supabase
        .from('cravings')
        .select('*')
        .eq('profile_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error loading cravings:', error);
        return;
      }

      setCravings(data || []);
    } catch (err) {
      console.error('Unexpected error loading cravings:', err);
    } finally {
      setLoadingCravings(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    loadCravings();
  }, [loadCravings]);

  // Statistics
  const stats = useMemo(() => {
    const resisted = cravings.filter((c) => c.resisted).length;
    const notResisted = cravings.filter((c) => !c.resisted).length;
    const total = cravings.length;

    // Calculate current streak of resisted cravings
    let streak = 0;
    for (const c of cravings) {
      if (c.resisted) {
        streak++;
      } else {
        break;
      }
    }

    return { resisted, notResisted, total, streak };
  }, [cravings]);

  // Random craving tip
  const randomTip = useMemo(() => {
    const cravingTips = tips.filter((t) => t.category === 'craving');
    if (cravingTips.length === 0) return null;
    return cravingTips[Math.floor(Math.random() * cravingTips.length)];
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-24">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-2">Trek Beheer</h1>
        <p className="text-gray-400 text-sm">
          Log je cravings en houd je voortgang bij
        </p>
      </div>

      {/* Panic button */}
      <div className="flex justify-center mb-8">
        <button
          onClick={() => setShowLogger(true)}
          className="relative group w-40 h-40"
        >
          {/* Pulsing rings */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-red-500 to-orange-600 opacity-30 animate-ping" />
          <div className="absolute inset-2 rounded-full bg-gradient-to-br from-red-500 to-orange-600 opacity-20 animate-ping animation-delay-200" />

          {/* Main button */}
          <div className="relative w-full h-full rounded-full bg-gradient-to-br from-red-500 to-orange-600 hover:from-red-400 hover:to-orange-500 shadow-2xl shadow-red-600/40 flex flex-col items-center justify-center transition-all duration-300 group-hover:scale-105 group-active:scale-95 border-2 border-red-400/30">
            <svg
              className="w-10 h-10 text-white mb-1 transition-transform duration-300 group-hover:scale-110"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.362-6.386zM12 18a3.75 3.75 0 003-6 3.75 3.75 0 00-3 6z"
              />
            </svg>
            <span className="text-white font-bold text-sm text-center leading-tight px-2">
              Ik heb nu trek!
            </span>
          </div>
        </button>
      </div>

      {/* Statistics cards */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="bg-green-900/30 border border-green-800/40 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-green-400">{stats.resisted}</div>
          <div className="text-xs text-green-300/70 mt-1">Weerstaan</div>
        </div>
        <div className="bg-red-900/30 border border-red-800/40 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-red-400">{stats.notResisted}</div>
          <div className="text-xs text-red-300/70 mt-1">Gerookt</div>
        </div>
        <div className="bg-amber-900/30 border border-amber-800/40 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-amber-400">{stats.streak}</div>
          <div className="text-xs text-amber-300/70 mt-1">Streak</div>
        </div>
      </div>

      {/* Success rate bar */}
      {stats.total > 0 && (
        <div className="mb-8 bg-gray-800/50 rounded-2xl p-4 border border-gray-700/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-300 font-medium">Weerstand percentage</span>
            <span className="text-sm font-bold text-green-400">
              {Math.round((stats.resisted / stats.total) * 100)}%
            </span>
          </div>
          <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-l-full transition-all duration-500"
              style={{
                width: `${(stats.resisted / stats.total) * 100}%`,
              }}
            />
            <div
              className="h-full bg-gradient-to-r from-red-600 to-red-500 rounded-r-full transition-all duration-500"
              style={{
                width: `${(stats.notResisted / stats.total) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Craving history */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Recente Cravings</h2>

        {loadingCravings ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full" />
          </div>
        ) : cravings.length === 0 ? (
          <div className="text-center py-8 bg-gray-800/30 rounded-2xl border border-gray-700/40">
            <span className="text-3xl block mb-2">📝</span>
            <p className="text-gray-400 text-sm">
              Nog geen cravings gelogd. Druk op de knop als je trek hebt!
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {cravings.slice(0, 10).map((craving) => (
              <CravingHistoryItem key={craving.id} craving={craving} />
            ))}
            {cravings.length > 10 && (
              <p className="text-center text-xs text-gray-500 pt-2">
                En nog {cravings.length - 10} eerdere cravings...
              </p>
            )}
          </div>
        )}
      </div>

      {/* Tips section */}
      {randomTip && (
        <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/30 rounded-2xl p-5 border border-indigo-800/40">
          <div className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">💡</span>
            <div>
              <h3 className="text-sm font-semibold text-indigo-200 mb-1">
                {randomTip.title}
              </h3>
              <p className="text-sm text-indigo-300/70 leading-relaxed">
                {randomTip.description}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Craving logger modal */}
      {showLogger && profile?.id && (
        <CravingLogger
          profileId={profile.id}
          onClose={() => setShowLogger(false)}
          onSaved={loadCravings}
        />
      )}
    </div>
  );
}
