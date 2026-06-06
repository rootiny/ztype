import { create } from 'zustand';
import type { GameMode, Difficulty } from '@/types';

interface GameState {
  currentMode: GameMode | null;
  score: number;
  combo: number;
  maxCombo: number;
  lives: number;
  isPlaying: boolean;
  isPaused: boolean;
  difficulty: Difficulty;
  correctKeys: number;
  wrongKeys: number;
  startGame: (mode: GameMode, difficulty?: Difficulty) => void;
  endGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  addScore: (points: number) => void;
  incrementCombo: () => void;
  resetCombo: () => void;
  loseLife: () => void;
  recordCorrectKey: () => void;
  recordWrongKey: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  currentMode: null,
  score: 0,
  combo: 0,
  maxCombo: 0,
  lives: 5,
  isPlaying: false,
  isPaused: false,
  difficulty: 'easy',
  correctKeys: 0,
  wrongKeys: 0,

  startGame: (mode: GameMode, difficulty: Difficulty = 'easy') => {
    set({
      currentMode: mode,
      score: 0,
      combo: 0,
      maxCombo: 0,
      lives: 5,
      isPlaying: true,
      isPaused: false,
      difficulty,
      correctKeys: 0,
      wrongKeys: 0,
    });
  },

  endGame: () => {
    set({ isPlaying: false });
  },

  pauseGame: () => {
    set({ isPaused: true });
  },

  resumeGame: () => {
    set({ isPaused: false });
  },

  addScore: (points: number) => {
    set((state) => ({ score: state.score + points }));
  },

  incrementCombo: () => {
    set((state) => ({
      combo: state.combo + 1,
      maxCombo: Math.max(state.maxCombo, state.combo + 1),
    }));
  },

  resetCombo: () => {
    set({ combo: 0 });
  },

  loseLife: () => {
    set((state) => ({ lives: Math.max(0, state.lives - 1) }));
  },

  recordCorrectKey: () => {
    set((state) => ({ correctKeys: state.correctKeys + 1 }));
  },

  recordWrongKey: () => {
    set((state) => ({ wrongKeys: state.wrongKeys + 1 }));
  },

  resetGame: () => {
    set({
      currentMode: null,
      score: 0,
      combo: 0,
      maxCombo: 0,
      lives: 5,
      isPlaying: false,
      isPaused: false,
      difficulty: 'easy',
      correctKeys: 0,
      wrongKeys: 0,
    });
  },
}));
