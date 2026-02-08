import { useState, useEffect, useRef, useCallback } from 'react';

const GRID_SIZE = 9; // 3x3
const GAME_DURATION = 30; // seconds
const BASE_INTERVAL = 1200; // ms between cigarette appearances at start
const MIN_INTERVAL = 400; // ms minimum interval at max speed
const SHOW_DURATION_BASE = 1500; // how long a cigarette stays visible at start
const SHOW_DURATION_MIN = 600; // minimum show duration

export default function WhackACraving() {
  const [gameState, setGameState] = useState('idle'); // idle, playing, finished
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [holes, setHoles] = useState(Array(GRID_SIZE).fill(null));
  // null = empty, 'cigarette' = showing, 'whacked' = just hit, 'missed' = timed out

  const timerRef = useRef(null);
  const spawnRef = useRef(null);
  const holeTimersRef = useRef({});
  const elapsedRef = useRef(0);
  const scoreRef = useRef(0);

  const clearAllTimers = useCallback(() => {
    clearInterval(timerRef.current);
    clearTimeout(spawnRef.current);
    Object.values(holeTimersRef.current).forEach(clearTimeout);
    holeTimersRef.current = {};
  }, []);

  // Calculate speed based on elapsed time
  const getSpeedFactor = useCallback(() => {
    const progress = elapsedRef.current / GAME_DURATION;
    return Math.max(0, 1 - progress); // 1 at start, 0 at end
  }, []);

  const getCurrentInterval = useCallback(() => {
    const factor = getSpeedFactor();
    return MIN_INTERVAL + (BASE_INTERVAL - MIN_INTERVAL) * factor;
  }, [getSpeedFactor]);

  const getCurrentShowDuration = useCallback(() => {
    const factor = getSpeedFactor();
    return SHOW_DURATION_MIN + (SHOW_DURATION_BASE - SHOW_DURATION_MIN) * factor;
  }, [getSpeedFactor]);

  const spawnCigarette = useCallback(() => {
    setHoles((prev) => {
      const emptyIndices = prev
        .map((val, idx) => (val === null ? idx : -1))
        .filter((idx) => idx !== -1);

      if (emptyIndices.length === 0) return prev;

      const randomIndex =
        emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
      const newHoles = [...prev];
      newHoles[randomIndex] = 'cigarette';

      // Auto-hide after show duration
      const showDuration = SHOW_DURATION_MIN + (SHOW_DURATION_BASE - SHOW_DURATION_MIN) * Math.max(0, 1 - elapsedRef.current / GAME_DURATION);
      holeTimersRef.current[randomIndex] = setTimeout(() => {
        setHoles((current) => {
          const updated = [...current];
          if (updated[randomIndex] === 'cigarette') {
            updated[randomIndex] = null;
          }
          return updated;
        });
      }, showDuration);

      return newHoles;
    });
  }, []);

  const scheduleNextSpawn = useCallback(() => {
    const interval = getCurrentInterval();
    spawnRef.current = setTimeout(() => {
      spawnCigarette();
      scheduleNextSpawn();
    }, interval + Math.random() * 300);
  }, [getCurrentInterval, spawnCigarette]);

  const startGame = useCallback(() => {
    clearAllTimers();
    setGameState('playing');
    setScore(0);
    scoreRef.current = 0;
    setTimeLeft(GAME_DURATION);
    elapsedRef.current = 0;
    setHoles(Array(GRID_SIZE).fill(null));

    // Start countdown timer
    timerRef.current = setInterval(() => {
      elapsedRef.current += 1;
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearAllTimers();
          setGameState('finished');
          setHoles(Array(GRID_SIZE).fill(null));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Start spawning
    setTimeout(() => spawnCigarette(), 500);
    spawnRef.current = setTimeout(() => {
      scheduleNextSpawn();
    }, 1000);
  }, [clearAllTimers, spawnCigarette, scheduleNextSpawn]);

  const whackHole = useCallback(
    (index) => {
      if (gameState !== 'playing') return;

      setHoles((prev) => {
        if (prev[index] !== 'cigarette') return prev;

        // Clear the auto-hide timer
        clearTimeout(holeTimersRef.current[index]);

        const newHoles = [...prev];
        newHoles[index] = 'whacked';

        setScore((s) => {
          const newScore = s + 1;
          scoreRef.current = newScore;
          return newScore;
        });

        // Clear whacked state after animation
        setTimeout(() => {
          setHoles((current) => {
            const updated = [...current];
            if (updated[index] === 'whacked') {
              updated[index] = null;
            }
            return updated;
          });
        }, 400);

        return newHoles;
      });
    },
    [gameState]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const getScoreMessage = () => {
    if (score >= 25) return { text: 'Ongelooflijk! Je bent een meester!', emoji: '🏆' };
    if (score >= 20) return { text: 'Fantastisch! Je trek heeft geen kans!', emoji: '🌟' };
    if (score >= 15) return { text: 'Goed gedaan! Je wordt steeds sterker!', emoji: '💪' };
    if (score >= 10) return { text: 'Niet slecht! Blijf oefenen!', emoji: '👍' };
    return { text: 'Probeer het nog eens! Je kunt het!', emoji: '🔄' };
  };

  return (
    <div className="flex flex-col items-center gap-5 p-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-orange-800">
          Sla de Trek weg!
        </h2>
        <p className="text-sm text-orange-600 mt-1">
          Tik op de sigaretten om ze weg te slaan!
        </p>
      </div>

      {/* Stats bar */}
      <div className="flex gap-4 text-center w-full max-w-xs justify-center">
        <div
          className={`
            rounded-xl px-5 py-2 shadow-sm
            ${timeLeft <= 5 && gameState === 'playing' ? 'bg-red-100 animate-pulse' : 'bg-orange-50'}
          `}
        >
          <p className="text-xs text-orange-600 font-medium">Tijd</p>
          <p
            className={`text-2xl font-bold font-mono ${
              timeLeft <= 5 && gameState === 'playing'
                ? 'text-red-600'
                : 'text-orange-800'
            }`}
          >
            {timeLeft}s
          </p>
        </div>
        <div className="bg-orange-50 rounded-xl px-5 py-2 shadow-sm">
          <p className="text-xs text-orange-600 font-medium">Score</p>
          <p className="text-2xl font-bold text-orange-800 font-mono">
            {score}
          </p>
        </div>
      </div>

      {/* Speed indicator */}
      {gameState === 'playing' && (
        <div className="flex items-center gap-2 text-xs text-orange-600">
          <span>Snelheid:</span>
          <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-sm transition-colors ${
                  i < Math.ceil((1 - getSpeedFactor() + 0.2) * 5)
                    ? 'bg-orange-500'
                    : 'bg-orange-200'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Game grid */}
      <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
        {holes.map((state, index) => (
          <button
            key={index}
            onClick={() => whackHole(index)}
            disabled={gameState !== 'playing'}
            className={`
              aspect-square rounded-2xl flex items-center justify-center
              text-4xl sm:text-5xl transition-all duration-150
              ${
                state === 'cigarette'
                  ? 'bg-amber-100 border-3 border-amber-400 shadow-lg shadow-amber-200/50 scale-105 cursor-pointer hover:scale-110 active:scale-90'
                  : state === 'whacked'
                    ? 'bg-green-100 border-3 border-green-400 scale-95'
                    : 'bg-gray-100 border-2 border-gray-200 shadow-inner'
              }
            `}
          >
            {state === 'cigarette' && (
              <span className="animate-[bounceIn_0.3s_ease-out] select-none">
                🚬
              </span>
            )}
            {state === 'whacked' && (
              <span className="animate-[popIn_0.3s_ease-out] select-none">
                💨
              </span>
            )}
            {state === null && (
              <span className="text-2xl text-gray-300 select-none">
                ⭕
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Start / Finished state */}
      {gameState === 'idle' && (
        <div className="text-center">
          <p className="text-sm text-orange-600 mb-4">
            Je hebt 30 seconden. Hoe meer sigaretten je wegslaat, hoe beter!
          </p>
          <button
            onClick={startGame}
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-3 px-10 rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 text-lg"
          >
            Start!
          </button>
        </div>
      )}

      {gameState === 'finished' && (
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl p-6 text-center shadow-lg w-full max-w-sm animate-[fadeIn_0.5s_ease-out]">
          <p className="text-4xl mb-2">{getScoreMessage().emoji}</p>
          <h3 className="text-xl font-bold mb-1">{getScoreMessage().text}</h3>
          <p className="text-5xl font-bold font-mono my-3">{score}</p>
          <p className="text-orange-100 text-sm">sigaretten weggeslagen</p>
          <button
            onClick={startGame}
            className="mt-4 bg-white text-orange-600 font-bold py-2.5 px-8 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            Opnieuw spelen
          </button>
        </div>
      )}

      {/* Style for custom animations */}
      <style>{`
        @keyframes bounceIn {
          0% { transform: scale(0); opacity: 0; }
          60% { transform: scale(1.2); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes popIn {
          0% { transform: scale(1.5); opacity: 1; }
          100% { transform: scale(0.8); opacity: 0.6; }
        }
        @keyframes fadeIn {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
