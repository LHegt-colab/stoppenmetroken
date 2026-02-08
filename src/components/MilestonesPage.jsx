import { useState, useMemo, useRef, useEffect } from 'react';
import { useProfile } from '../context/ProfileContext';
import useQuitStats from '../hooks/useQuitStats';
import { healthMilestones } from '../data/healthMilestones';

const CATEGORIES = [
  { key: 'all', label: 'Alles', icon: '🌟' },
  { key: 'heart', label: 'Hart', icon: '❤️' },
  { key: 'lungs', label: 'Longen', icon: '🫁' },
  { key: 'blood', label: 'Bloed', icon: '🩸' },
  { key: 'senses', label: 'Zintuigen', icon: '👃' },
  { key: 'cancer', label: 'Kanker', icon: '🎗️' },
  { key: 'general', label: 'Algemeen', icon: '⚡' },
];

function formatTimeLabel(minutes) {
  if (minutes < 60) return `${minutes} minuten`;
  if (minutes < 1440) {
    const hours = Math.round(minutes / 60);
    return `${hours} ${hours === 1 ? 'uur' : 'uur'}`;
  }
  if (minutes < 10080) {
    const days = Math.round(minutes / 1440);
    return `${days} ${days === 1 ? 'dag' : 'dagen'}`;
  }
  if (minutes < 43200) {
    const weeks = Math.round(minutes / 10080);
    return `${weeks} ${weeks === 1 ? 'week' : 'weken'}`;
  }
  if (minutes < 525600) {
    const months = Math.round(minutes / 43200);
    return `${months} ${months === 1 ? 'maand' : 'maanden'}`;
  }
  const years = Math.round(minutes / 525600);
  return `${years} ${years === 1 ? 'jaar' : 'jaar'}`;
}

