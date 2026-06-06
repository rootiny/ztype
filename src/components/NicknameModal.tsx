import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePlayerStore } from '@/store/playerStore';

interface NicknameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NicknameModal({ isOpen, onClose }: NicknameModalProps) {
  const [name, setName] = useState('');
  const setNickname = usePlayerStore((s) => s.setNickname);

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (trimmed.length > 0) {
      setNickname(trimmed);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full mx-4"
            initial={{ scale: 0.8, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 20 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          >
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">👋</div>
              <h2 className="text-2xl font-bold text-gray-800">欢迎来到键盘冒险乐园！</h2>
              <p className="text-gray-500 mt-2">请输入你的名字开始冒险吧</p>
            </div>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="你的名字..."
              maxLength={12}
              className="w-full px-6 py-4 text-xl text-center rounded-2xl border-2 border-amber-200 focus:border-amber-400 focus:outline-none transition-colors bg-amber-50/50"
              autoFocus
            />

            <button
              onClick={handleSubmit}
              disabled={name.trim().length === 0}
              className="w-full mt-4 py-4 bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xl font-bold rounded-2xl shadow-lg shadow-amber-400/30 hover:shadow-amber-400/50 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
            >
              开始冒险 🚀
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
