import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { usePlayerStore, getTotalProgress } from '@/store/playerStore';
import NicknameModal from '@/components/NicknameModal';
import { Star } from 'lucide-react';

const GAME_MODES = [
  { name: '字母泡泡', emoji: '🫧', route: '/bubble', color: '#54A0FF' },
  { name: '单词冒险', emoji: '🗺️', route: '/adventure', color: '#1DD1A1' },
  { name: '键盘赛车', emoji: '🏎️', route: '/racing', color: '#FF9F43' },
  { name: '成就小屋', emoji: '🏆', route: '/achievements', color: '#A29BFE' },
];

export default function Home() {
  const navigate = useNavigate();
  const profile = usePlayerStore((s) => s.profile);
  const loadFromStorage = usePlayerStore((s) => s.loadFromStorage);
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  useEffect(() => {
    if (profile.nickname === '') {
      setShowNicknameModal(true);
    }
  }, [profile.nickname]);

  useEffect(() => {
    setProgress(getTotalProgress());
  }, [profile.badges]);

  return (
    <div className="h-screen bg-gradient-to-b from-sky-400 via-blue-400 to-indigo-500 flex flex-col items-center px-4 py-6 overflow-hidden relative">
      <NicknameModal isOpen={showNicknameModal} onClose={() => setShowNicknameModal(false)} />

      <motion.div
        className="w-full max-w-lg"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">👋</span>
            <span className="text-white text-xl font-bold drop-shadow-lg">
              {profile.nickname || '小冒险家'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2">
            <Star className="w-5 h-5 text-yellow-300 fill-yellow-300" />
            <span className="text-white font-bold text-lg">{profile.totalStars}</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="my-4"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2, type: 'spring', stiffness: 200 }}
      >
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          className="text-8xl select-none"
        >
          🐻
        </motion.div>
      </motion.div>

      <motion.div
        className="w-full max-w-lg grid grid-cols-2 gap-4 mt-4"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        {GAME_MODES.map((mode, index) => (
          <motion.button
            key={mode.route}
            onClick={() => navigate(mode.route)}
            className="rounded-3xl p-5 shadow-lg flex flex-col items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: mode.color }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 + index * 0.1, type: 'spring', stiffness: 200 }}
            whileHover={{ scale: 1.05, y: -4 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-5xl">{mode.emoji}</span>
            <span className="text-white font-bold text-lg drop-shadow-md">{mode.name}</span>
          </motion.button>
        ))}
      </motion.div>

      <motion.div
        className="w-full max-w-lg mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.9 }}
      >
        <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white font-bold text-sm">学习进度</span>
            <span className="text-white font-bold text-sm">{progress}%</span>
          </div>
          <div className="w-full h-4 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-yellow-300 to-amber-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, delay: 1.1, ease: 'easeOut' }}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
