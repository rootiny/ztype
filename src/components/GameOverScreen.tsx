import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { usePlayerStore } from '@/store/playerStore';
import { Star, RotateCcw, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

interface GameOverScreenProps {
  onRestart: () => void;
}

export default function GameOverScreen({ onRestart }: GameOverScreenProps) {
  const { score, maxCombo, correctKeys, wrongKeys, currentMode } = useGameStore();
  const { addStars, unlockBadge, updateScore } = usePlayerStore();
  const navigate = useNavigate();

  const starsEarned = Math.floor(score / 10) + (maxCombo >= 5 ? 1 : 0);
  const isPerfect = wrongKeys === 0 && correctKeys > 0;

  useEffect(() => {
    if (currentMode) {
      updateScore(currentMode, score, correctKeys, wrongKeys);
      addStars(starsEarned);

      unlockBadge('first_play');

      if (currentMode === 'bubble' && score >= 10) unlockBadge('bubble_10');
      if (currentMode === 'bubble' && score >= 50) unlockBadge('bubble_50');
      if (currentMode === 'adventure' && correctKeys >= 5) unlockBadge('adventure_5');
      if (currentMode === 'adventure' && correctKeys >= 20) unlockBadge('adventure_20');
      if (currentMode === 'racing') unlockBadge('racing_finish');
      if (maxCombo >= 5) unlockBadge('combo_5');
      if (maxCombo >= 10) unlockBadge('combo_10');
      if (isPerfect) unlockBadge('perfect');

      const state = usePlayerStore.getState();
      if (state.scores.bubble.totalPlays > 0 && state.scores.adventure.totalPlays > 0 && state.scores.racing.totalPlays > 0) {
        unlockBadge('all_games');
      }
      if (state.profile.totalStars + starsEarned >= 10) unlockBadge('stars_10');
      if (state.profile.totalStars + starsEarned >= 50) unlockBadge('stars_50');
    }
  }, [currentMode, score, correctKeys, wrongKeys, maxCombo, starsEarned, isPerfect, addStars, unlockBadge, updateScore]);

  const modeNames: Record<string, string> = {
    bubble: '字母泡泡',
    adventure: '单词冒险',
    racing: '键盘赛车',
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.div
          className="bg-white rounded-3xl p-8 shadow-2xl max-w-lg w-full mx-4 text-center"
          initial={{ scale: 0.5, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200 }}
        >
          <div className="text-5xl mb-2">🎉</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-1">游戏结束！</h2>
          <p className="text-gray-400 mb-6">{modeNames[currentMode || 'bubble'] || ''}</p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-amber-50 rounded-2xl p-4">
              <div className="text-3xl font-bold text-amber-500">{score}</div>
              <div className="text-sm text-gray-500">得分</div>
            </div>
            <div className="bg-orange-50 rounded-2xl p-4">
              <div className="text-3xl font-bold text-orange-500">{maxCombo}x</div>
              <div className="text-sm text-gray-500">最高连击</div>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-4">
              <div className="text-3xl font-bold text-emerald-500">{correctKeys}</div>
              <div className="text-sm text-gray-500">正确按键</div>
            </div>
            <div className="bg-red-50 rounded-2xl p-4">
              <div className="text-3xl font-bold text-red-400">{wrongKeys}</div>
              <div className="text-sm text-gray-500">错误按键</div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 mb-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.3 + i * 0.15, type: 'spring', damping: 10 }}
              >
                <Star
                  className={`w-12 h-12 ${i < starsEarned ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
                />
              </motion.div>
            ))}
            <span className="text-lg font-bold text-amber-500 ml-2">+{starsEarned} ⭐</span>
          </div>

          {isPerfect && (
            <motion.div
              className="mb-4 px-4 py-2 bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl inline-block"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.8, type: 'spring' }}
            >
              <span className="text-lg font-bold text-amber-600">✨ 完美表现！零失误！✨</span>
            </motion.div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/')}
              className="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-2xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
            >
              <Home className="w-5 h-5" />
              主菜单
            </button>
            <button
              onClick={onRestart}
              className="flex-1 py-3 bg-gradient-to-r from-amber-400 to-orange-400 text-white font-bold rounded-2xl shadow-lg shadow-amber-400/30 hover:shadow-amber-400/50 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              再来一次
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
