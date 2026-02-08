import { useState, useEffect, useCallback } from 'react';
import { motivationalQuotes as quotes } from '../../data/motivationalQuotes';

function getRandomIndex(currentIndex, length) {
  if (length <= 1) return 0;
  let newIndex;
  do {
    newIndex = Math.floor(Math.random() * length);
  } while (newIndex === currentIndex);
  return newIndex;
}

export default function MotivationShuffle() {
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.floor(Math.random() * quotes.length)
  );
  const [isAnimating, setIsAnimating] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const currentQuote = quotes[currentIndex];

  const shuffleQuote = useCallback(() => {
    if (isAnimating) return;

    setIsAnimating(true);
    setIsVisible(false);

    // After fade out, switch quote and fade in
    setTimeout(() => {
      setCurrentIndex((prev) => getRandomIndex(prev, quotes.length));
      setIsVisible(true);

      setTimeout(() => {
        setIsAnimating(false);
      }, 400);
    }, 300);
  }, [isAnimating]);

  // Show entrance animation on mount
  useEffect(() => {
    setIsVisible(false);
    const timeout = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 p-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-purple-800">
          Dagelijkse Motivatie
        </h2>
        <p className="text-sm text-purple-600 mt-1">
          Laat je inspireren op je rookvrije reis
        </p>
      </div>

      {/* Quote card */}
      <div
        className={`
          relative w-full max-w-sm rounded-2xl overflow-hidden
          shadow-xl transition-all duration-400 ease-in-out
          ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
        `}
      >
        {/* Gradient background */}
        <div className="bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-600 p-8">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

          {/* Opening quote mark */}
          <div className="text-6xl text-white/20 font-serif leading-none mb-2 select-none">
            &ldquo;
          </div>

          {/* Quote text */}
          <blockquote className="relative z-10">
            <p className="text-white text-lg sm:text-xl font-medium leading-relaxed">
              {currentQuote.text}
            </p>
          </blockquote>

          {/* Closing quote mark */}
          <div className="text-6xl text-white/20 font-serif leading-none text-right mt-2 select-none">
            &rdquo;
          </div>

          {/* Author */}
          {currentQuote.author && (
            <div className="mt-4 flex items-center gap-2">
              <div className="h-px flex-1 bg-white/20" />
              <p className="text-white/80 text-sm font-medium italic">
                {currentQuote.author}
              </p>
              <div className="h-px flex-1 bg-white/20" />
            </div>
          )}
        </div>

        {/* Bottom accent bar */}
        <div className="h-1.5 bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400" />
      </div>

      {/* Counter */}
      <p className="text-xs text-purple-400">
        {currentIndex + 1} van {quotes.length} quotes
      </p>

      {/* Shuffle button */}
      <button
        onClick={shuffleQuote}
        disabled={isAnimating}
        className={`
          bg-gradient-to-r from-purple-500 to-violet-500
          hover:from-purple-600 hover:to-violet-600
          text-white font-semibold py-3 px-8 rounded-xl
          shadow-lg shadow-purple-300/30
          hover:shadow-xl hover:shadow-purple-300/40
          transition-all active:scale-95
          disabled:opacity-50 disabled:cursor-not-allowed
          flex items-center gap-2
        `}
      >
        <span className="text-lg">🔀</span>
        Volgende
      </button>

      {/* Motivational tip */}
      <div className="bg-purple-50 rounded-xl p-4 w-full max-w-sm text-center">
        <p className="text-xs text-purple-600">
          💡 Tip: Lees elke ochtend een quote om gemotiveerd te blijven op je
          pad naar een rookvrij leven.
        </p>
      </div>
    </div>
  );
}
