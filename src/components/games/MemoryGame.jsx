import { useState, useEffect, useRef, useCallback } from 'react';

const EMOJIS = ['🌿', '🍎', '💪', '🫁', '❤️', '🏃‍♂️', '🧘‍♂️', '🌈'];

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function createBoard() {
  const pairs = [...EMOJIS, ...EMOJIS];
  return shuffleArray(pairs).map((emoji, index) => ({
    id: index,
    emoji,
    isFlipped: false,
    isMatched: false,
  }));
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function MemoryGame() {
  const [cards, setCards] = useState(() => createBoard());
  const [flippedIds, setFlippedIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const timerRef = useRef(null);

  // Timer
  useEffect(() => {
    if (isRunning && !isComplete) {
      timerRef.current = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning, isComplete]);

  // Check for completion
  useEffect(() => {
    if (cards.length > 0 && cards.every((card) => card.isMatched)) {
      setIsComplete(true);
      setIsRunning(false);
    }
  }, [cards]);

  const handleCardClick = useCallback(
    (id) => {
      if (isChecking) return;
      if (flippedIds.length === 2) return;

      const card = cards.find((c) => c.id === id);
      if (!card || card.isFlipped || card.isMatched) return;

      if (!isRunning) {
        setIsRunning(true);
      }

      const newCards = cards.map((c) =>
        c.id === id ? { ...c, isFlipped: true } : c
      );
      setCards(newCards);

      const newFlipped = [...flippedIds, id];
      setFlippedIds(newFlipped);

      if (newFlipped.length === 2) {
        setMoves((prev) => prev + 1);
        setIsChecking(true);

        const [firstId, secondId] = newFlipped;
        const firstCard = newCards.find((c) => c.id === firstId);
        const secondCard = newCards.find((c) => c.id === secondId);

        if (firstCard.emoji === secondCard.emoji) {
          // Match found
          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.id === firstId || c.id === secondId
                  ? { ...c, isMatched: true }
                  : c
              )
            );
            setFlippedIds([]);
            setIsChecking(false);
          }, 500);
        } else {
          // No match - flip back
          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.id === firstId || c.id === secondId
                  ? { ...c, isFlipped: false }
                  : c
              )
            );
            setFlippedIds([]);
            setIsChecking(false);
          }, 1000);
        }
      }
    },
    [cards, flippedIds, isChecking, isRunning]
  );

  const resetGame = () => {
    clearInterval(timerRef.current);
    setCards(createBoard());
    setFlippedIds([]);
    setMoves(0);
    setTime(0);
    setIsRunning(false);
    setIsComplete(false);
    setIsChecking(false);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-emerald-800">
          Geheugenspel
        </h2>
        <p className="text-sm text-emerald-600 mt-1">
          Vind alle paren om te winnen!
        </p>
      </div>

      {/* Stats */}
      <div className="flex gap-6 text-center">
        <div className="bg-emerald-50 rounded-xl px-4 py-2 shadow-sm">
          <p className="text-xs text-emerald-600 font-medium">Zetten</p>
          <p className="text-xl font-bold text-emerald-800">{moves}</p>
        </div>
        <div className="bg-emerald-50 rounded-xl px-4 py-2 shadow-sm">
          <p className="text-xs text-emerald-600 font-medium">Tijd</p>
          <p className="text-xl font-bold text-emerald-800">
            {formatTime(time)}
          </p>
        </div>
        <div className="bg-emerald-50 rounded-xl px-4 py-2 shadow-sm">
          <p className="text-xs text-emerald-600 font-medium">Paren</p>
          <p className="text-xl font-bold text-emerald-800">
            {cards.filter((c) => c.isMatched).length / 2}/{EMOJIS.length}
          </p>
        </div>
      </div>

      {/* Board */}
      <div className="grid grid-cols-4 gap-3 w-full max-w-sm">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            disabled={card.isFlipped || card.isMatched || isChecking}
            className={`
              relative aspect-square rounded-xl shadow-md
              transition-all duration-300 transform
              ${
                card.isMatched
                  ? 'bg-emerald-100 border-3 border-emerald-500 scale-95'
                  : card.isFlipped
                    ? 'bg-white border-2 border-emerald-300'
                    : 'bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 hover:scale-105 cursor-pointer active:scale-95'
              }
            `}
            style={{ perspective: '600px' }}
          >
            <div
              className={`
                absolute inset-0 flex items-center justify-center
                transition-all duration-300
                ${card.isFlipped || card.isMatched ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}
              `}
            >
              <span className="text-3xl sm:text-4xl select-none">
                {card.emoji}
              </span>
            </div>

            {/* Card back pattern */}
            {!card.isFlipped && !card.isMatched && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl text-white/40 select-none">🍃</span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Completion message */}
      {isComplete && (
        <div className="bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-2xl p-6 text-center shadow-lg w-full max-w-sm animate-[fadeIn_0.5s_ease-out]">
          <p className="text-4xl mb-2">🎉</p>
          <h3 className="text-xl font-bold mb-2">Gefeliciteerd!</h3>
          <p className="text-emerald-100">
            Je hebt alle paren gevonden in{' '}
            <span className="font-bold text-white">{moves} zetten</span> en{' '}
            <span className="font-bold text-white">{formatTime(time)}</span>!
          </p>
          <p className="text-sm text-emerald-100 mt-2">
            Elke overwinning telt op je pad naar een rookvrij leven!
          </p>
        </div>
      )}

      {/* Reset button */}
      <button
        onClick={resetGame}
        className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-8 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95"
      >
        Opnieuw spelen
      </button>
    </div>
  );
}
