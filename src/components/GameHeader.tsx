import { useGameStore } from '@/store/gameStore';
import { Heart, Zap, Star } from 'lucide-react';

interface GameHeaderProps {
  onBack?: () => void;
}

export default function GameHeader({ onBack }: GameHeaderProps) {
  const { score, combo, lives } = useGameStore();

  return (
    <div className="flex items-center justify-between px-6 py-3 bg-white/20 backdrop-blur-sm rounded-2xl">
      <button
        onClick={onBack}
        className="px-4 py-2 bg-white/30 hover:bg-white/50 rounded-xl text-white font-bold text-lg transition-all"
      >
        ← 返回
      </button>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Star className="w-6 h-6 text-yellow-300 fill-yellow-300" />
          <span className="text-white font-bold text-xl">{score}</span>
        </div>

        {combo > 1 && (
          <div className="flex items-center gap-1 animate-bounce">
            <Zap className="w-6 h-6 text-orange-300 fill-orange-300" />
            <span className="text-orange-300 font-bold text-xl">{combo}x</span>
          </div>
        )}

        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Heart
              key={i}
              className={`w-6 h-6 ${i < lives ? 'text-red-400 fill-red-400' : 'text-gray-400/40'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
