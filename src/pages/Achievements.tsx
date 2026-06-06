import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { usePlayerStore } from '@/store/playerStore';
import { BADGE_DEFINITIONS } from '@/data/gameData';
import type { GameMode } from '@/types';

const STAR_MILESTONES = [10, 50, 100];

const MODE_CONFIG: Record<GameMode, { label: string; emoji: string; color: string; bg: string }> = {
  bubble: { label: '泡泡游戏', emoji: '🫧', color: 'text-blue-600', bg: 'bg-blue-50' },
  adventure: { label: '冒险模式', emoji: '🗺️', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  racing: { label: '赛车模式', emoji: '🏎️', color: 'text-orange-600', bg: 'bg-orange-50' },
};

function getNextMilestone(current: number): { next: number; progress: number } {
  for (const m of STAR_MILESTONES) {
    if (current < m) {
      const prev = STAR_MILESTONES[STAR_MILESTONES.indexOf(m) - 1] ?? 0;
      const range = m - prev;
      const progress = Math.min((current - prev) / range, 1);
      return { next: m, progress };
    }
  }
  return { next: STAR_MILESTONES[STAR_MILESTONES.length - 1], progress: 1 };
}

export default function Achievements() {
  const navigate = useNavigate();
  const profile = usePlayerStore((s) => s.profile);
  const scores = usePlayerStore((s) => s.scores);

  const earnedSet = new Set(profile.badges);
  const { next, progress } = getNextMilestone(profile.totalStars);

  return (
    <div className="h-screen bg-gradient-to-br from-purple-400 via-violet-400 to-fuchsia-500 p-4 md:p-8 overflow-auto">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 bg-white/30 hover:bg-white/50 rounded-xl text-white font-bold text-lg transition-colors backdrop-blur-sm"
          >
            ← 返回
          </motion.button>
          <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg">
            成就小屋 🏆
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white/20 backdrop-blur-md rounded-3xl p-6 md:p-8 text-center"
        >
          <div className="text-7xl mb-3">⭐</div>
          <div className="text-5xl font-bold text-white drop-shadow-lg mb-2">
            {profile.totalStars}
          </div>
          <div className="text-white/80 text-lg mb-4">颗星星</div>
          <div className="max-w-xs mx-auto">
            <div className="flex justify-between text-white/70 text-sm mb-1">
              <span>进度</span>
              <span>{profile.totalStars} / {next}</span>
            </div>
            <div className="h-4 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress * 100}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-yellow-300 to-amber-400 rounded-full"
              />
            </div>
            <div className="flex justify-between text-white/50 text-xs mt-1">
              {STAR_MILESTONES.map((m) => (
                <span key={m} className={profile.totalStars >= m ? 'text-yellow-200 font-bold' : ''}>
                  🌟 {m}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        <div>
          <h2 className="text-2xl font-bold text-white mb-4 drop-shadow">🏅 徽章展示墙</h2>
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            {BADGE_DEFINITIONS.map((badge, index) => {
              const earned = earnedSet.has(badge.id);
              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  className={`rounded-2xl p-3 md:p-4 text-center transition-shadow ${
                    earned
                      ? 'bg-gradient-to-br from-amber-100 to-yellow-50 shadow-lg shadow-amber-200/40'
                      : 'bg-white/10 backdrop-blur-sm'
                  }`}
                >
                  <div className={`text-4xl md:text-5xl mb-2 ${earned ? '' : 'grayscale opacity-40'}`}>
                    {earned ? badge.icon : '🔒'}
                  </div>
                  <div className={`font-bold text-sm md:text-base mb-1 ${earned ? 'text-amber-800' : 'text-white/50'}`}>
                    {badge.name}
                  </div>
                  <div className={`text-xs md:text-sm ${earned ? 'text-amber-600/80' : 'text-white/30'}`}>
                    {badge.description}
                  </div>
                  {earned && (
                    <div className="mt-2 text-xs text-amber-500/60">
                      ✓ 已获得
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white mb-4 drop-shadow">📊 游戏统计</h2>
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            {(Object.keys(MODE_CONFIG) as GameMode[]).map((mode) => {
              const config = MODE_CONFIG[mode];
              const score = scores[mode];
              return (
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className={`${config.bg} rounded-2xl p-4 md:p-5`}
                >
                  <div className="text-3xl mb-2">{config.emoji}</div>
                  <div className={`font-bold text-base md:text-lg mb-3 ${config.color}`}>
                    {config.label}
                  </div>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">最佳成绩</span>
                      <span className={`font-bold ${config.color}`}>{score.bestScore}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">游戏次数</span>
                      <span className="font-bold text-gray-700">{score.totalPlays}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">正确按键</span>
                      <span className="font-bold text-emerald-600">{score.totalCorrectKeys}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">错误按键</span>
                      <span className="font-bold text-red-500">{score.totalWrongKeys}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
