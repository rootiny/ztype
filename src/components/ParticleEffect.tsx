import { useEffect, useState, useCallback } from 'react';
import type { Particle } from '@/types';

interface ParticleEffectProps {
  particles: Particle[];
  onDone?: () => void;
}

export default function ParticleEffect({ particles, onDone }: ParticleEffectProps) {
  const [activeParticles, setActiveParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (particles.length > 0) {
      setActiveParticles(particles);
    }
  }, [particles]);

  const handleAnimationEnd = useCallback((id: string) => {
    setActiveParticles((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (next.length === 0 && onDone) onDone();
      return next;
    });
  }, [onDone]);

  if (activeParticles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {activeParticles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animation: `particle-fly 0.6s ease-out forwards`,
            '--tx': `${p.vx}px`,
            '--ty': `${p.vy}px`,
          } as React.CSSProperties}
          onAnimationEnd={() => handleAnimationEnd(p.id)}
        />
      ))}
    </div>
  );
}

export function createParticles(x: number, y: number, color: string, count: number = 8): Particle[] {
  return Array.from({ length: count }).map((_, i) => {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const speed = 40 + Math.random() * 60;
    return {
      id: `p-${Date.now()}-${i}`,
      x,
      y,
      color,
      size: 4 + Math.random() * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
    };
  });
}
