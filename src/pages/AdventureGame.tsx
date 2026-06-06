import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useKeyboardInput } from '@/hooks/useKeyboardInput';
import { useGameStore } from '@/store/gameStore';
import GameHeader from '@/components/GameHeader';
import VirtualKeyboard from '@/components/VirtualKeyboard';
import GameOverScreen from '@/components/GameOverScreen';
import { WORD_LISTS } from '@/data/gameData';
import type { WordItem } from '@/types';

const TOTAL_WORDS = 10;

function pickRandomWords(count: number): WordItem[] {
  const pool = [...WORD_LISTS.easy];
  const result: WordItem[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(idx, 1)[0]);
  }
  return result;
}

export default function AdventureGame() {
  const navigate = useNavigate();
  const {
    score, lives, combo, isPlaying,
    startGame, endGame, addScore,
    incrementCombo, resetCombo, loseLife,
    recordCorrectKey, recordWrongKey, resetGame,
  } = useGameStore();

  const [words, setWords] = useState<WordItem[]>([]);
  const [wordIndex, setWordIndex] = useState(0);
  const [letterIndex, setLetterIndex] = useState(0);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [completedNodes, setCompletedNodes] = useState<number[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [activeKey, setActiveKey] = useState<string | undefined>(undefined);
  const [correctKeys, setCorrectKeys] = useState<Set<string>>(new Set());
  const [wrongKeys, setWrongKeys] = useState<Set<string>>(new Set());

  const wrongFlashTimer = useRef<ReturnType<typeof setTimeout>>();
  const activeKeyTimer = useRef<ReturnType<typeof setTimeout>>();

  const initGame = useCallback(() => {
    const selected = pickRandomWords(TOTAL_WORDS);
    setWords(selected);
    setWordIndex(0);
    setLetterIndex(0);
    setWrongFlash(null);
    setCompletedNodes([]);
    setGameOver(false);
    setActiveKey(undefined);
    setCorrectKeys(new Set());
    setWrongKeys(new Set());
    startGame('adventure', 'easy');
  }, [startGame]);

  useEffect(() => {
    initGame();
    return () => {
      resetGame();
    };
  }, [initGame, resetGame]);

  useEffect(() => {
    if (lives <= 0 && isPlaying && !gameOver) {
      endGame();
      setGameOver(true);
    }
  }, [lives, isPlaying, gameOver, endGame]);

  const currentWord = words[wordIndex];
  const targetLetter = currentWord ? currentWord.word[letterIndex] : undefined;

  const handleKeyPress = useCallback((key: string) => {
    if (!isPlaying || gameOver || !currentWord) return;

    setActiveKey(key);
    clearTimeout(activeKeyTimer.current);
    activeKeyTimer.current = setTimeout(() => setActiveKey(undefined), 200);

    if (key === targetLetter) {
      recordCorrectKey();
      incrementCombo();
      addScore(10 + combo);

      setCorrectKeys((prev) => {
        const next = new Set(prev);
        next.add(key);
        return next;
      });

      const nextLetterIndex = letterIndex + 1;

      if (nextLetterIndex >= currentWord.word.length) {
        setCompletedNodes((prev) => [...prev, wordIndex]);
        addScore(50);

        const nextWordIndex = wordIndex + 1;
        if (nextWordIndex >= TOTAL_WORDS) {
          endGame();
          setGameOver(true);
        } else {
          setWordIndex(nextWordIndex);
          setLetterIndex(0);
        }
      } else {
        setLetterIndex(nextLetterIndex);
      }
    } else {
      recordWrongKey();
      resetCombo();
      loseLife();

      setWrongFlash(key);
      clearTimeout(wrongFlashTimer.current);
      wrongFlashTimer.current = setTimeout(() => setWrongFlash(null), 400);

      setWrongKeys((prev) => {
        const next = new Set(prev);
        next.add(key);
        return next;
      });
    }
  }, [isPlaying, gameOver, currentWord, targetLetter, letterIndex, wordIndex, combo, recordCorrectKey, incrementCombo, addScore, recordWrongKey, resetCombo, loseLife]);

  useKeyboardInput({ onKeyPress: handleKeyPress, enabled: isPlaying && !gameOver });

  const handleBack = () => {
    resetGame();
    navigate('/');
  };

  const handleRestart = () => {
    initGame();
  };

  return (
    <div className="h-screen bg-gradient-to-b from-emerald-400 via-teal-400 to-cyan-500 flex flex-col overflow-hidden">
      <div className="px-4 pt-4">
        <GameHeader onBack={handleBack} />
      </div>

      {currentWord && !gameOver && (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-4">
          <motion.div
            key={wordIndex}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 15, stiffness: 200 }}
            className="flex flex-col items-center gap-3"
          >
            <div className="text-7xl">{currentWord.emoji}</div>
            <div className="text-white/90 text-xl font-bold">{currentWord.hint}</div>

            <div className="flex gap-2 mt-2">
              {currentWord.word.split('').map((letter, i) => {
                const isCorrect = i < letterIndex;
                const isCurrent = i === letterIndex;
                const isWrong = isCurrent && wrongFlash !== null;

                return (
                  <motion.div
                    key={`${wordIndex}-${i}`}
                    className={`
                      w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold
                      border-3 transition-all duration-200
                      ${isCorrect ? 'bg-emerald-400 border-emerald-500 text-white shadow-lg shadow-emerald-400/40' : ''}
                      ${isCurrent && !isWrong ? 'bg-white/90 border-amber-400 text-gray-700 shadow-lg shadow-amber-400/30' : ''}
                      ${isWrong ? 'bg-red-400 border-red-500 text-white shadow-lg shadow-red-400/40' : ''}
                      ${!isCorrect && !isCurrent ? 'bg-white/30 border-white/40 text-white/50' : ''}
                    `}
                    animate={isCurrent && !isWrong ? { scale: [1, 1.1, 1] } : isWrong ? { scale: [1, 0.9, 1.05, 1] } : {}}
                    transition={isCurrent ? { repeat: Infinity, duration: 1.2 } : { duration: 0.3 }}
                  >
                    {isCorrect ? letter : isCurrent ? letter : '?'}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <div className="w-full max-w-2xl mt-6">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-white/80 text-sm font-bold">冒险路径</span>
              <span className="text-white/80 text-sm font-bold">{wordIndex}/{TOTAL_WORDS}</span>
            </div>
            <div className="relative flex items-center justify-between">
              <div className="absolute top-1/2 left-0 right-0 h-2 bg-white/20 rounded-full -translate-y-1/2" />
              <div
                className="absolute top-1/2 left-0 h-2 bg-emerald-300 rounded-full -translate-y-1/2 transition-all duration-500"
                style={{ width: `${(completedNodes.length / TOTAL_WORDS) * 100}%` }}
              />

              {Array.from({ length: TOTAL_WORDS }).map((_, i) => {
                const isCompleted = completedNodes.includes(i);
                const isCurrent = i === wordIndex;
                const isFuture = i > wordIndex;

                return (
                  <div key={i} className="relative z-10 flex flex-col items-center">
                    {isCurrent && (
                      <motion.div
                        className="absolute -top-10 text-3xl"
                        animate={{ y: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                      >
                        🐻
                      </motion.div>
                    )}
                    <motion.div
                      className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                        transition-all duration-300
                        ${isCompleted ? 'bg-emerald-400 text-white shadow-lg shadow-emerald-400/50' : ''}
                        ${isCurrent ? 'bg-amber-400 text-white shadow-lg shadow-amber-400/50' : ''}
                        ${isFuture ? 'bg-white/30 text-white/50' : ''}
                      `}
                      animate={isCurrent ? { scale: [1, 1.2, 1] } : {}}
                      transition={isCurrent ? { repeat: Infinity, duration: 1.2 } : {}}
                    >
                      {isCompleted ? '✓' : i + 1}
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="pb-4">
        <VirtualKeyboard
          activeKey={activeKey}
          correctKeys={correctKeys}
          wrongKeys={wrongKeys}
        />
      </div>

      {gameOver && <GameOverScreen onRestart={handleRestart} />}
    </div>
  );
}
