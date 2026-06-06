import { create } from 'zustand';
import type { PlayerProfile, GameScore, GameMode } from '@/types';
import { BADGE_DEFINITIONS } from '@/data/gameData';

interface PlayerState {
  profile: PlayerProfile;
  scores: Record<GameMode, GameScore>;
  setNickname: (name: string) => void;
  addStars: (count: number) => void;
  unlockBadge: (badgeId: string) => void;
  hasBadge: (badgeId: string) => boolean;
  updateScore: (mode: GameMode, score: number, correct: number, wrong: number) => void;
  loadFromStorage: () => void;
}

const defaultScores: Record<GameMode, GameScore> = {
  bubble: { mode: 'bubble', bestScore: 0, totalPlays: 0, totalCorrectKeys: 0, totalWrongKeys: 0 },
  adventure: { mode: 'adventure', bestScore: 0, totalPlays: 0, totalCorrectKeys: 0, totalWrongKeys: 0 },
  racing: { mode: 'racing', bestScore: 0, totalPlays: 0, totalCorrectKeys: 0, totalWrongKeys: 0 },
};

const defaultProfile: PlayerProfile = {
  nickname: '',
  totalStars: 0,
  badges: [],
  createdAt: 0,
};

function saveToStorage(state: { profile: PlayerProfile; scores: Record<GameMode, GameScore> }) {
  try {
    localStorage.setItem('ztype_profile', JSON.stringify(state.profile));
    localStorage.setItem('ztype_scores', JSON.stringify(state.scores));
  } catch {
    // ignore storage errors
  }
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  profile: { ...defaultProfile },
  scores: { ...defaultScores },

  setNickname: (name: string) => {
    set((state) => {
      const profile = { ...state.profile, nickname: name, createdAt: Date.now() };
      const newState = { profile, scores: state.scores };
      saveToStorage(newState);
      return newState;
    });
  },

  addStars: (count: number) => {
    set((state) => {
      const profile = { ...state.profile, totalStars: state.profile.totalStars + count };
      const newState = { profile, scores: state.scores };
      saveToStorage(newState);
      return newState;
    });
  },

  unlockBadge: (badgeId: string) => {
    set((state) => {
      if (state.profile.badges.includes(badgeId)) return state;
      const profile = { ...state.profile, badges: [...state.profile.badges, badgeId] };
      const newState = { profile, scores: state.scores };
      saveToStorage(newState);
      return newState;
    });
  },

  hasBadge: (badgeId: string) => {
    return get().profile.badges.includes(badgeId);
  },

  updateScore: (mode: GameMode, score: number, correct: number, wrong: number) => {
    set((state) => {
      const current = state.scores[mode];
      const updated: GameScore = {
        mode,
        bestScore: Math.max(current.bestScore, score),
        totalPlays: current.totalPlays + 1,
        totalCorrectKeys: current.totalCorrectKeys + correct,
        totalWrongKeys: current.totalWrongKeys + wrong,
      };
      const scores = { ...state.scores, [mode]: updated };
      const newState = { profile: state.profile, scores };
      saveToStorage(newState);
      return newState;
    });
  },

  loadFromStorage: () => {
    try {
      const profileStr = localStorage.getItem('ztype_profile');
      const scoresStr = localStorage.getItem('ztype_scores');
      const profile = profileStr ? JSON.parse(profileStr) : { ...defaultProfile };
      const scores = scoresStr ? JSON.parse(scoresStr) : { ...defaultScores };
      set({ profile, scores });
    } catch {
      set({ profile: { ...defaultProfile }, scores: { ...defaultScores } });
    }
  },
}));

export function getTotalProgress(): number {
  const state = usePlayerStore.getState();
  const totalBadges = BADGE_DEFINITIONS.length;
  const earnedBadges = state.profile.badges.length;
  return totalBadges > 0 ? Math.round((earnedBadges / totalBadges) * 100) : 0;
}
