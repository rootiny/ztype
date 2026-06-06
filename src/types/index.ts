export interface PlayerProfile {
  nickname: string;
  totalStars: number;
  badges: string[];
  createdAt: number;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface GameScore {
  mode: GameMode;
  bestScore: number;
  totalPlays: number;
  totalCorrectKeys: number;
  totalWrongKeys: number;
}

export type GameMode = 'bubble' | 'adventure' | 'racing';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Bubble {
  id: string;
  letter: string;
  x: number;
  y: number;
  color: string;
  size: number;
  popped: boolean;
}

export interface WordItem {
  word: string;
  hint: string;
  emoji: string;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  color: string;
  size: number;
  vx: number;
  vy: number;
  life: number;
}
