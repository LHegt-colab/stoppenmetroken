import { useState, useEffect, useRef, useCallback } from 'react';

const PHASES = [
  { name: 'Inademen', duration: 4, instruction: 'Adem langzaam in door je neus', icon: '🌬️' },
  { name: 'Vasthouden', duration: 4, instruction: 'Houd je adem vast', icon: '⏸️' },
  { name: 'Uitademen', duration: 6, instruction: 'Adem langzaam uit door je mond', icon: '💨' },
  { name: 'Rust', duration: 2, instruction: 'Ontspan en bereid je voor', icon: '😌' },
];

const TOTAL_CYCLE_DURATION = PHASES.reduce((sum, p) => sum + p.duration, 0); // 16s
const SUGGESTED_DURATION = 180; // 3 minutes in seconds
const SUGGESTED_CYCLES = Math.round(SUGGESTED_DURATION / TOTAL_CYCLE_DURATION); // ~11 cycles

function getCircleScale(phase) {
  switch (phase.name) {
    case 'Inademen':
      return 'scale-100';
    case 'Vasthouden':
      return 'scale-100';
    case 'Uitademen':
      return 'scale-50';
    case 'Rust':
      return 'scale-50';
    default:
      return 'scale-50';
  }
}

function getCircleDuration(phase) {
  return `${phase.duration}s`;
}

export default function BreathingExercise() {
  const [isActive, setIsActive] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(PHASES[0].duration);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [totalElapsed, setTotalElapsed] = useState(0);

  const intervalRef = useRef(null);
  const currentPhase = PHASES[phaseIndex];

  const reset = useCallback(() => {
    clearInterval(intervalRef.current);
    setIsActive(false);
    setPhaseIndex(0);
    setTimeLeft(PHASES[0].duration);
    setCompletedCycles(0);
    setTotalElapsed(0);
  }, []);

  useEffect(() => {
    if (!isActive) {
      clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Move to next phase
          setPhaseIndex((prevPhase) => {
            const nextPhase = (prevPhase + 1) % PHASES.length;
            if (nextPhase === 0) {
              setCompletedCycles((c) => c + 1);
            }
            setTimeLeft(PHASES[nextPhase].duration);
            return nextPhase;
          });
          return 0;
        }
        return prev - 1;
      });
      setTotalElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [isActive]);

  const toggleActive = () => {
    if (isActive) {
      setIsActive(false);
    } else {
      if (totalElapsed === 0) {
        setPhaseIndex(0);
        setTimeLeft(PHASES[0].duration);
      }
      setIsActive(true);
    }
  };

  const progressPercent = Math.min(
    (totalElapsed / SUGGESTED_DURATION) * 100,
    100
  );

  const formatElapsed = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-6 p-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-teal-800">
          Ademhalingsoefening
        </h2>
        <p className="text-sm text-teal-600 mt-1">
          Ontspan en verminder je trek met ademhaling
        </p>
      </div>

      {/* Breathing circle */}
      <div className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72">
        {/* Outer glow ring */}
        <div
          className={`
            absolute inset-0 rounded-full
            bg-gradient-to-br from-teal-200/30 to-cyan-200/30
            transition-transform ease-in-out
            ${isActive ? getCircleScale(currentPhase) : 'scale-50'}
          `}
          style={{
            transitionDuration: isActive ? getCircleDuration(currentPhase) : '0.5s',
          }}
        />

        {/* Main circle */}
        <div
          className={`
            absolute rounded-full
            bg-gradient-to-br from-teal-400 to-cyan-500
            shadow-lg shadow-teal-300/50
            flex items-center justify-center
            transition-transform ease-in-out
            ${isActive ? getCircleScale(currentPhase) : 'scale-50'}
          `}
          style={{
            width: '85%',
            height: '85%',
            transitionDuration: isActive ? getCircleDuration(currentPhase) : '0.5s',
          }}
        >
          {/* Inner circle with text */}
          <div className="text-center text-white px-4">
            <p className="text-3xl mb-1">{currentPhase.icon}</p>
            <p className="text-xl font-bold">{currentPhase.name}</p>
            <p className="text-4xl font-mono font-bold mt-1">{timeLeft}</p>
          </div>
        </div>

        {/* Decorative ring */}
        <div
          className={`
            absolute inset-2 rounded-full border-2 border-teal-300/30
            transition-transform ease-in-out
            ${isActive ? getCircleScale(currentPhase) : 'scale-50'}
          `}
          style={{
            transitionDuration: isActive ? getCircleDuration(currentPhase) : '0.5s',
          }}
        />
      </div>

      {/* Instruction */}
      <p
        className="text-center text-teal-700 font-medium h-6 transition-opacity duration-300"
        style={{ opacity: isActive ? 1 : 0.5 }}
      >
        {isActive ? currentPhase.instruction : 'Druk op start om te beginnen'}
      </p>

      {/* Phase indicators */}
      <div className="flex gap-2">
        {PHASES.map((phase, index) => (
          <div
            key={phase.name}
            className={`
              flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium
              transition-all duration-300
              ${
                index === phaseIndex && isActive
                  ? 'bg-teal-500 text-white shadow-md scale-110'
                  : 'bg-teal-50 text-teal-600'
              }
            `}
          >
            <span>{phase.icon}</span>
            <span>{phase.name}</span>
            <span className="text-[10px] opacity-70">({phase.duration}s)</span>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="flex gap-6 text-center">
        <div className="bg-teal-50 rounded-xl px-4 py-2 shadow-sm">
          <p className="text-xs text-teal-600 font-medium">Cycli voltooid</p>
          <p className="text-xl font-bold text-teal-800">
            {completedCycles}
            <span className="text-sm font-normal text-teal-500">
              /{SUGGESTED_CYCLES}
            </span>
          </p>
        </div>
        <div className="bg-teal-50 rounded-xl px-4 py-2 shadow-sm">
          <p className="text-xs text-teal-600 font-medium">Tijd</p>
          <p className="text-xl font-bold text-teal-800">
            {formatElapsed(totalElapsed)}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-xs">
        <div className="flex justify-between text-xs text-teal-600 mb-1">
          <span>Voortgang</span>
          <span>{Math.round(progressPercent)}%</span>
        </div>
        <div className="h-2 bg-teal-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teal-400 to-cyan-500 rounded-full transition-all duration-1000"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-xs text-teal-500 mt-1 text-center">
          Aanbevolen: 3 minuten ({SUGGESTED_CYCLES} cycli)
        </p>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <button
          onClick={toggleActive}
          className={`
            font-semibold py-3 px-8 rounded-xl shadow-md
            hover:shadow-lg transition-all active:scale-95
            ${
              isActive
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white'
            }
          `}
        >
          {isActive ? 'Pauzeren' : totalElapsed > 0 ? 'Hervatten' : 'Start'}
        </button>

        {totalElapsed > 0 && (
          <button
            onClick={reset}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            Reset
          </button>
        )}
      </div>

      {/* Completion message */}
      {completedCycles >= SUGGESTED_CYCLES && (
        <div className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-2xl p-6 text-center shadow-lg w-full max-w-sm animate-[fadeIn_0.5s_ease-out]">
          <p className="text-4xl mb-2">🧘‍♂️</p>
          <h3 className="text-xl font-bold mb-2">Geweldig gedaan!</h3>
          <p className="text-teal-100">
            Je hebt {completedCycles} ademhalingscycli voltooid. Je lichaam en
            geest zijn nu rustiger.
          </p>
          <p className="text-sm text-teal-100 mt-2">
            Diepe ademhaling helpt je trek te verminderen!
          </p>
        </div>
      )}
    </div>
  );
}
