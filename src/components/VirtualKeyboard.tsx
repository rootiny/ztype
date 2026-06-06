import { KEYBOARD_ROWS } from '@/data/gameData';

interface VirtualKeyboardProps {
  activeKey?: string;
  correctKeys?: Set<string>;
  wrongKeys?: Set<string>;
}

export default function VirtualKeyboard({ activeKey, correctKeys = new Set(), wrongKeys = new Set() }: VirtualKeyboardProps) {
  return (
    <div className="flex flex-col items-center gap-1.5 py-3 px-4">
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-1.5" style={{ marginLeft: rowIndex === 1 ? '20px' : rowIndex === 2 ? '40px' : '0' }}>
          {row.map((key) => {
            const isActive = activeKey === key;
            const isCorrect = correctKeys.has(key);
            const isWrong = wrongKeys.has(key);

            return (
              <div
                key={key}
                className={`
                  w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold
                  transition-all duration-150 select-none
                  ${isActive ? 'bg-amber-400 text-white scale-110 shadow-lg shadow-amber-400/50' : ''}
                  ${isCorrect && !isActive ? 'bg-emerald-400 text-white' : ''}
                  ${isWrong && !isActive && !isCorrect ? 'bg-red-400 text-white' : ''}
                  ${!isActive && !isCorrect && !isWrong ? 'bg-white/80 text-gray-600 shadow-sm' : ''}
                `}
              >
                {key}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
