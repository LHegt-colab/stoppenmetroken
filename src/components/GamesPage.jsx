import { Link } from 'react-router-dom';

const GAMES = [
  {
    id: 'memory',
    title: 'Memory Spel',
    description: 'Train je geheugen en vergeet je trek!',
    icon: '🧠',
    path: '/games/memory',
    gradient: 'from-purple-600 to-indigo-700',
    hoverGradient: 'hover:from-purple-500 hover:to-indigo-600',
    shadowColor: 'shadow-purple-900/40',
    iconBg: 'bg-purple-500/30',
  },
  {
    id: 'breathing',
    title: 'Ademhalingsoefening',
    description: 'Kalmeer je geest met begeleide ademhaling',
    icon: '🌬️',
    path: '/games/breathing',
    gradient: 'from-cyan-600 to-teal-700',
    hoverGradient: 'hover:from-cyan-500 hover:to-teal-600',
    shadowColor: 'shadow-cyan-900/40',
    iconBg: 'bg-cyan-500/30',
  },
  {
    id: 'whack',
    title: 'Sla de Trek',
    description: 'Versla je cravings in dit snelle spel!',
    icon: '👊',
    path: '/games/whack',
    gradient: 'from-orange-600 to-red-700',
    hoverGradient: 'hover:from-orange-500 hover:to-red-600',
    shadowColor: 'shadow-orange-900/40',
    iconBg: 'bg-orange-500/30',
  },
  {
    id: 'motivation',
    title: 'Motivatie Kaarten',
    description: 'Dagelijkse inspiratie om vol te houden',
    icon: '💡',
    path: '/games/motivation',
    gradient: 'from-amber-600 to-yellow-700',
    hoverGradient: 'hover:from-amber-500 hover:to-yellow-600',
    shadowColor: 'shadow-amber-900/40',
    iconBg: 'bg-amber-500/30',
  },
];

function GameCard({ game }) {
  return (
    <Link
      to={game.path}
      className={`group block rounded-2xl bg-gradient-to-br ${game.gradient} ${game.hoverGradient} p-5 border border-white/10 shadow-lg ${game.shadowColor} transition-all duration-300 hover:scale-[1.03] hover:shadow-xl hover:-translate-y-1 active:scale-[0.98]`}
    >
      {/* Icon */}
      <div
        className={`w-14 h-14 ${game.iconBg} rounded-2xl flex items-center justify-center text-3xl mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
      >
        {game.icon}
      </div>

      {/* Title */}
      <h3 className="text-lg font-bold text-white mb-1.5 group-hover:text-white/95">
        {game.title}
      </h3>

      {/* Description */}
      <p className="text-sm text-white/70 leading-relaxed group-hover:text-white/80">
        {game.description}
      </p>

      {/* Play arrow */}
      <div className="flex items-center gap-1.5 mt-4 text-sm font-medium text-white/60 group-hover:text-white/90 transition-all duration-300">
        <span>Spelen</span>
        <svg
          className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}

export default function GamesPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-24">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">
          Afleiding & Ontspanning
        </h1>
        <p className="text-gray-400 text-sm">
          Kies een activiteit om je gedachten te verzetten en je cravings te overwinnen
        </p>
      </div>

      {/* Game grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {GAMES.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>

      {/* Bottom tip */}
      <div className="mt-8 bg-gray-800/50 rounded-2xl p-4 border border-gray-700/50">
        <div className="flex items-start gap-3">
          <span className="text-xl flex-shrink-0 mt-0.5">💡</span>
          <div>
            <h4 className="text-sm font-semibold text-gray-200 mb-1">Tip</h4>
            <p className="text-xs text-gray-400 leading-relaxed">
              De meeste cravings duren maar 3 tot 5 minuten. Speel een kort
              spelletje of doe een ademhalingsoefening om deze periode door te
              komen!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
