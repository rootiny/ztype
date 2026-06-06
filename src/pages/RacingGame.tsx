import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useKeyboardInput } from '@/hooks/useKeyboardInput';
import { useGameStore } from '@/store/gameStore';
import GameHeader from '@/components/GameHeader';
import VirtualKeyboard from '@/components/VirtualKeyboard';
import GameOverScreen from '@/components/GameOverScreen';
import { LETTERS } from '@/data/gameData';

const TOTAL_DISTANCE = 1000;

function getRandomLetter(exclude?: string): string {
  let letter: string;
  do {
    letter = LETTERS[Math.floor(Math.random() * LETTERS.length)];
  } while (letter === exclude);
  return letter;
}

export default function RacingGame() {
  const navigate = useNavigate();
  const {
    score, combo, lives, isPlaying, correctKeys, wrongKeys,
    startGame, endGame, addScore, incrementCombo, resetCombo,
    loseLife, recordCorrectKey, recordWrongKey, resetGame,
  } = useGameStore();

  const [distance, setDistance] = useState(0);
  const [currentLetter, setCurrentLetter] = useState(() => getRandomLetter());
  const [flashState, setFlashState] = useState<'none' | 'correct' | 'wrong'>('none');
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [correctKeySet, setCorrectKeySet] = useState<Set<string>>(new Set());
  const [wrongKeySet, setWrongKeySet] = useState<Set<string>>(new Set());

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const distanceRef = useRef(distance);
  const comboRef = useRef(combo);
  const livesRef = useRef(lives);

  distanceRef.current = distance;
  comboRef.current = combo;
  livesRef.current = lives;

  useEffect(() => {
    startGame('racing');
    setStartTime(Date.now());
    return () => {
      resetGame();
    };
  }, []);

  useEffect(() => {
    if (isPlaying && !gameOver) {
      timerRef.current = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [isPlaying, gameOver, startTime]);

  useEffect(() => {
    setSpeed(combo * 20 + 60);
  }, [combo]);

  const handleRestart = useCallback(() => {
    setDistance(0);
    setCurrentLetter(getRandomLetter());
    setFlashState('none');
    setGameOver(false);
    setGameWon(false);
    setStartTime(Date.now());
    setElapsedTime(0);
    setSpeed(0);
    setCorrectKeySet(new Set());
    setWrongKeySet(new Set());
    resetGame();
    startGame('racing');
  }, []);

  const handleKeyPress = useCallback((key: string) => {
    if (!isPlaying || gameOver) return;

    if (key === currentLetter) {
      const advance = 30 + comboRef.current * 5;
      const newDistance = Math.min(distanceRef.current + advance, TOTAL_DISTANCE);

      setDistance(newDistance);
      incrementCombo();
      addScore(10 + comboRef.current * 2);
      recordCorrectKey();

      setCorrectKeySet((prev) => new Set(prev).add(key));
      setWrongKeySet((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });

      setFlashState('correct');
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      flashTimerRef.current = setTimeout(() => setFlashState('none'), 300);

      if (newDistance >= TOTAL_DISTANCE) {
        setGameWon(true);
        setGameOver(true);
        endGame();
        return;
      }

      setCurrentLetter(getRandomLetter(currentLetter));
    } else {
      const newDistance = Math.max(0, distanceRef.current - 15);
      setDistance(newDistance);
      resetCombo();
      loseLife();
      recordWrongKey();

      setWrongKeySet((prev) => new Set(prev).add(key));
      setCorrectKeySet((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });

      setFlashState('wrong');
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      flashTimerRef.current = setTimeout(() => setFlashState('none'), 300);

      if (livesRef.current <= 1) {
        setGameWon(false);
        setGameOver(true);
        endGame();
      }
    }
  }, [isPlaying, gameOver, currentLetter]);

  useKeyboardInput({ onKeyPress: handleKeyPress, enabled: isPlaying && !gameOver });

  const progress = Math.min((distance / TOTAL_DISTANCE) * 100, 100);
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-screen bg-gradient-to-b from-orange-400 via-amber-400 to-yellow-400 flex flex-col p-4 select-none overflow-hidden">
      <GameHeader onBack={() => navigate('/')} />

      <div className="flex-1 flex flex-col items-center justify-center gap-4 mt-4">
        <div className="w-full max-w-2xl">
          <div className="relative bg-gray-800 rounded-2xl p-4 overflow-hidden">
            <div className="absolute inset-0 overflow-hidden">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute h-0.5 bg-white/20 rounded-full"
                  style={{
                    top: `${10 + i * 8}%`,
                    left: '-10%',
                    width: `${15 + Math.random() * 20}%`,
                    animation: `speedLine ${0.8 + Math.random() * 1.2}s linear infinite`,
                    animationDelay: `${Math.random() * 2}s`,
                  }}
                />
              ))}
            </div>

            <div className="relative flex items-center justify-between mb-2">
              <span className="text-white/70 text-sm font-bold">🏁 起点</span>
              <span className="text-white/70 text-sm font-bold">🏆 终点</span>
            </div>

            <div className="relative h-14 bg-gray-700 rounded-xl mb-2 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-500/30 to-orange-500/30 rounded-xl transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
              <div className="absolute inset-0 flex items-center">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 border-r border-white/10 h-full"
                  />
                ))}
              </div>
              <motion.div
                className="absolute top-1/2 -translate-y-1/2 text-3xl"
                animate={{ left: `${Math.max(2, progress - 3)}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 15 }}
              >
                🏎️
              </motion.div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-white/60">{distance}m</span>
              <span className="text-white/60">{TOTAL_DISTANCE}m</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentLetter + flashState}
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{
                scale: flashState === 'none' ? [1, 1.1, 1] : 1,
                opacity: 1,
              }}
              transition={flashState === 'none' ? { repeat: Infinity, duration: 1.5 } : { duration: 0.15 }}
              className={`
                text-9xl font-black leading-none select-none
                ${flashState === 'correct' ? 'text-emerald-400' : ''}
                ${flashState === 'wrong' ? 'text-red-400' : ''}
                ${flashState === 'none' ? 'text-white drop-shadow-lg' : ''}
              `}
            >
              {currentLetter}
            </motion.div>
          </AnimatePresence>
          <p className="text-white/70 text-lg mt-1">按下这个字母！</p>
        </div>

        <div className="w-full max-w-md flex items-center gap-6">
          <div className="flex-1 flex flex-col items-center">
            <div className="relative w-28 h-28">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r="42" fill="none"
                  stroke={speed > 150 ? '#ef4444' : speed > 100 ? '#f59e0b' : '#22c55e'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(speed / 300) * 264} 264`}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-white font-bold text-xl">{speed}</span>
                <span className="text-white/60 text-xs">km/h</span>
              </div>
            </div>
            <span className="text-white/70 text-sm mt-1">速度</span>
          </div>

          <div className="flex-1 flex flex-col items-center gap-2">
            <div className="w-full bg-white/20 rounded-full h-4 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ type: 'spring', stiffness: 100, damping: 15 }}
              />
            </div>
            <span className="text-white font-bold text-lg">{Math.floor(progress)}%</span>
            <span className="text-white/60 text-sm">距离终点</span>

            <div className="flex items-center gap-4 mt-2">
              <div className="text-center">
                <div className="text-white font-bold text-lg">{formatTime(elapsedTime)}</div>
                <div className="text-white/60 text-xs">用时</div>
              </div>
              <div className="text-center">
                <div className="text-white font-bold text-lg">{combo}x</div>
                <div className="text-white/60 text-xs">连击</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <VirtualKeyboard
        activeKey={currentLetter}
        correctKeys={correctKeySet}
        wrongKeys={wrongKeySet}
      />

      {gameOver && (
        <GameOverScreen onRestart={handleRestart} />
      )}

      <style>{`
        @keyframes speedLine {
          0% { transform: translateX(0); opacity: 0.6; }
          100% { transform: translateX(1200px); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
