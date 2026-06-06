import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useKeyboardInput } from '@/hooks/useKeyboardInput';
import { useGameStore } from '@/store/gameStore';
import GameHeader from '@/components/GameHeader';
import VirtualKeyboard from '@/components/VirtualKeyboard';
import GameOverScreen from '@/components/GameOverScreen';
import ParticleEffect, { createParticles } from '@/components/ParticleEffect';
import { BUBBLE_COLORS, LETTERS } from '@/data/gameData';
import type { Bubble, Particle } from '@/types';

const INITIAL_SPAWN_INTERVAL = 2000;
const MIN_SPAWN_INTERVAL = 800;
const INITIAL_FALL_SPEED = 1.5;
const BUBBLE_SIZE = 64;
const MAX_BUBBLES = 15;

let bubbleIdCounter = 0;

function createBubble(areaWidth: number): Bubble {
  const letter = LETTERS[Math.floor(Math.random() * LETTERS.length)];
  const color = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
  const size = BUBBLE_SIZE + Math.floor(Math.random() * 20) - 10;
  const x = Math.floor(Math.random() * Math.max(1, areaWidth - size));
  return {
    id: `b-${++bubbleIdCounter}-${Date.now()}`,
    letter,
    x,
    y: -size,
    color,
    size,
    popped: false,
  };
}