function MilestoneCard({ milestone, isCompleted, isNext, progressPercent, animationDelay }) {
  const cardRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      className={`relative flex gap-4 transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
      style={{ transitionDelay: `${animationDelay}ms` }}
    >
      {/* Timeline line and dot */}
      <div className="flex flex-col items-center flex-shrink-0 w-10">
        <div
          className={`w-5 h-5 rounded-full border-3 flex items-center justify-center z-10 transition-all duration-500 ${
            isCompleted
              ? 'bg-green-500 border-green-400 shadow-lg shadow-green-500/40'
              : isNext
              ? 'bg-amber-500 border-amber-400 shadow-lg shadow-amber-500/40 animate-pulse'
              : 'bg-gray-700 border-gray-600'
          }`}
        >
          {isCompleted && (
            <svg
              className="w-3 h-3 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
        <div
          className={`w-0.5 flex-1 ${isCompleted ? 'bg-green-500/50' : 'bg-gray-700'}`}
        />
      </div>

      {/* Card content */}
      <div
        className={`flex-1 mb-6 rounded-2xl p-4 border transition-all duration-300 ${
          isCompleted
            ? 'bg-gradient-to-br from-green-900/40 to-green-800/20 border-green-700/50 hover:border-green-600/70 hover:shadow-lg hover:shadow-green-900/20'
            : isNext
            ? 'bg-gradient-to-br from-amber-900/30 to-amber-800/15 border-amber-700/50 hover:border-amber-600/70 hover:shadow-lg hover:shadow-amber-900/20'
            : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600/70'
        }`}
      >
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div
            className={`text-2xl flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl ${
              isCompleted
                ? 'bg-green-800/50'
                : isNext
                ? 'bg-amber-800/50'
                : 'bg-gray-700/50 grayscale opacity-50'
            }`}
          >
            {isCompleted || isNext ? (
              <span>{milestone.icon}</span>
            ) : (
              <svg
                className="w-5 h-5 text-gray-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            )}
          </div>

          <div className="flex-1 min-w-0">
            {/* Time label */}
            <span
              className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-1.5 ${
                isCompleted
                  ? 'bg-green-800/60 text-green-300'
                  : isNext
                  ? 'bg-amber-800/60 text-amber-300'
                  : 'bg-gray-700/60 text-gray-400'
              }`}
            >
              {formatTimeLabel(milestone.timeInMinutes)}
            </span>

            {/* Title */}
            <h3
              className={`font-semibold text-base mb-1 ${
                isCompleted
                  ? 'text-green-100'
                  : isNext
                  ? 'text-amber-100'
                  : 'text-gray-400'
              }`}
            >
              {milestone.title}
            </h3>

            {/* Description */}
            <p
              className={`text-sm leading-relaxed ${
                isCompleted
                  ? 'text-green-200/80'
                  : isNext
                  ? 'text-amber-200/70'
                  : 'text-gray-500'
              }`}
            >
              {milestone.description}
            </p>

            {/* Progress bar for next milestone */}
            {isNext && progressPercent !== null && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-amber-300/80 mb-1">
                  <span>Voortgang</span>
                  <span>{Math.min(Math.round(progressPercent), 100)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${Math.min(progressPercent, 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Completed badge */}
            {isCompleted && (
              <div className="flex items-center gap-1.5 mt-2 text-xs text-green-400/80">
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Behaald!</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MilestonesPage() {
  const { profile, loading: profileLoading } = useProfile();
  const quitStats = useQuitStats(profile);
  const [activeCategory, setActiveCategory] = useState('all');

  const elapsedMinutes = quitStats?.elapsedMinutes ?? 0;

  // Filter milestones by category
  const filteredMilestones = useMemo(() => {
    const sorted = [...healthMilestones].sort(
      (a, b) => a.timeInMinutes - b.timeInMinutes
    );
    if (activeCategory === 'all') return sorted;
    return sorted.filter((m) => m.category === activeCategory);
  }, [activeCategory]);

  // Find the next upcoming milestone (the first one not yet completed)
  const nextMilestone = useMemo(() => {
    const sorted = [...healthMilestones].sort(
      (a, b) => a.timeInMinutes - b.timeInMinutes
    );
    return sorted.find((m) => m.timeInMinutes > elapsedMinutes) || null;
  }, [elapsedMinutes]);

  // Calculate progress toward the next milestone
  const getProgressPercent = (milestone) => {
    if (!nextMilestone || milestone.id !== nextMilestone.id) return null;

    const sorted = [...healthMilestones].sort(
      (a, b) => a.timeInMinutes - b.timeInMinutes
    );
    const prevIndex = sorted.indexOf(nextMilestone) - 1;
    const prevTime = prevIndex >= 0 ? sorted[prevIndex].timeInMinutes : 0;
    const range = nextMilestone.timeInMinutes - prevTime;
    if (range <= 0) return 100;
    return ((elapsedMinutes - prevTime) / range) * 100;
  };

  // Count completed milestones
  const completedCount = healthMilestones.filter(
    (m) => m.timeInMinutes <= elapsedMinutes
  ).length;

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
        <h1 className="text-2xl font-bold text-white mb-2">Gezondheid Mijlpalen</h1>
        <p className="text-gray-400 text-sm">
          Volg het herstel van je lichaam na het stoppen met roken
        </p>

        {/* Progress summary */}
        <div className="mt-4 bg-gradient-to-r from-green-900/40 to-emerald-900/30 rounded-2xl p-4 border border-green-800/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-green-300">
              Totale voortgang
            </span>
            <span className="text-sm font-semibold text-green-200">
              {completedCount} / {healthMilestones.length}
            </span>
          </div>
          <div className="w-full h-3 bg-gray-700/70 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-1000 ease-out"
              style={{
                width: `${(completedCount / healthMilestones.length) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Category filters */}
      <div className="mb-6 overflow-x-auto scrollbar-hide">
        <div className="flex gap-2 pb-1 min-w-max">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                activeCategory === cat.key
                  ? 'bg-green-600 text-white shadow-lg shadow-green-600/30'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <span className="text-base">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {filteredMilestones.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-lg">Geen mijlpalen in deze categorie</p>
          </div>
        ) : (
          filteredMilestones.map((milestone, index) => {
            const isCompleted = milestone.timeInMinutes <= elapsedMinutes;
            const isNext =
              nextMilestone !== null && milestone.id === nextMilestone.id;

            return (
              <MilestoneCard
                key={milestone.id}
                milestone={milestone}
                isCompleted={isCompleted}
                isNext={isNext}
                progressPercent={getProgressPercent(milestone)}
                animationDelay={index * 80}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
