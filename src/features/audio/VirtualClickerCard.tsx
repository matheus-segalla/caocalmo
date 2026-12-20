'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Badge, Card } from '@/components/ui';

type BrowserWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

export function VirtualClickerCard() {
  const [clickCount, setClickCount] = useState(0);
  const [isPulsing, setIsPulsing] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const pulseTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pulseTimeoutRef.current !== null) {
        window.clearTimeout(pulseTimeoutRef.current);
      }
      if (audioContextRef.current) {
        void audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    };
  }, []);

  function playClickSound() {
    try {
      const win = window as BrowserWindow;
      const AudioCtx = window.AudioContext ?? win.webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtx();
      }

      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }

      const now = ctx.currentTime;

      // Dois transientes muito curtos que imitam o estalo metálico de um clicker
      const scheduleSnap = (startTime: number, frequency: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(frequency, startTime);
        osc.frequency.exponentialRampToValueAtTime(700, startTime + 0.018);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.6, startTime + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.022);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.025);
      };

      scheduleSnap(now, 3200);
      scheduleSnap(now + 0.024, 2600);
    } catch {
      // Fallback silencioso caso o navegador bloqueie Web Audio API
    }
  }

  function handleClick() {
    playClickSound();
    setClickCount((prev) => prev + 1);
    setIsPulsing(true);

    if (pulseTimeoutRef.current !== null) {
      window.clearTimeout(pulseTimeoutRef.current);
    }
    pulseTimeoutRef.current = window.setTimeout(() => {
      setIsPulsing(false);
    }, 140);
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-text-main">
            Clicker Virtual
          </h2>
          <p className="text-xs text-text-muted">
            Toque no exato segundo em que o cão acertar e entregue o petisco em
            seguida.
          </p>
        </div>
        <Badge variant="primary">
          {clickCount} {clickCount === 1 ? 'clique' : 'cliques'}
        </Badge>
      </div>

      <button
        type="button"
        onClick={handleClick}
        className={[
          'flex min-h-[84px] w-full flex-col items-center justify-center gap-1.5 rounded-2xl bg-accent px-4 py-5 text-surface shadow-sm transition-transform',
          'hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
          isPulsing ? 'scale-[0.98]' : 'scale-100',
        ].join(' ')}
      >
        <Volume2 className="h-6 w-6" aria-hidden={true} />
        <span className="text-base font-bold tracking-wide">CLICAR</span>
        <span className="text-xs opacity-85">Som nítido sem áudio externo</span>
      </button>
    </Card>
  );
}