export default function BubbleGame() {
  const navigate = useNavigate();
  const {
    isPlaying, lives, combo,
    startGame, endGame, addScore, incrementCombo, resetCombo,
    loseLife, recordCorrectKey, recordWrongKey, resetGame,
  } = useGameStore();

  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [activeKey, setActiveKey] = useState<string | undefined>();
  const [correctKeySet, setCorrectKeySet] = useState<Set<string>>(new Set());
  const [wrongKeySet, setWrongKeySet] = useState<Set<string>>(new Set());

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number>(0);
  const spawnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(0);
  const livesRef = useRef(lives);
  const gameOverRef = useRef(gameOver);
  const comboRef = useRef(combo);
  const bubblesRef = useRef<Bubble[]>([]);
  const isPlayingRef = useRef(false);

  livesRef.current = lives;
  gameOverRef.current = gameOver;
  comboRef.current = combo;
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    bubblesRef.current = bubbles;
  }, [bubbles]);

  useEffect(() => {
    startGame('bubble');
    startTimeRef.current = Date.now();
    return () => {
      resetGame();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
    };
  }, [startGame, resetGame]);

  useEffect(() => {
    if (lives <= 0 && isPlaying) {
      setGameOver(true);
      endGame();
    }
  }, [lives, isPlaying, endGame]);

  const getFallSpeed = useCallback(() => {
    const elapsed = (Date.now() - startTimeRef.current) / 1000;
    return INITIAL_FALL_SPEED + Math.floor(elapsed / 30) * 0.5;
  }, []);

  const getSpawnInterval = useCallback(() => {
    const elapsed = (Date.now() - startTimeRef.current) / 1000;
    const interval = INITIAL_SPAWN_INTERVAL - Math.floor(elapsed / 20) * 100;
    return Math.max(MIN_SPAWN_INTERVAL, interval);
  }, []);

  const spawnBubble = useCallback(() => {
    if (gameOverRef.current || !isPlayingRef.current) return;
    const area = gameAreaRef.current;
    if (!area) return;
    const width = area.clientWidth;
    if (width <= 0) return;
    const activeCount = bubblesRef.current.filter(b => !b.popped).length;
    if (activeCount >= MAX_BUBBLES) return;
    const bubble = createBubble(width);
    setBubbles((prev) => [...prev, bubble]);
  }, []);

  useEffect(() => {
    if (!isPlaying || gameOver) {
      if (spawnTimerRef.current) {
        clearTimeout(spawnTimerRef.current);
        spawnTimerRef.current = null;
      }
      return;
    }

    const scheduleSpawn = () => {
      if (gameOverRef.current || !isPlayingRef.current) return;
      spawnBubble();
      const interval = getSpawnInterval();
      spawnTimerRef.current = setTimeout(scheduleSpawn, interval);
    };

    spawnTimerRef.current = setTimeout(scheduleSpawn, 500);
    return () => {
      if (spawnTimerRef.current) {
        clearTimeout(spawnTimerRef.current);
        spawnTimerRef.current = null;
      }
    };
  }, [isPlaying, gameOver, spawnBubble, getSpawnInterval]);

  useEffect(() => {
    if (!isPlaying || gameOver) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = 0;
      }
      return;
    }

    let fallenCount = 0;

    const gameLoop = () => {
      if (gameOverRef.current || !isPlayingRef.current) return;

      const area = gameAreaRef.current;
      if (!area) {
        animFrameRef.current = requestAnimationFrame(gameLoop);
        return;
      }
      const areaHeight = area.clientHeight;
      const fallSpeed = getFallSpeed();

      setBubbles((prev) => {
        const next: Bubble[] = [];
        let count = 0;
        for (const b of prev) {
          if (b.popped) {
            next.push(b);
            continue;
          }
          const newY = b.y + fallSpeed;
          if (newY > areaHeight) {
            count++;
            continue;
          }
          next.push({ ...b, y: newY });
        }
        fallenCount = count;
        return next;
      });

      if (fallenCount > 0) {
        loseLife();
        resetCombo();
      }

      animFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animFrameRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = 0;
      }
    };
  }, [isPlaying, gameOver, getFallSpeed, loseLife, resetCombo]);

  const handleKeyPress = useCallback((key: string) => {
    if (!isPlaying || gameOverRef.current) return;

    setActiveKey(key);
    setTimeout(() => setActiveKey(undefined), 200);

    const current = bubblesRef.current;
    const matching = current
      .filter((b) => b.letter === key && !b.popped)
      .sort((a, b) => b.y - a.y);

    if (matching.length > 0) {
      const target = matching[0];

      setBubbles((prev) =>
        prev.map((b) => (b.id === target.id ? { ...b, popped: true } : b))
      );

      setTimeout(() => {
        setBubbles((prev) => prev.filter((b) => b.id !== target.id));
      }, 300);

      const comboBonus = Math.floor(comboRef.current / 3);
      addScore(1 + comboBonus);
      incrementCombo();
      recordCorrectKey();

      setCorrectKeySet((s) => new Set(s).add(key));
      setWrongKeySet((s) => {
        const next = new Set(s);
        next.delete(key);
        return next;
      });

      const area = gameAreaRef.current;
      if (area) {
        const rect = area.getBoundingClientRect();
        const px = target.x + target.size / 2 + rect.left;
        const py = target.y + target.size / 2 + rect.top;
        setParticles(createParticles(px, py, target.color, 10));
      }
    } else {
      resetCombo();
      recordWrongKey();
      setWrongKeySet((s) => new Set(s).add(key));
      setCorrectKeySet((s) => {
        const next = new Set(s);
        next.delete(key);
        return next;
      });
    }
  }, [isPlaying, addScore, incrementCombo, resetCombo, recordCorrectKey, recordWrongKey]);

  useKeyboardInput({ onKeyPress: handleKeyPress, enabled: isPlaying && !gameOver });

  const handleRestart = useCallback(() => {
    setBubbles([]);
    setParticles([]);
    setGameOver(false);
    setActiveKey(undefined);
    setCorrectKeySet(new Set());
    setWrongKeySet(new Set());
    startGame('bubble');
    startTimeRef.current = Date.now();
  }, [startGame]);

  return (
    <div className="h-screen bg-gradient-to-b from-sky-400 via-blue-400 to-indigo-500 flex flex-col select-none overflow-hidden">
      <div className="px-4 pt-4 shrink-0">
        <GameHeader onBack={() => { resetGame(); navigate('/'); }} />
      </div>

      <div
        ref={gameAreaRef}
        className="flex-1 relative overflow-hidden mx-4 my-2 rounded-2xl bg-white/10"
        style={{ minHeight: '200px' }}
      >
        {bubbles.map((bubble) => (
          <div
            key={bubble.id}
            className="absolute flex items-center justify-center rounded-full"
            style={{
              left: bubble.x,
              top: bubble.y,
              width: bubble.size,
              height: bubble.size,
              background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,0.6), ${bubble.color} 60%, rgba(0,0,0,0.15))`,
              boxShadow: `0 4px 15px ${bubble.color}66, inset 0 -3px 8px rgba(0,0,0,0.1)`,
              transform: bubble.popped ? 'scale(0)' : 'scale(1)',
              opacity: bubble.popped ? 0 : 1,
              transition: bubble.popped ? 'transform 0.3s ease-in, opacity 0.3s ease-in' : 'none',
            }}
          >
            <span className="text-white font-black text-2xl drop-shadow-md select-none">
              {bubble.letter}
            </span>
          </div>
        ))}
      </div>

      <div className="shrink-0">
        <VirtualKeyboard
          activeKey={activeKey}
          correctKeys={correctKeySet}
          wrongKeys={wrongKeySet}
        />
      </div>

      {gameOver && <GameOverScreen onRestart={handleRestart} />}

      <ParticleEffect particles={particles} onDone={() => setParticles([])} />
    </div>
  );
}
